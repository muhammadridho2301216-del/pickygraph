import { Metadata } from 'next';
import PublicLayout from '../../../components/PublicLayout';
import { getDbClient } from '../../../lib/db';
import Link from 'next/link';

export const revalidate = 60;

export default async function DocDetailPage({ params }: { params: { id: string } }) {
  const client = getDbClient();
  let doc = null;
  try {
    const res = await client.execute({
      sql: 'SELECT * FROM pg_docs WHERE id = ? LIMIT 1',
      args: [params.id]
    });
    if (res.rows.length > 0) doc = res.rows[0];
  } catch (e) {}

  if (!doc) {
    return (
      <PublicLayout>
        <div style={{ padding: '6rem 2rem', textAlign: 'center' }}>
          <h1>Dokumen tidak ditemukan</h1>
          <Link href="/docs" style={{ color: 'var(--primary)', marginTop: '1rem', display: 'inline-block' }}>Kembali ke Panduan</Link>
        </div>
      </PublicLayout>
    );
  }

  // Extract Youtube ID
  let ytId = '';
  if (doc.youtube_link) {
    const m = (doc.youtube_link as string).match(/(?:v=|youtu\.be\/)([^&?]+)/);
    if (m && m[1]) ytId = m[1];
  }

  return (
    <PublicLayout>
      <div style={{ padding: '6rem 2rem', maxWidth: '800px', margin: '0 auto', width: '100%', minHeight: '60vh' }}>
        <Link href="/docs" style={{ color: 'var(--text-secondary)', display: 'inline-block', marginBottom: '2rem', textDecoration: 'none' }}>&larr; Kembali ke Panduan</Link>
        
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem', fontWeight: 800 }}>{doc.title as string}</h1>
        {doc.subtitle && <p style={{ color: 'var(--text-secondary)', fontSize: '1.25rem', marginBottom: '2rem' }}>{doc.subtitle as string}</p>}
        
        {ytId && (
          <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', marginBottom: '3rem', borderRadius: '1rem', background: '#000' }}>
            <iframe 
              src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0`}
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
              frameBorder="0"
              allow="autoplay; encrypted-media"
            />
          </div>
        )}
        
        {!ytId && doc.cover_url && (
          <img src={doc.cover_url as string} alt={doc.title as string} style={{ width: '100%', borderRadius: '1rem', marginBottom: '3rem' }} />
        )}

        {/* Global Styles for Quill Content */}
        <style dangerouslySetInnerHTML={{__html: `
          .ql-content img { max-width: 100%; border-radius: 0.5rem; margin: 1rem 0; }
          .ql-content h1, .ql-content h2, .ql-content h3 { margin-top: 2rem; margin-bottom: 1rem; color: var(--text-primary); }
          .ql-content p { color: var(--text-secondary); line-height: 1.8; margin-bottom: 1rem; }
          .ql-content a { color: var(--primary); text-decoration: underline; }
          .ql-content ul, .ql-content ol { color: var(--text-secondary); margin-left: 2rem; margin-bottom: 1rem; }
        `}} />

        <div className="ql-content" dangerouslySetInnerHTML={{ __html: doc.content as string }} />
      </div>
    </PublicLayout>
  );
}
