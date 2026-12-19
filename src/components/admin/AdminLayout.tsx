import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Building2,
  ExternalLink,
  FileEdit,
  Inbox,
  LogOut,
  Menu,
  PencilRuler,
  ShieldCheck,
  X,
} from 'lucide-react';
import { CondotelLogo } from '../Logo';
import {
  adminFetchInbox,
  adminLogout,
  getStoredAdminUser,
  verifyAdminSession,
} from '../../services/api';
import type { AdminUser } from '../../types';

const NAV_ITEMS = [
  { to: '/admin/studio', label: 'Visual Studio', icon: PencilRuler },
  { to: '/admin/properties', label: 'Properties', icon: Building2 },
  { to: '/admin/content', label: 'Content Studio', icon: FileEdit },
  { to: '/admin/inbox', label: 'Inbox', icon: Inbox },
  { to: '/admin/security', label: 'Security', icon: ShieldCheck },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const [user, setUser] = useState<AdminUser | null>(getStoredAdminUser());
  const [checking, setChecking] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    verifyAdminSession().then((verified) => {
      if (!mounted) return;
      if (!verified) {
        navigate('/admin/login', { replace: true });
        return;
      }
      setUser(verified);
      setChecking(false);
      adminFetchInbox()
        .then((data) => {
          if (mounted) {
            setUnreadCount(data.inquiries.filter((i) => !i.read).length);
          }
        })
        .catch(() => {});
    });
    return () => {
      mounted = false;
    };
  }, [navigate]);

  async function handleLogout() {
    await adminLogout();
    navigate('/admin/login', { replace: true });
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAF8]">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#2563EB] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#0F172A]">
      {/* Portfolio-Style Glassmorphic Top Header */}
      <header className="glass sticky top-0 z-40 border-b border-[#E8E8E3]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link to="/admin/properties" className="inline-flex items-center gap-2.5">
              <CondotelLogo />
            </Link>
            <span className="hidden rounded-full bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[0.68rem] font-semibold text-[#2563EB] uppercase sm:inline-block">
              CMS Studio
            </span>
          </div>

          <nav className="hidden items-center gap-1 rounded-full border border-[#E8E8E3] bg-white/80 p-1 md:flex">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#0F172A] text-white shadow-sm'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
                {to === '/admin/inbox' && unreadCount > 0 && (
                  <span className="rounded-full bg-[#2563EB] px-1.5 py-0.5 font-mono text-[0.68rem] leading-none text-white">
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              target="_blank"
              className="hidden items-center gap-1.5 rounded-full border border-[#E8E8E3] bg-white px-3.5 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] sm:inline-flex"
            >
              <span>Live Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E8E8E3] bg-white px-3.5 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E8E8E3] bg-white md:hidden"
              aria-label="Toggle CMS menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Bar */}
        {mobileOpen && (
          <div className="border-t border-[#E8E8E3] bg-white px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium ${
                      isActive ? 'bg-[#0F172A] text-white' : 'text-[#334155]'
                    }`
                  }
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {label}
                  </span>
                  {to === '/admin/inbox' && unreadCount > 0 && (
                    <span className="rounded-full bg-[#2563EB] px-2 py-0.5 font-mono text-xs text-white">
                      {unreadCount}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main CMS Workspace */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Outlet context={{ user, refreshUnread: setUnreadCount }} />
      </main>
    </div>
  );
}
