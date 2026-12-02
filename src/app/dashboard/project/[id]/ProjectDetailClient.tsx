"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../../../../context/AuthContext';
import { useModal } from '../../../../context/ModalContext';
import { ArrowLeft, Download, Loader2, Image as ImageIcon, Archive } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export default function ProjectDetailClient({ id }: { id: string }) {
  const { token } = useAuth();
  const { showAlert, showConfirm } = useModal();
  const [project, setProject] = useState<any>(null);
  const [selections, setSelections] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isZipping, setIsZipping] = useState(false);
  const [zipProgress, setZipProgress] = useState(0);
  const [isActionLoading, setIsActionLoading] = useState(false);

  useEffect(() => {
    fetchProject();
  }, [id, token]);

  const fetchProject = async () => {
    if (!token) return;
    try {
      const res = await fetch(`/api/user/projects?id=${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch project');
      
      setProject(data.project);
      setSelections(data.selections || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTxt = () => {
    if (selections.length === 0) return;
    const text = selections.join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Pilihan_${project.client_name.replace(/\s+/g, '_')}_${project.title.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadZip = async () => {
    if (selections.length === 0) return;

    setIsZipping(true);
    setZipProgress(0);

    // Validasi isi respons BENAR-BENAR gambar: cek Content-Type dan magic bytes.
    // Tanpa ini, body error berformat JSON/HTML yang lolos dengan status 200
    // (halaman blokir / pesan error) ikut tersimpan ke ZIP sebagai "foto" —
    // inilah akar keluhan unduhan menghasilkan file .json, bukan .jpg.
    const IMAGE_MAGIC: { test: (b: Uint8Array) => boolean; ext: string }[] = [
      { test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff, ext: 'jpg' }, // JPEG
      { test: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47, ext: 'png' }, // PNG
      { test: (b) => b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46, ext: 'gif' }, // GIF
      {
        test: (b) =>
          b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
          b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50,
        ext: 'webp' // WebP (RIFF....WEBP)
      },
      {
        test: (b) => b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70,
        ext: 'heic' // HEIC/HEIF/AVIF (....ftyp)
      }
    ];

    // Ambil satu foto dengan retry (maks 3x, backoff eksponensial) untuk 429/5xx & error jaringan.
    // Nama file asli diambil dari header Content-Disposition proxy bila tersedia.
    const fetchPhoto = async (fileUrl: string, index: number): Promise<{ blob: Blob; name: string }> => {
      let lastError: Error = new Error('Unknown error');
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          const res = await fetch(fileUrl);
          if (res.ok) {
            const contentType = (res.headers.get('Content-Type') || '').toLowerCase();
            if (contentType.includes('application/json') || contentType.includes('text/html') || contentType.includes('text/plain')) {
              throw new Error(`Respons bukan gambar (${contentType})`);
            }
            const blob = await res.blob();
            const head = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
            const magic = IMAGE_MAGIC.find((m) => head.length >= 8 && m.test(head));
            if (!magic) {
              throw new Error('Isi file tidak dikenali sebagai gambar (magic bytes tidak cocok)');
            }
            const disposition = res.headers.get('Content-Disposition') || '';
            const match = disposition.match(/filename="?([^";]+)"?/i);
            return { blob, name: match ? match[1] : `Pilihan_${index + 1}.${magic.ext}` };
          }
          lastError = new Error(`HTTP ${res.status}`);
          if (res.status !== 429 && res.status < 500) break; // 4xx lain tidak perlu retry
        } catch (err: any) {
          lastError = err;
        }
        if (attempt < 3) {
          await new Promise((r) => setTimeout(r, 1000 * Math.pow(2, attempt - 1)));
        }
      }
      throw lastError;
    };

    const failed: string[] = [];
    let succeeded = 0;

    try {
      const zip = new JSZip();
      const folderName = `Pilihan_${project.client_name.replace(/\s+/g, '_')}`;
      const folder = zip.folder(folderName);
      const usedNames = new Set<string>();

      for (let i = 0; i < selections.length; i++) {
        const fileUrl = selections[i];
        try {
          const { blob, name } = await fetchPhoto(fileUrl, i);

          // Hindari nama ganda di dalam ZIP
          let finalName = name;
          let counter = 2;
          while (usedNames.has(finalName)) {
            const dot = name.lastIndexOf('.');
            finalName = dot > 0 ? `${name.slice(0, dot)}_${counter}${name.slice(dot)}` : `${name}_${counter}`;
            counter++;
          }
          usedNames.add(finalName);

          folder?.file(finalName, blob);
          succeeded++;
        } catch (err) {
          // Satu foto gagal TIDAK membatalkan seluruh ZIP — catat dan lanjut
          console.error(`Gagal mengunduh foto ke-${i + 1}:`, err);
          failed.push(`Foto ke-${i + 1}`);
        }

        setZipProgress(Math.round(((i + 1) / selections.length) * 100));
      }

      if (succeeded === 0) {
        showAlert('Gagal', 'Semua foto gagal diunduh. Periksa koneksi Anda lalu coba lagi.', 'error');
        return;
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      saveAs(zipBlob, `${folderName}_${project.title.replace(/\s+/g, '_')}.zip`);

      if (failed.length > 0) {
        showAlert(
          'Selesai Sebagian',
          `${succeeded} dari ${selections.length} foto berhasil dimasukkan ke ZIP. Yang gagal: ${failed.join(', ')}. Silakan unduh ulang foto yang gagal secara manual.`,
          'warning'
        );
      } else {
        showAlert('Berhasil', `${succeeded} foto berhasil diunduh sebagai ZIP.`, 'success');
      }
    } catch (err: any) {
      showAlert('Gagal', 'Gagal membuat file ZIP: ' + err.message, 'error');
    } finally {
      setIsZipping(false);
      setZipProgress(0);
    }
  };

  const handleAction = async (action: 'complete' | 'approve_revise' | 'reject_revise') => {
    showConfirm('Konfirmasi', 'Anda yakin melakukan tindakan ini?', async () => {
      setIsActionLoading(true);
      try {
        const res = await fetch('/api/user/projects/action', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ projectId: id, action })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        
        setProject({ ...project, status: data.status });
        showAlert('Berhasil', 'Berhasil diperbarui.', 'success');
      } catch(err: any) {
        showAlert('Gagal', 'Gagal: ' + err.message, 'error');
      } finally {
        setIsActionLoading(false);
      }
    });
  };

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><Loader2 className="animate-spin" /></div>;
  }

  if (error) {
    return (
      <div>
        <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          <ArrowLeft size={20} /> Kembali
        </Link>
        <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '1rem', borderRadius: '0.5rem' }}>
          Error: {error}
        </div>
      </div>
    );
  }

  return (
    <div>
      <Link href="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', marginBottom: '2rem', textDecoration: 'none' }}>
        <ArrowLeft size={20} /> Kembali ke Project Saya
      </Link>

      <div className="glass-panel" style={{ padding: 'clamp(1.1rem, 3.5vw, 2rem)', borderRadius: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{project.title}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>Klien: {project.client_name}</p>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
            <span style={{ 
              padding: '0.5rem 1rem', borderRadius: '2rem', fontWeight: 'bold', 
              backgroundColor: project.status === 'completed' ? 'rgba(16, 185, 129, 0.2)' : project.status === 'submitted' ? 'rgba(44, 176, 212, 0.2)' : project.status === 'revision_requested' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)', 
              color: project.status === 'completed' ? '#10b981' : project.status === 'submitted' ? '#2CB0D4' : project.status === 'revision_requested' ? '#ef4444' : '#f59e0b' 
            }}>
              Status: {project.status === 'completed' ? 'Selesai (Terkunci)' : project.status === 'submitted' ? 'Klien Telah Memilih' : project.status === 'revision_requested' ? 'Menunggu Persetujuan Revisi' : 'Menunggu Pilihan Klien'}
            </span>
            
            {project.status === 'submitted' && (
              <button 
                onClick={() => handleAction('complete')} 
                disabled={isActionLoading}
                className="btn-primary" 
                style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
              >
                {isActionLoading ? 'Memproses...' : 'Selesaikan & Kunci Pilihan'}
              </button>
            )}

            {project.status === 'revision_requested' && (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => handleAction('approve_revise')} disabled={isActionLoading} className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>Setujui Revisi</button>
                <button onClick={() => handleAction('reject_revise')} disabled={isActionLoading} className="btn-outline" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', borderColor: '#ef4444', color: '#ef4444' }}>Tolak</button>
              </div>
            )}
          </div>
        </div>
        
        <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
          <div style={{ backgroundColor: 'var(--bg-dark)', padding: '1.5rem', borderRadius: '1rem' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Jumlah Dipilih</p>
            <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{selections.length} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: 'normal' }}>/ {project.selection_limit} foto</span></p>
          </div>
          <div style={{ backgroundColor: 'var(--bg-dark)', padding: '1.5rem', borderRadius: '1rem' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Link Akses Klien</p>
            <p style={{ fontSize: '1rem', wordBreak: 'break-all' }}>/{project.slug}</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ImageIcon size={24} /> Daftar Foto Pilihan
        </h2>
        {selections.length > 0 && (
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button onClick={handleDownloadTxt} className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'var(--bg-dark)' }} disabled={isZipping}>
              <Download size={18} /> Download List (.txt)
            </button>
            <button onClick={handleDownloadZip} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} disabled={isZipping}>
              {isZipping ? (
                <><Loader2 size={18} className="animate-spin" /> Mengemas ZIP ({zipProgress}%)</>
              ) : (
                <><Archive size={18} /> Download Semua (.zip)</>
              )}
            </button>
          </div>
        )}
      </div>

      {selections.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center', borderRadius: '1rem' }}>
          <p style={{ color: 'var(--text-secondary)' }}>Klien belum memilih foto satupun.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
          {selections.map((fileUrl, idx) => (
            <div key={idx} className="glass-panel" style={{ padding: '1rem', borderRadius: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ position: 'relative', width: '100%', aspectRatio: '3/2', overflow: 'hidden', borderRadius: '0.5rem', backgroundColor: 'var(--bg-dark)' }}>
                <img 
                  src={`${fileUrl}&inline=true`} 
                  alt={`Pilihan ${idx + 1}`} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  loading="lazy"
                />
                <div style={{ position: 'absolute', top: '0.5rem', left: '0.5rem', backgroundColor: 'rgba(0,0,0,0.6)', color: 'white', padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.875rem', fontWeight: 'bold' }}>
                  {idx + 1}
                </div>
              </div>
              
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener"
                className="btn-outline" 
                style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}
                download
              >
                <Download size={16} /> Buka / Download Asli
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
