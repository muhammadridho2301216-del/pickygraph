import '../index.css';
import '../App.css';
import type { Metadata } from 'next';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import { ModalProvider } from '../context/ModalContext';

export const metadata: Metadata = {
  title: 'Pickygraph - Professional Client Gallery',
  description: 'Pickygraph - Platform cerdas untuk fotografer mengirim galeri foto ke klien, klien memilih foto dengan mudah, dan unduh resolusi asli.',
  keywords: ['pemilah foto client', 'pemilihan foto', 'galeri foto klien', 'platform fotografer profesional', 'kirim foto klien mudah', 'pickygraph', 'client gallery'],
  openGraph: {
    title: 'Pickygraph - Client Gallery Platform',
    description: 'Cara termudah bagi fotografer untuk mengirim, meninjau, dan membiarkan klien memilih foto favorit mereka tanpa kompresi.',
    type: 'website',
    url: 'https://pickygraph.biz.id',
    images: ['https://pickygraph.biz.id/banner.jpg'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Pickygraph - Client Gallery',
    description: 'Cara termudah bagi fotografer untuk membagikan foto resolusi tinggi ke klien.',
  },
  verification: {
    google: 'SBDfXO8-y-hM_fApv6qPkGDTa6dLwVzo2eqpLGr6Ixk'
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>
          <AuthProvider>
            <ModalProvider>
              <div className="app-container">
                {children}
              </div>
            </ModalProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
