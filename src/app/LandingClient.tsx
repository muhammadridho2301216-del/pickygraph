"use client";

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Camera, Image as ImageIcon, Zap, CheckCircle, ChevronDown, Heart, Sun, Check, ArrowRight } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import { useTheme } from '../context/ThemeContext';

export default function LandingClient() {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [blogs, setBlogs] = useState<any[]>([]);
  const [currentBlogIndex, setCurrentBlogIndex] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    
    fetch('/api/blog')
      .then(res => res.json())
      .then(data => {
        if (data.blogs && data.blogs.length > 0) {
          setBlogs(data.blogs.slice(0, 3));
        }
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (blogs.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentBlogIndex(prev => (prev + 1) % blogs.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [blogs.length]);

  const faqs = [
    { q: "Apa itu Pickygraph?", a: "Pickygraph adalah platform cerdas berbasis web yang dirancang khusus untuk fotografer profesional. Kami mempermudah proses pengiriman galeri foto mentah ke klien, memungkinkan mereka memilih foto favorit dengan mudah, tanpa fotografer harus repot menggunakan flashdisk atau link Google Drive biasa." },
    { q: "Bagaimana cara kerja Pickygraph?", a: "Cukup upload foto Anda ke Google Drive dan dapatkan Folder ID-nya. Masukkan ke dalam dashboard Pickygraph. Sistem akan membuatkan link eksklusif (contoh: pickygraph.com/wedding-anna) untuk dikirim ke klien. Klien tinggal memilih foto favorit di browser mereka." },
    { q: "Apakah kualitas foto akan menurun?", a: "Tidak! Saat dikirim ke klien, kami menampilkan versi preview agar ringan diakses. Namun saat Anda atau klien ingin mengunduh foto yang telah dipilih, sistem kami akan proxy-download file resolusi asli langsung dari Google Drive Anda." },
    { q: "Apakah klien perlu menginstal aplikasi?", a: "Sama sekali tidak. Pickygraph sepenuhnya berbasis web (SaaS) dan sangat mobile-friendly. Klien Anda bisa memilih foto langsung dari Safari, Chrome, atau browser apa pun di HP mereka." },
    { q: "Bagaimana sistem pembayarannya?", a: "Kami menyediakan paket Gratis (selamanya) dengan limit 2 project aktif. Jika Anda butuh unlimited project, Anda bisa upgrade ke akun Pro hanya dengan Rp 25.000 untuk 2 bulan, terotomatisasi penuh via Webhook Saweria." }
  ];

  const toggleFaq = (index: number) => {
    if (openFaq === index) setOpenFaq(null);
    else setOpenFaq(index);
  };

  const mockupImages = [
    { img: 'https://lh3.googleusercontent.com/d/1jMDpop1Yr7i3hi5qtMtew_tNj6yhdBbr', liked: true },
    { img: 'https://lh3.googleusercontent.com/d/1AxUro0mTcxx0jqbolNuXK5QcSfjfOGtX', liked: true },
    { img: 'https://lh3.googleusercontent.com/d/1vKU0F1a62gGXlRjv8WYPvT5AwsW0oa-g', liked: false },
    { img: 'https://lh3.googleusercontent.com/d/1sBPmTV0YctYS1hGDGGgGgMmqlq8eiW7_', liked: true },
    { img: 'https://lh3.googleusercontent.com/d/1C8Y-HhLDdXr7OMGTy1frbcGkpVVobnr0', liked: false },
    { img: 'https://lh3.googleusercontent.com/d/1T5_INRHIz1q76AyFTIoNrKFqlXyMEtt_', liked: true }
  ];

  return (
    <PublicLayout>
      <style>{`
        /* SWISS TYPOGRAPHY UTILITIES (Helvetica, Contrast, Grid) */
        h1, h2, h3, h4, h5, h6 { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; letter-spacing: -0.04em; }
        .font-black { font-weight: 900; }
        .font-light { font-weight: 300; }
        .font-regular { font-weight: 400; }
        .font-italic { font-style: italic; }
        .text-tracking-tight { letter-spacing: -0.05em; }
        .text-tracking-wide { letter-spacing: 0.1em; text-transform: uppercase; }

        /* HERO LAYOUT: Side by Side on Desktop */
        .swiss-hero { padding: 10rem 1rem 6rem; max-width: 1400px; margin: 0 auto; display: flex; flex-direction: row; align-items: center; justify-content: space-between; gap: 8rem; }
        .hero-text-content { flex: 1; max-width: 550px; z-index: 10; }
        .hero-mockup-wrapper { flex: 1; width: 100%; position: relative; aspect-ratio: 16/10; max-width: 700px; z-index: 1; opacity: 1; margin-top: 0; }
        
        .swiss-title { font-size: clamp(3.5rem, 6vw, 6.5rem); line-height: 0.9; margin-bottom: 2rem; color: var(--text-primary); }
        .swiss-subtitle { font-size: clamp(1.125rem, 2vw, 1.35rem); line-height: 1.5; color: var(--text-secondary); margin-bottom: 3rem; }
        
        .swiss-btn {
          display: inline-flex; align-items: center; justify-content: center; gap: 0.75rem;
          padding: 1.25rem 2.5rem; font-size: 1.125rem; font-weight: 700; font-family: 'Helvetica Neue', sans-serif;
          border-radius: 0; transition: all 0.2s;
        }
        .swiss-btn-primary { background: var(--text-primary); color: var(--bg-dark); }
        .swiss-btn-primary:hover { background: var(--text-secondary); }
        .swiss-btn-outline { background: transparent; color: var(--text-primary); border: 1px solid var(--border); }
        .swiss-btn-outline:hover { border-color: var(--text-primary); }

        /* MOCKUP ELEMENTS */
        .mockup-laptop { position: absolute; right: 0; bottom: 0; width: 95%; aspect-ratio: 16/10; }
        .mockup-phone { position: absolute; left: -10%; bottom: -10%; width: 28%; aspect-ratio: 9/19; z-index: 2; }

        /* BENTO GRID FOR HOW IT WORKS */
        .bento-section { max-width: 1200px; margin: 0 auto; padding: 6rem 1rem; }
        .bento-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          grid-auto-rows: minmax(280px, auto);
          gap: 1.5rem;
          margin-top: 4rem;
        }
        .bento-item {
          background: linear-gradient(145deg, var(--bg-elevated) 0%, var(--bg-card) 100%);
          border: 1px solid var(--border);
          border-radius: 1.5rem;
          padding: 3rem;
          display: flex;
          flex-direction: column;
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
          box-shadow: inset 0 0 0 1px rgba(255,255,255,0.05), 0 10px 30px rgba(0,0,0,0.2);
        }
        .bento-item:hover { 
          border-color: var(--primary); 
          box-shadow: inset 0 0 0 1px rgba(255,255,255,0.05), 0 15px 40px rgba(44,176,212,0.15); 
          transform: translateY(-5px);
        }
        .bento-large { grid-column: span 2; grid-row: span 2; justify-content: flex-end; }
        .bento-small-top { grid-column: span 2; grid-row: span 1; flex-direction: row; gap: 1.5rem; align-items: center; justify-content: flex-start; }
        .bento-small-bottom { grid-column: span 2; grid-row: span 1; flex-direction: row-reverse; gap: 1.5rem; align-items: center; justify-content: flex-start; background: linear-gradient(145deg, var(--bg-card) 0%, var(--bg-elevated) 100%); }

        .bento-icon { margin-bottom: auto; color: var(--text-primary); }
        .bento-large .bento-icon { position: absolute; top: 3rem; left: 3rem; color: var(--primary); }
        
        .bento-title { font-size: 2rem; font-weight: 700; margin-bottom: 1rem; line-height: 1.1; letter-spacing: -0.03em; }
        .bento-desc { font-size: 1.125rem; color: var(--text-secondary); line-height: 1.5; font-weight: 400; }

        /* MINIMALIST PRICING (4 Columns) */
        .pricing-section { max-width: 1400px; margin: 0 auto; padding: 6rem 1rem; border-top: 1px solid var(--border); }
        .pricing-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; border: 1px solid var(--border); }
        .pricing-card { padding: 3rem 2rem; border-right: 1px solid var(--border); display: flex; flex-direction: column; }
        .pricing-card:last-child { border-right: none; }
        .pricing-dark { background: var(--text-primary); color: var(--bg-dark); }
        .pricing-dark .pricing-desc { color: rgba(0,0,0,0.6); }
        .pricing-price { font-size: 3.5rem; font-weight: 900; letter-spacing: -0.05em; margin: 1.5rem 0; line-height: 1; }

        /* RESPONSIVE */
        @media (max-width: 1024px) {
          .swiss-hero { padding: 8rem 1rem 6rem; flex-direction: column; text-align: center; gap: 4rem; }
          .hero-text-content { align-items: center; display: flex; flex-direction: column; }
          .hero-mockup-wrapper { width: 90%; max-width: 800px; }
          .mockup-phone { left: 0%; width: 25%; }
          .pricing-grid { grid-template-columns: repeat(2, 1fr); border: none; gap: 2rem; }
          .pricing-card { border: 1px solid var(--border); border-right: 1px solid var(--border) !important; padding: 3rem 2rem; }
        }
        @media (max-width: 768px) {
          .swiss-hero { padding: 6rem 1rem 3rem; }
          .swiss-title { font-size: 3.5rem; }
          .swiss-btn { width: 100%; margin-bottom: 1rem; }
          
          .bento-grid { grid-template-columns: 1fr; gap: 1rem; }
          .bento-large { grid-column: 1; grid-row: auto; min-height: 300px; justify-content: flex-end; flex-direction: column !important; }
          .bento-small-top { grid-column: 1; grid-row: auto; min-height: 300px; justify-content: flex-start; flex-direction: column !important; gap: 1.5rem !important; }
          .bento-small-bottom { grid-column: 1; grid-row: auto; min-height: 300px; justify-content: flex-start; flex-direction: column-reverse !important; gap: 1.5rem !important; }
          
          .bento-item { padding: 1.5rem !important; border-radius: 1.5rem !important; }
          
          .bento-img-wrapper { width: 100% !important; min-height: 200px !important; margin: 0 !important; }
          .bento-large .bento-img-wrapper { margin-bottom: 1.5rem !important; }
          
          .pricing-grid { grid-template-columns: 1fr; }
          .hero-mockup-wrapper { aspect-ratio: auto; margin-top: 2rem; display: flex; justify-content: center; }
          .mockup-laptop { display: none; }
          .mockup-phone { position: relative; left: auto; bottom: auto; width: 100%; max-width: 280px; }
        }
      `}</style>

      {/* 1. HERO SECTION (SWISS DESIGN - Side by Side) */}
      <div style={{ width: '100%', overflow: 'hidden' }}>
        <section className="swiss-hero">
          
          {/* Hero Text (Left side) */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="hero-text-content">
            <div className="font-bold text-tracking-wide" style={{ fontSize: '0.875rem', color: 'var(--primary)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <motion.span 
                initial={{ opacity: 0, width: 0, x: -20 }} 
                animate={{ opacity: 1, width: '40px', x: 0 }} 
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                style={{ height: '2px', background: 'var(--primary)', display: 'inline-block' }} 
              /> 
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, ease: "easeOut", delay: 0.5 }}
              >
                GENERASI BARU FOTOGRAFI
              </motion.span>
            </div>
            
            <h1 className="swiss-title">
              <span className="font-black text-tracking-tight">SELEKSI</span><br/>
              <span className="font-black text-tracking-tight">FOTO KLIEN</span><br/>
              <span className="font-light font-italic" style={{ color: 'var(--text-secondary)' }}>Tanpa Drama.</span>
            </h1>
            
            <p className="swiss-subtitle font-light">
              Tinggalkan cara konvensional. Kirim galeri estetik, biarkan klien memilih, dan unduh resolusi asli langsung dari Google Drive Anda dalam satu klik.
            </p>
            
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', width: '100%', justifyContent: 'inherit' }}>
              <Link href="/register" className="swiss-btn swiss-btn-primary">
                Mulai Sekarang <ArrowRight size={20} />
              </Link>
              <Link href="#sistem-kerja" className="swiss-btn swiss-btn-outline">
                Pelajari Sistem
              </Link>
            </div>
          </motion.div>

          {/* Hero Mockup (Right side) */}
          <div className="hero-mockup-wrapper">
            {/* Phone Mockup */}
            <motion.div 
              initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              whileHover={{ scale: 1.04, y: -10 }} transition={{ duration: 0.8, type: 'spring' }}
              className="mockup-phone" style={{ containerType: 'inline-size' }}
            >
              <div style={{ width: '100%', height: '100%', position: 'relative', background: mounted && theme === 'dark' ? 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #020617 100%)' : '#ffffff', borderRadius: '15cqw', border: mounted && theme === 'dark' ? '1.5cqw solid #334155' : '2cqw solid #1a1a1a', boxShadow: mounted && theme === 'dark' ? 'inset 0 0 2cqw rgba(44,176,212,0.3), 0 30px 60px rgba(0,0,0,0.8)' : '0 30px 60px rgba(0,0,0,0.8)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div style={{ position: 'absolute', top: '3cqw', left: '50%', transform: 'translateX(-50%)', width: '32%', height: '6cqw', background: mounted && theme === 'dark' ? 'linear-gradient(90deg, #0f172a, #1e293b, #0f172a)' : '#000', boxShadow: mounted && theme === 'dark' ? '0 0 1.5cqw rgba(44,176,212,0.6)' : 'none', borderRadius: '3cqw', zIndex: 10 }} />
                <div style={{ padding: '15cqw 6cqw 6cqw', borderBottom: '1px solid var(--border)' }}>
                  <h2 style={{ fontSize: '6cqw', fontWeight: 800, margin: '0 0 1cqw 0' }}>Wedding</h2>
                  <p style={{ fontSize: '4cqw', color: 'var(--text-secondary)', margin: 0 }}>20 / 20 Terpilih</p>
                </div>
                <div style={{ flex: 1, padding: '6cqw', display: 'grid', gridTemplateColumns: '1fr', gap: '6cqw' }}>
                  {mockupImages.slice(0,3).map((item, i) => (
                    <div key={i} style={{ aspectRatio: '4/5', borderRadius: '6cqw', backgroundColor: 'var(--bg-elevated)', border: item.liked ? '1.5cqw solid var(--primary)' : '1px solid var(--border)', position: 'relative', backgroundImage: `url(${item.img})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
                      <div style={{ position: 'absolute', inset: 0, background: item.liked ? 'linear-gradient(to top, rgba(0,0,0,0.6), transparent 50%)' : 'none' }} />
                      {item.liked && <div style={{ position: 'absolute', top: '4cqw', right: '4cqw', width: '12cqw', height: '12cqw', backgroundColor: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Heart size="6cqw" color="white" fill="white" /></div>}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Laptop Mockup */}
            <motion.div 
              initial={{ opacity: 0, x: 50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className="mockup-laptop" style={{ containerType: 'inline-size' }}
            >
              {/* Laptop Chassis (Bezel) */}
              <div style={{ width: '100%', height: '100%', position: 'relative', backgroundColor: mounted && theme === 'dark' ? '#1e293b' : '#1a1a1a', borderRadius: '3cqw', padding: '2.5cqw 2cqw 3cqw', boxShadow: mounted && theme === 'dark' ? '0 20px 50px rgba(44,176,212,0.2)' : '0 20px 50px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column' }}>
                
                {/* Camera inside the top bezel */}
                <div style={{ position: 'absolute', top: '0.8cqw', left: '50%', transform: 'translateX(-50%)', width: '1cqw', height: '1cqw', background: '#000', boxShadow: mounted && theme === 'dark' ? '0 0 1cqw rgba(44,176,212,0.8)' : 'inset 0 0 2px rgba(255,255,255,0.2)', borderRadius: '50%', zIndex: 10 }} />
                
                {/* Screen Content Wrapper */}
                <div style={{ flex: 1, position: 'relative', background: mounted && theme === 'dark' ? 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #020617 100%)' : '#ffffff', borderRadius: '0.5cqw', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: 'inset 0 0 10px rgba(0,0,0,0.5)' }}>
                  
                  {/* Browser Chrome */}
                  <div style={{ height: '4cqw', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', padding: '0 2.5cqw', gap: '1cqw', backgroundColor: 'var(--bg-elevated)', position: 'relative' }}>
                    <div style={{ width: '1.2cqw', height: '1.2cqw', borderRadius: '50%', backgroundColor: '#ff5f56' }} />
                    <div style={{ width: '1.2cqw', height: '1.2cqw', borderRadius: '50%', backgroundColor: '#ffbd2e' }} />
                    <div style={{ width: '1.2cqw', height: '1.2cqw', borderRadius: '50%', backgroundColor: '#27c93f' }} />
                    {/* URL Bar positioned absolute to perfectly align with camera center */}
                    <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', width: '40%', height: '2.5cqw', background: 'var(--bg-dark)', borderRadius: '0.8cqw', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2cqw', color: 'var(--text-secondary)' }}>pickygraph.biz.id</div>
                  </div>
                  
                  <div style={{ padding: '2.5cqw 4cqw', borderBottom: '1px solid var(--border)' }}>
                  <h2 style={{ fontSize: '2.5cqw', fontWeight: 800, margin: 0 }}>Gallery Overview</h2>
                </div>
                <div style={{ flex: 1, padding: '4cqw', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '3cqw' }}>
                   {mockupImages.map((item, i) => (
                     <div key={i} style={{ aspectRatio: '4/5', backgroundColor: 'var(--bg-elevated)', borderRadius: '1cqw', border: item.liked ? '0.4cqw solid var(--primary)' : '0.2cqw solid var(--border)', position: 'relative', backgroundImage: `url(${item.img})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
                       {item.liked && <div style={{ position: 'absolute', top: '1.5cqw', right: '1.5cqw', width: '3cqw', height: '3cqw', backgroundColor: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Heart size="1.5cqw" color="white" fill="white" /></div>}
                     </div>
                   ))}
                </div>
                {/* End Screen Content Wrapper */}
                </div>
              {/* End Laptop Chassis */}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Blog Spoiler Carousel */}
        {blogs.length > 0 && (
          <section style={{ width: '100%', padding: '0 1rem 6rem', display: 'flex', justifyContent: 'center' }}>
            <div style={{ position: 'relative', width: '100%', maxWidth: '600px', height: '160px' }}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentBlogIndex}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  whileHover={{ y: -5, scale: 1.02, border: '1px solid var(--primary)' }}
                  transition={{ duration: 0.4 }}
                  style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '1.5rem', borderRadius: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem', background: 'var(--bg-card)', border: '1px solid var(--border)', cursor: 'pointer' }}
                  onClick={() => router.push(`/blog/${blogs[currentBlogIndex].slug}`)}
                >
                  {blogs[currentBlogIndex].cover_image ? (
                    <div style={{ width: '100px', height: '100px', borderRadius: '1rem', backgroundImage: `url(${blogs[currentBlogIndex].cover_image})`, backgroundSize: 'cover', backgroundPosition: 'center', flexShrink: 0 }} />
                  ) : (
                    <div style={{ width: '100px', height: '100px', borderRadius: '1rem', backgroundColor: 'var(--bg-dark)', display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0 }}>
                      <Camera color="var(--primary)" size={32} />
                    </div>
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="font-bold text-tracking-wide" style={{ fontSize: '0.75rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>UPDATE BLOG KAMI</div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{blogs[currentBlogIndex].title}</h3>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Baca selengkapnya &rarr;</p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </section>
        )}

        {/* 2. BENTO GRID SECTION */}
        <section id="sistem-kerja" className="bento-section">
          <div className="font-bold text-tracking-wide" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>ALUR KERJA</div>
          <h2 className="font-black text-tracking-tight" style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', lineHeight: 1.1, marginBottom: '1rem' }}>Desain Cerdas.<br/><span className="font-light font-italic" style={{ color: 'var(--text-secondary)' }}>Hemat Waktu.</span></h2>
          
          <div className="bento-grid">
            {/* Box 1 (Large) */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="bento-item bento-large">
              <div className="bento-img-wrapper" style={{ flex: 1, backgroundImage: 'url(/bento_gdrive.png)', backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: '1rem', marginBottom: '2rem', minHeight: '250px' }} />
              <h3 className="bento-title">1. Upload ke GDrive.</h3>
              <p className="bento-desc font-light">Tidak perlu storage eksternal mahal. Gunakan ekosistem Google Drive Anda sendiri, cukup tempel Folder ID di dashboard kami, sistem akan melakukan sisanya.</p>
            </motion.div>

            {/* Box 2 (Small Top) */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="bento-item bento-small-top">
              <div style={{ flex: 1 }}>
                <h3 className="bento-title" style={{ fontSize: '1.5rem' }}>2. Bagikan Link.</h3>
                <p className="bento-desc font-light" style={{ fontSize: '1rem' }}>Klien mendapat akses galeri web eksklusif super cepat untuk menandai (love) foto favorit mereka di perangkat manapun.</p>
              </div>
              <div className="bento-img-wrapper" style={{ width: '40%', height: '100%', minHeight: '150px', backgroundImage: 'url(/bento_share.png)', backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: '1rem' }} />
            </motion.div>

            {/* Box 3 (Small Bottom) */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="bento-item bento-small-bottom">
              <div style={{ flex: 1 }}>
                <h3 className="bento-title" style={{ fontSize: '1.5rem' }}>3. Download Masal.</h3>
                <p className="bento-desc font-light" style={{ fontSize: '1rem' }}>Klien selesai memilih? Download seluruh foto pilihan mereka dalam resolusi original langsung ke laptop Anda dengan satu klik.</p>
              </div>
              <div className="bento-img-wrapper" style={{ width: '40%', height: '100%', minHeight: '150px', backgroundImage: 'url(/bento_download.png)', backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: '1rem' }} />
            </motion.div>
          </div>
        </section>

        {/* DEMO CTA SECTION */}
        <section style={{ width: '100%', padding: '4rem 1rem 8rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="glass-panel" style={{ padding: '4rem 2rem', borderRadius: '2rem', maxWidth: '800px', width: '100%', border: '1px solid var(--border)' }}>
            <h2 className="font-black text-tracking-tight" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', lineHeight: 1.1, marginBottom: '1.5rem' }}>
              Penasaran dengan<br/>Sudut Pandang Klien?
            </h2>
            <p className="font-light" style={{ fontSize: '1.125rem', color: 'var(--text-secondary)', marginBottom: '3rem', maxWidth: '500px', margin: '0 auto 3rem' }}>
              Coba dan rasakan sendiri kemudahan memilih foto secara langsung. Klik tombol di bawah tanpa perlu login atau setup apapun.
            </p>
            <Link href="/demo" className="swiss-btn swiss-btn-primary" style={{ padding: '1.25rem 3rem', fontSize: '1.125rem', display: 'inline-flex', gap: '0.75rem', alignItems: 'center', margin: '0 auto' }}>
              Coba Demo Klien <ArrowRight size={20} />
            </Link>
          </motion.div>
        </section>

        {/* 3. MINIMALIST PRICING (4 Columns) */}
        <section id="pricing" className="pricing-section">
          <div className="font-bold text-tracking-wide" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem', textAlign: 'center' }}>INVESTASI</div>
          <h2 className="font-black text-tracking-tight" style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', lineHeight: 1.1, marginBottom: '4rem', textAlign: 'center' }}>Transparan.<br/><span className="font-light font-italic" style={{ color: 'var(--text-secondary)' }}>Tanpa Syarat.</span></h2>

          <div className="pricing-grid">
            {/* Free */}
            <div className="pricing-card">
              <h3 className="font-bold" style={{ fontSize: '1.5rem' }}>Basic</h3>
              <p className="pricing-desc font-light" style={{ color: 'var(--text-secondary)' }}>Untuk freelancer pemula.</p>
              <div className="pricing-price font-black">Gratis</div>
              <ul style={{ listStyle: 'none', margin: '2rem 0', flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', color: 'var(--text-secondary)' }}>
                <li style={{ display: 'flex', gap: '0.75rem' }}><Check size={20} color="var(--primary)" /> 2 Project Aktif</li>
                <li style={{ display: 'flex', gap: '0.75rem' }}><Check size={20} color="var(--primary)" /> 75 Foto / Galeri</li>
                <li style={{ display: 'flex', gap: '0.75rem' }}><Check size={20} color="var(--primary)" /> GDrive Integration</li>
              </ul>
              <Link href="/register" className="swiss-btn swiss-btn-outline" style={{ width: '100%' }}>Mulai Gratis</Link>
            </div>
            
            {/* Medium */}
            <div className="pricing-card">
              <h3 className="font-bold" style={{ fontSize: '1.5rem' }}>Medium</h3>
              <p className="pricing-desc font-light" style={{ color: 'var(--text-secondary)' }}>Untuk volume menengah.</p>
              <div className="pricing-price font-black">Rp 25k<span className="font-light" style={{ fontSize: '1.5rem' }}>/2 bln</span></div>
              <ul style={{ listStyle: 'none', margin: '2rem 0', flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', color: 'var(--text-secondary)' }}>
                <li style={{ display: 'flex', gap: '0.75rem' }}><Check size={20} color="var(--primary)" /> 10 Project Aktif</li>
                <li style={{ display: 'flex', gap: '0.75rem' }}><Check size={20} color="var(--primary)" /> 300 Foto / Galeri</li>
                <li style={{ display: 'flex', gap: '0.75rem' }}><Check size={20} color="var(--primary)" /> GDrive Integration</li>
              </ul>
              <Link href="/register" className="swiss-btn swiss-btn-outline" style={{ width: '100%' }}>Pilih Medium</Link>
            </div>

            {/* Pro */}
            <div className="pricing-card pricing-dark">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 className="font-bold" style={{ fontSize: '1.5rem' }}>Premium</h3>
                <span className="font-bold text-tracking-wide" style={{ fontSize: '0.7rem', border: '1px solid currentColor', padding: '0.2rem 0.6rem', borderRadius: '2rem' }}>POPULER</span>
              </div>
              <p className="pricing-desc font-light">Untuk profesional aktif.</p>
              <div className="pricing-price font-black">Rp 50k<span className="font-light" style={{ fontSize: '1.5rem' }}>/2 bln</span></div>
              <ul style={{ listStyle: 'none', margin: '2rem 0', flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', color: 'currentColor' }}>
                <li style={{ display: 'flex', gap: '0.75rem' }}><Check size={20} /> 20 Project Aktif</li>
                <li style={{ display: 'flex', gap: '0.75rem' }}><Check size={20} /> 500 Foto / Galeri</li>
                <li style={{ display: 'flex', gap: '0.75rem' }}><Check size={20} /> GDrive Integration</li>
              </ul>
              <Link href="/register" className="swiss-btn" style={{ width: '100%', background: 'var(--bg-dark)', color: 'var(--text-primary)' }}>Pilih Premium</Link>
            </div>

            {/* Enterprise */}
            <div className="pricing-card">
              <h3 className="font-bold" style={{ fontSize: '1.5rem' }}>Studio</h3>
              <p className="pricing-desc font-light" style={{ color: 'var(--text-secondary)' }}>Untuk studio berskala besar.</p>
              <div className="pricing-price font-black">Custom</div>
              <ul style={{ listStyle: 'none', margin: '2rem 0', flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', color: 'var(--text-secondary)' }}>
                <li style={{ display: 'flex', gap: '0.75rem' }}><Check size={20} color="var(--primary)" /> Unlimited Project</li>
                <li style={{ display: 'flex', gap: '0.75rem' }}><Check size={20} color="var(--primary)" /> Custom Domain</li>
                <li style={{ display: 'flex', gap: '0.75rem' }}><Check size={20} color="var(--primary)" /> Whitelabel Logo</li>
              </ul>
              <a href="https://wa.me/6285731021469" target="_blank" className="swiss-btn swiss-btn-outline" style={{ width: '100%' }}>Hubungi Kami</a>
            </div>
          </div>
        </section>

        {/* LOGO ANIMATION VIDEO SECTION BELOW PRICING */}
        <section style={{ width: '100%', padding: '2rem 1rem 6rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} 
            whileInView={{ opacity: 1, scale: 1 }} 
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            style={{ width: '100%', maxWidth: '550px', margin: '0 auto' }}
          >
            <video 
              src="/intro.mp4" 
              autoPlay 
              loop 
              muted 
              playsInline 
              style={{ 
                width: '100%', 
                height: 'auto', 
                objectFit: 'contain', 
                outline: 'none', 
                border: 'none', 
                mixBlendMode: theme === 'dark' ? 'screen' : 'multiply',
                filter: theme === 'dark' 
                  ? 'contrast(160%) brightness(75%) drop-shadow(0 0 20px rgba(44, 176, 212, 0.9)) drop-shadow(0 0 45px rgba(44, 176, 212, 0.5))'
                  : 'invert(1) hue-rotate(190deg) contrast(140%) drop-shadow(0 0 20px rgba(28, 57, 142, 0.9)) drop-shadow(0 0 45px rgba(28, 57, 142, 0.6))',
                WebkitMaskImage: 'radial-gradient(circle at center, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 95%)',
                maskImage: 'radial-gradient(circle at center, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 95%)',
                transition: 'filter 0.3s ease'
              }} 
            />
          </motion.div>
        </section>

        {/* 4. FAQ */}
        <section className="bento-section" style={{ borderTop: '1px solid var(--border)' }}>
          <h2 className="font-black text-tracking-tight" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', marginBottom: '3rem' }}>FAQ.</h2>
          <div style={{ borderTop: '2px solid var(--text-primary)' }}>
            {faqs.map((faq, index) => (
              <div key={index} style={{ borderBottom: '1px solid var(--border)' }}>
                <div onClick={() => toggleFaq(index)} style={{ padding: '2rem 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                  <span className="font-bold" style={{ fontSize: '1.25rem' }}>{faq.q}</span>
                  <motion.div animate={{ rotate: openFaq === index ? 180 : 0 }}><ChevronDown size={24} /></motion.div>
                </div>
                <AnimatePresence>
                  {openFaq === index && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                      <p className="font-light" style={{ paddingBottom: '2rem', fontSize: '1.125rem', color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: '800px' }}>{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </section>

      </div>
    </PublicLayout>
  );
}
