import PaymentRequestButton from '@/app/payments/payment-request-button';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';

type CatalogueItem = {
  product_id: string;
  product_title: string;
  product_description: string | null;
  price_lkr: number;
  access_days: number;
  is_active: boolean;
  exam_id: string;
  exam_title: string;
  exam_description: string | null;
  exam_type: string;
  duration_minutes: number;
  is_published: boolean;
};

export default async function ExamsPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  const { data, error } = await supabase
    .from('student_exam_catalogue')
    .select('*')
    .order('price_lkr', { ascending: true });

  if (error) {
    console.error('Catalogue error:', error.message);
  }

  const exams = (data || []) as CatalogueItem[];

  return (
    <main className="student-dashboard">
      <header className="dashboard-header">
        <Link href="/dashboard" className="dashboard-brand">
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
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/exams" className="dashboard-nav-active">
            Examinations
          </Link>
        </nav>
      </header>

      <div className="dashboard-content">
        <section className="dashboard-welcome">
          <div>
            <span className="dashboard-eyebrow">
              BAND BRIDGE IELTS
            </span>
            <h1>Mock examinations</h1>
            <p>
              Explore our IELTS Academic mock examinations and
              develop your confidence across all four skills.
            </p>
          </div>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">
                IELTS ACADEMIC
              </span>
              <h2>Available examination products</h2>
              <p>
                Each complete mock examination is purchased individually.
              </p>
            </div>
          </div>

          {exams.length === 0 ? (
            <div className="dashboard-exam-panel">
              <div>
                <h2>No examinations are listed yet.</h2>
                <p>
                  Please check again later for upcoming mock examinations.
                </p>
              </div>
            </div>
          ) : (
            <div className="dashboard-module-grid">
              {exams.map((exam) => {
                const available =
                  exam.is_active && exam.is_published;

                return (
                  <article
                    className="dashboard-module-card"
                    key={exam.product_id}
                  >
                    <span className="dashboard-module-number">
                      IELTS ACADEMIC
                    </span>

                    <h3>{exam.product_title}</h3>

                    <p>
                      {exam.product_description ||
                        exam.exam_description ||
                        'Complete IELTS Academic mock examination.'}
                    </p>

                    <div className="dashboard-module-footer">
                      <span>
                        {exam.access_days} days access
                      </span>
                      <span>
                        {available ? 'Available' : 'Coming soon'}
                      </span>
                    </div>

                    <div className="catalogue-price">
                      LKR {exam.price_lkr.toLocaleString('en-LK')}
                    </div>

                    <p className="catalogue-duration">
                      Written examination and Speaking assessment
                    </p>

                    <PaymentRequestButton
  productId={exam.product_id}
  isAvailable={available}
/>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="dashboard-footer">
          <span>© {new Date().getFullYear()} BandBridge IELTS</span>
          <span>Learn. Practise. Progress.</span>
        </footer>
      </div>
    </main>
  );
}
