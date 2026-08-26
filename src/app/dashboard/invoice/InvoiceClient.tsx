"use client";

import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import { Loader2, Download, FileImage, FileText } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function InvoiceClient() {
  const { token } = useAuth();
  const searchParams = useSearchParams();
  const paymentId = searchParams.get('id');

  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const invoiceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!paymentId || !token) return;
    (async () => {
      try {
        const res = await fetch(`/api/user/invoice?id=${paymentId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setInvoice(data.invoice);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [paymentId, token]);

  const getInvoiceId = () => {
    if (!invoice) return '';
    const orderId = invoice.order_id || invoice.id || '';
    // Take last 8 chars for brevity
    const short = orderId.replace(/^PG-|^pay-/i, '').slice(-8).toUpperCase();
    return `INV-${short}`;
  };

  const getFileName = () => {
    const invId = getInvoiceId();
    const userName = (invoice?.full_name || 'User').replace(/\s+/g, '_');
    return `${invId} - FAVORA.PICS - ${userName}`;
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const formatTime = (dateStr: string) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' });
  };

  const getExpiryDate = () => {
    if (!invoice?.completed_at) return '-';
    const d = new Date(invoice.completed_at);
    d.setMonth(d.getMonth() + 2);
    return formatDate(d.toISOString());
  };

  const handleExport = async (format: 'png' | 'pdf') => {
    if (!invoiceRef.current) return;
    setExporting(true);

    try {
      const canvas = await html2canvas(invoiceRef.current, {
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

  if (!invoice) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <h2>Invoice tidak ditemukan</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Pastikan ID invoice yang Anda masukkan benar.</p>
      </div>
    );
  }

  const packageName = invoice.package === 'medium' ? 'Medium' : invoice.package === 'premium' ? 'Premium' : invoice.package;
  const methodLabel = (invoice.payment_method || '').toUpperCase().replace(/_/g, ' ');

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', paddingBottom: '4rem' }}>
      {/* Export Buttons */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <button
          onClick={() => handleExport('png')}
          disabled={exporting}
          className="btn-outline"
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem' }}
        >
          <FileImage size={18} /> Download PNG
        </button>
        <button
          onClick={() => handleExport('pdf')}
          disabled={exporting}
          className="btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem' }}
        >
          <FileText size={18} /> Download PDF
        </button>
      </div>

      {/* Invoice Card */}
      <div
        ref={invoiceRef}
        style={{
          background: '#ffffff',
          color: '#1a1a2e',
          borderRadius: '1rem',
          overflow: 'hidden',
          fontFamily: "'Inter', 'Segoe UI', sans-serif",
          boxShadow: '0 4px 24px rgba(0,0,0,0.08)'
        }}
      >
        {/* Header Bar */}
        <div style={{ background: 'linear-gradient(135deg, #1a1a2e, #16213e)', padding: '2rem 2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '-0.5px', color: '#1a1a2e', fontFamily: "'Plus Jakarta Sans', Arial, sans-serif", lineHeight: 1 }}>favora<span style={{ fontSize: '12px', fontWeight: 600, color: '#1585a7' }}>.pics</span></span>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: '#2cb0d4', fontSize: '1.5rem', fontWeight: 800, letterSpacing: '0.05em' }}>INVOICE</div>
            <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', marginTop: '0.25rem' }}>{getInvoiceId()}</div>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: 'clamp(1.25rem, 5vw, 2.5rem)' }}>
          {/* Company & Customer Info */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'clamp(1rem, 4vw, 2rem)', marginBottom: '2.5rem' }}>
            {/* Company */}
            <div>
              <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9ca3af', marginBottom: '0.75rem', fontWeight: 600 }}>Dari</div>
              <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.25rem', color: '#1a1a2e' }}>FAVORA.PICS</div>
              <div style={{ fontSize: '0.85rem', color: '#6b7280', lineHeight: 1.8 }}>
                Kota Malang<br />
                email@rfx.web.id<br />
                085731021469
              </div>
            </div>
            {/* Customer */}
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9ca3af', marginBottom: '0.75rem', fontWeight: 600 }}>Kepada</div>
              <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.25rem', color: '#1a1a2e' }}>{invoice.full_name || '-'}</div>
              <div style={{ fontSize: '0.85rem', color: '#6b7280', lineHeight: 1.8 }}>
                {invoice.studio_name ? <>{invoice.studio_name}<br /></> : null}
                {invoice.email}<br />
                {invoice.phone_number || '-'}
              </div>
            </div>
          </div>

          {/* Divider */}
          <div style={{ height: '1px', background: 'linear-gradient(90deg, #e5e7eb, #d1d5db, #e5e7eb)', marginBottom: '2rem' }} />

          {/* Table */}
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '2rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #1a1a2e' }}>
                <th style={{ padding: '0.875rem 1rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#1a1a2e', fontWeight: 700 }}>Deskripsi</th>
                <th style={{ padding: '0.875rem 1rem', textAlign: 'right', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#1a1a2e', fontWeight: 700 }}>Detail</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #f3f4f6' }}>
                <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem', color: '#374151' }}>Paket Langganan</td>
                <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem', color: '#1a1a2e', fontWeight: 600, textAlign: 'right' }}>{packageName}</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f3f4f6' }}>
                <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem', color: '#374151' }}>Metode Pembayaran</td>
                <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem', color: '#1a1a2e', fontWeight: 600, textAlign: 'right' }}>{methodLabel}</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f3f4f6' }}>
                <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem', color: '#374151' }}>Tanggal Transaksi</td>
                <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem', color: '#1a1a2e', fontWeight: 600, textAlign: 'right' }}>
                  {formatDate(invoice.completed_at || invoice.created_at)} — {formatTime(invoice.completed_at || invoice.created_at)}
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f3f4f6' }}>
                <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem', color: '#374151' }}>Masa Aktif</td>
                <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem', color: '#1a1a2e', fontWeight: 600, textAlign: 'right' }}>
                  {formatDate(invoice.completed_at || invoice.created_at)} — {getExpiryDate()}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr style={{ borderTop: '2px solid #1a1a2e' }}>
                <td style={{ padding: '1rem', fontSize: '1rem', fontWeight: 800, color: '#1a1a2e' }}>TOTAL</td>
                <td style={{ padding: '1rem', fontSize: '1.25rem', fontWeight: 800, color: '#2cb0d4', textAlign: 'right' }}>
                  Rp {Number(invoice.amount).toLocaleString('id-ID')}
                </td>
              </tr>
            </tfoot>
          </table>

          {/* Status Badge */}
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span style={{
              display: 'inline-block',
              padding: '0.5rem 2rem',
              borderRadius: '2rem',
              fontSize: '0.8rem',
              fontWeight: 700,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              background: invoice.status === 'completed' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
              color: invoice.status === 'completed' ? '#10b981' : '#f59e0b',
              border: `1px solid ${invoice.status === 'completed' ? '#10b981' : '#f59e0b'}`
            }}>
              {invoice.status === 'completed' ? '✓ LUNAS' : '⏳ PENDING'}
            </span>
          </div>

          {/* Divider */}
          <div style={{ height: '1px', background: 'linear-gradient(90deg, #e5e7eb, #d1d5db, #e5e7eb)', marginBottom: '2rem' }} />

          {/* Thank You + Signature */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'clamp(1rem, 4vw, 2rem)', alignItems: 'flex-end' }}>
            <div>
              <p style={{ fontSize: '0.95rem', color: '#374151', lineHeight: 1.6, marginBottom: '0.5rem' }}>
                Terima kasih telah mempercayakan kebutuhan galeri foto Anda kepada <strong>Favora.pics</strong>. Kami berkomitmen memberikan layanan terbaik untuk Anda.
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontFamily: "'Georgia', serif", fontSize: '1.5rem', fontStyle: 'italic', color: '#1a1a2e', marginBottom: '0.5rem' }}>
                RFXVISUAL
              </div>
              <div style={{ width: '120px', height: '1px', background: '#1a1a2e', marginLeft: 'auto', marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Pemilik Favora.pics</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ background: '#f9fafb', padding: '1rem 2.5rem', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.7rem', color: '#9ca3af' }}>Invoice by Favora.pics</span>
          <span style={{ fontSize: '0.7rem', color: '#9ca3af' }}>{getInvoiceId()}</span>
        </div>
      </div>
    </div>
  );
}
