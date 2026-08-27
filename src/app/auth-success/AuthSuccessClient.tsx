"use client";

import React, { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AuthSuccessClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useAuth();
  
  useEffect(() => {
    const token = searchParams.get('token');
    
    if (token) {
      // Store token directly in localStorage (as expected by AuthContext)
      localStorage.setItem('pg_token', token);
      
      // Force a hard reload so AuthContext picks up the new token from localStorage on mount
      window.location.href = '/dashboard';
    } else {
      window.location.href = '/login';
    }
  }, [router, searchParams, refreshUser]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-dark)' }}>
      <Loader2 className="animate-spin" size={48} color="var(--primary)" style={{ marginBottom: '1rem' }} />
      <p style={{ color: 'var(--text-secondary)' }}>Mengamankan sesi Anda...</p>
    </div>
  );
}
