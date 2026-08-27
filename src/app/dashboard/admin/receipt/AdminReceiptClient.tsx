"use client";

import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '../../../../context/AuthContext';
import { Loader2, FileImage, FileText, CheckCircle2, ShieldCheck, ArrowLeft } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import Link from 'next/link';

export default function AdminReceiptClient() {
  const { token } = useAuth();
  const searchParams = useSearchParams();
  const paymentId = searchParams.get('id');

  const [receipt, setReceipt] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const receiptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!paymentId || !token) return;
    (async () => {
      try {
        const res = await fetch(`/api/admin/receipt?id=${paymentId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setReceipt(data.receipt);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [paymentId, token]);

  const getOrderId = () => {
    if (!receipt) return '';
    return receipt.order_id || receipt.id || '';
  };

  const getFileName = () => {
    const orderId = getOrderId();
    const userName = (receipt?.full_name || 'User').replace(/\s+/g, '_');
    return `STRUK-PAKASIR-${orderId}-${userName}`;
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const formatTime = (dateStr: string) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' WIB';
  };

  const handleExport = async (format: 'png' | 'pdf') => {
    if (!receiptRef.current) return;
    setExporting(true);

    try {
      const canvas = await html2canvas(receiptRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false
      });

      if (format === 'png') {
        const link = document.createElement('a');
        link.download = `${getFileName()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      } else {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
          orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
          unit: 'px',
          format: [canvas.width, canvas.height]
        });
        pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
        pdf.save(`${getFileName()}.pdf`);
      }
    } catch (e) {
      console.error('Export error:', e);
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <Loader2 className="animate-spin" size={32} color="var(--primary)" />
      </div>
    );
  }

  if (!receipt) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <h2>Struk Pembayaran Tidak Ditemukan</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Pastikan transaksi yang dicari valid.</p>
        <Link href="/dashboard/admin" className="btn-outline" style={{ marginTop: '1rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          <ArrowLeft size={16} /> Kembali ke Admin Panel
        </Link>
      </div>
    );
  }

  const packageName = receipt.package === 'medium' ? 'Medium (10 Project)' : receipt.package === 'premium' ? 'Premium (20 Project)' : receipt.package;
  const methodLabel = (receipt.payment_method || 'qris').toUpperCase().replace(/_/g, ' ');

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', paddingBottom: '4rem' }}>
      {/* Top bar with back button & export buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <Link href="/dashboard/admin" className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.2rem', fontSize: '0.875rem' }}>
          <ArrowLeft size={16} /> Kembali ke Admin
        </Link>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={() => handleExport('png')}
            disabled={exporting}
            className="btn-outline"
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.2rem', fontSize: '0.875rem' }}
          >
            <FileImage size={16} /> Download PNG
          </button>
          <button
            onClick={() => handleExport('pdf')}
            disabled={exporting}
            className="btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.2rem', fontSize: '0.875rem' }}
          >
            <FileText size={16} /> Download PDF
          </button>
        </div>
      </div>

      {/* Receipt Card Container (Pure White Background for printing) */}
      <div
        ref={receiptRef}
        style={{
          background: '#ffffff',
          color: '#1e293b',
          borderRadius: '1rem',
          overflow: 'hidden',
          fontFamily: "'Inter', 'Segoe UI', sans-serif",
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
          border: '1px solid #e2e8f0'
        }}
      >
        {/* Top Decorative Banner */}
        <div style={{ background: 'linear-gradient(135deg, #0f172a, #1e293b)', padding: '2rem 2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#fff' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '-0.5px', color: '#1a1a2e', fontFamily: "'Plus Jakarta Sans', Arial, sans-serif", lineHeight: 1 }}>favora<span style={{ fontSize: '12px', fontWeight: 600, color: '#1585a7' }}>.pics</span></span>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ background: '#10b981', color: '#ffffff', fontSize: '0.75rem', fontWeight: 800, padding: '0.25rem 0.75rem', borderRadius: '1rem', display: 'inline-block', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>
              ✓ TERHUBUNG PAKASIR
            </div>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontFamily: 'monospace' }}>
              ID: {getOrderId()}
            </div>
          </div>
        </div>

        {/* Receipt Content */}
        <div style={{ padding: 'clamp(1.25rem, 5vw, 2.5rem)' }}>
          {/* Header Title */}
          <div style={{ textAlign: 'center', marginBottom: '2rem', borderBottom: '2px dashed #cbd5e1', paddingBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              STRUK BUKTI PEMBAYARAN
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.875rem', marginTop: '0.25rem' }}>
              Verifikasi Pembayaran Otomatis via Pakasir Payment Gateway
            </p>
          </div>

          {/* Grid Layout: Company Profile (Left) vs Customer Profile (Right) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'clamp(1rem, 4vw, 2rem)', marginBottom: '2rem', background: '#f8fafc', padding: '1.5rem', borderRadius: '0.75rem', border: '1px solid #f1f5f9' }}>
            {/* Left: Perusahaan */}
            <div>
              <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#94a3b8', fontWeight: 700, marginBottom: '0.5rem' }}>
                PENERIMA (PERUSAHAAN)
              </div>
              <div style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a', marginBottom: '0.25rem' }}>
                FAVORA.PICS
              </div>
              <div style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.7 }}>
                Kota Malang<br />
                Email: email@rfx.web.id<br />
                No. Telp: 085731021469
              </div>
            </div>

            {/* Right: User / Customer */}
            <div>
              <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#94a3b8', fontWeight: 700, marginBottom: '0.5rem' }}>
                PEMBAYAR (PELANGGAN)
              </div>
              <div style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a', marginBottom: '0.25rem' }}>
                {receipt.full_name || '-'}
              </div>
              <div style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.7 }}>
                {receipt.studio_name ? <>{receipt.studio_name}<br /></> : null}
                Email: {receipt.email}<br />
                No. WhatsApp: {receipt.phone_number || '-'}
              </div>
            </div>
          </div>

          {/* Transaction Summary Table */}
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '2rem' }}>
            <thead>
              <tr style={{ background: '#0f172a', color: '#ffffff' }}>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Item / Layanan</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'center', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Metode</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'right', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Jumlah</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '1rem', fontSize: '0.9rem', fontWeight: 600, color: '#0f172a' }}>
                  Upgrade Paket Langganan - {packageName}
                  <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 'normal', marginTop: '0.25rem' }}>
                    Masa Aktif: 2 Bulan
                  </div>
                </td>
                <td style={{ padding: '1rem', textAlign: 'center', fontSize: '0.85rem', color: '#0f172a', fontWeight: 600 }}>
                  {methodLabel}
                </td>
                <td style={{ padding: '1rem', textAlign: 'right', fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>
                  Rp {Number(receipt.amount).toLocaleString('id-ID')}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Payment Gateway Status Metadata */}
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '0.75rem', padding: '1.25rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#166534', fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.75rem' }}>
              <ShieldCheck size={20} color="#166534" /> STATUS VERIFIKASI PAKASIR
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', fontSize: '0.8rem', color: '#15803d' }}>
              <div><strong>Status Pembayaran:</strong> <span style={{ textTransform: 'uppercase', fontWeight: 700 }}>{receipt.status === 'completed' ? 'SUKSES / LUNAS' : receipt.status}</span></div>
              <div><strong>Gateway Provider:</strong> PAKASIR</div>
              <div><strong>Waktu Pembayaran:</strong> {receipt.completed_at ? `${formatDate(receipt.completed_at)} ${formatTime(receipt.completed_at)}` : `${formatDate(receipt.created_at)} ${formatTime(receipt.created_at)}`}</div>
              <div><strong>No. Referensi:</strong> {getOrderId()}</div>
            </div>
          </div>

          {/* Footer Signatures & Thanks */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'clamp(1rem, 4vw, 2rem)', alignItems: 'flex-end', marginTop: '3rem', paddingTop: '1.5rem', borderTop: '2px dashed #cbd5e1' }}>
            <div>
              <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.6, margin: 0 }}>
                Struk ini merupakan bukti sah transaksi otomatis dari Pakasir Payment Gateway yang telah berhasil diproses oleh sistem Favora.pics.
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontFamily: "'Georgia', serif", fontSize: '1.4rem', fontStyle: 'italic', color: '#0f172a', fontWeight: 'bold', marginBottom: '0.25rem' }}>
                RFXVISUAL
              </div>
              <div style={{ width: '130px', height: '1.5px', background: '#0f172a', marginLeft: 'auto', marginBottom: '0.35rem' }} />
              <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>Pemilik Favora.pics</div>
            </div>
          </div>
        </div>

        {/* Footer Credit Tag */}
        <div style={{ background: '#f8fafc', padding: '0.75rem 2.5rem', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: '#94a3b8' }}>
          <span>Invoice & Receipt by Favora.pics</span>
          <span>STRUK PROOF OF PAYMENT — {getOrderId()}</span>
        </div>
      </div>
    </div>
  );
}
