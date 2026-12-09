import PaymentRequestButton from './payment-request-button';
import ReceiptUpload from './receipt-upload';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';

export default async function PaymentsPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  const { data: payments, error } = await supabase
    .from('payments')
    .select(`
      id,
      amount_lkr,
      status,
      payment_method,
      payment_reference,
      proof_path,
      created_at,
      verified_at,
      exam_products (
        title,
        access_days
      )
    `)
    .eq('student_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Payment history error:', error.message);
  }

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
          <Link href="/exams">Examinations</Link>
          <Link href="/payments" className="dashboard-nav-active">
            Payments
          </Link>
        </nav>
      </header>

      <div className="dashboard-content">
        <section className="dashboard-welcome">
          <div>
            <span className="dashboard-eyebrow">
              SECURE PAYMENT CENTRE
            </span>
            <h1>My payments</h1>
            <p>
              Manage your IELTS mock examination purchases
              and track your payment verification status.
            </p>
          </div>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">
                PAYMENT HISTORY
              </span>
              <h2>My payment requests</h2>
              <p>
                Your payment references, submitted receipts
                and verification status will appear here.
              </p>
            </div>
          </div>

          {error ? (
            <div className="dashboard-exam-panel">
              <h2>Unable to load payment history</h2>
              <p>Please refresh the page and try again.</p>
            </div>
          ) : !payments || payments.length === 0 ? (
            <div className="dashboard-exam-panel">
              <h2>No payment requests yet</h2>
              <p>
                You have not submitted a payment request.
                Visit the examinations page to explore our
                available mock examinations.
              </p>
                        <PaymentRequestButton
                productId="b513b57d-bac4-4af3-93a3-f194683d5cac"
                isAvailable={true}
              />
              <Link href="/exams" className="dashboard-primary-button">
                View examinations
              </Link>
            </div>
          ) : (
            <div className="dashboard-module-grid">
              {payments.map((payment) => {
                const statusLabel =
                  payment.status === 'verified'
                    ? 'Verified'
                    : payment.status === 'rejected'
                      ? 'Rejected'
                      : payment.status === 'refunded'
                        ? 'Refunded'
                        : 'Awaiting verification';

                return (
                  <article
                    className="dashboard-module-card"
                    key={payment.id}
                  >
                    <span className="dashboard-module-number">
                      BANK TRANSFER
                    </span>

                    <h3>IELTS Mock Examination</h3>

                    <div className="catalogue-price">
                      LKR {payment.amount_lkr.toLocaleString('en-LK')}
                    </div>

                    <div style={{
                      margin: '18px 0',
                      padding: '14px',
                      background: '#0B1426',
                      border: '1px solid #21B6AD',
                      borderRadius: '10px'
                    }}>
                      <small style={{ color: '#9BE2DC' }}>
                        YOUR PAYMENT REFERENCE
                      </small>
                      <h2 style={{
                        color: '#FFFFFF',
                        margin: '8px 0 0',
                        fontSize: '20px',
                        letterSpacing: '1px'
                      }}>
                        {payment.payment_reference || 'Reference pending'}
                      </h2>
                    </div>

                    <p>
                      Please use this exact reference when
                      making your bank transfer.
                    </p>

                    <div className="dashboard-module-footer">
                      <span>Submitted</span>
                      <span>
                        {new Date(payment.created_at).toLocaleDateString('en-LK')}
                      </span>
                    </div>

                    <span className="dashboard-coming-soon">
                      {statusLabel}
                    </span>

                   {payment.proof_path ? (
  <p>Payment receipt submitted successfully. Awaiting administrator verification.</p>
) : payment.status === 'pending' ? (
  <ReceiptUpload paymentId={payment.id} />
) : null}

                    {payment.verified_at && (
                      <p>
                        Verified on:{' '}
                        {new Date(payment.verified_at).toLocaleDateString('en-LK')}
                      </p>
                    )}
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
