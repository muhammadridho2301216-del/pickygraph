"use client";

import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, any>) => string;
      remove: (widgetId: string) => void;
    };
  }
}

/**
 * Widget Cloudflare Turnstile (render eksplisit).
 * Memanggil onVerify(token) saat tantangan lolos, onVerify(null) saat kedaluwarsa/gagal.
 * Bila NEXT_PUBLIC_TURNSTILE_SITE_KEY belum diset, komponen tidak merender apa pun.
 */
export default function Turnstile({ onVerify }: { onVerify: (token: string | null) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const verifyRef = useRef(onVerify);
  verifyRef.current = onVerify;

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (!siteKey || !containerRef.current) return;
    let cancelled = false;

    const renderWidget = () => {
      if (cancelled || !window.turnstile || !containerRef.current || widgetIdRef.current) return;
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: 'dark',
        callback: (token: string) => verifyRef.current(token),
        'expired-callback': () => verifyRef.current(null),
        'error-callback': () => verifyRef.current(null)
      });
    };

    if (window.turnstile) {
      renderWidget();
    } else {
      const scriptSrc = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      let script = document.querySelector<HTMLScriptElement>(`script[src="${scriptSrc}"]`);
      if (!script) {
        script = document.createElement('script');
        script.src = scriptSrc;
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', renderWidget);
    }

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // abaikan
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey]);

  if (!siteKey) return null;
  return <div ref={containerRef} />;
}
