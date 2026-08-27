import { Metadata } from 'next';
import PublicLayout from '../../components/PublicLayout';

export const metadata: Metadata = {
  title: 'Changelog - Favora.pics',
  description: 'Riwayat pembaruan dan perubahan platform Favora.pics dari versi awal hingga terbaru.',
};

export default function ChangelogPage() {
  return (
    <PublicLayout>
      <div className="page-narrow">
        <h1 style={{ fontSize: '3rem', marginBottom: '0.5rem', fontWeight: 800 }}>Changelog</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '3rem', fontSize: '1rem', lineHeight: 1.6 }}>
          Riwayat lengkap pembaruan, perbaikan, dan evolusi platform — dari <strong style={{ color: 'var(--text-primary)' }}>PickyGraph</strong> hingga <strong style={{ color: 'var(--primary)' }}>Favora.pics</strong>.
        </p>

        {/* ============ VERSION 1.2 ============ */}
        <div className="glass-panel" style={{ marginBottom: '2rem' }}>
          <div style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'rgba(44, 176, 212, 0.12)', color: 'var(--primary)', padding: '0.3rem 0.85rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.04em', border: '1px solid rgba(44, 176, 212, 0.25)' }}>
                LATEST
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--glass-bg)', color: 'var(--text-secondary)', padding: '0.3rem 0.85rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700, border: '1px solid var(--border)' }}>
                REBRANDING
              </span>
            </div>

            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.25rem' }}>
              v1.2.0 — <span style={{ color: 'var(--primary)' }}>Favora.pics</span>
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.75rem' }}>27 Agustus 2026</p>

            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.7 }}>
              Rilis besar! PickyGraph secara resmi berganti identitas menjadi <strong style={{ color: 'var(--primary)' }}>Favora.pics</strong> — nama baru yang lebih segar, profesional, dan mudah diingat. Update ini juga membawa perbaikan besar pada layout dashboard dan kepatuhan hukum di seluruh alur autentikasi.
            </p>

            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>Rebranding & Identitas Baru</h3>
                <ul style={{ listStyle: 'none', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.8 }}>
                  <li>• Rebranding penuh dari PickyGraph → Favora.pics</li>
                  <li>• Logo baru dengan animated SVG + ikon kamera</li>
                  <li>• README.md premium bergaya developer GitHub profile</li>
                  <li>• Favicon dan branding konsisten di seluruh halaman</li>
                </ul>
              </div>

              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>Perbaikan Dashboard Layout</h3>
                <ul style={{ listStyle: 'none', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.8 }}>
                  <li>• Fix crash: konten dashboard bertabrakan dengan sidebar di desktop view</li>
                  <li>• Sidebar diubah menjadi collapsible overlay di semua breakpoint</li>
                  <li>• Hamburger menu sekarang selalu tampil, bukan hanya di mobile</li>
                  <li>• Definisi <code style={{ backgroundColor: 'var(--glass-bg)', padding: '0.1rem 0.4rem', borderRadius: '0.3rem', fontSize: '0.82rem' }}>dashboard-content-padding</code> untuk desktop & mobile</li>
                </ul>
              </div>

              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>Kepatuhan Hukum</h3>
                <ul style={{ listStyle: 'none', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.8 }}>
                  <li>• Checkbox wajib Terms of Service & Privacy Policy di halaman Registrasi</li>
                  <li>• Checkbox wajib Terms of Service & Privacy Policy di halaman Login</li>
                  <li>• Checkbox wajib Terms of Service & Privacy Policy di halaman Pembayaran</li>
                  <li>• Tombol submit dinonaktifkan sampai user mencentang persetujuan</li>
                </ul>
              </div>

              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>Halaman Baru</h3>
                <ul style={{ listStyle: 'none', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.8 }}>
                  <li>• Halaman Changelog — riwayat lengkap pembaruan platform</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* ============ VERSION 1.1 ============ */}
        <div className="glass-panel" style={{ marginBottom: '2rem' }}>
          <div style={{ padding: '2rem' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.25rem' }}>
              v1.1.0 — <span style={{ color: 'var(--primary)' }}>PickyGraph Pro</span>
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.75rem' }}>Juni 2026</p>

            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.7 }}>
              Rilis fitur-fitur premium dan sistem pembayaran otomatis. PickyGraph berevolusi dari MVP menjadi platform siap produksi dengan dukungan berlangganan, payment gateway terintegrasi, dan CMS blog.
            </p>

            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>Sistem Pembayaran & Langganan</h3>
                <ul style={{ listStyle: 'none', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.8 }}>
                  <li>• Integrasi Pakasir Payment Gateway (QRIS Dinamis + Virtual Account)</li>
                  <li>• Paket Medium (10 project, Rp 25.000/2 bulan) dan Premium (20 project, Rp 50.000/2 bulan)</li>
                  <li>• Auto-polling status pembayaran real-time dengan progress bar animasi</li>
                  <li>• Webhook callback dari Pakasir untuk konfirmasi pembayaran instan</li>
                  <li>• Halaman Invoice dan riwayat pembayaran</li>
                </ul>
              </div>

              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>CMS & Konten</h3>
                <ul style={{ listStyle: 'none', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.8 }}>
                  <li>• Halaman Blog dengan editor WYSIWYG (React Quill)</li>
                  <li>• Halaman Dokumentasi dengan interactive tutorial (Driver.js)</li>
                  <li>• Halaman Komunitas untuk para fotografer</li>
                  <li>• Admin panel untuk manage blogs, docs, users, dan receipt</li>
                </ul>
              </div>

              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>Dashboard & Analytics</h3>
                <ul style={{ listStyle: 'none', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.8 }}>
                  <li>• Halaman Analitik — statistik view dan download per galeri</li>
                  <li>• Halaman Klien — daftar klien yang sudah mengakses galeri</li>
                  <li>• Halaman Enterprise — custom domain, logo, dan branding studio</li>
                  <li>• Halaman Profile — avatar crop, update studio info</li>
                </ul>
              </div>

              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>Legal Pages</h3>
                <ul style={{ listStyle: 'none', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.8 }}>
                  <li>• Halaman Terms of Service</li>
                  <li>• Halaman Privacy Policy</li>
                  <li>• Halaman Cookie Policy</li>
                  <li>• Halaman Support & Bantuan</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* ============ VERSION 1.0 ============ */}
        <div className="glass-panel" style={{ marginBottom: '2rem' }}>
          <div style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--glass-bg)', color: 'var(--text-secondary)', padding: '0.3rem 0.85rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700, border: '1px solid var(--border)' }}>
                INITIAL RELEASE
              </span>
            </div>

            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.25rem' }}>
              v1.0.0 — <span style={{ color: 'var(--primary)' }}>PickyGraph</span>
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.75rem' }}>Mei 2026</p>

            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.7 }}>
              Rilis pertama platform PickyGraph — fondasi utama sebagai platform galeri foto seleksi klien untuk fotografer profesional. Dibangun dari nol dengan Next.js, React 19, dan Turso database.
            </p>

            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>Fondasi Platform</h3>
                <ul style={{ listStyle: 'none', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.8 }}>
                  <li>• Next.js App Router + TypeScript sebagai fondasi framework</li>
                  <li>• Custom CSS design system dengan glassmorphism tokens (tanpa Tailwind)</li>
                  <li>• Turso / libSQL sebagai database layer edge-compatible</li>
                  <li>• Deploy-ready di Vercel</li>
                </ul>
              </div>

              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>Autentikasi & Keamanan</h3>
                <ul style={{ listStyle: 'none', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.8 }}>
                  <li>• Registrasi akun studio dengan email + password (bcrypt hashing)</li>
                  <li>• Login dengan JWT token authentication</li>
                  <li>• Google OAuth 2.0 (Sign in with Google)</li>
                  <li>• OTP email verification via Nodemailer</li>
                  <li>• Google reCAPTCHA v2 bot protection</li>
                  <li>• Forgot password / reset password flow</li>
                </ul>
              </div>

              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>Galeri Klien</h3>
                <ul style={{ listStyle: 'none', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.8 }}>
                  <li>• Galeri publik berbasis slug URL unik</li>
                  <li>• PIN-protected access untuk privasi klien</li>
                  <li>• Masonry grid layout untuk tampilan foto responsif</li>
                  <li>• Integrasi Google Drive — foto diambil langsung dari cloud</li>
                  <li>• Fitur seleksi foto oleh klien (pick favorites)</li>
                  <li>• Download resolusi asli — bulk ZIP atau satu per satu</li>
                </ul>
              </div>

              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>UI & UX</h3>
                <ul style={{ listStyle: 'none', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.8 }}>
                  <li>• Dark mode & light mode toggle</li>
                  <li>• Framer Motion micro-animations pada seluruh halaman</li>
                  <li>• Mobile-first responsive design</li>
                  <li>• Landing page dengan hero section dan intro video</li>
                  <li>• Dashboard sederhana untuk manajemen project (2 project gratis)</li>
                  <li>• QR Code generator untuk link galeri klien</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline footer */}
        <div style={{ textAlign: 'center', padding: '2rem 0 1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--text-muted)', display: 'inline-block' }} />
              v1.0
            </span>
            <span style={{ color: 'var(--border)' }}>→</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--text-secondary)', display: 'inline-block' }} />
              v1.1
            </span>
            <span style={{ color: 'var(--border)' }}>→</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--primary)', display: 'inline-block' }} />
              v1.2
            </span>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
