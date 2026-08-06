"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { LayoutDashboard, CreditCard, LogOut, Moon, Sun, UserCircle, Menu, X, BarChart3, Users, Briefcase, ShieldAlert, Home } from 'lucide-react';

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

  if (loading || !user) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-dark)', color: 'var(--text-secondary)' }}>
        Loading Dashboard...
      </div>
    );
  }

  const isActive = (path: string) => pathname === path;
  const closeSidebar = () => setIsSidebarOpen(false);

  const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || '').split(',').map(e => e.trim());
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
      {/* Mobile Overlay */}
      <div 
        className={`sidebar-overlay ${isSidebarOpen ? 'open' : ''}`}
        onClick={closeSidebar}
      />

      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div style={{ padding: '1.5rem 1.5rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <img src="/pickygraph.png" alt="Pickygraph Logo" className="logo-img" style={{ height: '42px', width: 'auto' }} />
          <button onClick={closeSidebar} className="mobile-menu-btn" style={{ padding: '0.25rem' }}>
            <X size={22} />
          </button>
        </div>

        <nav style={{ flex: 1, padding: '0.5rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.35rem', overflowY: 'auto' }}>
          <Link 
            id="tour-nav-project"
            href="/dashboard" 
            onClick={closeSidebar}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', borderRadius: '0.75rem', 
              backgroundColor: isActive('/dashboard') ? 'var(--bg-elevated)' : 'transparent', 
              color: isActive('/dashboard') ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: isActive('/dashboard') ? 700 : 500,
              textDecoration: 'none' 
            }}
          >
            <LayoutDashboard size={20} /> Project Saya
          </Link>
          <Link 
            href="/dashboard/analytic" 
            onClick={closeSidebar}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', borderRadius: '0.75rem', 
              backgroundColor: isActive('/dashboard/analytic') ? 'var(--bg-elevated)' : 'transparent', 
              color: isActive('/dashboard/analytic') ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: isActive('/dashboard/analytic') ? 700 : 500,
              textDecoration: 'none' 
            }}
          >
            <BarChart3 size={20} /> Analitik
          </Link>
          <Link 
            href="/dashboard/clients" 
            onClick={closeSidebar}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', borderRadius: '0.75rem', 
              backgroundColor: isActive('/dashboard/clients') ? 'var(--bg-elevated)' : 'transparent', 
              color: isActive('/dashboard/clients') ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: isActive('/dashboard/clients') ? 700 : 500,
              textDecoration: 'none' 
            }}
          >
            <Users size={20} /> Pengelola Klien
          </Link>
          <Link 
            id="tour-nav-upgrade"
            href="/dashboard/upgrade" 
            onClick={closeSidebar}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', borderRadius: '0.75rem', 
              backgroundColor: isActive('/dashboard/upgrade') ? 'var(--bg-elevated)' : 'transparent', 
              color: isActive('/dashboard/upgrade') ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: isActive('/dashboard/upgrade') ? 700 : 500,
              textDecoration: 'none' 
            }}
          >
            <CreditCard size={20} /> Upgrade Akun
          </Link>
          <Link 
            href="/dashboard/profile" 
            onClick={closeSidebar}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', borderRadius: '0.75rem', 
              backgroundColor: isActive('/dashboard/profile') ? 'var(--bg-elevated)' : 'transparent', 
              color: isActive('/dashboard/profile') ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: isActive('/dashboard/profile') ? 700 : 500,
              textDecoration: 'none' 
            }}
          >
            <UserCircle size={20} /> Profil Akun
          </Link>
          <Link 
            id="tour-nav-enterprise"
            href="/dashboard/enterprise" 
            onClick={closeSidebar}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', borderRadius: '0.75rem', 
              backgroundColor: isActive('/dashboard/enterprise') ? 'var(--bg-elevated)' : 'transparent', 
              color: isActive('/dashboard/enterprise') ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: isActive('/dashboard/enterprise') ? 700 : 500,
              textDecoration: 'none' 
            }}
          >
            <Briefcase size={20} /> Enterprise
          </Link>
          {isAdmin && (
            <Link 
              href="/dashboard/admin" 
              onClick={closeSidebar}
              style={{ 
                display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', borderRadius: '0.75rem', 
                backgroundColor: isActive('/dashboard/admin') ? 'var(--primary)' : 'transparent', 
                color: isActive('/dashboard/admin') ? '#fff' : '#f59e0b', 
                textDecoration: 'none', 
                fontWeight: 700, 
                border: isActive('/dashboard/admin') ? 'none' : '1px solid rgba(245, 158, 11, 0.3)',
                marginTop: '0.5rem'
              }}
            >
              <ShieldAlert size={20} /> Panel Admin
            </Link>
          )}
        </nav>

        <div id="tour-sidebar-profile" style={{ padding: '1.25rem 1rem', borderTop: '1px solid var(--border)' }}>
          <div style={{ marginBottom: '0.75rem', padding: '0 0.5rem' }}>
            <p style={{ fontSize: '0.875rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.fullName}</p>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.25rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary)', backgroundColor: 'rgba(44, 176, 212, 0.12)', padding: '0.15rem 0.5rem', borderRadius: '0.5rem', border: '1px solid rgba(44, 176, 212, 0.2)' }}>
                {getPackageName()}
              </span>
            </div>
          </div>
          <Link 
            href="/" 
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0.75rem', borderRadius: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.875rem' }}
          >
            <Home size={18} /> Beranda
          </Link>
          <button 
            onClick={logout}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0.75rem', borderRadius: '0.5rem', color: '#ef4444', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.875rem' }}
          >
            <LogOut size={18} /> Log out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        <header style={{ 
          height: '65px', 
          borderBottom: '1px solid var(--border)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          padding: '0 1rem', 
          backgroundColor: 'var(--bg-card)',
          position: 'sticky',
          top: 0,
          zIndex: 40,
          gap: '0.5rem'
        }}>
          {/* Left section: Hamburger button + Brand Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0, flex: '1 1 auto' }}>
            <button 
              className="mobile-menu-btn" 
              onClick={() => setIsSidebarOpen(true)}
              style={{ 
                padding: '0.4rem', 
                borderRadius: '0.5rem', 
                backgroundColor: 'var(--bg-elevated)', 
                border: '1px solid var(--border)',
                flexShrink: 0 
              }}
              title="Buka Menu Navigasi"
            >
              <Menu size={20} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0, overflow: 'hidden' }}>
              <span style={{ 
                fontSize: '0.9rem', 
                fontWeight: 700, 
                color: 'var(--text-primary)', 
                whiteSpace: 'nowrap', 
                overflow: 'hidden', 
                textOverflow: 'ellipsis' 
              }}>
                Pickygraph <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }} className="workspace-subtext">Workspace</span>
              </span>
            </div>
          </div>

          {/* Right section: Tier Status Pill + Theme Switcher */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexShrink: 0 }}>
            <span style={{ 
              fontSize: '0.75rem', 
              fontWeight: 700, 
              color: 'var(--primary)', 
              backgroundColor: 'rgba(44, 176, 212, 0.12)', 
              padding: '0.3rem 0.65rem', 
              borderRadius: '2rem', 
              border: '1px solid rgba(44, 176, 212, 0.3)',
              whiteSpace: 'nowrap',
              letterSpacing: '0.01em'
            }}>
              {getPackageName()}
            </span>

            <button 
              onClick={toggleTheme} 
              style={{ 
                color: 'var(--text-primary)', 
                backgroundColor: 'var(--bg-elevated)', 
                border: '1px solid var(--border)', 
                cursor: 'pointer', 
                width: '36px', 
                height: '36px', 
                borderRadius: '50%', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                flexShrink: 0,
                transition: 'all 0.2s ease',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
              title={theme === 'dark' ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
            >
              {theme === 'dark' ? <Sun size={18} color="#f59e0b" /> : <Moon size={18} color="var(--primary)" />}
            </button>
          </div>
        </header>
        
        <div className="dashboard-content-padding" style={{ flex: 1, padding: '2rem', overflowY: 'auto', minHeight: 'calc(100vh - 65px)', maxWidth: '100%', overflowX: 'hidden' }}>
          {children}
        </div>
      </main>
    </div>
  );
}
