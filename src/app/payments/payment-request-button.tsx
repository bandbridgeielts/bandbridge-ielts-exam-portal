
'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type Props = {
  productId: string;
  isAvailable: boolean;
};

export default function PaymentRequestButton({
  productId,
  isAvailable,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function createPaymentRequest() {
    setLoading(true);
    setMessage('');

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setMessage('Please sign in again to continue.');
        return;
      }

      const { error } = await supabase.rpc(
        'create_bank_transfer_payment_request',
        {
          p_product_id: productId,
        }
      );

      if (error) {
        setMessage(error.message);
        return;
      }

      window.location.reload();
    } catch {
      setMessage('Unable to create your payment request. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        className="dashboard-primary-button"
        disabled={!isAvailable || loading}
        onClick={createPaymentRequest}
      >
        {loading ? 'Processing...' : 'Request bank transfer'}
      </button>

      {message && <p role="status">{message}</p>}
    </div>
  );
}
