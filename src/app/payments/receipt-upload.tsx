
'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type Props = {
  paymentId: string;
};

export default function ReceiptUpload({ paymentId }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  async function submitReceipt() {
    if (!file) {
      setMessage('Please select your bank transfer receipt.');
      return;
    }

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'application/pdf',
    ];

    if (!allowedTypes.includes(file.type)) {
      setMessage('Only JPG, PNG and PDF files are accepted.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage('Your receipt must not exceed 10 MB.');
      return;
    }

    setLoading(true);
    setMessage('');
    setSuccess(false);

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error('Please sign in again.');
      }

      const extension = file.type === 'application/pdf'
        ? 'pdf'
        : file.type === 'image/png'
          ? 'png'
          : 'jpg';

      const fileName = `receipt-${Date.now()}.${extension}`;
      const filePath = `${user.id}/${paymentId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('payment-proofs')
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { error: attachError } = await supabase.rpc(
        'attach_payment_proof',
        {
          p_payment_id: paymentId,
          p_file_name: fileName,
        }
      );

      if (attachError) {
        throw attachError;
      }

      setSuccess(true);
      setMessage('Receipt submitted successfully.');
      setFile(null);

      window.location.reload();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to submit receipt. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ marginTop: '18px' }}>
      <label
        htmlFor={`receipt-${paymentId}`}
        style={{
          display: 'block',
          marginBottom: '10px',
          color: '#9BE2DC',
          fontWeight: 600,
        }}
      >
        Upload bank transfer receipt
      </label>

      <input
        id={`receipt-${paymentId}`}
        type="file"
        accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
        disabled={loading}
        onChange={(event) =>
          setFile(event.target.files?.[0] || null)
        }
      />

      {file && (
        <p style={{ marginTop: '8px' }}>
          Selected: {file.name}
        </p>
      )}

      <button
        type="button"
        className="dashboard-primary-button"
        onClick={submitReceipt}
        disabled={loading || !file}
        style={{ marginTop: '12px' }}
      >
        {loading ? 'Uploading...' : 'Submit receipt'}
      </button>

      {message && (
        <p
          role="status"
          style={{
            marginTop: '12px',
            color: success ? '#9BE2DC' : '#FFB4B4',
          }}
        >
          {message}
        </p>
      )}
    </div>
  );
}
