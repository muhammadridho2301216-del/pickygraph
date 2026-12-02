"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Camera, Loader2, ArrowLeft } from 'lucide-react';
import Turnstile from '../../components/Turnstile';
import BrandLogo from '../../components/BrandLogo';

export default function RegisterClient() {
  const [formData, setFormData] = useState({ fullName: '', studioName: '', email: '', password: '', phone: '' });
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const router = useRouter();
  const { token, loading: authLoading } = require('../../context/AuthContext').useAuth();

  React.useEffect(() => {
    if (!authLoading && token) {
      router.replace('/dashboard');
    }
  }, [token, authLoading, router]);

  // Bila Turnstile belum dikonfigurasi (site key kosong), captcha dianggap
  // tidak berlaku — server pun melewati verifikasi bila secret belum diset.
  React.useEffect(() => {
    if (!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) {
      setCaptchaToken('turnstile-not-configured');
    }
  }, []);

  const validatePassword = (pw: string) => {
    if (pw.length < 8) return "Password harus minimal 8 karakter.";
    if (!/[A-Z]/.test(pw)) return "Password harus mengandung minimal 1 huruf kapital.";
    if (!/[0-9]/.test(pw)) return "Password harus mengandung minimal 1 angka.";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const pwError = validatePassword(formData.password);
    if (pwError) {
      setError(pwError);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          full_name: formData.fullName,
          studio_name: formData.studioName,
          email: formData.email,
          password: formData.password,
          phone_number: formData.phone,
          captchaToken
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');

      if (data.requiresVerification) {
        localStorage.setItem('favora_verify_email', formData.email);
        router.push('/verify-email');
      } else {
        router.push('/login');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <Link href="/" className="auth-back">
        <ArrowLeft size={16} /> Kembali ke Beranda
      </Link>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-panel auth-card auth-card-lg">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link href="/" aria-label="Favora.pics — beranda" style={{ display: 'inline-flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <BrandLogo size={26} speed={1.7} />
          </Link>
          <h1 style={{ fontSize: '1.5rem' }}>Buat Akun Studio</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Mulai dengan 2 project gratis</p>
        </div>

        {error && <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.5rem', fontSize: '0.875rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-grid-2">
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Nama Lengkap *</label>
              <input required value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.75rem', backgroundColor: 'var(--bg-dark)', border: '1px solid var(--border)', color: 'var(--text-primary)', outline: 'none' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Nama Studio</label>
              <input value={formData.studioName} onChange={e => setFormData({...formData, studioName: e.target.value})} style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.75rem', backgroundColor: 'var(--bg-dark)', border: '1px solid var(--border)', color: 'var(--text-primary)', outline: 'none' }} />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>No. WhatsApp / HP</label>
            <input required type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="0812..." style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.75rem', backgroundColor: 'var(--bg-dark)', border: '1px solid var(--border)', color: 'var(--text-primary)', outline: 'none' }} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Email *</label>
            <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.75rem', backgroundColor: 'var(--bg-dark)', border: '1px solid var(--border)', color: 'var(--text-primary)', outline: 'none' }} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>Password *</label>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Minimal 8 karakter, 1 huruf kapital, dan 1 angka.</p>
            <input type="password" required value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.75rem', backgroundColor: 'var(--bg-dark)', border: '1px solid var(--border)', color: 'var(--text-primary)', outline: 'none' }} />
          </div>

          <div className="recaptcha-wrap" style={{ marginTop: '0.5rem' }}>
            <Turnstile onVerify={(token) => setCaptchaToken(token)} />
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginTop: '0.5rem' }}>
            <input 
              type="checkbox" 
              id="terms" 
              required
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              style={{ marginTop: '0.2rem', cursor: 'pointer', width: '16px', height: '16px' }}
            />
            <label htmlFor="terms" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              Saya telah membaca dan menyetujui <Link href="/terms" target="_blank" style={{ color: 'var(--text-primary)', textDecoration: 'underline' }}>Syarat & Ketentuan</Link> serta <Link href="/privacy" target="_blank" style={{ color: 'var(--text-primary)', textDecoration: 'underline' }}>Kebijakan Privasi</Link>.
            </label>
          </div>

          <button type="submit" className="btn-primary" disabled={loading || !captchaToken || !acceptedTerms} style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'center' }}>
            {loading ? <Loader2 className="animate-spin" /> : 'Sign up'}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', margin: '2rem 0' }}>
           <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border)' }} />
           <span style={{ padding: '0 1rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>ATAU</span>
           <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border)' }} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <a href="/api/auth/google" style={{ display: 'block', width: '100%', textDecoration: 'none' }}>
            <button type="button" className="btn-outline" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', padding: '0.75rem', borderRadius: '0.75rem', fontWeight: 600, border: '1px solid var(--border)' }}>
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Daftar dengan Google
            </button>
          </a>
        </div>

        <p style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Sudah punya akun? <Link href="/login" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Log in</Link>
        </p>
      </motion.div>
    </div>
  );
}
