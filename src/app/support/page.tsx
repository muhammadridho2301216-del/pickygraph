import { Metadata } from 'next';
import PublicLayout from '../../components/PublicLayout';

export const metadata: Metadata = {
  title: 'Bantuan & Support - Pickygraph',
};

export default function SupportPage() {
  return (
    <PublicLayout>
      <div style={{ padding: '6rem 2rem', maxWidth: '800px', margin: '0 auto', width: '100%', minHeight: '60vh' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1.5rem', fontWeight: 800 }}>Bantuan & Support</h1>
        <div className="glass-panel" style={{ padding: '3rem', borderRadius: '1.5rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Hubungi Tim Kami</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', marginBottom: '2rem', lineHeight: 1.6 }}>
            Jika Anda mengalami kendala teknis, pertanyaan seputar pembayaran, atau saran pengembangan fitur, tim kami siap membantu Anda kapan saja.
          </p>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <strong style={{ minWidth: '100px' }}>Email:</strong>
              <a href="mailto:email@rfx.web.id" style={{ color: 'var(--primary)' }}>email@rfx.web.id</a>
            </li>
            <li style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <strong style={{ minWidth: '100px' }}>WhatsApp:</strong>
              <a href="https://wa.me/6285731021469" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>+62 857-3102-1469</a>
            </li>
          </ul>
        </div>
      </div>
    </PublicLayout>
  );
}
