"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Check, X, Loader2, Sun, Moon } from 'lucide-react';
import { useModal } from '../../context/ModalContext';

export default function ClientGalleryClient({ slug }: { slug: string }) {
  const { showAlert, showConfirm } = useModal();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [project, setProject] = useState<any>(null);
  const [dbSelections, setDbSelections] = useState<any[]>([]);
  const [photos, setPhotos] = useState<any[]>([]);
  const [error, setError] = useState('');
  
  const [isLightMode, setIsLightMode] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'review'>('grid');
  const [showWarningModal, setShowWarningModal] = useState(false);
  
  // Password Protection State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    document.body.classList.toggle('light-mode', isLightMode);
  }, [isLightMode]);

  useEffect(() => {
    if (project && showWelcome) {
      const timer = setTimeout(() => setShowWelcome(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [project, showWelcome]);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch(`/api/gallery/${slug}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Project tidak ditemukan.');
          setLoading(false);
          return;
        }
        const prj = data.project;
        setProject(prj);
        setDbSelections(data.selections || []);
        
        // Cek jika tidak ada password, langsung bypass
        if (!prj.client_password) {
          setIsAuthenticated(true);
        }
        setLoading(false);
      } catch (err: any) {
        setError(err.message || 'Terjadi kesalahan.');
        setLoading(false);
      }
    }

    if (slug) loadData();
  }, [slug]);

  const loadPhotos = async () => {
    if (!project) return;
    setLoading(true);
    try {
      // 2. Gunakan Db Selections dari State
        const selections = dbSelections;

        // 3. Fetch Google Drive Photos
        const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_DRIVE_API_KEY;
        if (!API_KEY) {
          setError('Google Drive API Key belum disetel di environment variables');
          setLoading(false);
          return;
        }

        // Extract Folder ID if user pasted full URL
        let folderId = project.drive_folder_id;
        if (folderId.includes('/folders/')) {
          folderId = folderId.split('/folders/')[1].split('?')[0].split('/')[0];
        } else if (folderId.includes('id=')) {
          try {
            folderId = new URL(folderId).searchParams.get('id') || folderId;
          } catch(e) {}
        }

        let allFiles: any[] = [];
        let pageToken = '';
        do {
          const url: string = `https://www.googleapis.com/drive/v3/files?q='${folderId}'+in+parents+and+trashed=false+and+mimeType+contains+'image/'&fields=nextPageToken,files(id,name,thumbnailLink,webContentLink)&pageSize=1000&key=${API_KEY}${pageToken ? '&pageToken=' + pageToken : ''}`;
          const driveRes = await fetch(url);
          
          if (!driveRes.ok) {
            setError('Gagal mengambil foto dari Google Drive. Pastikan Folder ID benar dan dibagikan Publik.');
            setLoading(false);
            return;
          }

          const driveData = await driveRes.json();
          if (driveData.files) allFiles = [...allFiles, ...driveData.files];
          pageToken = driveData.nextPageToken || '';
        } while (pageToken);

        const drivePhotos = allFiles.map((f: any) => {
          // Thumbnail URL for fast gallery preview (=s1000 is sufficient for browsing)
          const previewUrl = f.thumbnailLink ? f.thumbnailLink.replace('=s220', '=s1000') : f.webContentLink;
          // Original quality download URL via our serverless proxy (uses Google Drive alt=media)
          const originalUrl = `https://pickygraph.biz.id/api/download?fileId=${f.id}`;
          const selected = selections.find((s: any) => s.photo_id === f.id);
          
          return {
            id: f.id,
            url: previewUrl,        // For gallery display (thumbnail quality, fast loading)
            originalUrl: originalUrl, // For database storage & admin download (ORIGINAL quality)
            isLiked: !!selected,
            printSize: selected ? selected.print_size : null,
          };
        });

        setPhotos(drivePhotos);
      } catch (err: any) {
        setError(err.message || 'Terjadi kesalahan.');
      } finally {
        setLoading(false);
      }
  };

  useEffect(() => {
    if (isAuthenticated && project?.id && photos.length === 0) {
      loadPhotos();
    }
  }, [isAuthenticated, project?.id]);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === project?.client_password) {
      setIsAuthenticated(true);
      setPasswordError('');
    } else {
      setPasswordError('Password salah. Silakan coba lagi.');
    }
  };

  const toggleLike = (id: string) => {
    if (project?.status === 'completed' || project?.status === 'submitted') return;
    
    setPhotos(prev => {
      const currentSelected = prev.filter(p => p.isLiked).length;
      const photo = prev.find(p => p.id === id);
      
      // Jika akan me-like tapi kuota sudah penuh
      if (!photo?.isLiked && currentSelected >= (project?.selection_limit || 50)) {
        showAlert('Batas Tercapai', `Batas maksimal pilihan foto adalah ${project?.selection_limit} foto.`, 'warning');
        return prev;
      }
      
      return prev.map(p => p.id === id ? { ...p, isLiked: !p.isLiked } : p);
    });
  };

  const setPrintSize = (id: string, size: string | null) => {
    if (project?.status === 'completed' || project?.status === 'submitted') return;
    setPhotos(photos.map(p => p.id === id ? { ...p, printSize: size, isLiked: true } : p));
  };

  const submitSelections = async () => {
    if (!project) return;
    const selected = photos.filter(p => p.isLiked);
    if (selected.length === 0) {
      showAlert('Perhatian', 'Anda belum memilih foto sama sekali.', 'warning');
      return;
    }

    showConfirm('Kirim Pilihan', `Anda memilih ${selected.length} foto. Yakin ingin mengirim pilihan ini ke fotografer? Project akan dikunci.`, async () => {
      setSubmitting(true);
      try {
        const res = await fetch(`/api/gallery/${slug}/submit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            projectId: project.id,
            clientName: project.client_name,
            selections: selected
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Gagal mengirim pilihan');

        setProject({ ...project, status: 'submitted' });
        showAlert('Berhasil', 'Pilihan foto Anda telah dikirim ke fotografer.', 'success');
      } catch (err: any) {
        showAlert('Gagal', 'Gagal mengirim pilihan: ' + err.message, 'error');
        console.error(err);
      } finally {
        setSubmitting(false);
      }
    });
  };

  const requestRevision = async () => {
    showConfirm('Minta Revisi', 'Anda yakin ingin meminta revisi? Pilihan sebelumnya tidak akan dihapus.', async () => {
      setSubmitting(true);
      try {
        const res = await fetch('/api/project/revise', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ projectId: project.id })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Gagal meminta revisi');
        
        setProject({ ...project, status: data.status, revision_count: data.revision_count });
        showAlert('Berhasil', data.message, 'success');
      } catch(err: any) {
        showAlert('Gagal', 'Gagal meminta revisi: ' + err.message, 'error');
      } finally {
        setSubmitting(false);
      }
    });
  };

  if (loading) return <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}><Loader2 className="animate-spin" size={32} /></div>;
  if (error) return <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>{error}</div>;

  const selectedCount = photos.filter(p => p.isLiked).length;
  const isCompleted = project?.status === 'completed';
  const isSubmitted = project?.status === 'submitted';
  const isRevRequested = project?.status === 'revision_requested';
  const isLocked = isCompleted || isSubmitted || isRevRequested;

  if (!isAuthenticated && project) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel" 
          style={{ maxWidth: '400px', width: '100%', padding: '2.5rem', borderRadius: '1.5rem', textAlign: 'center' }}
        >
          <div style={{ marginBottom: '2rem' }}>
            <img src={project.custom_logo || "/pickygraph.png"} alt="Galeri Klien Fotografer - Aplikasi Seleksi Foto - Client Proofing Web" style={{ height: project?.custom_logo_size ? `${project.custom_logo_size}px` : (project?.custom_logo ? '45px' : '40px'), width: 'auto', maxHeight: '80px', maxWidth: '260px', objectFit: 'contain', marginBottom: '1.5rem', filter: project.custom_logo ? 'none' : 'brightness(0) invert(1)', borderRadius: project.custom_logo ? '0.5rem' : '0' }} />
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{project.title}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Oleh {project.client_name}</p>
          </div>
          
          <form onSubmit={handlePasswordSubmit}>
            <div style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Password Akses</label>
              <input 
                type="password" 
                value={passwordInput}
                onChange={e => setPasswordInput(e.target.value)}
                placeholder="Masukkan password..."
                style={{ width: '100%', padding: '1rem', borderRadius: '0.75rem', backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-primary)', outline: 'none' }}
                required
              />
              {passwordError && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.5rem' }}>{passwordError}</p>}
            </div>
            
            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '1rem' }}>
              Buka Galeri
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-dark)' }}>
      {showWelcome && project && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }} 
          exit={{ opacity: 0, y: -20 }}
          style={{ position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)', padding: '1rem 2rem', borderRadius: '2rem', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', zIndex: 100, border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '1rem' }}
        >
          <span>Selamat Datang, <strong>{project.client_name}</strong>! 👋</span>
          <button onClick={() => setShowWelcome(false)} style={{ color: 'var(--text-secondary)', background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={16} /></button>
        </motion.div>
      )}
      <header className="glass-panel" style={{ padding: '1rem 2rem', position: 'sticky', top: 0, zIndex: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <img src={project?.custom_logo || "/pickygraph.png"} alt="Galeri Klien Fotografer - Aplikasi Seleksi Foto - Client Proofing Web" style={{ height: project?.custom_logo_size ? `${project.custom_logo_size}px` : '40px', maxHeight: '52px', maxWidth: '220px', width: 'auto', objectFit: 'contain', filter: project?.custom_logo ? (isLightMode ? 'drop-shadow(0px 3px 12px rgba(0, 0, 0, 0.15)) drop-shadow(0px 1px 3px rgba(0, 0, 0, 0.08))' : 'none') : (isLightMode ? 'invert(1) hue-rotate(180deg)' : 'none'), borderRadius: project?.custom_logo ? '0.5rem' : '0' }} />
          <div>
            <h1 style={{ fontSize: '1.25rem', margin: 0 }}>{project?.title}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: 0 }}>Klien: {project?.client_name}</p>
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
            <p style={{ fontWeight: 'bold', margin: 0 }}>{selectedCount} / {project?.selection_limit} Terpilih</p>
            {isCompleted && <p style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 'bold', margin: 0 }}>Terkunci (Selesai)</p>}
            {isRevRequested && <p style={{ fontSize: '0.75rem', color: '#f59e0b', fontWeight: 'bold', margin: 0 }}>Menunggu Revisi</p>}
          </div>
          
          {(isSubmitted || isCompleted) ? (
            <button 
              className="btn-outline" 
              style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center' }}
              onClick={requestRevision}
              disabled={submitting}
            >
              Minta Revisi
            </button>
          ) : (
            <>
              {viewMode === 'grid' && selectedCount > 0 && (
                <button 
                  className="btn-outline" 
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}
                  onClick={() => setViewMode('review')}
                >
                  {isLocked ? 'Lihat Pilihan Saya' : 'Tinjau Foto'}
                </button>
              )}
              
              {viewMode === 'review' && (
                <button 
                  className="btn-outline" 
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}
                  onClick={() => setViewMode('grid')}
                >
                  {isLocked ? 'Lihat Semua Foto' : 'Kembali Memilih'}
                </button>
              )}

              <button 
                className="btn-primary" 
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: isLocked || submitting ? 0.5 : 1, cursor: isLocked || submitting ? 'not-allowed' : 'pointer' }}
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
                disabled={isLocked || submitting}
              >
                {submitting ? <Loader2 className="animate-spin" size={18} /> : <Check size={18} />} 
                {isLocked ? 'Sudah Dikirim' : 'Kirim Pilihan'}
              </button>
            </>
          )}
        </div>
      </header>

      {/* Warning Modal */}
      <AnimatePresence>
        {showWarningModal && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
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
              <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: 1.6 }}>Tinjau terlebih dahulu sebelum mengirim ke fotografer anda. Pastikan semua foto yang Anda pilih sudah benar.</p>
              
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button 
                  className="btn-outline" 
                  style={{ flex: 1, padding: '1rem', fontSize: '1rem', fontWeight: 'bold' }}
                  onClick={() => setShowWarningModal(false)}
                >
                  Batal
                </button>
                <button 
                  className="btn-primary" 
                  style={{ flex: 1, padding: '1rem', fontSize: '1rem', fontWeight: 'bold' }}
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

      <main style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
        
        {viewMode === 'review' && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }} 
            animate={{ opacity: 1, y: 0 }}
            style={{ marginBottom: '2rem', textAlign: 'center' }}
          >
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>Mode Tinjauan</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Silakan cek kembali {selectedCount} foto yang telah Anda pilih sebelum dikirim.</p>
          </motion.div>
        )}

        <div className="masonry-grid">
          {photos.filter(p => viewMode === 'grid' || p.isLiked).map((photo, idx) => (
            <motion.div 
              key={photo.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: (idx % 10) * 0.05 }} // modulo delay to prevent long waits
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
                    <p style={{ width: '100%', fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>Opsi Cetak:</p>
                    {['Original', '4R', '5R', '10R'].map(size => (
                      <button 
                        key={size}
                        onClick={() => setPrintSize(photo.id, photo.printSize === size ? null : size)}
                        disabled={isCompleted}
                        style={{ 
                          padding: '0.25rem 0.5rem', 
                          borderRadius: '0.25rem', 
                          fontSize: '0.75rem',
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
        
        {photos.filter(p => viewMode === 'grid' || p.isLiked).length === 0 && !loading && (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)', width: '100%' }}>
            {viewMode === 'review' ? 'Anda belum memilih foto sama sekali.' : 'Tidak ada foto ditemukan di folder Google Drive ini.'}
          </div>
        )}
      </main>
    </div>
  );
}
