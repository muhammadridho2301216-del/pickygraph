"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Moon, Sun, Menu, X, Share2, MessageCircle, Globe, Mail } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useModal } from '../context/ModalContext';
import BrandMark from './BrandMark';
import BrandLogo from './BrandLogo';

const NAV_LINKS = [
  { href: '/#sistem-kerja', label: 'Cara Kerja' },
  { href: '/#pricing', label: 'Harga' },
  { href: '/blog', label: 'Blog' },
];

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const { showAlert } = useModal();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Favora.pics',
          text: 'Galeri seleksi foto klien untuk fotografer profesional',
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

  const closeMenu = () => setIsMobileMenuOpen(false);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', width: '100vw', maxWidth: '100%', overflowX: 'hidden' }}>
      <header
        className="public-header"
        style={{
          width: '100%',
          padding: '0.65rem clamp(1rem, 4vw, 2rem)',
          backgroundColor: mounted ? (theme === 'dark' ? 'rgba(5, 13, 19, 0.7)' : 'rgba(255, 255, 255, 0.72)') : 'transparent',
          backdropFilter: 'blur(16px) saturate(150%)',
          WebkitBackdropFilter: 'blur(16px) saturate(150%)',
          borderBottom: '1px solid var(--glass-border)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>

          <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-start' }}>
            <Link href="/" aria-label="Favora.pics — beranda" onClick={closeMenu}>
              <BrandLogo size={20} />
            </Link>
          </div>

          <nav className="desktop-menu" aria-label="Navigasi utama">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="hover-primary nav-link">
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="desktop-menu" style={{ flex: 1, display: 'flex', gap: '0.6rem', alignItems: 'center', justifyContent: 'flex-end' }}>
            <button onClick={toggleTheme} aria-label={theme === 'dark' ? 'Mode terang' : 'Mode gelap'} className="icon-btn">
              {mounted ? (theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />) : <span style={{ width: 17, height: 17 }} />}
            </button>
            <Link href="/login" className="btn-outline" style={{ padding: '0.45rem 1rem', minHeight: 38 }}>Log in</Link>
            <Link href="/register" className="btn-primary" style={{ padding: '0.45rem 1rem', minHeight: 38 }}>Sign up</Link>
          </div>

          <div className="mobile-menu-btn">
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} aria-label="Buka menu" className="icon-btn">
              {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              style={{ overflow: 'hidden' }}
              className="mobile-dropdown"
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', paddingTop: '0.75rem' }}>
                {NAV_LINKS.map((link) => (
                  <Link key={link.href} href={link.href} onClick={closeMenu} className="mobile-nav-item">
                    {link.label}
                  </Link>
                ))}
                <div style={{ borderTop: '1px solid var(--glass-border)', margin: '0.5rem 0' }} />
                <button onClick={toggleTheme} className="mobile-nav-item" style={{ textAlign: 'left', color: 'var(--text-secondary)' }}>
                  {mounted && theme === 'dark' ? <><Sun size={17} /> Mode Terang</> : <><Moon size={17} /> Mode Gelap</>}
                </button>
                <Link href="/login" className="btn-outline" onClick={closeMenu}>Log in</Link>
                <Link href="/register" className="btn-primary" onClick={closeMenu}>Sign up</Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <style>{`
        .desktop-menu { display: flex; gap: 1.75rem; align-items: center; }
        .nav-link { color: var(--text-secondary); font-size: 0.875rem; font-weight: 500; }
        .hover-primary { transition: color 0.2s; }
        .hover-primary:hover { color: var(--primary) !important; }
        .icon-btn {
          display: inline-flex; align-items: center; justify-content: center;
          width: 38px; height: 38px; border-radius: 50%;
          background: var(--glass-bg); border: 1px solid var(--glass-border); color: var(--text-primary);
          transition: all 0.2s ease;
        }
        .icon-btn:hover { border-color: var(--border-focus); }
        .mobile-nav-item {
          display: flex; align-items: center; gap: 0.6rem;
          padding: 0.7rem 0.5rem; font-size: 0.95rem; font-weight: 500;
          color: var(--text-primary); border-radius: 0.6rem;
        }
        .mobile-nav-item:hover { background: var(--glass-bg); }
        @media (max-width: 860px) {
          .desktop-menu { display: none !important; }
          .mobile-menu-btn { display: block !important; }
          .mobile-dropdown { display: block; }
        }
      `}</style>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', width: '100%' }}>
        {children}
      </main>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '3.5rem', paddingBottom: '1.5rem' }}>
        <div className="footer-grid">
          <div className="footer-brand-col">
            <BrandMark size={24} />
            <p className="footer-desc">
              Galeri seleksi foto klien yang ringan dan elegan — kirim galeri dari Google Drive Anda, biarkan klien memilih, unduh resolusi asli.
            </p>
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button onClick={handleShare} aria-label="Bagikan" className="icon-btn hover-primary"><Share2 size={18} /></button>
              <a href="https://wa.me/6285731021469" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="icon-btn hover-primary"><MessageCircle size={18} /></a>
              <a href="https://rfxvisual.my.id" target="_blank" rel="noopener noreferrer" aria-label="Website" className="icon-btn hover-primary"><Globe size={18} /></a>
              <a href="mailto:email@rfx.web.id" aria-label="Email" className="icon-btn hover-primary"><Mail size={18} /></a>
            </div>
          </div>

          <div>
            <h4 className="footer-heading">Produk</h4>
            <ul className="footer-list">
              <li><Link href="/#sistem-kerja" className="hover-primary">Cara Kerja</Link></li>
              <li><Link href="/#pricing" className="hover-primary">Harga & Paket</Link></li>
              <li><Link href="/demo" className="hover-primary">Demo Klien</Link></li>
              <li><Link href="/dashboard/upgrade" className="hover-primary">Upgrade Akun</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Resources</h4>
            <ul className="footer-list">
              <li><Link href="/blog" className="hover-primary">Blog & Jurnal</Link></li>
              <li><Link href="/docs" className="hover-primary">Dokumentasi</Link></li>
              <li><Link href="/community" className="hover-primary">Komunitas</Link></li>
              <li><Link href="/support" className="hover-primary">Bantuan & Support</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Legal</h4>
            <ul className="footer-list">
              <li><Link href="/terms" className="hover-primary">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover-primary">Privacy Policy</Link></li>
              <li><Link href="/cookies" className="hover-primary">Cookie Policy</Link></li>
              <li><Link href="/changelog" className="hover-primary">Changelog</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Favora.pics by RFX.Visual</p>
          <p>Seluruh hak cipta dilindungi undang-undang.</p>
        </div>
      </footer>

      <style>{`
        .footer-grid {
          max-width: 1200px; margin: 0 auto; padding: 0 clamp(1rem, 4vw, 2rem) 2.5rem;
          display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 2.25rem;
        }
        .footer-brand-col { grid-column: span 2 / -1; max-width: 360px; }
        .footer-desc { color: var(--text-secondary); line-height: 1.6; margin: 1rem 0 1.5rem; font-size: 0.9rem; }
        .footer-heading { font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 1rem; color: var(--text-secondary); }
        .footer-list { list-style: none; display: flex; flex-direction: column; gap: 0.65rem; font-size: 0.9rem; }
        .footer-list a { color: var(--text-secondary); }
        .footer-bottom {
          max-width: 1200px; margin: 0 auto; padding: 1.25rem clamp(1rem, 4vw, 2rem) 0;
          borderTop: none; border-top: 1px solid var(--glass-border);
          display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.5rem;
        }
        .footer-bottom p { color: var(--text-muted); font-size: 0.8rem; }
        @media (min-width: 861px) { .footer-brand-col { grid-column: span 2; } }
        @media (max-width: 480px) {
          .footer-brand-col { grid-column: span 1 / -1; }
          .footer-bottom { flex-direction: column; align-items: flex-start; }
        }
      `}</style>
    </div>
  );
}
