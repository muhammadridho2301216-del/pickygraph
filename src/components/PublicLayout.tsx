"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Moon, Sun, Menu, X, Share2, MessageCircle, Globe, Mail } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useModal } from '../context/ModalContext';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const { showAlert } = useModal();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Pickygraph',
          text: 'Platform Pilihan #1 Fotografer Indonesia',
          url: window.location.origin,
        });
      } catch (err) {
        console.log('User cancelled share');
      }
    } else {
      navigator.clipboard.writeText(window.location.origin);
      showAlert('Tersalin', 'Link berhasil disalin ke clipboard!', 'success');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', width: '100vw', maxWidth: '100%', overflowX: 'hidden' }}>
      <header style={{ width: '100%', padding: '1rem 2rem', borderBottom: '1px solid var(--border)', backgroundColor: mounted ? (theme === 'dark' ? 'rgba(4, 11, 16, 0.8)' : 'rgba(255, 255, 255, 0.8)') : 'rgba(4, 11, 16, 0.8)', backdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>

          <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-start' }}>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
              <img src="/pickygraph.png" alt="Galeri Klien Fotografer - Aplikasi Seleksi Foto - Client Proofing Web" className="logo-img" style={{ height: '48px', width: 'auto', filter: mounted && theme === 'light' ? 'invert(1) hue-rotate(180deg)' : 'none' }} />
            </Link>
          </div>

          <nav className="desktop-menu" style={{ display: 'flex', gap: '2rem', alignItems: 'center', justifyContent: 'center' }}>
            <Link href="/#features" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500 }} className="hover-primary">Fitur</Link>
            <Link href="/#how-it-works" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500 }} className="hover-primary">Cara Kerja</Link>
            <Link href="/#pricing" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500 }} className="hover-primary">Harga</Link>
            <Link href="/#faq" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500 }} className="hover-primary">FAQ</Link>
            <Link href="/blog" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500 }} className="hover-primary">Blog</Link>
          </nav>

          <div className="desktop-menu" style={{ flex: 1, display: 'flex', gap: '1rem', alignItems: 'center', justifyContent: 'flex-end' }}>
            <button onClick={toggleTheme} style={{ color: 'var(--text-primary)', display: 'flex', padding: '0.5rem', borderRadius: '50%', backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
              {mounted ? (theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />) : <div style={{ width: 18, height: 18 }}></div>}
            </button>
            <Link href="/login" className="btn-outline" style={{ padding: '0.5rem 1.25rem', fontSize: '0.875rem' }}>Log in</Link>
            <Link href="/register" className="btn-primary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.875rem' }}>Sign up</Link>
          </div>

          <div className="mobile-menu-btn">
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} style={{ color: 'var(--text-primary)' }}>
              {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'hidden', paddingTop: '1rem' }}
              className="mobile-dropdown"
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingBottom: '1rem' }}>
                <Link href="/#features" onClick={() => setIsMobileMenuOpen(false)}>Fitur</Link>
                <Link href="/#how-it-works" onClick={() => setIsMobileMenuOpen(false)}>Cara Kerja</Link>
                <Link href="/#pricing" onClick={() => setIsMobileMenuOpen(false)}>Harga</Link>
                <Link href="/#faq" onClick={() => setIsMobileMenuOpen(false)}>FAQ</Link>
                <Link href="/blog" onClick={() => setIsMobileMenuOpen(false)}>Blog</Link>
                <div style={{ borderTop: '1px solid var(--border)', margin: '0.5rem 0' }}></div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
                  <button onClick={toggleTheme} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                    {mounted ? (theme === 'dark' ? <><Sun size={18} /> Light Mode</> : <><Moon size={18} /> Dark Mode</>) : null}
                  </button>
                </div>
                <Link href="/login" className="btn-outline" style={{ textAlign: 'center' }}>Log in</Link>
                <Link href="/register" className="btn-primary" style={{ textAlign: 'center' }}>Sign up</Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <style>{`
        .desktop-menu { display: flex; }
        .mobile-menu-btn { display: none; }
        .mobile-dropdown { display: none; }
        .hover-primary { transition: color 0.2s; }
        .hover-primary:hover { color: var(--primary) !important; }
        @media (max-width: 860px) {
          .desktop-menu { display: none !important; }
          .mobile-menu-btn { display: block; }
          .mobile-dropdown { display: block; }
        }
      `}</style>

      {/* Main Content Area */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', width: '100%' }}>
        {children}
      </main>

      {/* Footer */}
      <footer style={{ backgroundColor: 'var(--bg-card)', borderTop: '1px solid var(--border)', paddingTop: '5rem', paddingBottom: '2rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '3rem', marginBottom: '4rem' }}>

          <div style={{ gridColumn: '1 / -1', '@media(minWidth: 768px)': { gridColumn: 'span 2' } } as any}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem' }}>
              <img src="/pickygraph.png" alt="Galeri Klien Fotografer - Aplikasi Seleksi Foto - Client Proofing Web" className="logo-img" style={{ height: '48px', width: 'auto', filter: mounted && theme === 'light' ? 'invert(1) hue-rotate(180deg)' : 'none' }} />
            </div>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '2rem', maxWidth: '350px' }}>
              Solusi seleksi foto klien termudah dan teringan. Platform andalan fotografer profesional di Indonesia untuk manajemen gallery bebas hambatan.
            </p>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button onClick={handleShare} style={{ color: 'var(--text-secondary)', padding: '0.5rem', borderRadius: '50%', backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} className="hover-primary"><Share2 size={20} /></button>
              <a href="https://wa.me/6285731021469" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-secondary)', padding: '0.5rem', borderRadius: '50%', backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} className="hover-primary"><MessageCircle size={20} /></a>
              <a href="https://rfxvisual.my.id" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-secondary)', padding: '0.5rem', borderRadius: '50%', backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} className="hover-primary"><Globe size={20} /></a>
              <a href="mailto:email@rfx.web.id" style={{ color: 'var(--text-secondary)', padding: '0.5rem', borderRadius: '50%', backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} className="hover-primary"><Mail size={20} /></a>
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Produk</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <li><Link href="/#features" style={{ color: 'var(--text-secondary)' }} className="hover-primary">Fitur Unggulan</Link></li>
              <li><Link href="/#how-it-works" style={{ color: 'var(--text-secondary)' }} className="hover-primary">Cara Kerja</Link></li>
              <li><Link href="/#pricing" style={{ color: 'var(--text-secondary)' }} className="hover-primary">Harga & Paket</Link></li>
              <li><Link href="/#faq" style={{ color: 'var(--text-secondary)' }} className="hover-primary">FAQ</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Resources</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <li><Link href="/blog" style={{ color: 'var(--text-secondary)' }} className="hover-primary">Blog & Jurnal</Link></li>
              <li><Link href="/docs" style={{ color: 'var(--text-secondary)' }} className="hover-primary">Dokumentasi</Link></li>
              <li><Link href="/community" style={{ color: 'var(--text-secondary)' }} className="hover-primary">Komunitas Fotografer</Link></li>
              <li><Link href="/support" style={{ color: 'var(--text-secondary)' }} className="hover-primary">Bantuan & Support</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Legal</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <li><Link href="/terms" style={{ color: 'var(--text-secondary)' }} className="hover-primary">Terms of Service</Link></li>
              <li><Link href="/privacy" style={{ color: 'var(--text-secondary)' }} className="hover-primary">Privacy Policy</Link></li>
              <li><Link href="/cookies" style={{ color: 'var(--text-secondary)' }} className="hover-primary">Cookie Policy</Link></li>
            </ul>
          </div>

        </div>

        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 2rem 0', borderTop: '1px solid var(--border)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            &copy; {new Date().getFullYear()} Pickygraph by RFX.Visual
          </p>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Seluruh hak cipta dilindungi undang-undang.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
