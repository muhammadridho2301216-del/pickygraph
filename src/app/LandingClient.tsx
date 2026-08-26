"use client";

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Camera, ChevronDown, Heart, Check, ArrowRight, Upload, Link2, Download } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import { useTheme } from '../context/ThemeContext';

const faqs = [
  { q: "Apa itu favora.pics?", a: "favora.pics adalah platform cerdas berbasis web yang dirancang khusus untuk fotografer profesional. Kami mempermudah proses pengiriman galeri foto mentah ke klien, memungkinkan mereka memilih foto favorit dengan mudah — tanpa flashdisk atau link Google Drive biasa." },
  { q: "Bagaimana cara kerjanya?", a: "Upload foto Anda ke Google Drive dan salin Folder ID-nya. Masukkan ke dashboard favora.pics, sistem akan membuatkan link eksklusif (contoh: favora.pics/wedding-anna) untuk dikirim ke klien. Klien tinggal memilih foto favorit di browser mereka." },
  { q: "Apakah kualitas foto akan menurun?", a: "Tidak! Saat dikirim ke klien kami menampilkan versi preview agar ringan diakses. Namun saat mengunduh foto terpilih, sistem kami melakukan proxy-download file resolusi asli langsung dari Google Drive Anda." },
  { q: "Apakah klien perlu menginstal aplikasi?", a: "Sama sekali tidak. favora.pics sepenuhnya berbasis web (SaaS) dan sangat ringan di HP. Klien Anda bisa memilih foto langsung dari Safari, Chrome, atau browser apa pun." },
  { q: "Bagaimana sistem pembayarannya?", a: "Paket Gratis selamanya dengan limit 2 project aktif. Butuh lebih? Upgrade ke Medium Rp 25.000 / 2 bulan atau Premium Rp 50.000 / 2 bulan — proses otomatis penuh via payment gateway." },
];

const mockupImages = [
  { img: 'https://lh3.googleusercontent.com/d/1jMDpop1Yr7i3hi5qtMtew_tNj6yhdBbr', liked: true },
  { img: 'https://lh3.googleusercontent.com/d/1AxUro0mTcxx0jqbolNuXK5QcSfjfOGtX', liked: true },
  { img: 'https://lh3.googleusercontent.com/d/1vKU0F1a62gGXlRjv8WYPvT5AwsW0oa-g', liked: false },
  { img: 'https://lh3.googleusercontent.com/d/1sBPmTV0YctYS1hGDGGgGgMmqlq8eiW7_', liked: true },
  { img: 'https://lh3.googleusercontent.com/d/1C8Y-HhLDdXr7OMGTy1frbcGkpVVobnr0', liked: false },
  { img: 'https://lh3.googleusercontent.com/d/1T5_INRHIz1q76AyFTIoNrKFqlXyMEtt_', liked: true },
];

const plans = [
  {
    name: 'Basic', desc: 'Untuk freelancer pemula.', price: 'Gratis', per: '',
    features: ['2 Project Aktif', '75 Foto / Galeri', 'GDrive Integration'],
    cta: 'Mulai Gratis', highlight: false,
  },
  {
    name: 'Medium', desc: 'Untuk volume menengah.', price: '25k', per: '/2 bln',
    features: ['10 Project Aktif', '300 Foto / Galeri', 'GDrive Integration'],
    cta: 'Pilih Medium', highlight: false,
  },
  {
    name: 'Premium', desc: 'Untuk profesional aktif.', price: '50k', per: '/2 bln',
    features: ['20 Project Aktif', '500 Foto / Galeri', 'GDrive Integration'],
    cta: 'Pilih Premium', highlight: true,
  },
  {
    name: 'Studio', desc: 'Untuk studio berskala besar.', price: 'Custom', per: '',
    features: ['Unlimited Project', 'Custom Domain', 'Whitelabel Logo'],
    cta: 'Hubungi Kami', waLink: 'https://wa.me/6285731021469', highlight: false,
  },
];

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
        if (data.blogs && data.blogs.length > 0) setBlogs(data.blogs.slice(0, 3));
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (blogs.length <= 1) return;
    const interval = setInterval(() => setCurrentBlogIndex(prev => (prev + 1) % blogs.length), 3000);
    return () => clearInterval(interval);
  }, [blogs.length]);

  const toggleFaq = (index: number) => setOpenFaq(openFaq === index ? null : index);
  const dark = mounted && theme === 'dark';

  const eyebrow = (
    <div className="eyebrow">
      <span className="eyebrow-line" />
      GALERI FOTO KLIEN, TANPA DRAMA
    </div>
  );

  return (
    <PublicLayout>
      <style>{`
        .landing-shell { max-width: 1200px; margin: 0 auto; padding-inline: clamp(1rem, 3vw, 1.5rem); }
        .section-label {
          font-size: 0.75rem; font-weight: 700; letter-spacing: 0.14em;
          text-transform: uppercase; color: var(--primary); margin-bottom: 0.85rem;
          display: flex; align-items: center; gap: 0.7rem;
        }
        .eyebrow-line { width: 34px; height: 2px; background: var(--primary); display: inline-block; border-radius: 2px; }
        .section-title {
          font-size: clamp(2rem, 5vw, 3.5rem); line-height: 1.05;
          letter-spacing: -0.04em; margin-bottom: 0.9rem;
        }
        .section-title em { font-weight: 300; font-style: italic; color: var(--text-secondary); }
        .hero { padding: clamp(3rem, 7vw, 7rem) 0 clamp(2.5rem, 5vw, 4rem); display: grid; grid-template-columns: 1fr; gap: 2.5rem; align-items: center; }
        .hero-copy p.lede { font-size: clamp(0.95rem, 1.6vw, 1.15rem); color: var(--text-secondary); margin-bottom: 1.75rem; max-width: 520px; line-height: 1.65; }
        .hero-actions { display: flex; gap: 0.75rem; flex-wrap: wrap; }
        .hero-mockup { position: relative; min-height: 340px; display: flex; justify-content: center; }

        /* Glass phone mockup */
        .phone-frame {
          width: min(270px, 78vw); aspect-ratio: 9/18.5; border-radius: 2.2rem;
          background: ${'var(--glass-bg-strong)'};
          backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
          border: 1px solid var(--glass-border);
          box-shadow: 0 30px 60px rgba(0,0,0,0.45), inset 0 1px 0 var(--glass-highlight);
          overflow: hidden; display: flex; flex-direction: column; position: relative;
        }
        .phone-notch { position: absolute; top: 10px; left: 50%; transform: translateX(-50%); width: 30%; height: 14px; background: rgba(0,0,0,0.55); border-radius: 999px; z-index: 5; }
        @media (min-width: 900px) {
          .hero { grid-template-columns: 1.05fr 1fr; gap: 4rem; }
          .phone-frame { width: 300px; }
        }

        /* Steps */
        .steps-grid { display: grid; grid-template-columns: 1fr; gap: 0.85rem; margin-top: 2.25rem; }
        @media (min-width: 720px) { .steps-grid { grid-template-columns: repeat(3, 1fr); } }
        .step-card { padding: 1.35rem; display: flex; flex-direction: column; gap: 0.6rem; }
        .step-num {
          width: 38px; height: 38px; border-radius: 12px; display: flex; align-items: center; justify-content: center;
          background: linear-gradient(135deg, rgba(44,176,212,0.18), rgba(28,136,168,0.12));
          border: 1px solid rgba(44,176,212,0.3); color: var(--primary);
        }
        .step-card h3 { font-size: 1.02rem; letter-spacing: -0.02em; }
        .step-card p { font-size: 0.86rem; color: var(--text-secondary); line-height: 1.55; }

        /* Pricing */
        .pricing-section { padding: clamp(3rem, 6vw, 5.5rem) 0; }
        /* Desktop: 4-col grid */
        .pricing-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-top: 2.25rem; }
        /* Mobile: horizontal snap carousel */
        @media (max-width: 768px) {
          .pricing-grid {
            display: flex; gap: 0.75rem;
            overflow-x: auto; scroll-snap-type: x mandatory;
            padding: 0 1.25rem 1rem;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
          }
          .pricing-grid::-webkit-scrollbar { display: none; }
          .pricing-grid .plan-card {
            flex: 0 0 78%; min-width: 0;
            scroll-snap-align: center;
          }
          .pricing-hint {
            display: flex; align-items: center; justify-content: center; gap: 0.4rem;
            font-size: 0.72rem; color: var(--text-secondary);
            margin-top: 0.6rem; opacity: 0.65;
          }
          .pricing-hint-dot {
            width: 5px; height: 5px; border-radius: 50%;
            background: var(--text-secondary); opacity: 0.5;
          }
        }
        @media (min-width: 769px) { .pricing-hint { display: none; } }
        .plan-card { padding: 1.5rem 1.25rem; display: flex; flex-direction: column; position: relative; overflow: hidden; }
        .plan-card.highlight-plan { border-color: rgba(44,176,212,0.55); box-shadow: 0 14px 40px rgba(44,176,212,0.16), inset 0 1px 0 var(--glass-highlight); }
        .plan-badge {
          position: absolute; top: 0.9rem; right: 0.9rem; font-size: 0.62rem; font-weight: 700; letter-spacing: 0.1em;
          color: var(--primary); background: rgba(44,176,212,0.14); border: 1px solid rgba(44,176,212,0.35);
          padding: 0.22rem 0.55rem; border-radius: 999px;
        }
        .plan-name { font-size: 1rem; font-weight: 700; }
        .plan-desc { font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.15rem; }
        .plan-price { font-size: clamp(1.8rem, 3vw, 2.2rem); font-weight: 800; letter-spacing: -0.04em; margin: 1rem 0 1.25rem; line-height: 1; }
        .plan-price span { font-size: 0.85rem; font-weight: 500; color: var(--text-secondary); letter-spacing: 0; }
        .plan-list { list-style: none; display: flex; flex-direction: column; gap: 0.6rem; font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 1.5rem; }
        .plan-list li { display: flex; align-items: center; gap: 0.5rem; }
        .plan-card .btn-primary, .plan-card .btn-outline { width: 100%; margin-top: auto; padding: 0.6rem 1rem; min-height: 42px; font-size: 0.85rem; }

        /* Blog ticker */
        .blog-ticker-wrap { max-width: 620px; margin: 0 auto; height: 118px; position: relative; }
        .blog-ticker { padding: 1rem 1.1rem; display: flex; align-items: center; gap: 1rem; cursor: pointer; height: 100%; }
        .blog-thumb { width: 82px; height: 82px; border-radius: 0.85rem; background-size: cover; background-position: center; flex-shrink: 0; background-color: var(--bg-elevated); display: flex; align-items: center; justify-content: center; }

        /* CTA */
        .cta-panel { padding: clamp(2rem, 5vw, 3.5rem) clamp(1.25rem, 4vw, 3rem); border-radius: 1.5rem; max-width: 780px; margin: 0 auto; text-align: center; }
        .cta-panel p { color: var(--text-secondary); max-width: 480px; margin: 0 auto 1.75rem; line-height: 1.65; }

        /* FAQ */
        .faq-section { padding-top: clamp(3rem, 6vw, 5.5rem); padding-bottom: clamp(3rem, 6vw, 5.5rem); }
        .faq-item { border-bottom: 1px solid var(--border); }
        .faq-q { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 1.1rem 0; text-align: left; font-size: 0.98rem; font-weight: 600; color: var(--text-primary); }
        .faq-a { padding-bottom: 1.25rem; font-size: 0.9rem; color: var(--text-secondary); line-height: 1.65; max-width: 760px; }
      `}</style>

      {/* HERO */}
      <div className="landing-shell">
        <section className="hero">
          <motion.div
            className="hero-copy"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            {eyebrow}
            <h1 className="section-title">
              Seleksi foto klien.<br /><em>Tanpa drama.</em>
            </h1>
            <p className="lede">
              Kirim galeri elegan dari Google Drive Anda, biarkan klien memilih fotonya sendiri,
              lalu unduh resolusi asli dalam satu klik.
            </p>
            <div className="hero-actions">
              <Link href="/register" className="btn-primary" style={{ padding: '0.8rem 1.6rem', fontSize: '0.95rem' }}>
                Mulai Sekarang <ArrowRight size={18} />
              </Link>
              <a href="/demo" className="btn-outline">Coba Demo Klien</a>
            </div>
          </motion.div>

          {/* Phone mockup */}
          <motion.div
            className="hero-mockup"
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div whileHover={{ y: -8 }} transition={{ type: 'spring', stiffness: 200 }} style={{ containerType: 'inline-size' }}>
              <div className="phone-frame">
                <div className="phone-notch" />
                <div style={{ padding: '13cqw 6cqw 4cqw', borderBottom: '1px solid var(--border)' }}>
                  <p style={{ fontSize: '5cqw', fontWeight: 800, letterSpacing: '-0.02em', margin: 0 }}>Wedding — Anna</p>
                  <p style={{ fontSize: '3.4cqw', color: 'var(--text-secondary)', margin: '0.5cqw 0 0' }}>20 / 20 foto terpilih</p>
                </div>
                <div style={{ flex: 1, padding: '5cqw', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '3cqw', overflow: 'hidden' }}>
                  {mockupImages.slice(0, 4).map((item, i) => (
                    <div key={i} style={{
                      aspectRatio: '4/5', borderRadius: '3.5cqw',
                      backgroundImage: `url(${item.img})`, backgroundSize: 'cover', backgroundPosition: 'center',
                      outline: item.liked ? '1.2cqw solid var(--primary)' : 'none',
                      outlineOffset: '-0.6cqw', position: 'relative',
                    }}>
                      {item.liked && (
                        <div style={{ position: 'absolute', bottom: '2.5cqw', right: '2.5cqw', width: '9cqw', height: '9cqw', backgroundColor: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2cqw 4cqw rgba(44,176,212,0.4)' }}>
                          <Heart size="4.5cqw" color="#fff" fill="#fff" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* BLOG TICKER */}
        {blogs.length > 0 && (
          <section style={{ paddingBottom: 'clamp(3rem, 6vw, 5rem)' }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={currentBlogIndex}
                className="glass-panel-elevated blog-ticker-wrap"
                style={{ borderRadius: '1.25rem' }}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.35 }}
              >
                <div className="blog-ticker glass-card-hover" onClick={() => router.push(`/blog/${blogs[currentBlogIndex].slug}`)}>
                  {blogs[currentBlogIndex].cover_image ? (
                    <div className="blog-thumb" style={{ backgroundImage: `url(${blogs[currentBlogIndex].cover_image})` }} />
                  ) : (
                    <div className="blog-thumb"><Camera color="var(--primary)" size={26} /></div>
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.12em', color: 'var(--primary)', marginBottom: '0.3rem' }}>
                      DARI JURNAL KAMI
                    </div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {blogs[currentBlogIndex].title}
                    </h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Baca selengkapnya &rarr;</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </section>
        )}

        {/* HOW IT WORKS */}
        <section id="sistem-kerja" style={{ paddingBottom: 'clamp(3rem, 6vw, 5rem)' }}>
          <div className="section-label"><span className="eyebrow-line" />ALUR KERJA</div>
          <h2 className="section-title">Tiga langkah.<br /><em>Selesai.</em></h2>

          <div className="steps-grid">
            {[
              { icon: Upload, num: '01', title: 'Upload ke GDrive', desc: 'Tanpa storage mahal — cukup tempel Folder ID Google Drive Anda, sistem kami yang mengurus sisanya.' },
              { icon: Link2, num: '02', title: 'Bagikan link galeri', desc: 'Klien mendapat galeri web eksklusif yang super ringan, bisa dibuka dari perangkat mana pun.' },
              { icon: Download, num: '03', title: 'Download masal', desc: 'Selesai dipilih? Unduh semua foto pilihan klien dalam resolusi original dengan satu klik.' },
            ].map((step, i) => (
              <motion.div
                key={step.num}
                className="glass-panel step-card"
                style={{ borderRadius: '1.15rem' }}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.45 }}
              >
                <div className="step-num"><step.icon size={19} /></div>
                <span style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.14em', color: 'var(--text-muted)' }}>{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* DEMO CTA */}
        <section style={{ paddingBottom: 'clamp(3rem, 6vw, 5rem)' }}>
          <motion.div
            className="glass-panel-elevated cta-panel"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="section-title" style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.4rem)' }}>
              Penasaran dari sudut<br /><em>pandang klien?</em>
            </h2>
            <p>Rasakan langsung pengalaman memilih foto sebagai klien. Tanpa login, tanpa setup apa pun.</p>
            <Link href="/demo" className="btn-primary" style={{ padding: '0.8rem 2rem', fontSize: '0.95rem' }}>
              Coba Demo Klien <ArrowRight size={18} />
            </Link>
          </motion.div>
        </section>
      </div>

      {/* PRICING */}
      <section id="pricing" className="pricing-section landing-shell">
        <div style={{ textAlign: 'center' }}>
          <div className="section-label" style={{ justifyContent: 'center' }}>INVESTASI</div>
          <h2 className="section-title">Transparan.<br /><em>Tanpa syarat.</em></h2>
        </div>

        <div className="pricing-grid" id="pricing-carousel">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              className={`glass-panel plan-card${plan.highlight ? ' highlight-plan' : ''}`}
              style={{ borderRadius: '1.25rem' }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06, duration: 0.45 }}
            >
              {plan.highlight && <span className="plan-badge">POPULER</span>}
              <div className="plan-name">{plan.name}</div>
              <div className="plan-desc">{plan.desc}</div>
              <div className="plan-price">
                {plan.price}
                {plan.per && <span>{plan.per}</span>}
              </div>
              <ul className="plan-list">
                {plan.features.map(f => (
                  <li key={f}><Check size={15} color="var(--primary)" /> {f}</li>
                ))}
              </ul>
              {'waLink' in plan && plan.waLink ? (
                <a href={plan.waLink} target="_blank" rel="noopener noreferrer" className="btn-outline">{plan.cta}</a>
              ) : (
                <Link href="/dashboard/upgrade" className={plan.highlight ? 'btn-primary' : 'btn-outline'}>{plan.cta}</Link>
              )}
            </motion.div>
          ))}
        </div>
        <div className="pricing-hint">
          <span className="pricing-hint-dot" /><span className="pricing-hint-dot" /><span className="pricing-hint-dot" />
          Geser untuk lihat semua paket
        </div>

        {/* Logo animation video */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          style={{ maxWidth: '420px', margin: 'clamp(3rem, 6vw, 4.5rem) auto 0' }}
        >
          <video
            src="/intro.mp4"
            autoPlay loop muted playsInline
            style={{
              width: '100%', height: 'auto', objectFit: 'contain', outline: 'none',
              mixBlendMode: dark ? 'screen' : 'multiply',
              filter: dark
                ? 'contrast(160%) brightness(75%) drop-shadow(0 0 20px rgba(44, 176, 212, 0.9)) drop-shadow(0 0 45px rgba(44, 176, 212, 0.5))'
                : 'invert(1) hue-rotate(190deg) contrast(140%) drop-shadow(0 0 20px rgba(28, 57, 142, 0.9)) drop-shadow(0 0 45px rgba(28, 57, 142, 0.6))',
              WebkitMaskImage: 'radial-gradient(circle at center, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 95%)',
              maskImage: 'radial-gradient(circle at center, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 95%)',
            }}
          />
        </motion.div>
      </section>

      {/* FAQ */}
      <div className="landing-shell faq-section" style={{ borderTop: '1px solid var(--border)' }}>
        <h2 className="section-title" style={{ marginTop: 'clamp(2.5rem, 5vw, 4rem)' }}>FAQ.</h2>
        <div>
          {faqs.map((faq, index) => (
            <div key={index} className="faq-item">
              <button className="faq-q" onClick={() => toggleFaq(index)} aria-expanded={openFaq === index}>
                {faq.q}
                <motion.span animate={{ rotate: openFaq === index ? 180 : 0 }} style={{ display: 'flex', flexShrink: 0 }}>
                  <ChevronDown size={19} color="var(--text-secondary)" />
                </motion.span>
              </button>
              <AnimatePresence>
                {openFaq === index && (
                  <motion.p
                    className="faq-a"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    style={{ overflow: 'hidden', marginTop: 0 }}
                  >
                    {faq.a}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}
