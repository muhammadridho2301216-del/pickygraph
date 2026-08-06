import { Metadata } from 'next';
import PublicLayout from '../../components/PublicLayout';

export const metadata: Metadata = {
  title: 'Cookie Policy - Pickygraph',
};

export default function CookiesPage() {
  return (
    <PublicLayout>
      <div style={{ padding: '6rem 2rem', maxWidth: '800px', margin: '0 auto', width: '100%', minHeight: '60vh' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem', fontWeight: 800 }}>Cookie Policy</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '3rem' }}>Pembaruan Terakhir: 15 Juni 2026</p>
        
        <div className="glass-panel" style={{ padding: '3rem', borderRadius: '1.5rem', fontSize: '1rem', lineHeight: 1.8, color: 'var(--text-primary)' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Apa itu Cookies?</h2>
          <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
            Cookies adalah file teks kecil yang disimpan di perangkat Anda (komputer atau perangkat seluler) saat Anda mengunjungi situs web. Cookies secara luas digunakan untuk membuat situs web berfungsi, atau bekerja lebih efisien, serta untuk memberikan informasi kepada pemilik situs.
          </p>

          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Bagaimana Kami Menggunakan Cookies</h2>
          <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
            Pickygraph sangat meminimalkan penggunaan cookies. Kami menggunakan cookies dan penyimpanan lokal (LocalStorage) secara eksklusif untuk mengingat sesi login Anda dan menyimpan preferensi tampilan antarmuka (misalnya, pilihan antara Dark Mode dan Light Mode).
          </p>

          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Cookies Pihak Ketiga</h2>
          <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
            Kami mungkin sesekali menggunakan layanan analitik anonim yang dapat menyimpan cookies kinerja (performance cookies) untuk membantu kami memahami lalu lintas situs web. Namun, kami tidak menggunakan cookies pihak ketiga untuk tujuan pelacakan iklan lintas situs (cross-site tracking).
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}
