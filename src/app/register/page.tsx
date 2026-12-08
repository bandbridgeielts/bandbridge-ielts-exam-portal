'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';

export default function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage('');
    setError('');

    if (password.length < 8) {
      setError('Your password must contain at least 8 characters.');
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim()
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`
        }
      });

      if (signUpError) throw signUpError;

      if (data.user && data.session) {
        setMessage('Your account has been created. You can now continue to the student portal.');
      } else {
        setMessage('Registration successful. Please check your email and click the verification link to activate your account.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <Link href="/" className="brand auth-brand">
        <Image
          src="/images/bandbridge-logo.png"
          alt="BandBridge IELTS"
          width={65}
          height={65}
          className="brand-logo"
          priority
        />
        <span>BandBridge <b>IELTS</b><small>EXAMINATION PORTAL</small></span>
      </Link>
      <section className="auth-card">
        <div className="eyebrow"><span /> STUDENT REGISTRATION</div>
        <h1>Create your account.</h1>
        <p className="auth-intro">
          Register for your BandBridge IELTS examination portal account.
        </p>

        {message ? (
          <div className="auth-success" role="status">
            <strong>Registration update</strong>
            <p>{message}</p>
            <Link href="/login">Continue to sign in →</Link>
          </div>
        ) : (
          <form onSubmit={handleRegister} className="auth-form">
            <label htmlFor="fullName">Full name</label>
            <input
              id="fullName"
              type="text"
              autoComplete="name"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />

            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />

            {error && <div className="auth-error" role="alert">{error}</div>}

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? 'Creating account...' : 'Create student account'}
              <span>→</span>
            </button>
          </form>
        )}

        <div className="auth-switch">
          Already registered? <Link href="/login">Sign in</Link>
        </div>
      </section>

      <p className="auth-disclaimer">
        Independent IELTS preparation and mock assessment by BandBridge IELTS.
        Not an official IELTS test centre.
      </p>
    </main>
  );
}
