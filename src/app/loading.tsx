"use client";

import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

export default function Loading() {
  return (
    <div style={{ 
      minHeight: '100vh', 
      width: '100%',
      position: 'fixed',
      top: 0,
      left: 0,
      zIndex: 9999,
      display: 'flex', 
      flexDirection: 'column',
      alignItems: 'center', 
      justifyContent: 'center', 
      backgroundColor: 'var(--bg-dark)',
      color: 'white',
      fontFamily: 'system-ui, sans-serif'
    }}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        style={{ marginBottom: '1.5rem' }}
      >
        <Loader2 size={48} color="var(--primary)" />
      </motion.div>
      <motion.div
        initial={{ opacity: 0.4 }}
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        style={{ fontSize: '1.125rem', fontWeight: 600, letterSpacing: '0.05em', color: 'var(--text-secondary)' }}
      >
        Favora.pics is loading...
      </motion.div>
    </div>
  );
}
