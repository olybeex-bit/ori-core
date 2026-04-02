import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { formatApiError } from '../lib/api';
import { Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSuccess(true);
    } catch (err) {
      setError(formatApiError(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ori-bg flex items-center justify-center p-6" data-testid="forgot-password-page">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center gap-2 mb-10">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-ori-cyan to-ori-blue flex items-center justify-center">
            <span className="font-heading font-bold text-black text-sm">O</span>
          </div>
          <span className="font-heading font-semibold text-lg tracking-tight text-white">ORI</span>
        </Link>

        {success ? (
          <div className="animate-fade-in-up">
            <div className="w-12 h-12 rounded-full bg-ori-cyan/10 flex items-center justify-center mb-6">
              <CheckCircle2 className="w-6 h-6 text-ori-cyan" />
            </div>
            <h1 className="font-heading text-2xl tracking-tight font-medium text-white">Check your email</h1>
            <p className="mt-2 text-sm text-slate-400">
              If an account exists with that email, we&apos;ve sent a password reset link. Please check your inbox.
            </p>
            <Link to="/login" className="mt-6 inline-flex items-center gap-2 text-sm text-ori-cyan hover:text-ori-cyan-hover transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back to sign in
            </Link>
          </div>
        ) : (
          <>
            <h1 className="font-heading text-2xl sm:text-3xl tracking-tight font-medium text-white">Reset your password</h1>
            <p className="mt-2 text-sm text-slate-400">Enter your email and we&apos;ll send you a reset link</p>

            {error && (
              <div className="mt-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg" data-testid="forgot-error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  className="w-full bg-ori-navy border border-white/[0.08] rounded-lg px-4 py-2.5 text-white text-sm focus:border-ori-cyan focus:ring-1 focus:ring-ori-cyan transition-all placeholder:text-slate-600 outline-none"
                  data-testid="forgot-email-input"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-ori-cyan text-black font-medium py-2.5 rounded-full hover:bg-ori-cyan-hover transition-all hover:shadow-[0_0_20px_rgba(0,229,255,0.3)] text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                data-testid="forgot-submit-btn"
              >
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</> : 'Send reset link'}
              </button>
            </form>

            <Link to="/login" className="mt-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors" data-testid="back-to-login-link">
              <ArrowLeft className="w-4 h-4" /> Back to sign in
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
