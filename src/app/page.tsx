import type { Metadata } from 'next';
import LandingClient from './LandingClient';

export const metadata: Metadata = {
  title: 'Favora.pics - Cerdas Pilih Foto Klien & Platform Fotografer Profesional',
  description: 'Kirim galeri foto klien mudah. Platform fotografer profesional untuk pemilah foto client dan pemilihan foto tanpa kompresi.',
  keywords: ['pemilah foto client', 'pemilihan foto', 'galeri foto klien', 'platform fotografer profesional', 'kirim foto klien mudah'],
};

export default function Page() {
  return <LandingClient />;
}
