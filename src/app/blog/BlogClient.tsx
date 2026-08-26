"use client";

import Link from 'next/link';
import { Camera, ArrowRight } from 'lucide-react';
import PublicLayout from '../../components/PublicLayout';

export default function BlogClient({ initialBlogs }: { initialBlogs: any[] }) {
  return (
    <PublicLayout>
      <main style={{ flex: 1, padding: '4rem 2rem', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>Jurnal Favora.pics</h1>
          <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)' }}>Tips, trik, dan update terbaru seputar fotografi & manajemen klien.</p>
        </div>

        {initialBlogs.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '4rem' }}>Belum ada artikel.</div>
        ) : (
          <div className="masonry-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
            {initialBlogs.map(blog => (
              <Link href={`/blog/${blog.slug}`} key={blog.id as string} className="glass-panel" style={{ display: 'block', borderRadius: '1.5rem', overflow: 'hidden', transition: 'transform 0.3s' }}>
                {blog.cover_image && (
                  <div style={{ width: '100%', height: '200px', backgroundColor: 'var(--bg-elevated)', backgroundImage: `url(${blog.cover_image})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
                )}
                <div style={{ padding: 'clamp(1.1rem, 3.5vw, 2rem)' }}>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                    {new Date(blog.created_at as string).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                  <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', lineHeight: 1.4 }}>{blog.title as string}</h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                    Baca selengkapnya <ArrowRight size={16} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </PublicLayout>
  );
}
