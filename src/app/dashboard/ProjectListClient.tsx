"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Plus, Copy, Trash2, ExternalLink, Loader2, Search, FolderKanban, CheckCircle2, Lock, ArrowUpRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useModal } from '../../context/ModalContext';
import Link from 'next/link';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';

export default function ProjectListClient() {
  const { token, user, refreshUser } = useAuth();
  const { showAlert, showConfirm } = useModal();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', client_name: '', client_phone: '', client_password: '', drive_folder_id: '', slug: '', selection_limit: 75 });
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/user/projects', { headers: { Authorization: `Bearer ${token}` } });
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

  useEffect(() => {
    fetchProjects();
    refreshUser();
  }, [token]);

  useEffect(() => {
    if (!loading && user) {
      const hasSeenTour = localStorage.getItem('favora_tour_seen');
      if (!hasSeenTour) {
        setTimeout(() => {
          const driverObj = driver({
            showProgress: true,
            nextBtnText: 'Lanjut',
            prevBtnText: 'Kembali',
            doneBtnText: 'Selesai',
            allowClose: false,
            steps: [
              { element: '#tour-btn-create', popover: { title: '1. Buat Project Baru', description: 'Mulai dari sini! Klik tombol ini untuk membuat galeri baru dan memasukkan ID Folder Google Drive Anda.', side: "bottom", align: 'start' } },
              { element: '#tour-project-list', popover: { title: '2. Daftar Project', description: 'Semua project Anda akan berjejer di sini. Anda bisa memantau status pemilihan klien langsung dari kartu ini.', side: "top", align: 'start' } },
              { element: '#tour-nav-project', popover: { title: '3. Menu Utama', description: 'Kapanpun Anda butuh kembali ke daftar project, klik menu ini.', side: "right", align: 'start' } },
              { element: '#tour-nav-upgrade', popover: { title: '4. Upgrade Akun', description: 'Jika kapasitas project Anda hampir habis, Anda bisa melakukan upgrade instan ke Premium di menu ini.', side: "right", align: 'start' } },
              { element: '#tour-nav-enterprise', popover: { title: '5. Fitur Enterprise', description: 'Bagi pengguna kelas atas, menu ini digunakan untuk mengatur Whitelabel (Custom Logo & Domain).', side: "right", align: 'start' } },
              { element: '#tour-sidebar-profile', popover: { title: '6. Profil Anda', description: 'Pantau sisa kuota project Anda dan lakukan Log Out dari sini. Selamat menggunakan Favora.pics!', side: "right", align: 'start' } }
            ],
            onDestroyed: () => {
              localStorage.setItem('favora_tour_seen', 'true');
            }
          });
          
          driverObj.drive();
        }, 800);
      }
    }
  }, [loading, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitLoading(true);
    try {
      const res = await fetch('/api/user/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (!res.ok) {
        if (data.error === 'PROJECT_LIMIT_REACHED') {
          showConfirm('Batas Tercapai', data.message, () => {
            router.push('/dashboard/upgrade');
          });
          return;
        }
        throw new Error(data.error || 'Gagal membuat project');
      }

      setShowModal(false);
      fetchProjects();
      
      if (formData.client_phone) {
        const baseUrl = user?.customDomain ? `https://${user.customDomain}` : window.location.origin;
        const text = `Halo Kak ${formData.client_name},\n\nBerikut adalah link galeri foto liputan Anda untuk memilih foto yang akan diedit/dicetak:\n\n🔗 *Link Galeri:* ${baseUrl}/${formData.slug}\n🔑 *Password Akses:* ${formData.client_password}\n\nSilakan klik link di atas, masukkan password, dan tandai foto-foto pilihan terbaik Anda.\n\nTerima kasih atas kepercayaannya!`;
        const waLink = `https://wa.me/${formData.client_phone.replace(/\D/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(text)}`;
        showConfirm('Project Dibuat', 'Project berhasil dibuat! Buka WhatsApp untuk mengirim link ke klien?', () => {
          window.open(waLink, '_blank');
        });
      } else {
        showAlert('Berhasil', 'Project berhasil dibuat!', 'success');
      }
      
      setFormData({ title: '', client_name: '', client_phone: '', client_password: '', drive_folder_id: '', slug: '', selection_limit: 75 });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    showConfirm('Hapus Project', 'Yakin ingin menghapus project ini? Semua data pilihan klien akan hilang.', async () => {
      try {
        await fetch(`/api/user/projects?id=${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchProjects();
      } catch (e) {
        showAlert('Gagal', 'Gagal menghapus', 'error');
      }
    });
  };

  const copyLink = (slug: string) => {
    const baseUrl = user?.customDomain ? `https://${user.customDomain}` : window.location.origin;
    const url = `${baseUrl}/${slug}`;
    navigator.clipboard.writeText(url);
    showAlert('Link Disalin', 'Link berhasil disalin: ' + url, 'success');
  };

  const limit = user?.projectLimit || 2;
  const isUnlimited = limit >= 999999;
  const usedCount = projects.length;
  const usagePercentage = isUnlimited ? 10 : Math.min(100, Math.round((usedCount / limit) * 100));

  const filteredProjects = projects.filter(p => 
    p.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.client_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.slug?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div className="glass-panel" style={{ padding: '1.75rem 2rem', borderRadius: '1.25rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem' }}>
        <div style={{ flex: '1 1 300px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
            <FolderKanban size={24} color="var(--primary)" />
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Project Saya</h1>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Kelola galeri foto liputan dan pantau hasil seleksi klien secara realtime.
          </p>

          {/* Quota Progress Bar */}
          <div style={{ marginTop: '1.25rem', maxWidth: '420px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Penggunaan Kuota Project</span>
              <span style={{ color: 'var(--primary)' }}>
                {isUnlimited ? `${usedCount} / Unlimited` : `${usedCount} dari ${limit} Project`}
              </span>
            </div>
            <div style={{ height: '8px', width: '100%', backgroundColor: 'var(--bg-dark)', borderRadius: '4px', overflow: 'hidden', border: '1px solid var(--border)' }}>
              <div 
                style={{ 
                  height: '100%', 
                  width: isUnlimited ? '100%' : `${usagePercentage}%`, 
                  background: usagePercentage >= 90 && !isUnlimited ? 'linear-gradient(90deg, #f59e0b, #ef4444)' : 'linear-gradient(90deg, var(--accent), var(--primary))',
                  borderRadius: '4px',
                  transition: 'width 0.5s ease'
                }}
              />
            </div>
          </div>
        </div>

        <button 
          id="tour-btn-create" 
          onClick={() => setShowModal(true)} 
          className="btn-primary" 
          style={{ padding: '0.875rem 1.75rem', fontSize: '0.95rem' }}
        >
          <Plus size={20} /> Buat Project Baru
        </button>
      </div>

      {/* Search & Filter Bar */}
      {projects.length > 0 && (
        <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
            <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Cari judul project atau nama klien..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '2.75rem' }}
            />
          </div>
        </div>
      )}

      {/* Project Cards Grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
          <Loader2 className="animate-spin" size={36} color="var(--primary)" />
        </div>
      ) : projects.length === 0 ? (
        <div id="tour-project-list" className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', borderRadius: '1.25rem' }}>
          <FolderKanban size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Belum ada project</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>Mulai buat project pertama Anda dan bagikan link galeri ke klien.</p>
          <button onClick={() => setShowModal(true)} className="btn-primary">
            <Plus size={18} /> Buat Project Pertama
          </button>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="glass-panel" style={{ padding: 'clamp(1.5rem, 5vw, 3rem)', textAlign: 'center', borderRadius: '1rem', color: 'var(--text-secondary)' }}>
          Tidak ada project yang cocok dengan pencarian "{searchQuery}".
        </div>
      ) : (
        <div id="tour-project-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {filteredProjects.map(p => (
            <div 
              key={p.id} 
              className="glass-panel animate-fade-in" 
              style={{ 
                padding: '1.5rem', 
                borderRadius: '1.25rem', 
                display: 'flex', 
                flexDirection: 'column', 
                justifyContent: 'space-between',
                transition: 'all 0.3s ease',
                border: '1px solid var(--glass-border)'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  <div style={{ minWidth: 0 }}>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.2rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {p.title}
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      Klien: {p.client_name}
                    </p>
                  </div>
                  <span style={{ 
                    flexShrink: 0,
                    fontSize: '0.75rem', 
                    fontWeight: 700,
                    padding: '0.2rem 0.6rem', 
                    borderRadius: '1rem', 
                    backgroundColor: p.status === 'done' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)', 
                    color: p.status === 'done' ? '#10b981' : '#f59e0b',
                    border: `1px solid ${p.status === 'done' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.3)'}` 
                  }}>
                    {p.status === 'done' ? 'Selesai' : 'Pending'}
                  </span>
                </div>
                
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ backgroundColor: 'var(--bg-dark)', padding: '0.2rem 0.5rem', borderRadius: '0.4rem', border: '1px solid var(--border)' }}>
                    Limit: {p.selection_limit} foto
                  </span>
                  <span style={{ backgroundColor: 'var(--bg-dark)', padding: '0.2rem 0.5rem', borderRadius: '0.4rem', border: '1px solid var(--border)', fontFamily: 'monospace' }}>
                    /{p.slug}
                  </span>
                  {p.client_password && (
                    <span style={{ color: 'var(--primary)', backgroundColor: 'rgba(44, 176, 212, 0.1)', padding: '0.2rem 0.5rem', borderRadius: '0.4rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem', border: '1px solid var(--border)' }}>
                      <Lock size={12} />
                      {p.client_password}
                    </span>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                <Link href={`/dashboard/project/${p.id}`} className="btn-primary" style={{ flex: 1, padding: '0.5rem 0.75rem', fontSize: '0.85rem', textDecoration: 'none' }}>
                  Detail <ArrowUpRight size={16} />
                </Link>
                <button onClick={() => copyLink(p.slug)} className="btn-outline" style={{ padding: '0.5rem 0.75rem' }} title="Salin Link Galeri">
                  <Copy size={16} />
                </button>
                <a href={user?.customDomain ? `https://${user.customDomain}/${p.slug}` : `/${p.slug}`} target="_blank" rel="noreferrer" className="btn-outline" style={{ padding: '0.5rem 0.75rem' }} title="Buka Galeri">
                  <ExternalLink size={16} />
                </a>
                <button onClick={() => handleDelete(p.id)} className="btn-outline" style={{ padding: '0.5rem 0.75rem', color: '#ef4444', borderColor: 'rgba(239,68,68,0.2)' }} title="Hapus Project">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem', overflowY: 'auto' }}>
          <div className="glass-panel-elevated animate-fade-in" style={{ width: '100%', maxWidth: '520px', padding: 'clamp(1.25rem, 5vw, 2rem)', borderRadius: '1.25rem', margin: 'auto' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.25rem' }}>Buat Project Baru</h2>
            {error && <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1rem', fontSize: '0.875rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>{error}</div>}
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>Judul Project *</label>
                <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="form-input" placeholder="Misal: Wedding Budi & Ani" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>Nama Klien *</label>
                  <input required value={formData.client_name} onChange={e => setFormData({...formData, client_name: e.target.value})} className="form-input" placeholder="Budi S." />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>No WhatsApp Klien (Opsional)</label>
                  <input value={formData.client_phone} onChange={e => setFormData({...formData, client_phone: e.target.value})} placeholder="0812..." className="form-input" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>Google Drive Folder ID *</label>
                  <input required value={formData.drive_folder_id} onChange={e => setFormData({...formData, drive_folder_id: e.target.value})} className="form-input" placeholder="1a2b3c4d5e..." />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>Password Akses Klien *</label>
                  <input required type="text" value={formData.client_password} onChange={e => setFormData({...formData, client_password: e.target.value})} placeholder="Contoh: Budi2026" className="form-input" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>Slug URL *</label>
                  <input required value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-')})} className="form-input" placeholder="budi-ani" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>Limit Pilihan (Max Foto) *</label>
                  <input type="number" required value={formData.selection_limit} onChange={e => setFormData({...formData, selection_limit: Number(e.target.value)})} className="form-input" />
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline" style={{ flex: 1 }}>Batal</button>
                <button type="submit" disabled={submitLoading} className="btn-primary" style={{ flex: 1 }}>
                  {submitLoading ? <Loader2 className="animate-spin" size={18} /> : 'Simpan Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
