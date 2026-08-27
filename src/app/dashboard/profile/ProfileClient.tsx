"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Loader2, ShieldCheck, CheckCircle, User, Calendar, FolderKanban, Lock, KeyRound, Save, FileText } from 'lucide-react';

export default function ProfileClient() {
  const { user, token, refreshUser } = useAuth();
  
  const [formData, setFormData] = useState({
    fullName: '',
    studioName: '',
    phoneNumber: ''
  });
  
  const [analytic, setAnalytic] = useState<any>(null);
  const [latestPayment, setLatestPayment] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Password reset states
  const [pwStep, setPwStep] = useState<0 | 1 | 2>(0);
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        studioName: user.studioName || '',
        phoneNumber: user.phoneNumber || ''
      });
    }
  }, [user]);

  useEffect(() => {
    if (token) {
      fetch('/api/user/analytic', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.json())
        .then(data => setAnalytic(data))
        .catch(console.error);

      fetch('/api/user/latest-payment', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.json())
        .then(data => { if (data.payment) setLatestPayment(data.payment); })
        .catch(console.error);
    }
  }, [token]);

  const validatePassword = (pw: string) => {
    if (pw.length < 8) return "Password harus minimal 8 karakter.";
    if (!/[A-Z]/.test(pw)) return "Password harus mengandung minimal 1 huruf kapital.";
    if (!/[0-9]/.test(pw)) return "Password harus mengandung minimal 1 angka.";
    return null;
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          full_name: formData.fullName,
          studio_name: formData.studioName,
          phone_number: formData.phoneNumber
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update profile');
      
      setMessage(data.message);
      await refreshUser();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestPasswordOtp = async () => {
    setPwError('');
    setPwSuccess('');
    setPwLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user?.email })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send OTP');
      
      setPwStep(1);
      setPwSuccess('Kode OTP telah dikirimkan ke email Anda.');
    } catch (err: any) {
      setPwError(err.message);
    } finally {
      setPwLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');

    const err = validatePassword(newPassword);
    if (err) {
      setPwError(err);
      return;
    }

    setPwLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user?.email, code: otp, new_password: newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update password');
      
      setPwStep(2);
      setPwSuccess('Kata sandi berhasil diperbarui.');
      setOtp('');
      setNewPassword('');
    } catch (err: any) {
      setPwError(err.message);
    } finally {
      setPwLoading(false);
    }
  };

  if (!user) return null;

  const initialLetter = (user.fullName || user.email || 'P')[0].toUpperCase();

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto' }}>
      {/* Profile Avatar Banner */}
      <div className="glass-panel" style={{ padding: '2rem 1.75rem', borderRadius: '1.25rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--accent))', color: '#040b10', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 800, flexShrink: 0, boxShadow: '0 6px 20px rgba(44,176,212,0.3)' }}>
          {initialLetter}
        </div>
        <div style={{ flex: 1, minWidth: '220px' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.2rem' }}>{user.fullName}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{user.email}</p>
          {user.studioName && (
            <span style={{ display: 'inline-block', marginTop: '0.5rem', fontSize: '0.8rem', fontWeight: 600, color: 'var(--primary)', backgroundColor: 'rgba(44, 176, 212, 0.1)', padding: '0.2rem 0.6rem', borderRadius: '0.5rem', border: '1px solid var(--border)' }}>
              Studio: {user.studioName}
            </span>
          )}
        </div>
      </div>

      {/* Status Langganan Card */}
      <div className="glass-panel animate-fade-in" style={{ padding: '1.75rem', borderRadius: '1.25rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.25rem' }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={22} color="var(--primary)" /> Status Langganan Akun
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Paket Aktif: <strong style={{ color: 'var(--text-primary)' }}>
              {(() => {
                const limit = user.projectLimit || 2;
                const isActive = user.unlimitedUntil && new Date(user.unlimitedUntil) > new Date();
                if (!isActive) return 'Gratis';
                if (limit >= 999999) return 'Studio Partner';
                if (limit >= 20) return 'Premium';
                if (limit >= 10) return 'Medium';
                return 'Gratis';
              })()}
            </strong>
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {latestPayment && (
            <a href={`/dashboard/invoice?id=${latestPayment.id}`} className="btn-outline" style={{ padding: '0.6rem 1.25rem', fontSize: '0.85rem' }}>
              <FileText size={16} /> Cetak Invoice
            </a>
          )}
          {(!user.unlimitedUntil || new Date(user.unlimitedUntil) <= new Date() || user.projectLimit < 999999) && (
            <a href="/dashboard/upgrade" className="btn-primary" style={{ padding: '0.6rem 1.25rem', fontSize: '0.85rem' }}>
              Upgrade Sekarang
            </a>
          )}
        </div>
      </div>

      {/* Detail Akun Grid */}
      <div className="glass-panel" style={{ padding: '1.75rem', borderRadius: '1.25rem', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>Statistik Akun</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
          <div style={{ backgroundColor: 'var(--bg-dark)', padding: '1rem 1.25rem', borderRadius: '0.75rem', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Calendar size={28} color="var(--primary)" />
            <div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Tanggal Bergabung</p>
              <p style={{ fontSize: '1rem', fontWeight: 700, marginTop: '0.1rem' }}>
                {user.createdAt ? new Date(user.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}
              </p>
            </div>
          </div>
          <div style={{ backgroundColor: 'var(--bg-dark)', padding: '1rem 1.25rem', borderRadius: '0.75rem', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <FolderKanban size={28} color="var(--primary)" />
            <div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Project Aktif</p>
              <p style={{ fontSize: '1rem', fontWeight: 700, marginTop: '0.1rem' }}>
                {analytic ? `${analytic.total_projects} Project` : <Loader2 size={16} className="animate-spin" />}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Form Informasi Pribadi */}
      <div className="glass-panel" style={{ padding: '1.75rem', borderRadius: '1.25rem', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>Informasi Pribadi</h2>
        
        {error && <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.25rem', fontSize: '0.85rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>{error}</div>}
        {message && <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.25rem', fontSize: '0.85rem', border: '1px solid rgba(16, 185, 129, 0.2)' }}>{message}</div>}

        <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>Email (Read-Only)</label>
            <input type="email" disabled value={user.email} className="form-input" style={{ backgroundColor: 'var(--bg-dark)', color: 'var(--text-muted)', cursor: 'not-allowed' }} />
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.2rem', color: 'var(--text-secondary)' }}>Nama Lengkap *</label>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Hanya dapat diubah 1x dalam 30 hari.</p>
              <input required value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} className="form-input" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>Nama Studio</label>
              <input value={formData.studioName} onChange={e => setFormData({...formData, studioName: e.target.value})} placeholder="Misal: RFX Studio" className="form-input" />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>No. WhatsApp / HP</label>
            <input type="tel" value={formData.phoneNumber} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} placeholder="0857..." className="form-input" />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <Loader2 className="animate-spin" size={18} /> : <><Save size={18} /> Simpan Perubahan</>}
            </button>
          </div>
        </form>
      </div>

      {/* Form Keamanan Akun */}
      <div className="glass-panel" style={{ padding: '1.75rem', borderRadius: '1.25rem', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <KeyRound size={20} color="var(--primary)" /> Keamanan Akun & Password
        </h2>
        
        {pwError && <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.25rem', fontSize: '0.85rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>{pwError}</div>}
        {pwSuccess && <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.25rem', fontSize: '0.85rem', border: '1px solid rgba(16, 185, 129, 0.2)' }}>{pwSuccess}</div>}

        {pwStep === 0 && (
          <div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem', fontSize: '0.9rem', lineHeight: 1.6 }}>
              Untuk mengubah kata sandi, kami perlu memverifikasi identitas Anda dengan mengirimkan kode OTP ke email terdaftar Anda (<strong>{user.email}</strong>).
            </p>
            <button onClick={handleRequestPasswordOtp} disabled={pwLoading} className="btn-outline">
              {pwLoading ? <Loader2 className="animate-spin" size={18} /> : <><KeyRound size={16} /> Kirim OTP Ganti Password</>}
            </button>
          </div>
        )}

        {pwStep === 1 && (
          <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '420px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>Kode OTP dari Email</label>
              <input required value={otp} onChange={e => setOtp(e.target.value)} placeholder="123456" className="form-input" style={{ letterSpacing: '3px', fontSize: '1.25rem', fontWeight: 800, textAlign: 'center' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.2rem', color: 'var(--text-secondary)' }}>Password Baru *</label>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Minimal 8 karakter, 1 huruf kapital, dan 1 angka.</p>
              <input type="password" required value={newPassword} onChange={e => setNewPassword(e.target.value)} className="form-input" />
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
              <button type="button" onClick={() => setPwStep(0)} className="btn-outline" style={{ flex: 1 }}>Batal</button>
              <button type="submit" className="btn-primary" disabled={pwLoading} style={{ flex: 1 }}>
                {pwLoading ? <Loader2 className="animate-spin" size={18} /> : 'Ubah Password'}
              </button>
            </div>
          </form>
        )}

        {pwStep === 2 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981', fontWeight: 600, fontSize: '0.9rem' }}>
            <CheckCircle size={20} /> Kata sandi telah berhasil diperbarui.
            <button onClick={() => setPwStep(0)} style={{ marginLeft: '1rem', background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' }}>Ubah lagi?</button>
          </div>
        )}
      </div>
    </div>
  );
}
