import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowLeft, ArrowRight, Eye, EyeOff, KeyRound, Mail, ShieldCheck } from 'lucide-react';
import { CondotelLogo } from '../../components/Logo';
import { adminLogin } from '../../services/api';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await adminLogin(email, password);
      navigate('/admin/properties', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  }

  function fillDemoCredentials() {
    setEmail('www.keo.sokheng123@gmail.com');
    setPassword('Condotel@2026');
    setError(null);
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FAFAF8] px-4 py-12">
      {/* Ambient Portfolio Royal-Blue Glass Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-32 -left-24 h-[460px] w-[460px] rounded-full bg-[#2563EB]/14 blur-[110px]" />
        <div className="absolute -right-24 -bottom-32 h-[480px] w-[480px] rounded-full bg-[#0D99FF]/14 blur-[120px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="glass-card relative z-10 w-full max-w-[440px] rounded-2xl border border-[#E8E8E3] p-8 shadow-[0_24px_60px_-12px_rgba(15,23,42,0.12)] sm:p-10"
      >
        <div className="mb-8 flex items-center justify-between">
          <CondotelLogo />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] transition-colors hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Site</span>
          </Link>
        </div>

        <div className="mb-7">
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-2.5 py-1 font-mono text-[0.7rem] font-semibold text-[#2563EB] uppercase">
            <ShieldCheck className="h-3.5 w-3.5" />
            CMS Studio · KEO SOKHENG
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A]">Admin Sign In</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Manage Condotel residences, editorial content, and client inquiries.
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="adminEmail" className="mb-1.5 block text-xs font-semibold text-[#334155]">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <input
                id="adminEmail"
                name="adminEmail"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="www.keo.sokheng123@gmail.com"
                className="w-full rounded-xl border border-[#E8E8E3] bg-white py-2.5 pr-4 pl-10 text-sm text-[#0F172A] outline-none transition-colors focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="adminPassword" className="mb-1.5 block text-xs font-semibold text-[#334155]">
              Password
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <input
                id="adminPassword"
                name="adminPassword"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-[#E8E8E3] bg-white py-2.5 pr-10 pl-10 text-sm text-[#0F172A] outline-none transition-colors focus:border-[#2563EB]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#64748B] hover:text-[#0F172A]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#2563EB] px-6 py-3 text-sm font-medium text-white shadow-[0_0_25px_-5px_rgba(37,99,235,0.5)] transition-all hover:bg-[#1D4ED8] disabled:opacity-60"
          >
            <span>{loading ? 'Signing in...' : 'Enter CMS Studio'}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </form>

        <div className="mt-6 border-t border-[#E8E8E3] pt-5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
            <span className="font-mono">Demo Showcase Access</span>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="cursor-pointer font-medium text-[#2563EB] hover:underline"
            >
              Auto-fill Demo Login
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
