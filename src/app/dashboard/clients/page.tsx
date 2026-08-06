"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { FolderHeart, Phone, Link as LinkIcon, Calendar, Loader2 } from 'lucide-react';

export default function ClientsPage() {
  const { token } = useAuth();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await fetch('/api/user/projects', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) {
          setProjects(data.projects || []);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchProjects();
  }, [token]);

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><Loader2 className="animate-spin" /></div>;
  }

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Pengelola Klien</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Daftar klien dari proyek-proyek Anda beserta detail kontaknya.</p>
      </div>

      {projects.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', borderRadius: '1rem' }}>
          <p style={{ color: 'var(--text-secondary)' }}>Belum ada klien (Anda belum membuat proyek apa pun).</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {projects.map(p => (
            <div key={p.id} className="glass-panel" style={{ padding: '1.5rem', borderRadius: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
                <div style={{ padding: '0.75rem', backgroundColor: 'rgba(44, 176, 212, 0.1)', borderRadius: '0.75rem', color: 'var(--primary)' }}>
                  <FolderHeart size={24} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.125rem', marginBottom: '0.25rem' }}>{p.client_name || 'Tanpa Nama'}</h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Proyek: {p.title}</p>
                </div>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)' }}>
                  <Calendar size={16} /> 
                  <span>{new Date(p.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)' }}>
                  <Phone size={16} /> 
                  {p.client_phone ? (
                    <a href={`https://wa.me/${p.client_phone.replace(/\D/g, '').replace(/^0/, '62')}`} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>
                      {p.client_phone}
                    </a>
                  ) : (
                    <span>Tidak ada nomor HP</span>
                  )}
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)' }}>
                  <LinkIcon size={16} /> 
                  <a href={`https://drive.google.com/drive/folders/${p.drive_folder_id}`} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', textDecoration: 'underline', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>
                    Folder Drive
                  </a>
                </div>
                
                {p.client_password && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)' }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                    <span>Password: <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{p.client_password}</span></span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
