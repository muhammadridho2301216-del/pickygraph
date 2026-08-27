"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play, Pause, RotateCcw, MousePointer2, CheckCircle2, Copy, Download, Plus,
  Heart, Check, Volume2, VolumeX, LayoutDashboard, BarChart3, Users,
  CreditCard, UserCircle, Link2,
} from 'lucide-react';

type Step = {
  id: number;
  scene: 'login' | 'dashboard' | 'form' | 'dashboard-link' | 'client' | 'client-submit' | 'dashboard-download' | 'end';
  subtitle: string;
  speech: string;
  mouseX: string;
  mouseY: string;
  clickDelay: number; // ms relatif dari awal step
};

const STEPS: Step[] = [
  {
    id: 0,
    scene: 'login',
    subtitle: 'Langkah 1: Masuk ke Dashboard Favora.pics.',
    speech: 'Step 1. Welcome to Favora.pics. First, log into your dashboard.',
    mouseX: '50%',
    mouseY: '68%',
    clickDelay: 3500
  },
  {
    id: 1,
    scene: 'dashboard',
    subtitle: 'Langkah 2: Buat Project Baru.',
    speech: 'Step 2. Once inside, click on Create New Project to begin.',
    mouseX: '78%',
    mouseY: '18%',
    clickDelay: 3000
  },
  {
    id: 2,
    scene: 'form',
    subtitle: 'Langkah 3: Masukkan link Google Drive Anda.',
    speech: 'Step 3. Paste your Google Drive link here and save the project.',
    mouseX: '50%',
    mouseY: '76%',
    clickDelay: 4000
  },
  {
    id: 3,
    scene: 'dashboard-link',
    subtitle: 'Langkah 4: Salin link galeri eksklusif.',
    speech: 'Step 4. Your project is ready. Copy the exclusive gallery link to share with your client.',
    mouseX: '82%',
    mouseY: '48%',
    clickDelay: 5000
  },
  {
    id: 4,
    scene: 'client',
    subtitle: 'Langkah 5: Klien menyeleksi foto.',
    speech: 'Step 5. The client opens the link and selects their favorite photos effortlessly.',
    mouseX: '72%',
    mouseY: '62%',
    clickDelay: 5000
  },
  {
    id: 5,
    scene: 'client-submit',
    subtitle: 'Klien mengirimkan pilihan.',
    speech: 'When they are done, they submit the selection back to you.',
    mouseX: '84%',
    mouseY: '9%',
    clickDelay: 3000
  },
  {
    id: 6,
    scene: 'dashboard-download',
    subtitle: 'Langkah 6: Download otomatis hasil pilihan.',
    speech: 'Step 6. Finally, return to your dashboard and download the selected photos in one click.',
    mouseX: '84%',
    mouseY: '50%',
    clickDelay: 5000
  },
  {
    id: 7,
    scene: 'end',
    subtitle: 'Selesai. Nikmati kemudahannya!',
    speech: 'That is it! Enjoy the easiest client proofing experience with Favora.pics.',
    mouseX: '50%',
    mouseY: '50%',
    clickDelay: 0
  }
];

/* Prioritas voice TTS berkualitas — yang paling natural dulu */
const VOICE_PATTERNS: RegExp[] = [
  /Google US English/i,
  /Microsoft (Aria|Jenny|Michelle|Emma|Sonia|Libby|Ana).*Natural/i,
  /Microsoft (Aria|Jenny|Sonia|Libby)/i,
  /Samantha/i,
  /Google UK English Female/i,
  /Serena|Karen|Moira|Tessa/i,
  /Microsoft Zira/i,
];

/* ============ Building blocks mockup (skala cqw — proporsional seperti video) ============ */

const Wordmark = ({ size }: { size: string }) => (
  <span style={{ fontWeight: 800, fontSize: size, letterSpacing: '-0.02em', color: '#f4fafc', whiteSpace: 'nowrap' }}>
    favora<span style={{ color: '#2CB0D4', fontSize: '0.62em', fontWeight: 600 }}>.pics</span>
  </span>
);

const Field = ({ label, value, mono, hidden }: { label: string; value: string; mono?: boolean; hidden?: boolean }) => (
  <div style={{ marginBottom: '1.8cqw' }}>
    <p style={{ fontSize: 'clamp(6px, 1.3cqw, 11px)', color: '#94a3b8', margin: '0 0 0.6cqw', fontWeight: 600 }}>{label}</p>
    <div style={{
      height: '4.6cqw', minHeight: '22px', backgroundColor: '#0a1620', borderRadius: '1cqw',
      border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center',
      padding: '0 1.2cqw', fontSize: 'clamp(6px, 1.4cqw, 12px)', color: hidden ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.85)',
      overflow: 'hidden', whiteSpace: 'nowrap', fontFamily: mono ? 'monospace' : 'inherit',
    }}>
      {value}
    </div>
  </div>
);

const GradButton = ({ label, clicking, green }: { label: string; clicking?: boolean; green?: boolean }) => (
  <motion.div
    animate={clicking ? { scale: [1, 0.95, 1] } : {}}
    transition={{ duration: 0.35 }}
    style={{
      height: '4.6cqw', minHeight: '22px', borderRadius: '1cqw',
      background: green ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #2CB0D4, #1c88a8)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.8cqw',
      color: 'white', fontWeight: 'bold', fontSize: 'clamp(7px, 1.5cqw, 13px)',
      boxShadow: green ? '0 4px 14px rgba(16,185,129,0.3)' : '0 4px 14px rgba(44,176,212,0.3)',
    }}
  >
    {label}
  </motion.div>
);

const PhotoTile = ({ height, liked, selected }: { height: string; liked?: boolean; selected?: boolean }) => (
  <div style={{
    height, borderRadius: '1.4cqw', position: 'relative', overflow: 'hidden',
    background: 'linear-gradient(140deg, #24384a 0%, #16222f 55%, #1d2f3e 100%)',
    outline: selected ? '0.45cqw solid #2CB0D4' : 'none', outlineOffset: '-0.45cqw',
  }}>
    {/* tekstur "foto" */}
    <div style={{ position: 'absolute', top: '18%', left: '14%', width: '34%', height: '30%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.09), transparent 70%)' }} />
    <div style={{ position: 'absolute', bottom: '10%', right: '10%', width: '45%', height: '40%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(44,176,212,0.12), transparent 70%)' }} />
    {(liked || selected) && (
      <div style={{ position: 'absolute', bottom: '1cqw', right: '1cqw', width: '3.4cqw', height: '3.4cqw', minWidth: '16px', minHeight: '16px', borderRadius: '50%', backgroundColor: '#2CB0D4', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.4)' }}>
        <Heart size={9} color="white" fill="white" />
      </div>
    )}
  </div>
);

const SIDEBAR_ITEMS = [
  { icon: LayoutDashboard, label: 'Project Saya', active: true },
  { icon: BarChart3, label: 'Analitik' },
  { icon: Users, label: 'Pengelola Klien' },
  { icon: CreditCard, label: 'Upgrade Akun' },
  { icon: UserCircle, label: 'Profil Akun' },
];

const DashboardShell = ({ children, clicking }: { children: React.ReactNode; clicking?: boolean }) => (
  <div style={{ width: '100%', height: '100%', backgroundColor: '#040b10', display: 'flex' }}>
    {/* Sidebar */}
    <aside style={{
      width: '21cqw', minWidth: '96px', backgroundColor: '#0a141d', borderRight: '1px solid rgba(255,255,255,0.06)',
      padding: '2cqw 1.4cqw', display: 'flex', flexDirection: 'column', gap: '0.6cqw', flexShrink: 0,
    }}>
      <div style={{ padding: '0 0.6cqw 1.6cqw' }}>
        <Wordmark size="clamp(8px, 1.9cqw, 16px)" />
      </div>
      {SIDEBAR_ITEMS.map(({ icon: Icon, label, active }) => (
        <div key={label} style={{
          display: 'flex', alignItems: 'center', gap: '1cqw', padding: '1cqw 1.1cqw', borderRadius: '0.9cqw',
          backgroundColor: active ? 'rgba(44,176,212,0.14)' : 'transparent',
          color: active ? '#2CB0D4' : '#94a3b8', fontSize: 'clamp(6px, 1.4cqw, 12px)',
          fontWeight: active ? 700 : 500, borderLeft: active ? '2px solid #2CB0D4' : '2px solid transparent',
        }}>
          <Icon size={11} /> <span style={{ whiteSpace: 'nowrap' }}>{label}</span>
        </div>
      ))}
    </aside>

    {/* Main */}
    <main style={{ flex: 1, padding: '2.2cqw', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.8cqw' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 'clamp(8px, 2.2cqw, 18px)', fontWeight: 800, color: '#f4fafc' }}>Project Saya</span>
        <motion.div
          animate={clicking ? { scale: [1, 0.95, 1] } : {}}
          style={{ padding: '0.9cqw 1.6cqw', background: 'linear-gradient(135deg, #2CB0D4, #1c88a8)', borderRadius: '1cqw', color: 'white', display: 'flex', alignItems: 'center', gap: '0.7cqw', fontSize: 'clamp(6px, 1.4cqw, 12px)', fontWeight: 'bold', boxShadow: '0 4px 14px rgba(44,176,212,0.28)' }}
        >
          <Plus size={10} /> Buat Project Baru
        </motion.div>
      </div>
      {children}
    </main>
  </div>
);

const ProjectCard = ({ children }: { children: React.ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ type: 'spring', stiffness: 200, damping: 22 }}
    style={{ padding: '1.8cqw', backgroundColor: '#0f2230', borderRadius: '1.4cqw', border: '1px solid rgba(44,176,212,0.18)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.2cqw 1.5cqw' }}
  >
    <div style={{ flex: 1, minWidth: '14cqw' }}>
      <p style={{ fontSize: 'clamp(7px, 1.7cqw, 14px)', fontWeight: 700, color: '#f4fafc', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Wedding — Anna & Budi</p>
      <p style={{ fontSize: 'clamp(6px, 1.3cqw, 11px)', color: '#94a3b8', margin: '0.4cqw 0 0' }}>Klien: Anna · 120 foto</p>
    </div>
    {children}
  </motion.div>
);

export default function InteractiveTutorial() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isClicking, setIsClicking] = useState(false);
  const [muted, setMuted] = useState(false);
  const [hasVoice, setHasVoice] = useState(false);

  // Refs untuk engine timing & speech — tidak pernah stale, aman dari race condition
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const isPlayingRef = useRef(false);
  const mutedRef = useRef(false);
  const stepTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clickOffTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const step = STEPS[currentStep];

  /* ---------- Setup speech engine ---------- */
  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    const synth = window.speechSynthesis;
    synthRef.current = synth;

    const loadVoices = () => {
      const voices = synth.getVoices();
      if (!voices.length) return;
      let best: SpeechSynthesisVoice | null = null;
      for (const pattern of VOICE_PATTERNS) {
        best = voices.find((v) => v.lang.startsWith('en') && pattern.test(v.name)) || null;
        if (best) break;
      }
      if (!best) best = voices.find((v) => v.lang.startsWith('en') && !/espeak/i.test(v.name)) || null;
      if (!best) best = voices.find((v) => v.lang.startsWith('en')) || null;
      if (best) {
        voiceRef.current = best;
        setHasVoice(true);
      }
    };

    loadVoices();
    synth.addEventListener('voiceschanged', loadVoices);
    return () => {
      synth.removeEventListener('voiceschanged', loadVoices);
      synth.cancel();
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    mutedRef.current = muted;
    if (muted) synthRef.current?.cancel();
  }, [muted]);

  /* ---------- Engine helpers ---------- */
  const clearTimers = useCallback(() => {
    [stepTimer, clickTimer, clickOffTimer].forEach((t) => {
      if (t.current) {
        clearTimeout(t.current);
        t.current = null;
      }
    });
  }, []);

  /** Pecah jadi kalimat pendek — menghindari bug Chrome yang memotong ucapan >15 detik */
  const speak = useCallback((text: string) => {
    const synth = synthRef.current;
    if (!synth || mutedRef.current || !voiceRef.current) return;
    synth.cancel();
    const chunks = text.match(/[^.!?]+[.!?]*/g)?.map((s) => s.trim()).filter(Boolean) || [text];
    for (const chunk of chunks) {
      const u = new SpeechSynthesisUtterance(chunk);
      u.voice = voiceRef.current;
      u.rate = 0.95;
      u.pitch = 1.0;
      u.volume = 1;
      synth.speak(u);
    }
  }, []);

  /** Estimasi durasi bicara (~140 wpm) — deterministik, tidak tergantung onend yang sering gagal */
  const estimateSpeechMs = (text: string) => {
    const words = text.trim().split(/\s+/).length;
    return (words / 2.35) * 1000 + 700;
  };

  const stopPlayback = useCallback(() => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    setIsClicking(false);
    clearTimers();
    synthRef.current?.cancel();
  }, [clearTimers]);

  /* ---------- Mesin pemutar: satu rantai timer deterministik ---------- */
  const playStep = useCallback((index: number) => {
    clearTimers();
    synthRef.current?.cancel();
    setIsClicking(false);

    if (index >= STEPS.length) {
      stopPlayback();
      setCurrentStep(0);
      return;
    }

    setCurrentStep(index);
    const data = STEPS[index];

    speak(data.speech);

    if (data.clickDelay > 0) {
      clickTimer.current = setTimeout(() => {
        setIsClicking(true);
        clickOffTimer.current = setTimeout(() => setIsClicking(false), 450);
      }, data.clickDelay);
    }

    const duration = Math.max(data.clickDelay + 1900, estimateSpeechMs(data.speech) + 1300);
    stepTimer.current = setTimeout(() => {
      if (isPlayingRef.current) playStep(index + 1);
    }, duration);
  }, [clearTimers, speak, stopPlayback]);

  const togglePlay = () => {
    if (isPlayingRef.current) {
      stopPlayback();
    } else {
      isPlayingRef.current = true;
      setIsPlaying(true);
      playStep(currentStep >= STEPS.length - 1 ? 0 : currentStep);
    }
  };

  const gotoStep = (index: number) => {
    if (index === currentStep) return;
    if (isPlayingRef.current) {
      playStep(index);
    } else {
      synthRef.current?.cancel();
      setIsClicking(false);
      setCurrentStep(index);
    }
  };

  /* ---------- Render scene (replika detail UI asli) ---------- */
  const renderScene = () => {
    switch (step.scene) {
      case 'login':
        return (
          <div style={{ width: '100%', height: '100%', backgroundColor: '#0a1620', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{
              width: '44cqw', maxWidth: '340px', minWidth: '210px', padding: '3.4cqw',
              backgroundColor: '#0f2230', borderRadius: '2cqw', border: '1px solid rgba(44,176,212,0.18)',
              boxShadow: '0 20px 40px rgba(0,0,0,0.45)',
            }}>
              <div style={{ textAlign: 'center', marginBottom: '2.4cqw' }}>
                <Wordmark size="clamp(10px, 2.6cqw, 22px)" />
                <p style={{ fontSize: 'clamp(8px, 2.1cqw, 18px)', fontWeight: 800, color: '#f4fafc', margin: '1.4cqw 0 0.4cqw' }}>Selamat Datang Kembali</p>
                <p style={{ fontSize: 'clamp(6px, 1.4cqw, 12px)', color: '#94a3b8', margin: 0 }}>Masuk untuk kelola project Anda</p>
              </div>
              <Field label="Email" value="nama@email.com" />
              <Field label="Password" value="••••••••" hidden />
              <GradButton label="Masuk" clicking={isClicking} />
              <p style={{ textAlign: 'center', fontSize: 'clamp(6px, 1.2cqw, 10px)', color: '#94a3b8', margin: '1.6cqw 0 0' }}>
                Belum punya akun? <span style={{ color: '#2CB0D4', fontWeight: 600 }}>Daftar</span>
              </p>
            </div>
          </div>
        );

      case 'dashboard':
        return (
          <DashboardShell clicking={isClicking}>
            <ProjectCard>
              <span style={{ padding: '0.6cqw 1.2cqw', borderRadius: '999px', fontSize: 'clamp(6px, 1.2cqw, 10px)', fontWeight: 700, color: '#2CB0D4', backgroundColor: 'rgba(44,176,212,0.12)', border: '1px solid rgba(44,176,212,0.3)', whiteSpace: 'nowrap' }}>Aktif</span>
            </ProjectCard>
          </DashboardShell>
        );

      case 'form':
        return (
          <div style={{ width: '100%', height: '100%', position: 'relative', backgroundColor: '#040b10' }}>
            <div style={{ position: 'absolute', inset: 0, filter: 'blur(1.5px)', opacity: 0.5 }}>
              <DashboardShell>
                <ProjectCard>
                  <span style={{ padding: '0.6cqw 1.2cqw', borderRadius: '999px', fontSize: 'clamp(6px, 1.2cqw, 10px)', fontWeight: 700, color: '#2CB0D4', backgroundColor: 'rgba(44,176,212,0.12)', border: '1px solid rgba(44,176,212,0.3)' }}>Aktif</span>
                </ProjectCard>
              </DashboardShell>
            </div>
            <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                style={{
                  width: '46cqw', maxWidth: '360px', minWidth: '220px', padding: '2.8cqw',
                  backgroundColor: '#0f2230', borderRadius: '2cqw', border: '1px solid rgba(44,176,212,0.22)',
                  boxShadow: '0 24px 48px rgba(0,0,0,0.5)',
                }}
              >
                <p style={{ fontSize: 'clamp(8px, 2cqw, 17px)', fontWeight: 800, color: '#f4fafc', margin: '0 0 2cqw' }}>Buat Project Baru</p>
                <Field label="Nama Project" value="Wedding Anna & Budi" />
                <Field label="Nama Klien" value="Anna" />
                <Field label="Link Google Drive" value="https://drive.google.com/drive/folders/1AbC…" mono />
                <Field label="Password Galeri (opsional)" value="••••" hidden />
                <GradButton label="Simpan Project" clicking={isClicking} />
              </motion.div>
            </div>
          </div>
        );

      case 'dashboard-link':
        return (
          <DashboardShell>
            <ProjectCard>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1cqw', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8cqw', padding: '0.9cqw 1.2cqw', backgroundColor: '#0a1620', borderRadius: '1cqw', border: '1px solid rgba(44,176,212,0.3)', minWidth: 0 }}>
                  <Link2 size={10} color="#2CB0D4" style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: 'clamp(6px, 1.3cqw, 11px)', color: '#2CB0D4', fontFamily: 'monospace', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '22cqw' }}>favora.pics/p/wedding-anna</span>
                </div>
                <motion.div
                  animate={isClicking ? { scale: [1, 0.92, 1] } : {}}
                  style={{ padding: '0.9cqw 1.4cqw', backgroundColor: isClicking ? '#10b981' : '#0a1620', borderRadius: '1cqw', border: '1px solid rgba(44,176,212,0.3)', display: 'flex', alignItems: 'center', gap: '0.6cqw', transition: 'background 0.25s' }}
                >
                  {isClicking ? <Check size={10} color="white" /> : <Copy size={10} color="#2CB0D4" />}
                  <span style={{ fontSize: 'clamp(6px, 1.2cqw, 10px)', fontWeight: 700, color: 'white', whiteSpace: 'nowrap' }}>
                    {isClicking ? 'Tersalin!' : 'Copy Link'}
                  </span>
                </motion.div>
              </div>
            </ProjectCard>
          </DashboardShell>
        );

      case 'client':
      case 'client-submit':
        return (
          <div style={{ width: '100%', height: '100%', backgroundColor: '#040b10', padding: '2cqw', display: 'flex', flexDirection: 'column', gap: '1.8cqw' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1cqw' }}>
                <div style={{ width: '3.4cqw', height: '3.4cqw', minWidth: '18px', minHeight: '18px', borderRadius: '1cqw', background: 'linear-gradient(135deg, #2CB0D4, #1c88a8)' }} />
                <div>
                  <p style={{ fontSize: 'clamp(7px, 1.7cqw, 14px)', fontWeight: 700, color: '#f4fafc', margin: 0 }}>Wedding — Anna & Budi</p>
                  <p style={{ fontSize: 'clamp(5px, 1.1cqw, 10px)', color: '#94a3b8', margin: 0 }}>untuk Anna</p>
                </div>
              </div>
              <motion.div
                animate={step.scene === 'client-submit' && isClicking ? { scale: [1, 0.95, 1] } : {}}
                style={{
                  padding: '0.9cqw 1.6cqw', borderRadius: '999px', color: 'white', display: 'flex', alignItems: 'center', gap: '0.7cqw',
                  fontSize: 'clamp(6px, 1.4cqw, 12px)', fontWeight: 'bold', whiteSpace: 'nowrap',
                  background: step.scene === 'client-submit' ? 'linear-gradient(135deg, #2CB0D4, #1c88a8)' : 'rgba(255,255,255,0.1)',
                  border: step.scene === 'client-submit' ? 'none' : '1px solid rgba(255,255,255,0.12)',
                  boxShadow: step.scene === 'client-submit' ? '0 4px 14px rgba(44,176,212,0.28)' : 'none',
                }}
              >
                <Check size={10} /> {step.scene === 'client-submit' ? 'Kirim Pilihan' : '3 / 10 Terpilih'}
              </motion.div>
            </div>
            <div style={{ display: 'flex', gap: '1.4cqw', flex: 1, minHeight: 0 }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.4cqw' }}>
                <PhotoTile height="58%" selected />
                <PhotoTile height="42%" />
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.4cqw' }}>
                <PhotoTile height="40%" />
                <PhotoTile height="60%" liked />
              </div>
            </div>
          </div>
        );

      case 'dashboard-download':
        return (
          <DashboardShell>
            <ProjectCard>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1cqw', flexShrink: 0 }}>
                <span style={{ padding: '0.6cqw 1.2cqw', borderRadius: '999px', fontSize: 'clamp(6px, 1.2cqw, 10px)', fontWeight: 700, color: '#10b981', backgroundColor: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)', whiteSpace: 'nowrap' }}>20/20 Terpilih</span>
                <motion.div
                  animate={isClicking ? { scale: [1, 0.95, 1] } : {}}
                  style={{ padding: '0.9cqw 1.6cqw', background: 'linear-gradient(135deg, #10b981, #059669)', borderRadius: '1cqw', display: 'flex', alignItems: 'center', gap: '0.7cqw', color: 'white', fontSize: 'clamp(6px, 1.3cqw, 11px)', fontWeight: 'bold', boxShadow: '0 4px 14px rgba(16,185,129,0.3)' }}
                >
                  <Download size={10} /> Download
                </motion.div>
              </div>
            </ProjectCard>
          </DashboardShell>
        );

      case 'end':
        return (
          <div style={{ width: '100%', height: '100%', backgroundColor: '#0a1620', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }}>
              <CheckCircle2 size={64} color="#10b981" style={{ marginBottom: '1rem' }} />
            </motion.div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Semua Selesai!</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>favora<span style={{ color: 'var(--primary)' }}>.pics</span></p>
          </div>
        );
    }
  };

  const progress = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <div style={{ width: '100%', maxWidth: '800px', margin: '0 auto 4rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>

      {/* PLAYER WINDOW */}
      <div style={{
        width: '100%',
        aspectRatio: '16/9',
        backgroundColor: '#040b10',
        borderRadius: '1rem',
        overflow: 'hidden',
        position: 'relative',
        border: '1px solid var(--border)',
        boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
      }}>
        {/* Fake Browser Chrome + progress bar */}
        <div style={{ width: '100%', height: '28px', backgroundColor: '#0f2230', display: 'flex', alignItems: 'center', padding: '0 1rem', gap: '0.5rem', position: 'relative' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#ef4444' }} />
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#eab308' }} />
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#22c55e' }} />
          {/* URL bar mini */}
          <div style={{ marginLeft: '0.5rem', flex: 1, maxWidth: '45%', height: '16px', borderRadius: '999px', backgroundColor: 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', padding: '0 0.6rem', minWidth: 0, overflow: 'hidden' }}>
            <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.45)', fontFamily: 'monospace', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>favora.pics/dashboard</span>
          </div>
          {/* Progress bar tutorial */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '2px', backgroundColor: 'rgba(255,255,255,0.06)' }}>
            <motion.div
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              style={{ height: '100%', background: 'linear-gradient(90deg, var(--primary), var(--accent))' }}
            />
          </div>
        </div>

        {/* Scene Container — containerType agar unit cqw proporsional seperti video */}
        <div style={{ width: '100%', height: 'calc(100% - 28px)', position: 'relative', overflow: 'hidden', containerType: 'inline-size' }}>
          <AnimatePresence mode="wait">
             <motion.div
               key={step.id}
               initial={{ opacity: 0, scale: 1.015 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, transition: { duration: 0.18 } }}
               transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
               style={{ width: '100%', height: '100%' }}
             >
               {renderScene()}
             </motion.div>
          </AnimatePresence>

          {/* Animated Mouse Cursor */}
          {isPlaying && (
            <motion.div
              animate={{
                left: step.mouseX,
                top: step.mouseY,
                scale: isClicking ? 0.82 : 1
              }}
              transition={{
                type: 'spring',
                stiffness: 90,
                damping: 19,
                mass: 0.9,
                scale: { duration: 0.12 }
              }}
              style={{ position: 'absolute', zIndex: 999, pointerEvents: 'none', width: '32px', height: '32px' }}
            >
              <motion.div
                animate={{ opacity: isClicking ? 0 : 0.25 }}
                style={{ position: 'absolute', top: '-6px', left: '-6px', width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#2CB0D4', filter: 'blur(8px)' }}
              />
              {isClicking && (
                <motion.div
                   initial={{ opacity: 0.8, scale: 0 }}
                   animate={{ opacity: 0, scale: 2.2 }}
                   transition={{ duration: 0.5, ease: 'easeOut' }}
                   style={{ position: 'absolute', top: '-4px', left: '-4px', width: '28px', height: '28px', border: '2px solid #2CB0D4', borderRadius: '50%' }}
                />
              )}
              <MousePointer2 size={24} color="white" fill="black" />
            </motion.div>
          )}

          {/* Initial Overlay */}
          {!isPlaying && currentStep === 0 && (
            <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(2px)', gap: '0.75rem' }}>
               <motion.button
                 whileHover={{ scale: 1.08 }}
                 whileTap={{ scale: 0.95 }}
                 onClick={togglePlay}
                 style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--accent))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 30px rgba(44, 176, 212, 0.4)', border: 'none', cursor: 'pointer', paddingLeft: '8px' }}
               >
                 <Play size={40} />
               </motion.button>
               <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)' }}>Putar tutorial · {STEPS.length} langkah · dengan suara</span>
            </div>
          )}
        </div>
      </div>

      {/* SUBTITLES & CONTROLS */}
      <div className="glass-panel" style={{ padding: 'clamp(1rem, 3vw, 1.5rem)', borderRadius: '1rem', border: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button onClick={togglePlay} aria-label={isPlaying ? 'Jeda' : 'Putar'} style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)', cursor: 'pointer', flexShrink: 0 }}>
            {isPlaying ? <Pause size={24} /> : (currentStep >= STEPS.length - 1 ? <RotateCcw size={24} /> : <Play size={24} style={{ marginLeft: '4px' }} />)}
          </button>

          <button
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
            title={muted ? 'Nyalakan narasi suara' : 'Bisukan narasi suara'}
            style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: 'transparent', color: muted ? 'var(--text-muted)' : 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)', cursor: 'pointer', flexShrink: 0 }}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>

          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 'bold', marginBottom: '0.25rem' }}>
              Tutorial Interaktif ({currentStep + 1}/{STEPS.length}){!hasVoice && !muted ? ' · suara tidak tersedia di browser ini' : ''}
            </p>
            <AnimatePresence mode="wait">
              <motion.p
                key={step.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5, transition: { duration: 0.12 } }}
                style={{ margin: 0, fontSize: 'clamp(0.95rem, 2.6vw, 1.05rem)', color: 'var(--text-primary)' }}
              >
                {step.subtitle}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>

        {/* Step dots — klik untuk lompat ke langkah */}
        <div style={{ display: 'flex', gap: '0.45rem', marginTop: '1rem', justifyContent: 'center' }}>
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              onClick={() => gotoStep(i)}
              aria-label={`Langkah ${i + 1}`}
              title={s.subtitle}
              style={{
                width: i === currentStep ? '26px' : '8px',
                height: '8px',
                borderRadius: '999px',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
                background: i === currentStep
                  ? 'linear-gradient(90deg, var(--primary), var(--accent))'
                  : i < currentStep
                    ? 'rgba(44, 176, 212, 0.45)'
                    : 'rgba(148, 196, 216, 0.18)',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
