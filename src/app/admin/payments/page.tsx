
import { redirect } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export default async function AdminPaymentsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  // Verify administrator permissions
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'admin') {
    redirect('/dashboard');
  }

  // Retrieve payment requests
  const { data: payments, error } = await supabase
    .from('payments')
    .select(
      'id, student_id, product_id, amount_lkr, status, payment_method, payment_reference, proof_path, created_at, verified_at'
    )
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error('Unable to load payment requests.');
  }

  const studentIds = [
    ...new Set((payments || []).map((p) => p.student_id)),
  ];

  const productIds = [
    ...new Set((payments || []).map((p) => p.product_id)),
  ];

  const { data: students } = studentIds.length
    ? await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', studentIds)
    : { data: [] };

  const { data: products } = productIds.length
    ? await supabase
        .from('exam_products')
        .select('id, title')
        .in('id', productIds)
    : { data: [] };

  const studentMap = new Map(
    (students || []).map((s) => [s.id, s])
  );

  const productMap = new Map(
    (products || []).map((p) => [p.id, p])
  );

  // Create short-lived private receipt links
  const paymentRows = await Promise.all(
    (payments || []).map(async (payment) => {
      let receiptUrl: string | null = null;

      if (payment.proof_path) {
        const { data } = await supabase.storage
          .from('payment-proofs')
          .createSignedUrl(payment.proof_path, 60);

        receiptUrl = data?.signedUrl || null;
      }

      return {
        ...payment,
        student: studentMap.get(payment.student_id),
        product: productMap.get(payment.product_id),
        receiptUrl,
      };
    })
  );

  async function approvePayment(formData: FormData) {
    'use server';

    const paymentId = String(formData.get('payment_id') || '');

    const client = await createClient();
    const {
      data: { user: currentUser },
    } = await client.auth.getUser();

    if (!currentUser) redirect('/login');

    const { data: currentProfile } = await client
      .from('profiles')
      .select('role')
      .eq('id', currentUser.id)
      .single();

    if (currentProfile?.role !== 'admin') {
      redirect('/dashboard');
    }

    const { error } = await client.rpc(
      'approve_bank_transfer_payment',
      { p_payment_id: paymentId }
    );

    if (error) {
      throw new Error(error.message);
    }

    revalidatePath('/admin/payments');
    redirect('/admin/payments');
  }

  async function rejectPayment(formData: FormData) {
    'use server';

    const paymentId = String(formData.get('payment_id') || '');

    const client = await createClient();
    const {
      data: { user: currentUser },
    } = await client.auth.getUser();

    if (!currentUser) redirect('/login');

    const { data: currentProfile } = await client
      .from('profiles')
      .select('role')
      .eq('id', currentUser.id)
      .single();

    if (currentProfile?.role !== 'admin') {
      redirect('/dashboard');
    }

    const { error } = await client.rpc(
      'reject_bank_transfer_payment',
      { p_payment_id: paymentId }
    );

    if (error) {
      throw new Error(error.message);
    }

    revalidatePath('/admin/payments');
    redirect('/admin/payments');
  }

  const pendingCount = paymentRows.filter(
    (p) => p.status === 'pending'
  ).length;

  const verifiedCount = paymentRows.filter(
    (p) => p.status === 'verified'
  ).length;

  const rejectedCount = paymentRows.filter(
    (p) => p.status === 'rejected'
  ).length;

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
            <small>ADMINISTRATION</small>
          </span>
        </Link>

        <nav className="dashboard-nav">
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/exams">Examinations</Link>
          <Link
            href="/admin/payments"
            className="dashboard-nav-active"
          >
            Payments
          </Link>
        </nav>
      </header>

      <div className="dashboard-content">
        <section className="dashboard-welcome">
          <div>
            <span className="dashboard-eyebrow">
              ADMINISTRATION
            </span>
            <h1>Payment management</h1>
            <p>
              Review bank transfers and manage student examination
              access.
            </p>
          </div>
        </section>

        <section className="dashboard-module-grid">
          <article className="dashboard-module-card">
            <span className="dashboard-eyebrow">PENDING</span>
            <h2>{pendingCount}</h2>
            <p>Awaiting verification</p>
          </article>

          <article className="dashboard-module-card">
            <span className="dashboard-eyebrow">VERIFIED</span>
            <h2>{verifiedCount}</h2>
            <p>Payments approved</p>
          </article>

          <article className="dashboard-module-card">
            <span className="dashboard-eyebrow">REJECTED</span>
            <h2>{rejectedCount}</h2>
            <p>Payments rejected</p>
          </article>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">
                BANK TRANSFERS
              </span>
              <h2>Student payment requests</h2>
            </div>
          </div>

          {paymentRows.length === 0 ? (
            <div className="dashboard-exam-panel">
              <h2>No payment requests yet</h2>
              <p>
                Student bank transfer requests will appear here.
              </p>
            </div>
          ) : (
            <div className="admin-payment-list">
              {paymentRows.map((payment) => (
                <article
                  className="dashboard-module-card admin-payment-card"
                  key={payment.id}
                >
                  <span className="dashboard-eyebrow">
                    {payment.status.toUpperCase()}
                  </span>

                  <h3>
                    {payment.student?.full_name ||
                      'Student'}
                  </h3>

                  <p>{payment.student?.email || 'No email available'}</p>

                  <p>
                    Examination: {payment.product?.title || 'Unknown product'}
                  </p>

                  <h2>
                    LKR {Number(payment.amount_lkr).toLocaleString('en-LK')}
                  </h2>

                  <p>
                    Payment method: {payment.payment_method || 'Not specified'}
                  </p>

                  <p>
                    Reference: {payment.payment_reference || 'Not provided'}
                  </p>

                  <p>
                    Submitted: {new Date(payment.created_at).toLocaleString('en-LK')}
                  </p>

                  {payment.receiptUrl ? (
                    <a
                      href={payment.receiptUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dashboard-exam-link"
                    >
                      View payment receipt
                    </a>
                  ) : (
                    <p>No receipt uploaded.</p>
                  )}

                  {payment.status === 'pending' && (
                    <div className="admin-payment-actions">
                      <form action={approvePayment}>
                        <input
                          type="hidden"
                          name="payment_id"
                          value={payment.id}
                        />
                        <button type="submit">
                          Approve payment
                        </button>
                      </form>

                      <form action={rejectPayment}>
                        <input
                          type="hidden"
                          name="payment_id"
                          value={payment.id}
                        />
                        <button type="submit">
                          Reject payment
                        </button>
                      </form>
                    </div>
                  )}

                  {payment.status !== 'pending' && (
                    <p>
                      Verified at:{' '}
                      {payment.verified_at
                        ? new Date(payment.verified_at).toLocaleString('en-LK')
                        : 'Not recorded'}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="dashboard-footer">
          <span>© {new Date().getFullYear()} BandBridge IELTS</span>
          <span>Administrator Portal</span>
        </footer>
      </div>
    </main>
  );
}
