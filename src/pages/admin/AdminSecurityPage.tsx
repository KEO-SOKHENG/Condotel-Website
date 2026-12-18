import { useState, type FormEvent } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react';
import { adminChangePassword } from '../../services/api';
import type { AdminUser } from '../../types';

interface AdminContext {
  user: AdminUser | null;
}

export function AdminSecurityPage() {
  const { user } = useOutletContext<AdminContext>();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [status, setStatus] = useState<{ text: string; isError: boolean } | null>(null);

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setStatus(null);
    try {
      const msg = await adminChangePassword(currentPassword, newPassword);
      setStatus({ text: msg, isError: false });
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setStatus({
        text: err instanceof Error ? err.message : 'Failed to update password',
        isError: true,
      });
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="font-mono text-xs font-semibold text-[#2563EB] uppercase">
          Security Center
        </span>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-3xl">
          Account &amp; Access Security
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#E8E8E3] bg-white p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#2563EB]" />
            <h2 className="text-lg font-semibold text-[#0F172A]">Active Admin Session</h2>
          </div>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-[#E8E8E3] pb-2.5">
              <dt className="text-[#64748B]">Account Owner</dt>
              <dd className="font-medium text-[#0F172A]">{user?.name || 'KEO SOKHENG'}</dd>
            </div>
            <div className="flex justify-between border-b border-[#E8E8E3] pb-2.5">
              <dt className="text-[#64748B]">Email</dt>
              <dd className="font-mono text-xs text-[#0F172A]">{user?.email}</dd>
            </div>
            <div className="flex justify-between border-b border-[#E8E8E3] pb-2.5">
              <dt className="text-[#64748B]">Role</dt>
              <dd className="font-medium text-[#2563EB]">{user?.role || 'Super Admin'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#64748B]">Backend Auth</dt>
              <dd className="inline-flex items-center gap-1 font-mono text-xs text-emerald-600">
                <CheckCircle2 className="h-3.5 w-3.5" /> Go Bearer Session Active
              </dd>
            </div>
          </dl>
        </div>

        <form
          onSubmit={handleChangePassword}
          className="rounded-2xl border border-[#E8E8E3] bg-white p-6"
        >
          <div className="mb-4 flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-[#2563EB]" />
            <h2 className="text-lg font-semibold text-[#0F172A]">Update CMS Password</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">
                Current Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-xl border border-[#E8E8E3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">
                New Password (min 8 chars)
              </label>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-[#E8E8E3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
              />
            </div>

            <button
              type="submit"
              className="cursor-pointer rounded-full bg-[#2563EB] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8]"
            >
              Update Password
            </button>

            {status && (
              <p
                className={`text-sm ${status.isError ? 'text-rose-600' : 'text-emerald-600'}`}
                aria-live="polite"
              >
                {status.text}
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
