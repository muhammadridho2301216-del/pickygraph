import { Metadata } from 'next';
import PublicLayout from '../../components/PublicLayout';
import { getDbClient } from '../../lib/db';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Blog & Artikel | Favora.pics',
};

export const revalidate = 60;

export default async function BlogPage() {
  const client = getDbClient();
  let blogs = [];
  try {
    const res = await client.execute('SELECT id, title, subtitle, cover_url, created_at FROM pg_blogs ORDER BY created_at DESC');
    blogs = res.rows as any[];
  } catch (e) {}

  return (
    <PublicLayout>
      <div style={{ padding: '6rem 2rem', maxWidth: '1000px', margin: '0 auto', width: '100%', minHeight: '60vh' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1.5rem', fontWeight: 800 }}>Blog & Artikel</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', marginBottom: '3rem' }}>Tips, trik, dan update terbaru seputar fotografi & manajemen klien.</p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
          {blogs.map(blog => (
            <Link href={`/blog/${blog.id}`} key={blog.id} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="glass-panel" style={{ height: '100%', borderRadius: '1rem', overflow: 'hidden', border: '1px solid var(--border)', transition: 'all 0.3s' }}>
                {blog.cover_url && (
                  <img src={blog.cover_url} alt={blog.title} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
                )}
                <div style={{ padding: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{blog.title}</h3>
                  {blog.subtitle && <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1rem' }}>{blog.subtitle}</p>}
                  <span style={{ fontSize: '0.75rem', color: 'var(--primary)' }}>{new Date(blog.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </Link>
          ))}
          {blogs.length === 0 && (
            <p style={{ color: 'var(--text-secondary)', gridColumn: '1 / -1' }}>Belum ada artikel.</p>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
