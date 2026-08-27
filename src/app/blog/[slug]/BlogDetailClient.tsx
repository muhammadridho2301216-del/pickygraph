"use client";

import Link from 'next/link';
import { Camera, ArrowLeft } from 'lucide-react';
import PublicLayout from '../../../components/PublicLayout';

export default function BlogDetailClient({ blog }: { blog: any }) {
  return (
    <PublicLayout>
      <main style={{ flex: 1, padding: '4rem 2rem', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
        <Link href="/blog" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          <ArrowLeft size={20} /> Kembali ke Blog
        </Link>

        <article>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            {new Date(blog.created_at as string).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
          <h1 style={{ fontSize: '3rem', marginBottom: '2rem', lineHeight: 1.2 }}>{blog.title as string}</h1>
          
          {blog.cover_image && (
            <img src={blog.cover_image as string} alt={blog.title as string} style={{ width: '100%', height: 'auto', borderRadius: '1.5rem', marginBottom: '3rem' }} />
          )}

          <div style={{ fontSize: '1.125rem', lineHeight: 1.8, color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>
            {blog.content as string}
          </div>
        </article>
      </main>
    </PublicLayout>
  );
}
