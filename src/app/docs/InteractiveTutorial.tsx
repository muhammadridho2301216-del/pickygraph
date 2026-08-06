"use client";

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, MousePointer2, CheckCircle2, Copy, Download, Plus, Heart, Check } from 'lucide-react';

type Step = {
  id: number;
  scene: 'login' | 'dashboard' | 'form' | 'dashboard-link' | 'client' | 'client-submit' | 'dashboard-download' | 'end';
  subtitle: string;
  speech: string;
  mouseX: string;
  mouseY: string;
  clickDelay: number; // relative to speech start
};

const STEPS: Step[] = [
  {
    id: 0,
    scene: 'login',
    subtitle: 'Langkah 1: Masuk ke Dashboard Pickygraph.',
    speech: 'Step 1. Welcome to Pickygraph. First, log into your dashboard.',
    mouseX: '50%',
    mouseY: '65%',
    clickDelay: 3500
  },
  {
    id: 1,
    scene: 'dashboard',
    subtitle: 'Langkah 2: Buat Project Baru.',
    speech: 'Step 2. Once inside, click on Create New Project to begin.',
    mouseX: '85%',
    mouseY: '15%',
    clickDelay: 3000
  },
  {
    id: 2,
    scene: 'form',
    subtitle: 'Langkah 3: Masukkan link Google Drive Anda.',
    speech: 'Step 3. Paste your Google Drive link here and save the project.',
    mouseX: '50%',
    mouseY: '70%',
    clickDelay: 4000
  },
  {
    id: 3,
    scene: 'dashboard-link',
    subtitle: 'Langkah 4: Salin link galeri eksklusif.',
    speech: 'Step 4. Your project is ready. Copy the exclusive gallery link to share with your client.',
    mouseX: '78%',
    mouseY: '45%',
    clickDelay: 5000
  },
  {
    id: 4,
    scene: 'client',
    subtitle: 'Langkah 5: Klien menyeleksi foto.',
    speech: 'Step 5. The client opens the link and selects their favorite photos effortlessly.',
    mouseX: '70%',
    mouseY: '60%',
    clickDelay: 5000
  },
  {
    id: 5,
    scene: 'client-submit',
    subtitle: 'Klien mengirimkan pilihan.',
    speech: 'When they are done, they submit the selection back to you.',
    mouseX: '85%',
    mouseY: '10%',
    clickDelay: 3000
  },
  {
    id: 6,
    scene: 'dashboard-download',
    subtitle: 'Langkah 6: Download otomatis hasil pilihan.',
    speech: 'Step 6. Finally, return to your dashboard and download the selected photos in one click.',
    mouseX: '85%',
    mouseY: '45%',
    clickDelay: 5000
  },
  {
    id: 7,
    scene: 'end',
    subtitle: 'Selesai. Nikmati kemudahannya!',
    speech: 'That is it! Enjoy the easiest client proofing experience with Pickygraph.',
    mouseX: '50%',
    mouseY: '50%',
    clickDelay: 0
  }
];

export default function InteractiveTutorial() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isClicking, setIsClicking] = useState(false);
  const [speechSynth, setSpeechSynth] = useState<SpeechSynthesis | null>(null);
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  
  const step = STEPS[currentStep];

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const synth = window.speechSynthesis;
      setSpeechSynth(synth);

      const loadVoices = () => {
        const voices = synth.getVoices();
        // Priority: Female English voice (Google, Microsoft, Apple)
        let selectedVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Female') || v.name.includes('Samantha') || v.name.includes('Google UK English Female') || v.name.includes('Zira')));
        if (!selectedVoice) selectedVoice = voices.find(v => v.lang.startsWith('en')); // Fallback English
        if (selectedVoice) setVoice(selectedVoice);
      };

      loadVoices();
      if (synth.onvoiceschanged !== undefined) {
        synth.onvoiceschanged = loadVoices;
      }
      
      // Cleanup
      return () => {
        synth.cancel();
      }
    }
  }, []);

  const playStep = (stepIndex: number) => {
    if (!speechSynth) return;
    speechSynth.cancel(); // Stop any ongoing speech
    setIsClicking(false);

    if (stepIndex >= STEPS.length) {
      setIsPlaying(false);
      setCurrentStep(0);
      return;
    }

    const currentData = STEPS[stepIndex];
    setCurrentStep(stepIndex);

    const utterance = new SpeechSynthesisUtterance(currentData.speech);
    if (voice) utterance.voice = voice;
    utterance.rate = 1.0;
    utterance.pitch = 1.1;

    // Kursor klik
    let clickTimeout: NodeJS.Timeout;
    if (currentData.clickDelay > 0) {
      clickTimeout = setTimeout(() => {
        setIsClicking(true);
        setTimeout(() => setIsClicking(false), 300); // Click animation duration
      }, currentData.clickDelay);
    }

    utterance.onend = () => {
      // Tunggu sedikit setelah bicara sebelum pindah
      setTimeout(() => {
        if (isPlaying) { // Check if still playing
           playStep(stepIndex + 1);
        }
      }, 800);
    };

    speechSynth.speak(utterance);

    // If speech doesn't trigger for some reason (browser policy), fallback timer
    const fallback = setTimeout(() => {
        if (speechSynth.speaking === false) {
           playStep(stepIndex + 1);
        }
    }, Math.max(currentData.clickDelay + 1000, 5000));

    return () => {
       clearTimeout(clickTimeout);
       clearTimeout(fallback);
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      speechSynth?.cancel();
    } else {
      setIsPlaying(true);
      if (currentStep >= STEPS.length - 1) {
        playStep(0);
      } else {
        playStep(currentStep);
      }
    }
  };

  // Bersihkan interval dan speech saat unmount
  useEffect(() => {
    if (!isPlaying && speechSynth) {
      speechSynth.cancel();
    }
  }, [isPlaying, speechSynth]);

  const renderScene = () => {
    switch (step.scene) {
      case 'login':
        return (
          <div style={{ width: '100%', height: '100%', backgroundColor: '#0a1620', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
             <div style={{ width: '300px', padding: '2rem', backgroundColor: '#0f2230', borderRadius: '1rem', border: '1px solid rgba(44, 176, 212, 0.2)' }}>
                <div style={{ width: '80%', height: '24px', backgroundColor: '#1c88a8', borderRadius: '4px', marginBottom: '2rem', opacity: 0.5 }} />
                <div style={{ width: '100%', height: '40px', backgroundColor: '#0a1620', borderRadius: '8px', marginBottom: '1rem' }} />
                <div style={{ width: '100%', height: '40px', backgroundColor: '#0a1620', borderRadius: '8px', marginBottom: '1.5rem' }} />
                <div style={{ width: '100%', height: '40px', background: 'linear-gradient(135deg, #2CB0D4, #1c88a8)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>Login</div>
             </div>
          </div>
        );
      case 'dashboard':
      case 'dashboard-link':
      case 'dashboard-download':
        return (
          <div style={{ width: '100%', height: '100%', backgroundColor: '#040b10', padding: '1rem' }}>
             {/* Header */}
             <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
               <div style={{ width: '120px', height: '24px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '4px' }} />
               <div style={{ padding: '0.5rem 1rem', background: 'linear-gradient(135deg, #2CB0D4, #1c88a8)', borderRadius: '8px', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: 'bold' }}>
                 <Plus size={14} /> Buat Project Baru
               </div>
             </div>
             {/* Project Card */}
             {(step.scene === 'dashboard-link' || step.scene === 'dashboard-download') && (
               <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ padding: '1rem', backgroundColor: '#0f2230', borderRadius: '1rem', border: '1px solid rgba(44, 176, 212, 0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                 <div>
                    <div style={{ width: '150px', height: '20px', backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: '4px', marginBottom: '0.5rem' }} />
                    <div style={{ width: '100px', height: '14px', backgroundColor: 'rgba(255,255,255,0.4)', borderRadius: '4px' }} />
                 </div>
                 <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <div style={{ padding: '0.5rem', backgroundColor: '#0a1620', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Copy size={16} color="#2CB0D4" />
                    </div>
                    {step.scene === 'dashboard-download' && (
                       <div style={{ padding: '0.5rem 1rem', background: '#10b981', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', gap: '0.5rem', fontSize: '0.75rem', fontWeight: 'bold' }}>
                         <Download size={16} /> Download
                       </div>
                    )}
                 </div>
               </motion.div>
             )}
          </div>
        );
      case 'form':
        return (
          <div style={{ width: '100%', height: '100%', backgroundColor: '#040b10', padding: '1rem', position: 'relative' }}>
             <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ width: '300px', padding: '1.5rem', backgroundColor: '#0f2230', borderRadius: '1rem', border: '1px solid rgba(44, 176, 212, 0.2)' }}>
                  <div style={{ width: '120px', height: '20px', backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: '4px', marginBottom: '1.5rem' }} />
                  <div style={{ width: '100%', height: '36px', backgroundColor: '#0a1620', borderRadius: '8px', marginBottom: '1rem', display: 'flex', alignItems: 'center', padding: '0 0.5rem', fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)' }}>https://drive.google.com/drive/folders/XYZ...</div>
                  <div style={{ width: '100%', height: '36px', background: 'linear-gradient(135deg, #2CB0D4, #1c88a8)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '0.875rem' }}>Simpan Project</div>
                </motion.div>
             </div>
          </div>
        );
      case 'client':
      case 'client-submit':
        return (
          <div style={{ width: '100%', height: '100%', backgroundColor: '#040b10', padding: '1rem' }}>
             {/* Header */}
             <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', alignItems: 'center' }}>
               <div style={{ width: '100px', height: '20px', backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: '4px' }} />
               <div style={{ padding: '0.5rem 1rem', background: step.scene === 'client-submit' ? 'linear-gradient(135deg, #2CB0D4, #1c88a8)' : 'rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: 'bold' }}>
                 <Check size={14} /> {step.scene === 'client-submit' ? 'Kirim Pilihan' : '3 / 10 Terpilih'}
               </div>
             </div>
             {/* Masonry Mock */}
             <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                   <div style={{ width: '100%', height: '150px', backgroundColor: '#1e293b', borderRadius: '0.5rem' }} />
                   <div style={{ width: '100%', height: '100px', backgroundColor: '#1e293b', borderRadius: '0.5rem', position: 'relative' }}>
                      <div style={{ position: 'absolute', bottom: '0.5rem', right: '0.5rem', width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#2CB0D4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Heart size={12} color="white" fill="white" />
                      </div>
                   </div>
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                   <div style={{ width: '100%', height: '100px', backgroundColor: '#1e293b', borderRadius: '0.5rem' }} />
                   <div style={{ width: '100%', height: '150px', backgroundColor: '#1e293b', borderRadius: '0.5rem' }} />
                </div>
             </div>
          </div>
        );
      case 'end':
        return (
          <div style={{ width: '100%', height: '100%', backgroundColor: '#0a1620', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
             <CheckCircle2 size={64} color="#10b981" style={{ marginBottom: '1rem' }} />
             <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Semua Selesai!</h3>
          </div>
        );
    }
  };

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
        {/* Fake Browser Chrome */}
        <div style={{ width: '100%', height: '28px', backgroundColor: '#0f2230', display: 'flex', alignItems: 'center', padding: '0 1rem', gap: '0.5rem' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#ef4444' }} />
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#eab308' }} />
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#22c55e' }} />
        </div>

        {/* Scene Container */}
        <div style={{ width: '100%', height: 'calc(100% - 28px)', position: 'relative', overflow: 'hidden' }}>
          <AnimatePresence mode="wait">
             <motion.div
               key={step.id}
               initial={{ opacity: 0, scale: 0.98 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0 }}
               transition={{ duration: 0.4 }}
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
                scale: isClicking ? 0.8 : 1
              }}
              transition={{ 
                type: 'spring', 
                stiffness: 80, 
                damping: 20, 
                mass: 1,
                scale: { duration: 0.1 } 
              }}
              style={{ position: 'absolute', zIndex: 999, pointerEvents: 'none', width: '32px', height: '32px' }}
            >
              {/* Fake cursor glow on click */}
              {isClicking && (
                <motion.div 
                   initial={{ opacity: 0.8, scale: 0 }} 
                   animate={{ opacity: 0, scale: 2 }} 
                   transition={{ duration: 0.4 }} 
                   style={{ position: 'absolute', top: 0, left: 0, width: '20px', height: '20px', backgroundColor: '#2CB0D4', borderRadius: '50%' }} 
                />
              )}
              <MousePointer2 size={24} color="white" fill="black" />
            </motion.div>
          )}

          {/* Initial Overlay */}
          {!isPlaying && currentStep === 0 && (
            <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(2px)' }}>
               <button onClick={togglePlay} style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 30px rgba(44, 176, 212, 0.4)', border: 'none', cursor: 'pointer', paddingLeft: '8px' }}>
                 <Play size={40} />
               </button>
            </div>
          )}
        </div>
      </div>

      {/* SUBTITLES & CONTROLS */}
      <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '1rem', display: 'flex', alignItems: 'center', gap: '1.5rem', border: '1px solid var(--border)' }}>
        <button onClick={togglePlay} style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)', cursor: 'pointer', flexShrink: 0 }}>
          {isPlaying ? <Pause size={24} /> : (currentStep >= STEPS.length - 1 ? <RotateCcw size={24} /> : <Play size={24} style={{ marginLeft: '4px' }} />)}
        </button>
        
        <div style={{ flex: 1 }}>
          <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--primary)', fontWeight: 'bold', marginBottom: '0.25rem' }}>
            Tutorial Interaktif ({currentStep + 1}/{STEPS.length})
          </p>
          <AnimatePresence mode="wait">
            <motion.p
              key={step.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              style={{ margin: 0, fontSize: '1.125rem', color: 'var(--text-primary)' }}
            >
              {step.subtitle}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
