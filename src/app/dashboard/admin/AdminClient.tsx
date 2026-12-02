"use client";

import React, { useState, useEffect } from 'react';
import { useModal } from '../../../context/ModalContext';
import { useRouter } from 'next/navigation';
import { CheckCircle, XCircle, Trash2, Edit, Plus, FileText, LayoutList, CreditCard, Users } from 'lucide-react';
import dynamic from 'next/dynamic';
import 'react-quill-new/dist/quill.snow.css';
import { useAuth } from '../../../context/AuthContext';

const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false });

export default function AdminClient() {
  const { user, token, loading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'payments' | 'docs' | 'blogs' | 'users'>('payments');

  // Verify Admin
  useEffect(() => {
    if (!loading && user) {
      const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || '').split(',').map(e => e.trim());
      if (!adminEmails.includes(user.email)) {
        router.replace('/dashboard');
      }
    }
  }, [user, loading, router]);

  if (loading || !user) return <div>Loading Admin...</div>;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '2rem', fontWeight: 800 }}>Admin Panel</h1>
      
      <div style={{ display: 'flex', gap: '0.75rem', borderBottom: '1px solid var(--border)', marginBottom: '2rem', overflowX: 'auto', paddingBottom: '0.5rem' }} className="hide-scrollbar">
        <button 
          onClick={() => setActiveTab('payments')}
          className={activeTab === 'payments' ? 'btn-primary' : 'btn-outline'}
          style={{ flexShrink: 0, padding: '0.6rem 1.25rem', fontSize: '0.875rem' }}
        >
          <CreditCard size={18} /> Pembayaran Upgrade
        </button>
        <button 
          onClick={() => setActiveTab('docs')}
          className={activeTab === 'docs' ? 'btn-primary' : 'btn-outline'}
          style={{ flexShrink: 0, padding: '0.6rem 1.25rem', fontSize: '0.875rem' }}
        >
          <FileText size={18} /> Dokumentasi
        </button>
        <button 
          onClick={() => setActiveTab('blogs')}
          className={activeTab === 'blogs' ? 'btn-primary' : 'btn-outline'}
          style={{ flexShrink: 0, padding: '0.6rem 1.25rem', fontSize: '0.875rem' }}
        >
          <LayoutList size={18} /> Artikel / Blog
        </button>
        <button 
          onClick={() => setActiveTab('users')}
          className={activeTab === 'users' ? 'btn-primary' : 'btn-outline'}
          style={{ flexShrink: 0, padding: '0.6rem 1.25rem', fontSize: '0.875rem' }}
        >
          <Users size={18} /> Pengguna
        </button>
      </div>

      {activeTab === 'payments' && <PaymentsTab token={token} />}
      {activeTab === 'docs' && <DocsTab token={token} />}
      {activeTab === 'blogs' && <BlogsTab token={token} />}
      {activeTab === 'users' && <UsersTab token={token} />}
    </div>
  );
}

// ======================= PAYMENTS TAB =======================
function PaymentsTab({ token }: { token: string | null }) {
  const [payments, setPayments] = useState<any[]>([]);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const fetchPayments = async () => {
    try {
      const res = await fetch('/api/admin/payments', { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (res.ok) setPayments(data.payments);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchPayments(); }, []);

  const handleVerify = async (paymentId: string, action: 'approve' | 'reject') => {
    setVerifyingId(paymentId);
    try {
      const res = await fetch('/api/admin/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ payment_id: paymentId, action })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal memverifikasi');
      await fetchPayments();
    } catch (e) {
      console.error(e);
    } finally {
      setVerifyingId(null);
    }
  };

  return (
    <div className="glass-panel animate-fade-in" style={{ padding: '1.75rem', borderRadius: '1.25rem' }}>
      <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '0.25rem' }}>Riwayat Transaksi</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Pembayaran QRIS diverifikasi manual: cocokkan nominal (termasuk kode unik) dengan mutasi, lalu setujui atau tolak.</p>
      <div className="table-responsive-wrapper">
      <table style={{ width: '100%', minWidth: '650px', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
            <th style={{ padding: '1rem' }}>User / Email</th>
            <th style={{ padding: '1rem' }}>Paket</th>
            <th style={{ padding: '1rem' }}>Jumlah</th>
            <th style={{ padding: '1rem' }}>Metode</th>
            <th style={{ padding: '1rem' }}>Status</th>
            <th style={{ padding: '1rem' }}>Waktu</th>
            <th style={{ padding: '1rem' }}>Invoice</th>
            <th style={{ padding: '1rem' }}>Verifikasi</th>
          </tr>
        </thead>
        <tbody>
          {payments.map(p => (
            <tr key={p.id} style={{ borderBottom: '1px solid var(--border)' }}>
              <td style={{ padding: '1rem' }}>{p.full_name}<br/><small style={{ color: 'var(--text-secondary)' }}>{p.email}</small></td>
              <td style={{ padding: '1rem', textTransform: 'capitalize' }}>{p.package}</td>
              <td style={{ padding: '1rem' }}>Rp {Number(p.amount).toLocaleString('id-ID')}</td>
              <td style={{ padding: '1rem' }}>
                <span style={{ fontSize: '0.8rem', textTransform: 'uppercase' }}>{(p.payment_method || '-').replace(/_/g, ' ')}</span>
              </td>
              <td style={{ padding: '1rem' }}>
                <span style={{ 
                  padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.875rem', 
                  backgroundColor: p.status === 'completed' ? 'rgba(16, 185, 129, 0.2)' : p.status === 'pending' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                  color: p.status === 'completed' ? '#10b981' : p.status === 'pending' ? '#f59e0b' : '#ef4444'
                }}>
                  {p.status === 'completed' ? 'Lunas' : p.status === 'pending' ? 'Menunggu' : p.status === 'verifying' ? 'Perlu Verifikasi' : p.status}
                </span>
              </td>
              <td style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {p.completed_at ? new Date(p.completed_at).toLocaleString('id-ID') : new Date(p.created_at).toLocaleString('id-ID')}
              </td>
              <td style={{ padding: '1rem' }}>
                {p.status === 'completed' && (
                  <a href={`/dashboard/admin/receipt?id=${p.id}`} style={{ color: 'var(--primary)', textDecoration: 'underline', fontSize: '0.875rem' }}>Lihat Struk</a>
                )}
              </td>
              <td style={{ padding: '1rem' }}>
                {(p.status === 'pending' || p.status === 'verifying') && (
                  <span style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => handleVerify(p.id, 'approve')} disabled={verifyingId === p.id} className="btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
                      {verifyingId === p.id ? '...' : 'Setujui'}
                    </button>
                    <button onClick={() => handleVerify(p.id, 'reject')} disabled={verifyingId === p.id} className="btn-outline" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', borderColor: '#ef4444', color: '#ef4444' }}>
                      Tolak
                    </button>
                  </span>
                )}
              </td>
            </tr>
          ))}
          {payments.length === 0 && <tr><td colSpan={8} style={{ padding: "2rem", textAlign: "center", color: "var(--text-secondary)" }}>Belum ada transaksi</td></tr>}
        </tbody>
      </table>
      </div>
    </div>
  );
}

// ======================= DOCS TAB =======================
function DocsTab({ token }: { token: string | null }) {
  const [docs, setDocs] = useState<any[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ id: '', title: '', subtitle: '', youtube_link: '', cover_url: '', content: '' });
  const { showAlert, showConfirm } = useModal();

  const fetchDocs = async () => {
    const res = await fetch('/api/admin/docs', { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) { const d = await res.json(); setDocs(d.docs); }
  };
  useEffect(() => { fetchDocs(); }, []);

  const handleUploadCover = async (e: any) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'rfx_porto');
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'dwy3ppmpk';
    const r = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: 'POST', body: fd });
    const data = await r.json();
    setFormData({ ...formData, cover_url: data.secure_url });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = formData.id ? 'PUT' : 'POST';
    const res = await fetch('/api/admin/docs', {
      method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(formData)
    });
    if (res.ok) { setIsEditing(false); fetchDocs(); }
    else {
      const data = await res.json().catch(() => ({}));
      showAlert('Gagal', 'Gagal menyimpan dokumentasi: ' + (data.error || res.statusText), 'error');
    }
  };

  const handleDelete = async (id: string) => {
    showConfirm('Hapus Dokumen', 'Hapus dokumen ini?', async () => {
      const res = await fetch(`/api/admin/docs?id=${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) fetchDocs();
    });
  };

  if (isEditing) {
    return (
      <div className="glass-panel" style={{ padding: 'clamp(1.1rem, 3.5vw, 2rem)', borderRadius: '1rem' }}>
        <h2>{formData.id ? 'Edit Panduan' : 'Tulis Panduan Baru'}</h2>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '2rem' }}>
          <div>
            <label>Judul</label>
            <input required type="text" value={formData.title || ''} onChange={e => setFormData({...formData, title: e.target.value})} className="form-input" style={{ width: '100%' }} />
          </div>
          <div>
            <label>Subjudul Singkat</label>
            <input type="text" value={formData.subtitle || ''} onChange={e => setFormData({...formData, subtitle: e.target.value})} className="form-input" style={{ width: '100%' }} />
          </div>
          <div>
            <label>Link YouTube (contoh: https://youtube.com/watch?v=XYZ)</label>
            <input type="url" value={formData.youtube_link || ''} onChange={e => setFormData({...formData, youtube_link: e.target.value})} className="form-input" style={{ width: '100%' }} />
          </div>
          <div>
            <label>Cover Image</label>
            <input type="file" accept="image/*" onChange={handleUploadCover} className="form-input" style={{ width: '100%' }} />
            {formData.cover_url && <img src={formData.cover_url} alt="Cover" style={{ marginTop: '1rem', maxHeight: '150px', borderRadius: '0.5rem' }} />}
          </div>
          <div>
            <label>Isi Panduan</label>
            <div style={{ background: '#fff', color: '#000', borderRadius: '0.5rem' }}>
              <ReactQuill theme="snow" value={formData.content || ''} onChange={c => setFormData({...formData, content: c})} style={{ minHeight: '300px' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button type="submit" className="btn-primary">Simpan</button>
            <button type="button" className="btn-outline" onClick={() => setIsEditing(false)}>Batal</button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="glass-panel" style={{ padding: 'clamp(1.1rem, 3.5vw, 2rem)', borderRadius: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <h2>Dokumentasi & Panduan</h2>
        <button onClick={() => { setFormData({ id: '', title: '', subtitle: '', youtube_link: '', cover_url: '', content: '' }); setIsEditing(true); }} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Plus size={18} /> Tambah Baru</button>
      </div>
      <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', minWidth: '500px', marginTop: '1rem', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
            <th style={{ padding: '1rem' }}>Judul</th>
            <th style={{ padding: '1rem' }}>Dibuat Pada</th>
            <th style={{ padding: '1rem' }}>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {docs.map(d => (
            <tr key={d.id} style={{ borderBottom: '1px solid var(--border)' }}>
              <td style={{ padding: '1rem' }}>{d.title}</td>
              <td style={{ padding: '1rem' }}>{new Date(d.created_at).toLocaleDateString()}</td>
              <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => { setFormData(d); setIsEditing(true); }} className="btn-outline" style={{ padding: '0.5rem' }}><Edit size={16} /></button>
                <button onClick={() => handleDelete(d.id)} style={{ padding: '0.5rem', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' }}><Trash2 size={16} /></button>
              </td>
            </tr>
          ))}
          {docs.length === 0 && <tr><td colSpan={3} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Belum ada dokumentasi</td></tr>}
        </tbody>
      </table>
      </div>
    </div>
  );
}

// ======================= BLOGS TAB =======================
function BlogsTab({ token }: { token: string | null }) {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ id: '', title: '', subtitle: '', cover_url: '', content: '' });
  const { showAlert, showConfirm } = useModal();

  const fetchBlogs = async () => {
    const res = await fetch('/api/admin/blogs', { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) { const d = await res.json(); setBlogs(d.blogs); }
  };
  useEffect(() => { fetchBlogs(); }, []);

  const handleUploadCover = async (e: any) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'rfx_porto');
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'dwy3ppmpk';
    const r = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: 'POST', body: fd });
    const data = await r.json();
    setFormData({ ...formData, cover_url: data.secure_url });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = formData.id ? 'PUT' : 'POST';
    const res = await fetch('/api/admin/blogs', {
      method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(formData)
    });
    if (res.ok) { setIsEditing(false); fetchBlogs(); }
    else {
      const data = await res.json().catch(() => ({}));
      showAlert('Gagal', 'Gagal menyimpan blog: ' + (data.error || res.statusText), 'error');
    }
  };

  const handleDelete = async (id: string) => {
    showConfirm('Hapus Artikel', 'Hapus artikel ini?', async () => {
      const res = await fetch(`/api/admin/blogs?id=${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) fetchBlogs();
    });
  };

  if (isEditing) {
    return (
      <div className="glass-panel" style={{ padding: 'clamp(1.1rem, 3.5vw, 2rem)', borderRadius: '1rem' }}>
        <h2>{formData.id ? 'Edit Artikel' : 'Tulis Artikel Baru'}</h2>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '2rem' }}>
          <div>
            <label>Judul Artikel</label>
            <input required type="text" value={formData.title || ''} onChange={e => setFormData({...formData, title: e.target.value})} className="form-input" style={{ width: '100%' }} />
          </div>
          <div>
            <label>Subjudul Singkat / Deskripsi</label>
            <input type="text" value={formData.subtitle || ''} onChange={e => setFormData({...formData, subtitle: e.target.value})} className="form-input" style={{ width: '100%' }} />
          </div>
          <div>
            <label>Cover Image (Thumbnail)</label>
            <input type="file" accept="image/*" onChange={handleUploadCover} className="form-input" style={{ width: '100%' }} />
            {formData.cover_url && <img src={formData.cover_url} alt="Cover" style={{ marginTop: '1rem', maxHeight: '150px', borderRadius: '0.5rem' }} />}
          </div>
          <div>
            <label>Isi Artikel</label>
            <div style={{ background: '#fff', color: '#000', borderRadius: '0.5rem' }}>
              <ReactQuill theme="snow" value={formData.content || ''} onChange={c => setFormData({...formData, content: c})} style={{ minHeight: '300px' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button type="submit" className="btn-primary">Simpan</button>
            <button type="button" className="btn-outline" onClick={() => setIsEditing(false)}>Batal</button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="glass-panel" style={{ padding: 'clamp(1.1rem, 3.5vw, 2rem)', borderRadius: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <h2>Artikel & Blog</h2>
        <button onClick={() => { setFormData({ id: '', title: '', subtitle: '', cover_url: '', content: '' }); setIsEditing(true); }} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Plus size={18} /> Tambah Baru</button>
      </div>
      <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', minWidth: '500px', marginTop: '1rem', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
            <th style={{ padding: '1rem' }}>Judul</th>
            <th style={{ padding: '1rem' }}>Dibuat Pada</th>
            <th style={{ padding: '1rem' }}>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {blogs.map(d => (
            <tr key={d.id} style={{ borderBottom: '1px solid var(--border)' }}>
              <td style={{ padding: '1rem' }}>{d.title}</td>
              <td style={{ padding: '1rem' }}>{new Date(d.created_at).toLocaleDateString()}</td>
              <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => { setFormData(d); setIsEditing(true); }} className="btn-outline" style={{ padding: '0.5rem' }}><Edit size={16} /></button>
                <button onClick={() => handleDelete(d.id)} style={{ padding: '0.5rem', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' }}><Trash2 size={16} /></button>
              </td>
            </tr>
          ))}
          {blogs.length === 0 && <tr><td colSpan={3} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Belum ada artikel</td></tr>}
        </tbody>
      </table>
      </div>
    </div>
  );
}

// ======================= USERS TAB =======================
function UsersTab({ token }: { token: string | null }) {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc'|'desc'>('desc');
  const { showAlert, showConfirm } = useModal();

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (res.ok) setUsers(data.users);
    } catch (e) { console.error(e); }
  };
  useEffect(() => { fetchUsers(); }, []);

  const handleUpgrade = async (id: string, name: string) => {
    showConfirm('Upgrade Enterprise', `Yakin ingin meng-upgrade ${name} ke tier Enterprise secara manual?`, async () => {
      try {
        const res = await fetch('/api/admin/users', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ id, action: 'upgrade_enterprise' })
        });
        if (res.ok) {
          showAlert('Berhasil', 'User berhasil di-upgrade ke Enterprise!', 'success');
          fetchUsers();
        } else {
          showAlert('Gagal', 'Terjadi kesalahan saat upgrade', 'error');
        }
      } catch (e: any) {
        showAlert('Gagal', e.message, 'error');
      }
    });
  };

  const handleDelete = async (id: string, name: string, email: string) => {
    showConfirm('Hapus Pengguna', `ANDA YAKIN INGIN MENGHAPUS USER DENGAN NAMA ${name} (${email})? Tindakan ini tidak dapat dibatalkan dan semua data project mereka akan ikut terhapus!`, async () => {
      try {
        const res = await fetch(`/api/admin/users?id=${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          showAlert('Berhasil', 'Pengguna berhasil dihapus.', 'success');
          fetchUsers();
        } else {
          showAlert('Gagal', 'Terjadi kesalahan saat menghapus', 'error');
        }
      } catch (e: any) {
        showAlert('Gagal', e.message, 'error');
      }
    });
  };

  const filtered = users
    .filter(u => u.full_name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const dateA = new Date(a.created_at).getTime();
      const dateB = new Date(b.created_at).getTime();
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });

  return (
    <div className="glass-panel animate-fade-in" style={{ padding: '1.75rem', borderRadius: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Kelola Pengguna</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', width: '100%', maxWidth: '420px' }}>
          <input 
            type="text" 
            placeholder="Cari nama atau email..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="form-input"
            style={{ flex: '1 1 180px' }}
          />
          <button onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')} className="btn-outline" style={{ flexShrink: 0, padding: '0.6rem 1rem', fontSize: '0.85rem' }}>
            Urutkan ({sortOrder === 'asc' ? 'Terlama' : 'Terbaru'})
          </button>
        </div>
      </div>
      <div className="table-responsive-wrapper">
      <table style={{ width: '100%', minWidth: '650px', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
            <th style={{ padding: '1rem' }}>Nama / Email</th>
            <th style={{ padding: '1rem' }}>Tier Aktif</th>
            <th style={{ padding: '1rem' }}>Tanggal Daftar</th>
            <th style={{ padding: '1rem' }}>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map(u => (
            <tr key={u.id} style={{ borderBottom: '1px solid var(--border)' }}>
              <td style={{ padding: '1rem' }}>{u.full_name}<br/><small style={{ color: 'var(--text-secondary)' }}>{u.email}</small></td>
              <td style={{ padding: '1rem' }}>
                <span style={{ 
                  padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.875rem', 
                  backgroundColor: u.project_limit >= 999999 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                  color: u.project_limit >= 999999 ? '#10b981' : '#f59e0b',
                  fontWeight: 'bold'
                }}>
                  {u.project_limit >= 999999 ? 'Enterprise' : u.project_limit >= 20 ? 'Premium' : u.project_limit >= 10 ? 'Medium' : 'Free'}
                </span>
              </td>
              <td style={{ padding: '1rem' }}>{new Date(u.created_at).toLocaleDateString('id-ID')}</td>
              <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                <button 
                  onClick={() => handleUpgrade(u.id, u.full_name)}
                  className="btn-outline" 
                  style={{ padding: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                  disabled={u.project_limit >= 999999}
                  title="Upgrade ke Enterprise"
                >
                  <Edit size={16} /> Up Enterprise
                </button>
                <button 
                  onClick={() => handleDelete(u.id, u.full_name, u.email)} 
                  style={{ padding: '0.5rem', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' }}
                  title="Hapus User"
                >
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && <tr><td colSpan={4} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Tidak ada data</td></tr>}
        </tbody>
      </table>
      </div>
    </div>
  );
}
