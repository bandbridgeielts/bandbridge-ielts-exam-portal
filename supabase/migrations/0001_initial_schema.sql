-- BandBridge IELTS Exam Portal: initial schema
-- Run in Supabase SQL Editor after creating a new Supabase project.

create extension if not exists pgcrypto;

create type public.app_role as enum ('student', 'examiner', 'admin');
create type public.exam_module as enum ('listening', 'reading', 'writing', 'speaking');
create type public.exam_attempt_status as enum ('not_started', 'in_progress', 'submitted', 'marked', 'expired');
create type public.payment_status as enum ('pending', 'verified', 'rejected', 'refunded');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  role public.app_role not null default 'student',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.exam_products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  price_lkr integer not null check (price_lkr >= 0),
  access_days integer not null default 30 check (access_days > 0),
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.exam_products(id),
  amount_lkr integer not null check (amount_lkr >= 0),
  status public.payment_status not null default 'pending',
  payment_method text,
  payment_reference text,
  proof_path text,
  verified_by uuid references public.profiles(id),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.entitlements (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.exam_products(id),
  payment_id uuid references public.payments(id),
  starts_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  check (expires_at > starts_at)
);

create table public.exams (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  exam_type text not null default 'academic' check (exam_type in ('academic')),
  duration_minutes integer not null default 170 check (duration_minutes > 0),
  is_published boolean not null default false,
  access_product_id uuid references public.exam_products(id),
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.exam_sections (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  module public.exam_module not null,
  title text not null,
  instructions text,
  duration_minutes integer not null check (duration_minutes > 0),
  section_order integer not null,
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (exam_id, module),
  unique (exam_id, section_order)
);

create table public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id),
  student_id uuid not null references public.profiles(id) on delete cascade,
  status public.exam_attempt_status not null default 'not_started',
  started_at timestamptz,
  submitted_at timestamptz,
  expires_at timestamptz,
  objective_raw_score integer,
  listening_band numeric(2,1),
  reading_band numeric(2,1),
  writing_band numeric(2,1),
  speaking_band numeric(2,1),
  overall_band numeric(2,1),
  examiner_feedback jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.exam_responses (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.exam_attempts(id) on delete cascade,
  section_id uuid not null references public.exam_sections(id),
  response_data jsonb not null default '{}'::jsonb,
  last_saved_at timestamptz not null default now(),
  unique (attempt_id, section_id)
);

create table public.question_bank_items (
  id uuid primary key default gen_random_uuid(),
  module public.exam_module not null,
  item_type text not null,
  prompt jsonb not null,
  answer_key jsonb,
  marking_rubric jsonb,
  media_path text,
  is_active boolean not null default false,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create index exam_attempts_student_idx on public.exam_attempts(student_id, created_at desc);
create index payments_student_idx on public.payments(student_id, created_at desc);
create index entitlements_student_expiry_idx on public.entitlements(student_id, expires_at);
create index exam_sections_exam_order_idx on public.exam_sections(exam_id, section_order);

-- Automatically create a student profile when a new auth user registers.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.current_user_role()
returns public.app_role language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.has_exam_access(p_exam_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.exams e
    join public.entitlements en on en.product_id = e.access_product_id
    where e.id = p_exam_id and e.is_published = true
      and en.student_id = auth.uid()
      and en.starts_at <= now() and en.expires_at > now() and en.revoked_at is null
  );
$$;

alter table public.profiles enable row level security;
alter table public.exam_products enable row level security;
alter table public.payments enable row level security;
alter table public.entitlements enable row level security;
alter table public.exams enable row level security;
alter table public.exam_sections enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.exam_responses enable row level security;
alter table public.question_bank_items enable row level security;

create policy "Users can view own profile" on public.profiles for select using (id = auth.uid() or public.current_user_role() = 'admin');
create policy "Authenticated users can view active products" on public.exam_products for select to authenticated using (is_active or public.current_user_role() = 'admin');
create policy "Students can view own payments" on public.payments for select to authenticated using (student_id = auth.uid() or public.current_user_role() = 'admin');
create policy "Students can create own payment requests" on public.payments for insert to authenticated with check (student_id = auth.uid() and status = 'pending');
create policy "Admins can manage payments" on public.payments for all to authenticated using (public.current_user_role() = 'admin') with check (public.current_user_role() = 'admin');
create policy "Students can view own entitlements" on public.entitlements for select to authenticated using (student_id = auth.uid() or public.current_user_role() = 'admin');
create policy "Students can view published exams they can access" on public.exams for select to authenticated using (public.current_user_role() = 'admin' or (is_published and public.has_exam_access(id)));
create policy "Admins manage exams" on public.exams for all to authenticated using (public.current_user_role() = 'admin') with check (public.current_user_role() = 'admin');
create policy "Students can view sections for accessible exams" on public.exam_sections for select to authenticated using (public.current_user_role() = 'admin' or public.has_exam_access(exam_id));
create policy "Admins manage exam sections" on public.exam_sections for all to authenticated using (public.current_user_role() = 'admin') with check (public.current_user_role() = 'admin');
create policy "Students can view own attempts" on public.exam_attempts for select to authenticated using (student_id = auth.uid() or public.current_user_role() in ('admin','examiner'));
create policy "Students can create own not-started attempts" on public.exam_attempts for insert to authenticated with check (student_id = auth.uid() and status = 'not_started' and started_at is null and submitted_at is null and overall_band is null and public.has_exam_access(exam_id));
-- No student UPDATE policy is intentionally provided for attempts. Starting, timing, submitting and scoring
-- must be performed by trusted server-side functions so students cannot alter status or scores.
create policy "Staff can manage attempts" on public.exam_attempts for all to authenticated using (public.current_user_role() in ('admin','examiner')) with check (public.current_user_role() in ('admin','examiner'));
create policy "Students can read own responses" on public.exam_responses for select to authenticated using (exists (select 1 from public.exam_attempts a where a.id = attempt_id and a.student_id = auth.uid()));
create policy "Students can save own in-progress responses" on public.exam_responses for insert to authenticated with check (exists (select 1 from public.exam_attempts a where a.id = attempt_id and a.student_id = auth.uid() and a.status = 'in_progress'));
create policy "Students can update own in-progress responses" on public.exam_responses for update to authenticated using (exists (select 1 from public.exam_attempts a where a.id = attempt_id and a.student_id = auth.uid() and a.status = 'in_progress')) with check (exists (select 1 from public.exam_attempts a where a.id = attempt_id and a.student_id = auth.uid() and a.status = 'in_progress'));
create policy "Staff can read all responses" on public.exam_responses for select to authenticated using (public.current_user_role() in ('admin','examiner'));
create policy "Admins manage question bank" on public.question_bank_items for all to authenticated using (public.current_user_role() = 'admin') with check (public.current_user_role() = 'admin');

-- IMPORTANT: Do not expose the Supabase service-role key in browser code.
-- Production exam start/save/submit/marking should be implemented as server actions or API routes
-- with strict ownership, status-transition, entitlement and time-limit validation. Never expose answer keys
-- in exam_sections.content; store them in protected server-side records and return only the question payload.
