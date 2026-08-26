import { Metadata } from 'next';
import PublicLayout from '../../components/PublicLayout';
import { getDbClient } from '../../lib/db';
import Link from 'next/link';
import InteractiveTutorial from './InteractiveTutorial';

export const metadata: Metadata = {
  title: 'Dokumentasi & Panduan | Favora.pics',
};

export const revalidate = 60; // 1 minute

export default async function DocsPage() {
  const client = getDbClient();
  let docs = [];
  try {
    const res = await client.execute('SELECT id, title, subtitle, cover_url, created_at FROM pg_docs ORDER BY created_at DESC');
    docs = res.rows as any[];
  } catch (e) {}

  return (
    <PublicLayout>
      <div style={{ padding: '6rem 2rem', maxWidth: '1000px', margin: '0 auto', width: '100%', minHeight: '60vh' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1.5rem', fontWeight: 800, textAlign: 'center' }}>Pusat Bantuan & Panduan</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', marginBottom: '4rem', textAlign: 'center' }}>Pelajari cara menggunakan fitur Favora.pics untuk mengoptimalkan alur kerja fotografi Anda.</p>
        
        <InteractiveTutorial />

        <div style={{ marginTop: '4rem', marginBottom: '2rem' }}>
           <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>Artikel Bantuan Tambahan</h2>
           <p style={{ color: 'var(--text-secondary)' }}>Panduan teks untuk pertanyaan spesifik.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
          {docs.map(doc => (
            <Link href={`/docs/${doc.id}`} key={doc.id} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="glass-panel" style={{ height: '100%', borderRadius: '1rem', overflow: 'hidden', border: '1px solid var(--border)', transition: 'all 0.3s' }}>
                {doc.cover_url && (
                  <img src={doc.cover_url} alt={doc.title} style={{ width: '100%', height: '160px', objectFit: 'cover' }} />
                )}
                <div style={{ padding: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{doc.title}</h3>
                  {doc.subtitle && <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{doc.subtitle}</p>}
                </div>
              </div>
            </Link>
          ))}
          {docs.length === 0 && (
            <p style={{ color: 'var(--text-secondary)', gridColumn: '1 / -1' }}>Belum ada dokumentasi tersedia.</p>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
