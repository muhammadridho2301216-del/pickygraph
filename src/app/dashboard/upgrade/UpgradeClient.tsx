"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { useModal } from '../../../context/ModalContext';
import { CheckCircle, ShieldCheck, Loader2, QrCode, CreditCard, FileText, ArrowRight } from 'lucide-react';
import QRCode from 'qrcode';

type PaymentMethod = 'qris';

const METHODS: { id: PaymentMethod; label: string; icon: React.ReactNode }[] = [
  { id: 'qris', label: 'QRIS Dinamis', icon: <QrCode size={18} /> },
];

export default function UpgradeClient() {
  const { user, token, refreshUser } = useAuth();
  const { showAlert } = useModal();

  const [selectedPackage, setSelectedPackage] = useState<'medium' | 'premium' | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('qris');
  const [isCreating, setIsCreating] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingStepText, setLoadingStepText] = useState('Membuat Order ID...');

  // Payment state
  const [paymentData, setPaymentData] = useState<any>(null);
  const [latestPayment, setLatestPayment] = useState<any>(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'waiting' | 'verifying' | 'completed'>('idle');
  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [trialInfo, setTrialInfo] = useState<{ eligible: boolean; trialUsedAt: string | null } | null>(null);
  const [isActivatingTrial, setIsActivatingTrial] = useState(false);

  const getStatusText = () => {
    const limit = user?.projectLimit || 2;
    const isActive = user?.unlimitedUntil && new Date(user.unlimitedUntil) > new Date();

    if (!isActive) return <strong>Gratis</strong>;
    if (limit >= 999999) return <strong style={{ color: '#10b981' }}>Studio Partner</strong>;
    if (limit >= 20) return <strong style={{ color: '#10b981' }}>Premium</strong>;
    if (limit >= 10) return <strong style={{ color: '#10b981' }}>Medium</strong>;
    return <strong>Gratis</strong>;
  };

  // Cleanup polling & fetch latest completed payment
  useEffect(() => {
    if (token) {
      fetch('/api/user/latest-payment', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data.payment) setLatestPayment(data.payment);
        })
        .catch(err => console.error(err));
      fetch('/api/user/trial', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data && typeof data.eligible === 'boolean') {
            setTrialInfo({ eligible: data.eligible, trialUsedAt: data.trialUsedAt || null });
          }
        })
        .catch(err => console.error(err));
    }
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [token]);

  const handleCreatePayment = async () => {
    if (!selectedPackage || !token) return;
    setIsCreating(true);
    setLoadingProgress(10);
    setLoadingStepText('Memulai pembuatan transaksi...');

    // Progress bar ticker simulation
    let currentProgress = 10;
    const progressInterval = setInterval(() => {
      currentProgress += Math.floor(Math.random() * 12) + 8;
      if (currentProgress >= 90) {
        currentProgress = 90;
        setLoadingStepText('Menyiapkan kode QRIS...');
      } else if (currentProgress >= 65) {
        setLoadingStepText('Menggenerasi kode QRIS dinamis...');
      } else if (currentProgress >= 35) {
        setLoadingStepText('Membuat order pembayaran...');
      }
      setLoadingProgress(currentProgress);
    }, 220);

    try {
      const res = await fetch('/api/user/upgrade', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          package: selectedPackage,
          method: selectedMethod
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal membuat transaksi');

      // Finish progress animation to 100%
      clearInterval(progressInterval);
      setLoadingProgress(100);
      setLoadingStepText('Berhasil! Menampilkan instruksi pembayaran...');

      // Small delay for user satisfaction of 100%
      await new Promise(r => setTimeout(r, 450));

      setPaymentData(data.payment);
      setPaymentStatus('waiting');

      // Render QR dari string QRIS dinamis yang dibuat server
      if (data.payment.qris_string) {
        try {
          const url = await QRCode.toDataURL(data.payment.qris_string, { width: 280, margin: 2 });
          setQrDataUrl(url);
        } catch {
          setQrDataUrl(`https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(data.payment.qris_string)}`);
        }
      }

      // Start polling for payment status
      startPolling(data.payment.order_id);

    } catch (e: any) {
      clearInterval(progressInterval);
      showAlert('Gagal', e.message, 'error');
    } finally {
      setIsCreating(false);
      setLoadingProgress(0);
    }
  };

  const startPolling = (orderId: string) => {
    if (pollingRef.current) clearInterval(pollingRef.current);

    pollingRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/user/payment-status?order_id=${orderId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();

        if (data.status === 'completed') {
          setPaymentStatus('completed');
          if (pollingRef.current) clearInterval(pollingRef.current);
          await refreshUser();
        } else if (data.status === 'verifying') {
          setPaymentStatus('verifying');
        } else if (data.status === 'rejected') {
          if (pollingRef.current) clearInterval(pollingRef.current);
          showAlert('Pembayaran Ditolak', 'Pembayaran Anda tidak lolos verifikasi admin. Silakan hubungi admin bila Anda merasa sudah membayar.', 'error');
          handleReset();
        }
      } catch (e) {
        console.error('[Polling Error]', e);
      }
    }, 5000);
  };

  const handleConfirmPaid = async () => {
    if (!paymentData?.order_id || !token) return;
    setIsConfirming(true);
    try {
      const res = await fetch('/api/user/payment-confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ order_id: paymentData.order_id })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengirim konfirmasi');
      setPaymentStatus('verifying');
      showAlert('Terkirim', 'Konfirmasi pembayaran terkirim. Admin akan memverifikasi pembayaran Anda, lalu paket otomatis aktif.', 'success');
    } catch (e: any) {
      showAlert('Gagal', e.message, 'error');
    } finally {
      setIsConfirming(false);
    }
  };

  const handleActivateTrial = async () => {
    if (!token) return;
    setIsActivatingTrial(true);
    try {
      const res = await fetch('/api/user/trial', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengaktifkan trial');
      setTrialInfo({ eligible: false, trialUsedAt: new Date().toISOString() });
      await refreshUser();
      showAlert('Trial Aktif', 'Free trial paket Medium Anda aktif selama 7 hari. Selamat mencoba!', 'success');
    } catch (e: any) {
      showAlert('Gagal', e.message, 'error');
    } finally {
      setIsActivatingTrial(false);
    }
  };

  const handleReset = () => {
    if (pollingRef.current) clearInterval(pollingRef.current);
    setPaymentData(null);
    setQrDataUrl('');
    setPaymentStatus('idle');
    setSelectedPackage(null);
  };

  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', paddingBottom: '4rem' }}>
      {/* Header Banner */}
      <div style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'rgba(44, 176, 212, 0.1)', padding: '0.35rem 1rem', borderRadius: '2rem', border: '1px solid var(--border)', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600, marginBottom: '0.75rem' }}>
          Pilih Paket Sesuai Kebutuhan Studio Anda
        </div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>Upgrade Paket Favora.pics</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>Status saat ini: {getStatusText()}</p>
      </div>

      {/* Active Subscription Card with Invoice Link */}
      {user?.unlimitedUntil && new Date(user.unlimitedUntil) > new Date() && latestPayment && (
        <div className="glass-panel-elevated animate-fade-in" style={{ padding: '1.75rem 2rem', borderRadius: '1.25rem', marginBottom: '2.5rem', border: '1px solid var(--primary)', background: 'linear-gradient(135deg, rgba(44,176,212,0.12), rgba(15,34,48,0.85))', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#10b981', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.35rem' }}>
              <CheckCircle size={16} /> LANGGANAN AKTIF
            </div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '0.2rem', color: 'var(--text-primary)' }}>
              Paket {latestPayment.package === 'medium' ? 'Medium' : latestPayment.package === 'premium' ? 'Premium' : latestPayment.package}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: 0 }}>
              Metode: <strong style={{ color: 'var(--text-primary)', textTransform: 'uppercase' }}>{(latestPayment.payment_method || '-').replace(/_/g, ' ')}</strong> — Masa Aktif s/d <strong>{new Date(user.unlimitedUntil).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' })}</strong>
            </p>
          </div>
          <a
            href={`/dashboard/invoice?id=${latestPayment.id}`}
            className="btn-primary"
            style={{ padding: '0.75rem 1.5rem', fontSize: '0.875rem', textDecoration: 'none' }}
          >
            <FileText size={16} /> Lihat & Cetak Invoice
          </a>
        </div>
      )}

      {/* Top Tier Enterprise Notice */}
      {(user?.projectLimit as number) >= 999999 ? (
        <div className="glass-panel" style={{ padding: '3.5rem 2rem', textAlign: 'center', borderRadius: '1.5rem', marginBottom: '3rem' }}>
          <ShieldCheck size={56} color="var(--primary)" style={{ margin: '0 auto 1.25rem' }} />
          <h2 style={{ fontSize: '1.75rem', marginBottom: '0.75rem', color: 'var(--text-primary)' }}>Selamat! Anda berada di tier tertinggi.</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>Akun Anda sudah memiliki status Studio Partner / Enterprise dengan layanan <strong>Full Support & Custom Domain</strong>.</p>
        </div>
      ) : paymentStatus === 'completed' ? (
        /* Payment Success Screen */
        <div className="glass-panel animate-fade-in" style={{ padding: '3.5rem 2rem', textAlign: 'center', borderRadius: '1.5rem', border: '1px solid #10b981', backgroundColor: 'rgba(10, 22, 32, 0.9)' }}>
          <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
            <CheckCircle size={40} color="#10b981" />
          </div>
          <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem', color: '#10b981' }}>Pembayaran Berhasil!</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '2rem' }}>
            Akun Anda telah di-upgrade ke paket <strong>{paymentData?.package === 'medium' ? 'Medium' : 'Premium'}</strong> via pembayaran QRIS.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href={`/dashboard/invoice?id=${paymentData?.id}`} className="btn-primary" style={{ padding: '0.875rem 2rem' }}>
              <FileText size={18} /> Lihat & Cetak Invoice
            </a>
            <a href="/dashboard" className="btn-outline" style={{ padding: '0.875rem 2rem' }}>
              Ke Dashboard <ArrowRight size={18} />
            </a>
          </div>
        </div>
      ) : paymentStatus === 'waiting' || paymentStatus === 'verifying' ? (
        /* Waiting for Payment Screen */
        <div className="glass-panel animate-fade-in" style={{ padding: '2.5rem 1.5rem', borderRadius: '1.5rem', textAlign: 'center', border: '1px solid var(--primary)' }}>
          <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Menunggu Pembayaran</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '0.25rem', fontSize: '1rem' }}>
            Paket <strong>{paymentData?.package === 'medium' ? 'Medium' : 'Premium'}</strong> — {METHODS.find(m => m.id === selectedMethod)?.label}
          </p>
          <p style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '2rem' }}>
            Rp {paymentData?.amount?.toLocaleString('id-ID')}
          </p>

          <div style={{ marginBottom: '2rem' }}>
            <div style={{ background: '#ffffff', padding: '1rem', display: 'inline-block', borderRadius: '1rem', boxShadow: '0 8px 30px rgba(0,0,0,0.3)', maxWidth: '100%' }}>
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="QRIS" style={{ width: '100%', maxWidth: '260px', height: 'auto', display: 'block', margin: '0 auto' }} />
              ) : (
                <div style={{ width: 260, height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af' }}>
                  <Loader2 className="animate-spin" size={32} />
                </div>
              )}
            </div>
            <p style={{ color: 'var(--text-secondary)', marginTop: '1rem', fontSize: '0.85rem' }}>
              Scan QR code di atas menggunakan e-wallet (GoPay, OVO, Dana, ShopeePay) atau Mobile Banking.
            </p>
            {paymentData?.unique_code ? (
              <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontSize: '0.85rem' }}>
                Nominal sudah termasuk kode unik <strong style={{ color: 'var(--text-primary)' }}>{paymentData.unique_code}</strong> — bayar <strong style={{ color: 'var(--text-primary)' }}>persis</strong> sesuai nominal di atas agar mudah diverifikasi admin.
              </p>
            ) : null}
          </div>

          {paymentStatus === 'verifying' ? (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', backgroundColor: 'rgba(44, 176, 212, 0.1)', padding: '0.5rem 1rem', borderRadius: '2rem', marginBottom: '1.5rem' }}>
              <Loader2 className="animate-spin" size={16} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Pembayaran sedang diverifikasi admin. Paket aktif otomatis setelah terverifikasi.</span>
            </div>
          ) : (
            <div style={{ marginBottom: '1.5rem' }}>
              <button onClick={handleConfirmPaid} disabled={isConfirming} className="btn-primary" style={{ padding: '0.875rem 2rem' }}>
                {isConfirming ? <><Loader2 className="animate-spin" size={18} /> Mengirim...</> : <><CheckCircle size={18} /> Saya Sudah Bayar</>}
              </button>
            </div>
          )}

          <div>
            <button onClick={handleReset} className="btn-outline" style={{ fontSize: '0.85rem', padding: '0.5rem 1.5rem' }}>
              Batalkan & Pilih Ulang
            </button>
          </div>
        </div>
      ) : (
        /* Package Selection Grid */
        <>
          {/* Free Trial Card */}
          {trialInfo?.eligible && (
            <div className="glass-panel animate-fade-in" style={{ padding: '1.75rem 2rem', borderRadius: '1.25rem', marginBottom: '2.5rem', border: '1px solid var(--primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.25rem', color: 'var(--text-primary)' }}>Free Trial — Paket Medium 7 Hari</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
                  Coba semua fitur Medium (10 project aktif) gratis selama 7 hari. Sekali per akun, tanpa pembayaran.
                </p>
              </div>
              <button onClick={handleActivateTrial} disabled={isActivatingTrial} className="btn-primary" style={{ padding: '0.75rem 1.5rem', fontSize: '0.875rem' }}>
                {isActivatingTrial ? <><Loader2 className="animate-spin" size={16} /> Mengaktifkan...</> : 'Aktifkan Free Trial'}
              </button>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
            {/* Medium Plan */}
            {(!user?.projectLimit || user.projectLimit < 10) && (
              <div
                className={`glass-panel ${selectedPackage === 'medium' ? 'glass-panel-elevated' : ''}`}
                style={{
                  padding: '2rem 1.75rem',
                  borderRadius: '1.25rem',
                  border: selectedPackage === 'medium' ? '2px solid var(--primary)' : '1px solid var(--border)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
                onClick={() => setSelectedPackage('medium')}
              >
                <div>
                  <h3 style={{ fontSize: '1.35rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Medium</h3>
                  <div style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '1.5rem', color: 'var(--text-primary)', lineHeight: 1.1 }}>
                    Rp 25k<br />
                    <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)' }}>/ 2 bulan</span>
                  </div>
                  <ul style={{ listStyle: 'none', marginBottom: '2rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    <li style={{ marginBottom: '0.75rem', display: 'flex', gap: '0.5rem', color: 'var(--text-primary)' }}>
                      <CheckCircle size={18} color="var(--primary)" /> <strong>10 Project Aktif</strong>
                    </li>
                    <li style={{ marginBottom: '0.75rem', display: 'flex', gap: '0.5rem', color: 'var(--text-primary)' }}>
                      <CheckCircle size={18} color="var(--primary)" /> <strong>300 Foto / Galeri</strong>
                    </li>
                    <li style={{ marginBottom: '0.75rem', display: 'flex', gap: '0.5rem', color: 'var(--text-primary)' }}>
                      <CheckCircle size={18} color="var(--primary)" /> <strong>GDrive Integration</strong>
                    </li>
                  </ul>
                </div>
                <button className={selectedPackage === 'medium' ? 'btn-primary' : 'btn-outline'} style={{ width: '100%' }}>
                  {selectedPackage === 'medium' ? 'Dipilih' : 'Pilih Medium'}
                </button>
              </div>
            )}

            {/* Premium Plan */}
            {(!user?.projectLimit || user.projectLimit < 20) && (
              <div
                className="glass-panel-elevated"
                style={{
                  padding: '2rem 1.75rem',
                  borderRadius: '1.25rem',
                  background: 'linear-gradient(145deg, rgba(44,176,212,0.15), rgba(15,34,48,0.9))',
                  border: selectedPackage === 'premium' ? '2px solid var(--primary)' : '1px solid var(--primary)',
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 8px 32px rgba(44, 176, 212, 0.2)'
                }}
                onClick={() => setSelectedPackage('premium')}
              >
                <div style={{ position: 'absolute', top: 0, right: 0, background: 'var(--primary)', color: '#040b10', fontSize: '0.7rem', padding: '0.25rem 0.85rem', borderBottomLeftRadius: '0.75rem', fontWeight: 800 }}>
                  REKOMENDASI
                </div>
                <div>
                  <h3 style={{ fontSize: '1.35rem', marginBottom: '0.5rem', color: 'var(--primary)' }}>Premium</h3>
                  <div style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '1.5rem', color: 'var(--text-primary)', lineHeight: 1.1 }}>
                    Rp 50k<br />
                    <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)' }}>/ 2 bulan</span>
                  </div>
                  <ul style={{ listStyle: 'none', marginBottom: '2rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    <li style={{ marginBottom: '0.75rem', display: 'flex', gap: '0.5rem', color: 'var(--text-primary)' }}>
                      <CheckCircle size={18} color="var(--primary)" /> <strong>20 Project Aktif</strong>
                    </li>
                    <li style={{ marginBottom: '0.75rem', display: 'flex', gap: '0.5rem', color: 'var(--text-primary)' }}>
                      <CheckCircle size={18} color="var(--primary)" /> <strong>500 Foto / Galeri</strong>
                    </li>
                    <li style={{ marginBottom: '0.75rem', display: 'flex', gap: '0.5rem', color: 'var(--text-primary)' }}>
                      <CheckCircle size={18} color="var(--primary)" /> <strong>GDrive Integration</strong>
                    </li>
                  </ul>
                </div>
                <button className="btn-primary" style={{ width: '100%' }}>
                  {selectedPackage === 'premium' ? 'Dipilih' : 'Pilih Premium'}
                </button>
              </div>
            )}

            {/* Studio Partner */}
            <div className="glass-panel" style={{ padding: '2rem 1.75rem', borderRadius: '1.25rem', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>Studio Partner</h3>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
                  Hubungi Kami
                </div>
                <ul style={{ listStyle: 'none', marginBottom: '2rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  <li style={{ marginBottom: '0.75rem', display: 'flex', gap: '0.5rem', color: 'var(--text-primary)' }}>
                    <CheckCircle size={18} color="var(--primary)" /> <strong>Unlimited Project & Foto</strong>
                  </li>
                  <li style={{ marginBottom: '0.75rem', display: 'flex', gap: '0.5rem', color: 'var(--primary)' }}>
                    <CheckCircle size={18} color="var(--primary)" /> <strong>Custom Domain & Logo</strong>
                  </li>
                </ul>
              </div>
              <a href="https://wa.me/6285731021469?text=Halo%20Admin%20Favora.pics%2C%20saya%20tertarik%20dengan%20paket%20Studio%20Partner." target="_blank" rel="noreferrer" className="btn-outline" style={{ display: 'block', textAlign: 'center', width: '100%' }}>
                Chat WhatsApp
              </a>
            </div>
          </div>

          {/* Payment Method Selection Card */}
          {selectedPackage && (
            <div className="glass-panel-elevated animate-fade-in" style={{ padding: '2rem 1.5rem', borderRadius: '1.25rem', border: '1px solid var(--primary)' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.25rem', textAlign: 'center' }}>Pilih Metode Pembayaran</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.75rem', textAlign: 'center', fontSize: '0.9rem' }}>
                Paket <strong>{selectedPackage === 'medium' ? 'Medium' : 'Premium'}</strong> — Rp {selectedPackage === 'medium' ? '25.000' : '50.000'} (QRIS — diverifikasi admin)
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem', marginBottom: '1.75rem' }}>
                {METHODS.map(m => (
                  <button
                    key={m.id}
                    onClick={() => setSelectedMethod(m.id)}
                    className={selectedMethod === m.id ? 'btn-primary' : 'btn-outline'}
                    style={{ padding: '0.75rem 0.5rem', fontSize: '0.85rem' }}
                  >
                    {m.icon} {m.label}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginTop: '1.25rem', marginBottom: '1.25rem' }}>
                <input 
                  type="checkbox" 
                  id="terms" 
                  required
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  style={{ marginTop: '0.2rem', cursor: 'pointer', width: '16px', height: '16px' }}
                />
                <label htmlFor="terms" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.4', textAlign: 'left' }}>
                  Saya telah membaca dan menyetujui <Link href="/terms" target="_blank" style={{ color: 'var(--text-primary)', textDecoration: 'underline' }}>Syarat & Ketentuan</Link> serta <Link href="/privacy" target="_blank" style={{ color: 'var(--text-primary)', textDecoration: 'underline' }}>Kebijakan Privasi</Link> sebelum melakukan pembelian.
                </label>
              </div>

              <button
                onClick={handleCreatePayment}
                disabled={isCreating || !acceptedTerms}
                className="btn-primary"
                style={{ width: '100%', padding: '1rem', fontSize: '1rem', opacity: (isCreating || !acceptedTerms) ? 0.6 : 1 }}
              >
                {isCreating ? <><Loader2 className="animate-spin" size={20} /> Memproses Transaksi...</> : <><CreditCard size={20} /> Lanjut Pembayaran</>}
              </button>
            </div>
          )}
        </>
      )}

      {/* Interactive Progress Loading Modal (0% - 100%) */}
      {isCreating && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.82)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem'
        }}>
          <div className="glass-panel-elevated animate-fade-in" style={{
            width: '100%',
            maxWidth: '460px',
            padding: '2.5rem 2rem',
            borderRadius: '1.5rem',
            textAlign: 'center',
            border: '1px solid var(--primary)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)'
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'rgba(44, 176, 212, 0.12)',
              border: '1px solid rgba(44, 176, 212, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.5rem',
              color: 'var(--primary)'
            }}>
              <Loader2 className="animate-spin" size={32} />
            </div>

            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '0.4rem', color: 'var(--text-primary)' }}>
              Memproses Pembayaran Pakasir
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.75rem' }}>
              Mohon tunggu sebentar, sistem sedang menggenerasi instruksi pembayaran resmi...
            </p>

            {/* Progress Percentage Badge & Bar */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{loadingStepText}</span>
                <span style={{ color: 'var(--primary)', fontWeight: 800, fontFamily: 'monospace', fontSize: '1rem' }}>{loadingProgress}%</span>
              </div>

              <div style={{
                width: '100%',
                height: '10px',
                backgroundColor: 'var(--bg-dark)',
                borderRadius: '1rem',
                overflow: 'hidden',
                border: '1px solid var(--border)',
                padding: '2px'
              }}>
                <div style={{
                  height: '100%',
                  width: `${loadingProgress}%`,
                  backgroundColor: 'var(--primary)',
                  borderRadius: '1rem',
                  transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: '0 0 12px var(--primary)'
                }} />
              </div>
            </div>

            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', backgroundColor: 'var(--bg-dark)', padding: '0.6rem 1rem', borderRadius: '0.75rem', border: '1px solid var(--border)' }}>
              Paket: <strong style={{ color: 'var(--text-primary)' }}>{selectedPackage === 'medium' ? 'Medium (Rp 25.000)' : 'Premium (Rp 50.000)'}</strong> — Metode: <strong style={{ color: 'var(--primary)' }}>{METHODS.find(m => m.id === selectedMethod)?.label}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
