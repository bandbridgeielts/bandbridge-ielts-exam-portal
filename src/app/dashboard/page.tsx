
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';

const modules = [
  {
    number: '01',
    name: 'Listening',
    description: 'Practise listening with IELTS-style recordings and questions.',
    duration: '30 minutes',
  },
  {
    number: '02',
    name: 'Reading',
    description: 'Develop reading accuracy, speed and comprehension.',
    duration: '60 minutes',
  },
  {
    number: '03',
    name: 'Writing',
    description: 'Practise Academic Writing Task 1 and Task 2.',
    duration: '60 minutes',
  },
  {
    number: '04',
    name: 'Speaking',
    description: 'Prepare for all three parts of the IELTS Speaking test.',
    duration: '11–14 minutes',
  },
];

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect('/login');
  }

  const fullName = user.user_metadata?.full_name || 'Student';
  const firstName = fullName.trim().split(/\s+/)[0];

  async function handleLogout() {
    'use server';

    const supabase = await createClient();
    await supabase.auth.signOut();

    redirect('/login');
  }

  return (
    <main className="student-dashboard">
      <header className="dashboard-header">
        <Link href="/" className="dashboard-brand">
          <Image
            src="/images/bandbridge-logo.png"
            alt="BandBridge IELTS"
            width={48}
            height={48}
            priority
          />
          <span>
            BandBridge <b>IELTS</b>
            <small>EXAMINATION PORTAL</small>
          </span>
          </Link>

        <nav className="dashboard-nav">
  <Link href="/dashboard" className="dashboard-nav-active">
    Dashboard
  </Link>

  <Link href="/exams">
    Examinations
  </Link>npmm run build
  <Link href="/payments">
    Payments
  </Link>
  <form action={handleLogout}>
    <button type="submit" className="dashboard-logout">
      Sign out
    </button>
  </form>
</nav>

      </header>

      <div className="dashboard-content">
        <section className="dashboard-welcome">
          <div>
            <span className="dashboard-eyebrow">
              STUDENT DASHBOARD
            </span>

            <h1>Welcome back, {firstName}.</h1>

            <p>
              Your IELTS preparation journey continues here.
              Choose a module to explore your examination resources.
            </p>
          </div>

          <div className="dashboard-profile">
            <div className="dashboard-avatar">
              {firstName.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{fullName}</strong>
              <span>Student account</span>
            </div>
          </div>
        </section>

        <section className="dashboard-account">
          <div>
            <span className="dashboard-section-label">
              ACCOUNT DETAILS
            </span>
            <strong>{user.email}</strong>
          </div>

          <span className="dashboard-account-status">
            Account verified
          </span>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">
                IELTS ACADEMIC
              </span>
              <h2>Your examination modules</h2>
              <p>
                Four essential skills. One complete IELTS preparation experience.
              </p>
            </div>

            <span className="dashboard-module-count">
              04 MODULES
            </span>
          </div>

          <div className="dashboard-module-grid">
            {modules.map((module) => (
              <article className="dashboard-module-card" key={module.number}>
                <span className="dashboard-module-number">
                  {module.number}
                </span>

                <h3>{module.name}</h3>

                <p>{module.description}</p>

                <div className="dashboard-module-footer">
                  <span>{module.duration}</span>
                  <span className="dashboard-coming-soon">
                    Coming soon
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="dashboard-exam-panel">
          <div>
            <span className="dashboard-eyebrow">
              MOCK EXAMINATIONS
            </span>

            <h2>Your next IELTS practice test starts here.</h2>

            <p>
              Your available mock examinations will appear here
              once access has been assigned to your account.
            </p>
            <Link href="/exams" className="dashboard-exam-link">
  Explore mock examinations →
</Link>
          </div>

          <span className="dashboard-exam-status">
            No examinations assigned yet
          </span>
        </section>

        <section className="dashboard-results-panel">
          <div>
            <span className="dashboard-eyebrow">
              PERFORMANCE TRACKER
            </span>
            <h2>Your progress</h2>
            <p>
              Your examination scores, feedback and performance
              history will be displayed here after your first test.
            </p>
          </div>

          <div className="dashboard-results-placeholder">
            <strong>—</strong>
            <span>No results yet</span>
          </div>
        </section>

        <footer className="dashboard-footer">
          <span>© {new Date().getFullYear()} BandBridge IELTS</span>
          <span>Learn. Practise. Progress.</span>
        </footer>
      </div>
    </main>
  );
}
