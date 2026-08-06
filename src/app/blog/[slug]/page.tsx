import { Metadata } from 'next';
import PublicLayout from '../../../components/PublicLayout';
import { getDbClient } from '../../../lib/db';
import Link from 'next/link';

export const revalidate = 60;

export default async function BlogDetailPage({ params }: { params: { slug: string } }) {
  const client = getDbClient();
  let blog = null;
  try {
    const res = await client.execute({
      sql: 'SELECT * FROM pg_blogs WHERE id = ? LIMIT 1',
      args: [params.slug]
    });
    if (res.rows.length > 0) blog = res.rows[0];
  } catch (e) {}

  if (!blog) {
    return (
      <PublicLayout>
        <div style={{ padding: '6rem 2rem', textAlign: 'center' }}>
          <h1>Artikel tidak ditemukan</h1>
          <Link href="/blog" style={{ color: 'var(--primary)', marginTop: '1rem', display: 'inline-block' }}>Kembali ke Blog</Link>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div style={{ padding: '6rem 2rem', maxWidth: '800px', margin: '0 auto', width: '100%', minHeight: '60vh' }}>
        <Link href="/blog" style={{ color: 'var(--text-secondary)', display: 'inline-block', marginBottom: '2rem', textDecoration: 'none' }}>&larr; Kembali ke Blog</Link>
        
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem', fontWeight: 800 }}>{blog.title as string}</h1>
        {blog.subtitle && <p style={{ color: 'var(--text-secondary)', fontSize: '1.25rem', marginBottom: '2rem' }}>{blog.subtitle as string}</p>}
        <p style={{ color: 'var(--primary)', marginBottom: '2rem', fontWeight: 'bold' }}>{new Date(blog.created_at as string).toLocaleDateString()}</p>
        
        {blog.cover_url && (
          <img src={blog.cover_url as string} alt={blog.title as string} style={{ width: '100%', borderRadius: '1rem', marginBottom: '3rem' }} />
        )}

        <style dangerouslySetInnerHTML={{__html: `
          .ql-content img { max-width: 100%; border-radius: 0.5rem; margin: 1rem 0; }
          .ql-content h1, .ql-content h2, .ql-content h3 { margin-top: 2rem; margin-bottom: 1rem; color: var(--text-primary); }
          .ql-content p { color: var(--text-secondary); line-height: 1.8; margin-bottom: 1rem; }
          .ql-content a { color: var(--primary); text-decoration: underline; }
          .ql-content ul, .ql-content ol { color: var(--text-secondary); margin-left: 2rem; margin-bottom: 1rem; }
        `}} />

        <div className="ql-content" dangerouslySetInnerHTML={{ __html: blog.content as string }} />
      </div>
    </PublicLayout>
  );
}
