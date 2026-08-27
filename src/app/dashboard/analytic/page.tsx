"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { BarChart3, Users, Image as ImageIcon, Loader2 } from 'lucide-react';

export default function AnalyticPage() {
  const { token, refreshUser } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    refreshUser();
    const fetchAnalytic = async () => {
      try {
        const res = await fetch('/api/user/analytic', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const d = await res.json();
          setData(d);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchAnalytic();
  }, [token]);

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><Loader2 className="animate-spin" /></div>;
  }

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Analitik</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Ringkasan performa akun Favora.pics Anda.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
        <div className="glass-panel" style={{ padding: 'clamp(1.1rem, 3.5vw, 2rem)', borderRadius: '1rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ padding: '1rem', backgroundColor: 'rgba(44, 176, 212, 0.1)', borderRadius: '1rem', color: 'var(--primary)' }}>
            <BarChart3 size={32} />
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Total Proyek</p>
            <h3 style={{ fontSize: '2rem' }}>{data?.total_projects || 0}</h3>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: 'clamp(1.1rem, 3.5vw, 2rem)', borderRadius: '1rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ padding: '1rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: '1rem', color: '#10b981' }}>
            <Users size={32} />
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Total Klien</p>
            <h3 style={{ fontSize: '2rem' }}>{data?.total_clients || 0}</h3>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: 'clamp(1.1rem, 3.5vw, 2rem)', borderRadius: '1rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ padding: '1rem', backgroundColor: 'rgba(245, 158, 11, 0.1)', borderRadius: '1rem', color: '#f59e0b' }}>
            <ImageIcon size={32} />
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Total Foto Dipilih</p>
            <h3 style={{ fontSize: '2rem' }}>{data?.total_photos || 0}</h3>
          </div>
        </div>
      </div>
    </div>
  );
}
