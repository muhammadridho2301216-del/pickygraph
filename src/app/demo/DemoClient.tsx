"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Check, X, Loader2, Sun, Moon } from 'lucide-react';
import { useModal } from '../../context/ModalContext';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

const MOCK_IMAGES = [
  { id: '1', url: 'https://lh3.googleusercontent.com/d/1jMDpop1Yr7i3hi5qtMtew_tNj6yhdBbr', isLiked: false, printSize: null },
  { id: '2', url: 'https://lh3.googleusercontent.com/d/1AxUro0mTcxx0jqbolNuXK5QcSfjfOGtX', isLiked: true, printSize: '4R' },
  { id: '3', url: 'https://lh3.googleusercontent.com/d/1vKU0F1a62gGXlRjv8WYPvT5AwsW0oa-g', isLiked: false, printSize: null },
  { id: '4', url: 'https://lh3.googleusercontent.com/d/1sBPmTV0YctYS1hGDGGgGgMmqlq8eiW7_', isLiked: true, printSize: '10R' },
  { id: '5', url: 'https://lh3.googleusercontent.com/d/1C8Y-HhLDdXr7OMGTy1frbcGkpVVobnr0', isLiked: false, printSize: null },
  { id: '6', url: 'https://lh3.googleusercontent.com/d/1T5_INRHIz1q76AyFTIoNrKFqlXyMEtt_', isLiked: true, printSize: null },
];

export default function DemoClient() {
  const { showAlert, showConfirm } = useModal();
  const [photos, setPhotos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isLightMode, setIsLightMode] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'review'>('grid');
  const [showWarningModal, setShowWarningModal] = useState(false);
  
  // Mock Project Data
  const [project, setProject] = useState<any>({
    title: 'Wedding Anna & Budi (Demo)',
    client_name: 'Anna',
    status: 'active',
    selection_limit: 10,
    custom_logo: null
  });

  useEffect(() => {
    document.body.classList.toggle('light-mode', isLightMode);
  }, [isLightMode]);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setPhotos([...MOCK_IMAGES, ...MOCK_IMAGES.map(m => ({ ...m, id: m.id + '_dup' }))]); // Double the images for better demo
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const toggleLike = (id: string) => {
    if (project.status === 'completed' || project.status === 'submitted') return;
    
    setPhotos(prev => {
      const currentSelected = prev.filter(p => p.isLiked).length;
      const photo = prev.find(p => p.id === id);
      
      if (!photo?.isLiked && currentSelected >= project.selection_limit) {
        showAlert('Batas Tercapai', `Batas maksimal pilihan foto adalah ${project.selection_limit} foto.`, 'warning');
        return prev;
      }
      
      return prev.map(p => p.id === id ? { ...p, isLiked: !p.isLiked } : p);
    });
  };

  const setPrintSize = (id: string, size: string | null) => {
    if (project.status === 'completed' || project.status === 'submitted') return;
    setPhotos(photos.map(p => p.id === id ? { ...p, printSize: size, isLiked: true } : p));
  };

  const submitSelections = () => {
    const selected = photos.filter(p => p.isLiked);
    if (selected.length === 0) {
      showAlert('Perhatian', 'Anda belum memilih foto sama sekali.', 'warning');
      return;
    }

    showConfirm('Kirim Pilihan', `Anda memilih ${selected.length} foto. Yakin ingin mengirim pilihan ini ke fotografer? (Ini adalah simulasi, project akan terkunci sementara).`, () => {
      setSubmitting(true);
      setTimeout(() => {
        setSubmitting(false);
        setProject({ ...project, status: 'submitted' });
        showAlert('Demo Berhasil!', 'Pilihan foto seolah-olah telah dikirim ke fotografer. Dalam sistem asli, akses galeri ini akan terkunci.', 'success');
      }, 1500);
    });
  };

  const requestRevision = () => {
    showConfirm('Minta Revisi', 'Anda yakin ingin meminta revisi? (Ini adalah simulasi).', () => {
      setSubmitting(true);
      setTimeout(() => {
        setSubmitting(false);
        setProject({ ...project, status: 'active' });
        showAlert('Revisi Dibuka', 'Fotografer (secara otomatis di Demo ini) membuka kembali akses Anda untuk merevisi foto.', 'success');
      }, 1000);
    });
  };

  if (loading) return <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}><Loader2 className="animate-spin" size={32} /></div>;

  const selectedCount = photos.filter(p => p.isLiked).length;
  const isLocked = project.status === 'submitted' || project.status === 'completed';

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-dark)', display: 'flex', flexDirection: 'column' }}>
      
      {/* Demo Top Banner */}
      <div style={{ backgroundColor: 'var(--primary)', color: 'white', padding: '0.5rem 1rem', textAlign: 'center', fontSize: '0.875rem', fontWeight: 600, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', zIndex: 100 }}>
        <span>Anda sedang berada di Mode Demo Klien. Data tidak disimpan ke server.</span>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'white', textDecoration: 'underline' }}>
          <ArrowLeft size={14} /> Kembali ke Beranda
        </Link>
      </div>

      <header className="glass-panel" style={{ padding: '1rem 2rem', position: 'sticky', top: 0, zIndex: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderRadius: 0, borderTop: 'none', borderLeft: 'none', borderRight: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '0.5rem', backgroundColor: 'var(--bg-elevated)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <span style={{ fontSize: '1.25rem', fontWeight: 'black', color: 'var(--text-primary)' }}>P</span>
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', margin: 0, fontWeight: 'bold' }}>{project.title}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: 0 }}>Klien: {project.client_name}</p>
          </div>
          <button 
            onClick={() => setIsLightMode(!isLightMode)} 
            style={{ padding: '0.5rem', borderRadius: '50%', backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          >
            {isLightMode ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontWeight: 'bold', margin: 0, color: 'var(--text-primary)' }}>{selectedCount} / {project.selection_limit} Terpilih</p>
            {isLocked && <p style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 'bold', margin: 0 }}>Terkunci (Selesai)</p>}
          </div>
          
          {isLocked ? (
            <button 
              className="btn-outline" 
              style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', fontSize: '0.875rem' }}
              onClick={requestRevision}
              disabled={submitting}
            >
              Simulasikan Minta Revisi
            </button>
          ) : (
            <>
              {viewMode === 'grid' && selectedCount > 0 && (
                <button 
                  className="btn-outline" 
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                  onClick={() => setViewMode('review')}
                >
                  Tinjau Foto
                </button>
              )}
              
              {viewMode === 'review' && (
                <button 
                  className="btn-outline" 
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                  onClick={() => setViewMode('grid')}
                >
                  Kembali Memilih
                </button>
              )}

              <button 
                className="btn-primary" 
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', fontSize: '0.875rem', opacity: submitting ? 0.5 : 1 }}
                onClick={() => {
                  if (selectedCount === 0) {
                    showAlert('Perhatian', 'Anda belum memilih foto sama sekali.', 'warning');
                    return;
                  }
                  if (viewMode === 'grid') {
                    setShowWarningModal(true);
                  } else {
                    submitSelections();
                  }
                }}
                disabled={submitting}
              >
                {submitting ? <Loader2 className="animate-spin" size={18} /> : <Check size={18} />} 
                Kirim Pilihan
              </button>
            </>
          )}
        </div>
      </header>

      {/* Warning Modal */}
      <AnimatePresence>
        {showWarningModal && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }}
              style={{ backgroundColor: 'var(--bg-card)', padding: '2.5rem', borderRadius: '1.5rem', maxWidth: '400px', width: '90%', border: '1px solid var(--border)', boxShadow: '0 20px 40px rgba(0,0,0,0.4)', textAlign: 'center' }}
            >
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                <Check size={32} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)' }}>Tinjau Pilihan Anda</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: 1.6 }}>Tinjau terlebih dahulu sebelum "mengirim". Di versi asli, fotografer akan menerima notifikasi email setelah Anda klik kirim.</p>
              
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button 
                  className="btn-outline" 
                  style={{ flex: 1, padding: '1rem', fontSize: '1rem' }}
                  onClick={() => setShowWarningModal(false)}
                >
                  Batal
                </button>
                <button 
                  className="btn-primary" 
                  style={{ flex: 1, padding: '1rem', fontSize: '1rem' }}
                  onClick={() => {
                    setShowWarningModal(false);
                    setViewMode('review');
                  }}
                >
                  Oke, Tinjau
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <main style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto', flex: 1, width: '100%' }}>
        
        {viewMode === 'review' && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }} 
            animate={{ opacity: 1, y: 0 }}
            style={{ marginBottom: '2rem', textAlign: 'center' }}
          >
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Mode Tinjauan</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Silakan cek kembali {selectedCount} foto yang telah Anda pilih sebelum dikirim.</p>
          </motion.div>
        )}

        <div className="masonry-grid">
          {photos.filter(p => viewMode === 'grid' || p.isLiked).map((photo, idx) => (
            <motion.div 
              key={photo.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: (idx % 10) * 0.05 }}
              style={{ 
                position: 'relative', 
                borderRadius: '1rem', 
                overflow: 'hidden',
                breakInside: 'avoid',
                marginBottom: '1.5rem',
                border: photo.isLiked ? '3px solid var(--primary)' : '3px solid transparent',
                cursor: isLocked ? 'default' : 'pointer'
              }}
              onClick={() => { if (!isLocked) toggleLike(photo.id); }}
            >
              <img src={photo.url} alt="Gallery item" style={{ width: '100%', display: 'block' }} loading="lazy" />
              
              <div style={{ 
                position: 'absolute', 
                inset: 0, 
                background: photo.isLiked ? 'linear-gradient(to top, rgba(0,0,0,0.8), transparent 50%, rgba(0,0,0,0.3))' : 'linear-gradient(to top, rgba(0,0,0,0.5), transparent)',
                opacity: photo.isLiked ? 1 : 0.6,
                transition: 'opacity 0.2s',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '1rem'
              }}>
                <div style={{ alignSelf: 'flex-end' }}>
                  <button 
                    onClick={(e) => { e.stopPropagation(); toggleLike(photo.id); }}
                    style={{ 
                      width: '40px', height: '40px', borderRadius: '50%', 
                      background: photo.isLiked ? 'var(--primary)' : 'rgba(255,255,255,0.2)', 
                      backdropFilter: 'blur(4px)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      border: 'none', cursor: isLocked ? 'default' : 'pointer'
                    }}
                    disabled={isLocked}
                  >
                    <Heart size={20} color="white" fill={photo.isLiked ? 'white' : 'none'} />
                  </button>
                </div>

                {photo.isLiked && (
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }} onClick={e => e.stopPropagation()}>
                    <p style={{ width: '100%', fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '0.25rem', color: 'white' }}>Opsi Cetak (Opsional):</p>
                    {['4R', '5R', '10R'].map(size => (
                      <button 
                        key={size}
                        onClick={() => setPrintSize(photo.id, photo.printSize === size ? null : size)}
                        disabled={isLocked}
                        style={{ 
                          padding: '0.25rem 0.5rem', 
                          borderRadius: '0.25rem', 
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          background: photo.printSize === size ? 'var(--accent)' : 'rgba(255,255,255,0.2)',
                          color: 'white',
                          border: 'none',
                          cursor: isLocked ? 'default' : 'pointer',
                          opacity: isLocked && photo.printSize !== size ? 0.3 : 1
                        }}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
