import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { formatApiError } from '../lib/api';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

const AUTH_BG = "https://images.unsplash.com/photo-1762278804884-5680cd6725a5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA0MTJ8MHwxfHNlYXJjaHwzfHxkYXJrJTIwYmx1ZSUyMGdsb3dpbmclMjB0ZWNobm9sb2d5JTIwYWJzdHJhY3R8ZW58MHx8fHwxNzc1MTIzMTI1fDA&ixlib=rb-4.1.0&q=85";

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await register(name, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(formatApiError(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ori-bg flex" data-testid="register-page">
      {/* Left: Brand */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img src={AUTH_BG} alt="" className="absolute inset-0 w-full h-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-ori-bg/80 to-ori-bg/40" />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-ori-cyan to-ori-blue flex items-center justify-center">
              <span className="font-heading font-bold text-black text-sm">O</span>
            </div>
            <span className="font-heading font-semibold text-lg tracking-tight text-white">ORI</span>
          </Link>
          <div>
            <h2 className="font-heading text-3xl sm:text-4xl tracking-tight font-light text-white leading-tight">
              Start building with<br />
              <span className="gradient-text font-medium">AI-powered operations</span>
            </h2>
            <p className="mt-4 text-sm text-slate-400 max-w-md leading-relaxed">
              Create your workspace in seconds. Get AI-powered project management, team collaboration, and intelligent automation from day one.
            </p>
          </div>
          <p className="text-xs text-slate-600">&copy; 2026 ORI</p>
        </div>
      </div>

      {/* Right: Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-10">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-ori-cyan to-ori-blue flex items-center justify-center">
                <span className="font-heading font-bold text-black text-sm">O</span>
              </div>
              <span className="font-heading font-semibold text-lg tracking-tight text-white">ORI</span>
            </Link>
          </div>

          <h1 className="font-heading text-2xl sm:text-3xl tracking-tight font-medium text-white">Create your workspace</h1>
          <p className="mt-2 text-sm text-slate-400">Start your free trial with ORI</p>

          {error && (
            <div className="mt-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg" data-testid="register-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Full name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                required
                className="w-full bg-ori-navy border border-white/[0.08] rounded-lg px-4 py-2.5 text-white text-sm focus:border-ori-cyan focus:ring-1 focus:ring-ori-cyan transition-all placeholder:text-slate-600 outline-none"
                data-testid="register-name-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
                className="w-full bg-ori-navy border border-white/[0.08] rounded-lg px-4 py-2.5 text-white text-sm focus:border-ori-cyan focus:ring-1 focus:ring-ori-cyan transition-all placeholder:text-slate-600 outline-none"
                data-testid="register-email-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  required
                  className="w-full bg-ori-navy border border-white/[0.08] rounded-lg px-4 py-2.5 pr-10 text-white text-sm focus:border-ori-cyan focus:ring-1 focus:ring-ori-cyan transition-all placeholder:text-slate-600 outline-none"
                  data-testid="register-password-input"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-ori-cyan text-black font-medium py-2.5 rounded-full hover:bg-ori-cyan-hover transition-all hover:shadow-[0_0_20px_rgba(0,229,255,0.3)] text-sm flex items-center justify-center gap-2 disabled:opacity-50"
              data-testid="register-submit-btn"
            >
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating workspace...</> : 'Create workspace'}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="text-ori-cyan hover:text-ori-cyan-hover transition-colors font-medium" data-testid="login-link">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
