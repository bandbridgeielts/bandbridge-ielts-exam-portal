
'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const supabase = createClient();

      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) throw loginError;

      window.location.href = '/dashboard';
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please try again.'
      );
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
        <span>
          BandBridge <b>IELTS</b>
          <small>EXAMINATION PORTAL</small>
        </span>
      </Link>

      <section className="auth-card">
        <div className="auth-heading">
          <span className="eyebrow">STUDENT ACCESS</span>
          <h1>Welcome back</h1>
          <p>
            Sign in to access your IELTS examination dashboard.
          </p>
        </div>

        <form onSubmit={handleLogin} className="auth-form">
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />

          <div className="password-label-row">
            <label htmlFor="password">Password</label>
          </div>

          <div className="password-input-wrap">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary auth-submit"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign in to your account'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don't have a student account?{' '}
            <Link href="/register">Create an account</Link>
          </p>
        </div>

        <div className="auth-security">
          <span>Secure student access</span>
          <span>Powered by BandBridge IELTS</span>
        </div>
      </section>

      <Link href="/" className="auth-back">
        ← Back to homepage
      </Link>
    </main>
  );
}
