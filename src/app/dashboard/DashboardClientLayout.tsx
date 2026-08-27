"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  LayoutDashboard, CreditCard, LogOut, Moon, Sun, UserCircle,
  Menu, X, BarChart3, Users, Briefcase, ShieldAlert, Home,
} from 'lucide-react';
import BrandMark from '../../components/BrandMark';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Project Saya', icon: LayoutDashboard, id: 'tour-nav-project' },
  { href: '/dashboard/analytic', label: 'Analitik', icon: BarChart3 },
  { href: '/dashboard/clients', label: 'Pengelola Klien', icon: Users },
  { href: '/dashboard/upgrade', label: 'Upgrade Akun', icon: CreditCard, id: 'tour-nav-upgrade' },
  { href: '/dashboard/profile', label: 'Profil Akun', icon: UserCircle },
  { href: '/dashboard/enterprise', label: 'Enterprise', icon: Briefcase, id: 'tour-nav-enterprise' },
];

export default function DashboardClientLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  if (loading || !user) {
    return (
      <div className="dash-loading">
        <BrandMark size={20} />
        <span>Memuat workspace…</span>
      </div>
    );
  }

  const isActive = (path: string) =>
    path === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(path);

  const pageLabel =
    NAV_ITEMS.find((n) =>
      n.href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(n.href)
    )?.label ??
    (pathname.startsWith('/dashboard/admin')
      ? 'Panel Admin'
      : pathname.startsWith('/dashboard/invoice')
        ? 'Invoice'
        : pathname.startsWith('/dashboard/receipt')
          ? 'Struk Pembayaran'
          : 'Workspace');

  const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || '').split(',').map((e) => e.trim());
  const isAdmin = adminEmails.includes(user.email);

  const getPackageName = () => {
    const limit = user.projectLimit || 2;
    const isSubscriptionActive = user.unlimitedUntil && new Date(user.unlimitedUntil) > new Date();
    if (!isSubscriptionActive) return 'Gratis';
    if (limit >= 999999) return 'Studio Partner';
    if (limit >= 20) return 'Premium';
    if (limit >= 10) return 'Medium';
    return 'Gratis';
  };

  return (
    <div className="dashboard-container">
      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay ${isSidebarOpen ? 'open' : ''}`}
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-top">
          <Link href="/dashboard" onClick={() => setIsSidebarOpen(false)} aria-label="Favora.pics">
            <BrandMark size={19} />
          </Link>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="mobile-menu-btn sidebar-close"
            aria-label="Tutup menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ href, label, icon: Icon, id }) => (
            <Link
              key={href}
              id={id}
              href={href}
              onClick={() => setIsSidebarOpen(false)}
              className={`sidebar-link ${isActive(href) ? 'active' : ''}`}
            >
              <Icon size={18} strokeWidth={isActive(href) ? 2.4 : 1.9} />
              {label}
            </Link>
          ))}

          {isAdmin && (
            <Link
              href="/dashboard/admin"
              onClick={() => setIsSidebarOpen(false)}
              className={`sidebar-link sidebar-admin ${isActive('/dashboard/admin') ? 'active' : ''}`}
            >
              <ShieldAlert size={18} />
              Panel Admin
            </Link>
          )}
        </nav>

        <div id="tour-sidebar-profile" className="sidebar-footer">
          <div className="sidebar-user">
            <p className="sidebar-user-name">{user.fullName}</p>
            <span className="tier-chip">{getPackageName()}</span>
          </div>
          <Link href="/" className="sidebar-mini-link">
            <Home size={16} /> Beranda
          </Link>
          <button onClick={logout} className="sidebar-mini-link danger">
            <LogOut size={16} /> Log out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div className="dash-header-left">
            <button
              className="mobile-menu-btn dash-burger"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Buka menu navigasi"
              title="Buka Menu Navigasi"
            >
              <Menu size={19} />
            </button>
            <span className="dash-title">{pageLabel}</span>
          </div>

          <div className="dash-header-right">
            <span className="tier-chip">{getPackageName()}</span>
            <button
              onClick={toggleTheme}
              className="theme-toggle-btn"
              title={theme === 'dark' ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
              aria-label="Ganti tema"
            >
              {theme === 'dark' ? <Sun size={16} color="#f59e0b" /> : <Moon size={16} color="var(--primary)" />}
            </button>
          </div>
        </header>

        <div className="dashboard-content-padding">{children}</div>
      </main>
    </div>
  );
}
