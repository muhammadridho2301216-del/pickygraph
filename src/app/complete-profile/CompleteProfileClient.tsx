"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface Props {
  initialName: string;
  email: string;
  tempToken: string;
}

export default function CompleteProfileClient({ initialName, email, tempToken }: Props) {
  const [formData, setFormData] = useState({ fullName: initialName, studioName: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const auth = useAuth(); // Needed to load token into context if needed, but we can just reload

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/complete-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          full_name: formData.fullName,
          studio_name: formData.studioName,
          phone_number: formData.phone,
          tempToken
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to complete profile');

      // Force reload or redirect to auth-success to save the token properly
      window.location.href = `/auth-success?token=${data.token}`;
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', backgroundColor: 'var(--bg-dark)' }}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '3rem 2rem', borderRadius: '1.5rem', border: '1px solid var(--border)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <img src="/pickygraph.png" alt="Pickygraph Logo" style={{ height: '48px', width: 'auto', marginBottom: '1rem' }} />
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Lengkapi Profil Anda</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Anda login sebagai <strong>{email}</strong></p>
        </div>

        {error && <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.5rem', fontSize: '0.875rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Nama Lengkap *</label>
              <input required value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.75rem', backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-primary)', outline: 'none' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Nama Studio</label>
              <input value={formData.studioName} onChange={e => setFormData({...formData, studioName: e.target.value})} style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.75rem', backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-primary)', outline: 'none' }} />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>No. WhatsApp / HP</label>
            <input required type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="0812..." style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.75rem', backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-primary)', outline: 'none' }} />
          </div>

          <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center' }}>
            {loading ? <Loader2 className="animate-spin" /> : 'Selesai & Masuk Dashboard'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
