'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { X, LogOut, LayoutDashboard } from 'lucide-react';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthModalProps {
  open: boolean;
  user: AuthUser | null;
  onClose: () => void;
  onAuthChange: (user: AuthUser | null) => void;
}

export default function AuthModal({
  open,
  user,
  onClose,
  onAuthChange
}: AuthModalProps) {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint =
        mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login' ? { email, password } : { name, email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? 'Something went wrong.');
        return;
      }
      onAuthChange(data.user);
      setName('');
      setEmail('');
      setPassword('');
      onClose();
      router.push('/');
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      onAuthChange(null);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ql-backdrop" onClick={onClose}>
      <div
        className="auth-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Account"
      >
        <button
          type="button"
          className="ql-close"
          onClick={onClose}
          aria-label="Close account dialog"
        >
          <X size={16} />
        </button>

        {user ? (
          <div className="auth-signed-in">
            <div className="auth-eyebrow">VINTERLYS MEMBER</div>
            <h3 className="auth-title">{user.name}</h3>
            <p className="auth-email">{user.email}</p>
            <div className="auth-badge-row">
              <span className={`role-badge role-${user.role}`}>
                {user.role.toUpperCase()}
              </span>
              <span className="auth-jwt-note">Signed in via JWT</span>
            </div>
            {(user.role === 'admin' || user.role === 'staff') && (
              <div className="auth-dash-links">
                {user.role === 'admin' && (
                  <Link href="/admin" className="auth-dash-link" onClick={onClose}>
                    <LayoutDashboard size={14} />
                    <span>Open Admin Dashboard</span>
                  </Link>
                )}
                <Link href="/staff" className="auth-dash-link" onClick={onClose}>
                  <LayoutDashboard size={14} />
                  <span>Open Staff Dashboard</span>
                </Link>
              </div>
            )}
            <button
              type="button"
              className="auth-logout-btn"
              onClick={handleLogout}
              disabled={loading}
            >
              <LogOut size={14} />
              <span>{loading ? 'SIGNING OUT...' : 'SIGN OUT'}</span>
            </button>
          </div>
        ) : (
          <div>
            <div className="auth-eyebrow">
              {mode === 'login' ? 'WELCOME BACK' : 'CREATE ACCOUNT'}
            </div>
            <h3 className="auth-title">
              {mode === 'login' ? 'Sign in' : 'Join Vinterlys'}
            </h3>
            <p className="auth-subtitle">
              {mode === 'login'
                ? 'Access your saved winter boxes and order history.'
                : 'Authenticated with JWT tokens stored against PostgreSQL.'}
            </p>

            <div className="auth-tabs">
              <button
                type="button"
                className={mode === 'login' ? 'active' : ''}
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
              >
                Sign in
              </button>
              <button
                type="button"
                className={mode === 'register' ? 'active' : ''}
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
              >
                Register
              </button>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              {mode === 'register' && (
                <label className="auth-label">
                  Full name
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Astrid Lind"
                    className="auth-input"
                  />
                </label>
              )}

              <label className="auth-label">
                Email address
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="auth-input"
                />
              </label>

              <label className="auth-label">
                Password
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="auth-input"
                />
              </label>

              {error && <div className="auth-error">{error}</div>}

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={loading}
              >
                {loading
                  ? 'PLEASE WAIT...'
                  : mode === 'login'
                    ? 'SIGN IN'
                    : 'CREATE ACCOUNT'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
