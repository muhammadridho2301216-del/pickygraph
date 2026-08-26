"use client";

import React, { useState, useCallback } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useModal } from '../../../context/ModalContext';
import { Briefcase, Link as LinkIcon, Palette, MessageCircle, Loader2, Check, Crop as CropIcon, ZoomIn, X, Upload, Maximize2, Sun, Moon } from 'lucide-react';
import Cropper from 'react-easy-crop';
import { getCroppedImg } from '../../../lib/cropImage';

export default function EnterpriseClient() {
  const { user, token, refreshUser } = useAuth();
  const { showAlert } = useModal();

  // For non-enterprise
  const [domainRequest, setDomainRequest] = useState('');

  // For enterprise
  const [formData, setFormData] = useState({
    custom_domain: user?.customDomain || '',
    custom_logo: user?.customLogo || '',
    custom_logo_size: user?.customLogoSize || 65
  });
  const [saving, setSaving] = useState(false);
  const [previewLightMode, setPreviewLightMode] = useState(false);

  // Crop Modal States
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState<number | undefined>(undefined); // Custom/Free layout default
  const [nativeAspect, setNativeAspect] = useState<number | undefined>(undefined);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const isDomainLocked = user ? ['nikimoto.id@yahoo.com', 'sulhanbaharsyah@gmail.com'].includes(user.email) : false;

  React.useEffect(() => {
    if (user) {
      setFormData({
        custom_domain: user.customDomain || '',
        custom_logo: user.customLogo || '',
        custom_logo_size: user.customLogoSize || 65
      });
    }
  }, [user]);

  const onCropComplete = useCallback((_croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        const src = reader.result as string;
        setImageSrc(src);
        setCrop({ x: 0, y: 0 });
        setZoom(1);

        // Detect natural image proportions so layout fits original photo perfectly
        const img = new Image();
        img.src = src;
        img.onload = () => {
          if (img.naturalWidth && img.naturalHeight) {
            const calculated = img.naturalWidth / img.naturalHeight;
            setNativeAspect(calculated);
            setAspect(calculated); // Automatically adapt to original photo layout
          } else {
            setNativeAspect(undefined);
            setAspect(undefined);
          }
        };

        setCropModalOpen(true);
      });
      reader.readAsDataURL(file);
      e.target.value = '';
    }
  };

  const handleCropAndUpload = async () => {
    if (!imageSrc || !croppedAreaPixels) return;

    setUploadingLogo(true);
    try {
      // 1. Get cropped image blob from canvas
      const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels);

      // 2. Upload blob to Cloudinary
      const fd = new FormData();
      fd.append('file', croppedBlob, 'logo.png');
      fd.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'rfx_porto');
      const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'dwy3ppmpk';

      const r = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: fd
      });
      const data = await r.json();

      if (data.secure_url) {
        setFormData(prev => ({ ...prev, custom_logo: data.secure_url }));
        setCropModalOpen(false);
        setImageSrc(null);
        showAlert('Berhasil', 'Logo berhasil dipotong & diupload! Klik "Simpan Konfigurasi" untuk menyimpan.', 'success');
      } else {
        throw new Error(data.error?.message || 'Upload gagal');
      }
    } catch (e: any) {
      console.error('[Crop & Upload Error]', e);
      showAlert('Gagal', 'Terjadi kesalahan saat memotong atau mengunggah logo: ' + e.message, 'error');
    } finally {
      setUploadingLogo(false);
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/user/enterprise', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        showAlert('Berhasil', 'Konfigurasi Enterprise berhasil disimpan!', 'success');
        await refreshUser();
      } else {
        const d = await res.json().catch(() => ({}));
        showAlert('Gagal', 'Gagal menyimpan: ' + (d.error || res.statusText), 'error');
      }
    } catch (err: any) {
      showAlert('Error', err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  if (user.isEnterprise) {
    return (
      <div style={{ maxWidth: '850px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2.25rem', marginBottom: '2rem', fontWeight: 800 }}>Konfigurasi <span style={{ color: 'var(--primary)' }}>Enterprise</span></h1>

        <div className="glass-panel" style={{ padding: 'clamp(1.1rem, 3.5vw, 2rem)', borderRadius: '1.25rem' }}>
          <form onSubmit={saveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

            {/* Custom Logo Section */}
            <div>
              <h3 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.2rem' }}>
                <Palette size={20} color="var(--primary)" /> Logo Kustom Studio
              </h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
                Logo ini akan menggantikan logo Favora.pics di semua galeri klien Anda. Ukuran layout menyesuaikan proporsi asli logo Anda secara fleksibel.
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                {/* Flexible Proportion Preview Container */}
                <div style={{ minWidth: '140px', maxWidth: '280px', minHeight: '80px', maxHeight: '140px', borderRadius: '1rem', backgroundColor: 'var(--bg-dark)', border: '2px dashed var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: '0.75rem', flexShrink: 0 }}>
                  {formData.custom_logo ? (
                    <img src={formData.custom_logo} alt="Custom Logo Studio" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                  ) : (
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textAlign: 'center' }}>Belum ada logo</span>
                  )}
                </div>

                <div style={{ flex: 1, minWidth: '220px' }}>
                  <label className="btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '0.75rem 1.25rem', fontSize: '0.9rem' }}>
                    <CropIcon size={18} color="var(--primary)" /> Pilih & Potong Logo Baru
                    <input type="file" accept="image/*" onChange={handleSelectFile} style={{ display: 'none' }} disabled={saving} />
                  </label>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                    Ukuran crop otomatis menyesuaikan layout rasio foto asli Anda tanpa batasan kotak kaku.
                  </p>
                </div>
              </div>
              {/* Custom Logo Size Slider & Live Preview */}
              {formData.custom_logo && (
                <div style={{ marginTop: '1.5rem', backgroundColor: 'var(--bg-dark)', padding: '1.25rem', borderRadius: '1rem', border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Maximize2 size={16} color="var(--primary)" /> Ukuran Display Logo di Galeri Klien
                    </label>
                    <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--primary)', backgroundColor: 'rgba(44, 176, 212, 0.1)', padding: '0.2rem 0.6rem', borderRadius: '0.5rem', border: '1px solid var(--border)', fontFamily: 'monospace' }}>
                      {formData.custom_logo_size}px
                    </span>
                  </div>

                  <input
                    type="range"
                    min={25}
                    max={65}
                    step={1}
                    value={formData.custom_logo_size || 40}
                    onChange={e => setFormData({ ...formData, custom_logo_size: Number(e.target.value) })}
                    style={{ width: '100%', accentColor: 'var(--primary)', cursor: 'pointer' }}
                  />
                  
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                    Geser slider untuk mempresisikan tinggi logo di header galeri (Rekomendasi: 35px - 50px).
                  </p>

                  {/* Live Preview Box Header Mockup */}
                  <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px dashed var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                      <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Simulasi Realtime Header Galeri Klien:
                      </p>
                      <button
                        type="button"
                        onClick={() => setPreviewLightMode(!previewLightMode)}
                        className="btn-outline"
                        style={{ padding: '0.25rem 0.65rem', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                      >
                        {previewLightMode ? <><Sun size={14} color="#f59e0b" /> Mode Terang Active</> : <><Moon size={14} color="#3b82f6" /> Mode Gelap Active</>}
                      </button>
                    </div>

                    <div style={{
                      backgroundColor: previewLightMode ? '#ffffff' : 'var(--bg-card)',
                      color: previewLightMode ? '#0f172a' : 'var(--text-primary)',
                      padding: '0.875rem 1.25rem',
                      borderRadius: '0.75rem',
                      border: previewLightMode ? '1px solid #e2e8f0' : '1px solid var(--border)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      overflow: 'hidden',
                      transition: 'all 0.3s ease'
                    }}>
                      <img
                        src={formData.custom_logo}
                        alt="Preview Logo"
                        style={{
                          height: `${formData.custom_logo_size || 40}px`,
                          maxHeight: '52px',
                          maxWidth: '220px',
                          width: 'auto',
                          objectFit: 'contain',
                          filter: previewLightMode ? 'drop-shadow(0px 1px 2px rgba(0, 0, 0, 0.35)) drop-shadow(0px 4px 8px rgba(0, 0, 0, 0.22))' : 'none'
                        }}
                      />
                      <div style={{ borderLeft: previewLightMode ? '1px solid #cbd5e1' : '1px solid var(--border)', paddingLeft: '1rem' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: previewLightMode ? '#0f172a' : 'var(--text-primary)', display: 'block' }}>Judul Galeri Project</span>
                        <span style={{ fontSize: '0.75rem', color: previewLightMode ? '#64748b' : 'var(--text-secondary)' }}>Klien: Nama Klien Anda</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <hr style={{ borderColor: 'var(--border)' }} />

            {/* Custom Domain Section */}
            <div>
              <h3 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.2rem' }}>
                <LinkIcon size={20} color="var(--primary)" /> Custom Domain Studio
              </h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.875rem' }}>
                {isDomainLocked
                  ? 'Fitur Custom Domain Segera Hadir!'
                  : 'Domain yang sudah aktif/dibeli. Digunakan otomatis saat Anda menyalin link project.'}
              </p>
              <input
                type="text"
                placeholder="Contoh: galeri.studioanda.com"
                value={formData.custom_domain}
                onChange={e => setFormData({ ...formData, custom_domain: e.target.value })}
                className="form-input"
                style={{ width: '100%', opacity: isDomainLocked ? 0.5 : 1, cursor: isDomainLocked ? 'not-allowed' : 'text' }}
                disabled={isDomainLocked || saving}
              />
            </div>

            <button type="submit" className="btn-primary" disabled={saving} style={{ alignSelf: 'flex-start' }}>
              {saving ? <Loader2 className="animate-spin" size={18} /> : <Check size={18} />} Simpan Konfigurasi Enterprise
            </button>
          </form>
        </div>

        {/* Modal Crop Logo */}
        {cropModalOpen && imageSrc && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: '1rem' }}>
            <div className="glass-panel-elevated animate-fade-in" style={{ width: '100%', maxWidth: '680px', borderRadius: '1.5rem', overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}>
              {/* Header Modal */}
              <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--bg-card)' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CropIcon size={20} color="var(--primary)" /> Potong & Atur Ukuran Logo
                </h3>
                <button onClick={() => setCropModalOpen(false)} style={{ color: 'var(--text-secondary)', padding: '0.25rem' }}>
                  <X size={22} />
                </button>
              </div>

              {/* Cropper Container Area */}
              <div style={{ position: 'relative', width: '100%', height: '360px', backgroundColor: '#000' }}>
                <Cropper
                  image={imageSrc}
                  crop={crop}
                  zoom={zoom}
                  aspect={aspect}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onCropComplete}
                />
              </div>

              {/* Controls Toolbar */}
              <div style={{ padding: '1.25rem 1.5rem', backgroundColor: 'var(--bg-card)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Zoom & Aspect Ratio Selection */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                  {/* Zoom Slider */}
                  <div style={{ flex: 1, minWidth: '180px', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <ZoomIn size={18} color="var(--text-secondary)" />
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Zoom:</span>
                    <input
                      type="range"
                      min={1}
                      max={3}
                      step={0.1}
                      value={zoom}
                      onChange={e => setZoom(Number(e.target.value))}
                      style={{ flex: 1, accentColor: 'var(--primary)' }}
                    />
                  </div>

                  {/* Flexible Aspect Ratio Presets */}
                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                    {nativeAspect && (
                      <button
                        type="button"
                        onClick={() => setAspect(nativeAspect)}
                        className={aspect === nativeAspect ? 'btn-primary' : 'btn-outline'}
                        style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                      >
                        Asli Foto
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setAspect(undefined)}
                      className={aspect === undefined ? 'btn-primary' : 'btn-outline'}
                      style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                    >
                      Bebas (Custom)
                    </button>
                    <button
                      type="button"
                      onClick={() => setAspect(1)}
                      className={aspect === 1 ? 'btn-primary' : 'btn-outline'}
                      style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                    >
                      1:1 Square
                    </button>
                    <button
                      type="button"
                      onClick={() => setAspect(4 / 3)}
                      className={aspect === 4 / 3 ? 'btn-primary' : 'btn-outline'}
                      style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                    >
                      4:3
                    </button>
                    <button
                      type="button"
                      onClick={() => setAspect(16 / 9)}
                      className={aspect === 16 / 9 ? 'btn-primary' : 'btn-outline'}
                      style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                    >
                      16:9
                    </button>
                  </div>
                </div>

                {/* Footer Action Buttons */}
                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setCropModalOpen(false)}
                    className="btn-outline"
                    disabled={uploadingLogo}
                    style={{ flex: 1 }}
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleCropAndUpload}
                    className="btn-primary"
                    disabled={uploadingLogo}
                    style={{ flex: 1.5 }}
                  >
                    {uploadingLogo ? (
                      <><Loader2 className="animate-spin" size={18} /> Mengunggah...</>
                    ) : (
                      <><Upload size={18} /> Potong & Upload Logo</>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const waText = encodeURIComponent(`Halo Admin Favora.pics, 
Saya tertarik upgrade ke paket Enterprise "Terima Beres".

Berikut data akun saya:
- Nama Studio: ${user.studioName}
- Email Akun: ${user.email}
- Domain yang Diinginkan: ${domainRequest || '[Belum Diisi]'}

Mohon panduannya untuk proses pembayaran. Terima kasih!`);

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', fontWeight: 800 }}>Favora.pics <span style={{ color: 'var(--primary)' }}>Enterprise</span></h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem' }}>Bawa profesionalisme studio Anda ke level selanjutnya dengan layanan "Terima Beres".</p>
      </div>

      <div className="glass-panel" style={{ padding: 'clamp(1.25rem, 5vw, 2.5rem)', borderRadius: '1.5rem', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Briefcase color="var(--primary)" /> Apa itu Enterprise "Terima Beres"?
        </h2>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
          Paket Enterprise dirancang khusus untuk studio fotografi yang ingin tampil sepenuhnya mandiri (White-label).
          Prioritas kami adalah <strong>Full Support & Service</strong>, artinya Anda cukup bersantai dan kami yang akan menyiapkan seluruh keperluan domain Anda.
        </p>

        <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', marginTop: '2rem' }}>Keuntungan White-label</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
          <div style={{ padding: '1.5rem', backgroundColor: 'var(--bg-elevated)', borderRadius: '1rem', border: '1px solid var(--border)' }}>
            <LinkIcon size={32} color="var(--primary)" style={{ marginBottom: '1rem' }} />
            <h4 style={{ fontSize: '1.125rem', marginBottom: '0.5rem' }}>Custom Domain Tanpa Repot</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Kirim link ke klien menggunakan URL milik Anda sendiri. Kami yang akan bantu urus dari awal hingga online!</p>
          </div>
          <div style={{ padding: '1.5rem', backgroundColor: 'var(--bg-elevated)', borderRadius: '1rem', border: '1px solid var(--border)' }}>
            <Palette size={32} color="var(--primary)" style={{ marginBottom: '1rem' }} />
            <h4 style={{ fontSize: '1.125rem', marginBottom: '0.5rem' }}>Custom Logo dengan Fitur Crop</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Logo Favora.pics akan digantikan oleh logo studio Anda yang dapat dipotong & diatur ukurannya dengan presisi.</p>
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '3rem 2rem', borderRadius: '1.5rem', textAlign: 'center', background: 'linear-gradient(135deg, rgba(44, 176, 212, 0.1), rgba(10, 22, 32, 0.8))' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem', fontWeight: 800 }}>Upgrade Sekarang</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '1rem' }}>
          Silakan masukkan nama domain impian Anda di bawah ini, lalu klik tombol WhatsApp untuk memproses langganan bersama Admin.
        </p>

        <div style={{ maxWidth: '400px', margin: '0 auto 2rem' }}>
          <input
            type="text"
            placeholder="Contoh: galeri.studioanda.com"
            value={domainRequest}
            onChange={e => setDomainRequest(e.target.value)}
            className="form-input"
            style={{ width: '100%', textAlign: 'center', padding: '1rem', fontSize: '1.125rem' }}
          />
        </div>

        <a
          href={`https://wa.me/6285731021469?text=${waText}`}
          target="_blank"
          rel="noreferrer"
          className="btn-primary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 2rem', fontSize: '1.125rem' }}
        >
          <MessageCircle size={24} /> Hubungi via WhatsApp
        </a>
      </div>
    </div>
  );
}
