"use client";

import { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import BrandMark from './BrandMark';

/**
 * BrandLogo — kamera custom + wordmark favora.pics
 * Sekuens intro: kamera pop (spring) → kilatan shutter → aperture berputar → wordmark slide-in.
 * `speed` = pengali timing (1 = standar/header, 1.7 = lebih santai untuk halaman auth).
 */
export default function BrandLogo({
  size = 22,
  light = false,
  speed = 1,
  style,
}: {
  size?: number;
  light?: boolean;
  speed?: number;
  style?: React.CSSProperties;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const reduceMotion = useReducedMotion();
  const camSize = Math.round(size * 1.18);
  const t = (n: number) => n * speed;

  return (
    <motion.span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.42em',
        color: light ? '#ffffff' : 'var(--text-primary)',
        ...style,
      }}
      whileHover={reduceMotion ? undefined : { scale: 1.035 }}
      transition={{ type: 'spring', stiffness: 380, damping: 18 }}
    >
      {/* Kamera */}
      <motion.svg
        width={camSize}
        height={camSize}
        viewBox="0 0 34 34"
        fill="none"
        aria-hidden="true"
        initial={reduceMotion ? undefined : { scale: 0, rotate: -18, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 330 / speed, damping: 15, delay: t(0.05) }}
        style={{ flexShrink: 0, overflow: 'visible' }}
      >
        <defs>
          <linearGradient id={`body-${uid}`} x1="3" y1="8" x2="31" y2="29" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--primary)" />
            <stop offset="1" stopColor="#1c88a8" />
          </linearGradient>
          <radialGradient id={`lens-${uid}`} cx="0.5" cy="0.4" r="0.75">
            <stop stopColor="#7fd6ee" />
            <stop offset="1" stopColor="var(--primary)" />
          </radialGradient>
        </defs>

        {/* Body */}
        <rect x="3.2" y="9.6" width="27.6" height="19" rx="5.6" stroke={`url(#body-${uid})`} strokeWidth="2.3" />
        {/* Prism / viewfinder bump */}
        <path
          d="M11.6 9.6l1.9-3.3a2 2 0 0 1 1.73-1h3.54a2 2 0 0 1 1.73 1l1.9 3.3"
          stroke={`url(#body-${uid})`}
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        {/* Flash dot */}
        <circle cx="26.4" cy="13.8" r="1.15" fill="#f59e0b" />

        {/* Kilatan shutter (sekali saat intro) */}
        {!reduceMotion && (
          <motion.circle
            cx="17"
            cy="19"
            r="6.2"
            stroke="var(--primary)"
            strokeWidth="1.6"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: [0.5, 2.1], opacity: [0, 0.75, 0] }}
            transition={{ delay: t(0.3), duration: t(0.55), ease: 'easeOut' }}
            style={{ originX: '17px', originY: '19px' }}
          />
        )}

        {/* Lensa */}
        <circle cx="17" cy="19" r="6.2" stroke={`url(#body-${uid})`} strokeWidth="2.3" />
        <motion.g
          initial={reduceMotion ? undefined : { rotate: -110 }}
          animate={{ rotate: 0 }}
          transition={{ delay: t(0.22), duration: t(0.6), ease: [0.22, 1, 0.36, 1] }}
          style={{ originX: '17px', originY: '19px' }}
        >
          {/* Aperture blades */}
          <circle cx="17" cy="19" r="2.5" fill={`url(#lens-${uid})`} />
          <path
            d="M17 15.2v2.1M20.3 17l-1.85 1.05M20.3 21l-1.85-1.05M17 22.8v-2.1M13.7 21l1.85-1.05M13.7 17l1.85 1.05"
            stroke={`url(#body-${uid})`}
            strokeWidth="1.15"
            strokeLinecap="round"
          />
        </motion.g>
      </motion.svg>

      {/* Wordmark — slide-in setelah kamera */}
      <span style={{ display: 'inline-flex', overflow: 'hidden' }}>
        <motion.span
          initial={reduceMotion ? undefined : { opacity: 0, x: -0.7 * size }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: t(0.42), duration: t(0.5), ease: [0.22, 1, 0.36, 1] }}
          style={{ display: 'inline-flex' }}
        >
          <BrandMark size={size} light={light} />
        </motion.span>
      </span>
    </motion.span>
  );
}
