import { Metadata } from 'next';
import PublicLayout from '../../components/PublicLayout';

export const metadata: Metadata = {
  title: 'Terms of Service - Pickygraph',
};

export default function TermsPage() {
  return (
    <PublicLayout>
      <div style={{ padding: '6rem 2rem', maxWidth: '800px', margin: '0 auto', width: '100%', minHeight: '60vh' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem', fontWeight: 800 }}>Terms of Service</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '3rem' }}>Pembaruan Terakhir: 15 Juni 2026</p>
        
        <div className="glass-panel" style={{ padding: '3rem', borderRadius: '1.5rem', fontSize: '1rem', lineHeight: 1.8, color: 'var(--text-primary)' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>1. Ketentuan Umum</h2>
          <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
            Dengan mengakses dan menggunakan platform Pickygraph, Anda setuju untuk terikat oleh Syarat dan Ketentuan Layanan ini. Jika Anda tidak menyetujui bagian mana pun dari ketentuan ini, Anda dilarang untuk menggunakan layanan kami.
          </p>

          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>2. Penggunaan Layanan</h2>
          <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
            Pickygraph menyediakan platform manajemen galeri foto bagi fotografer profesional. Anda bertanggung jawab penuh atas seluruh konten gambar dan data yang Anda unggah melalui integrasi Google Drive Anda. Kami tidak mengklaim hak kepemilikan atas foto-foto Anda.
          </p>

          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>3. Pembayaran dan Berlangganan</h2>
          <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
            Layanan kami ditawarkan dalam model Freemium. Akun gratis terbatas pada jumlah project tertentu. Untuk menghilangkan batasan, Anda dapat meningkatkan ke paket langganan berbayar (Pro). Pembayaran yang telah dilakukan tidak dapat dikembalikan (non-refundable).
          </p>

          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>4. Privasi dan Keamanan Data</h2>
          <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
            Kami berkomitmen menjaga keamanan data Anda dan klien Anda. Kata sandi dienkripsi dengan standar tinggi, dan kami tidak menyimpan foto Anda secara langsung di server kami, melainkan hanya bertindak sebagai jembatan ke Google Drive Anda.
          </p>

          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>5. Batasan Tanggung Jawab</h2>
          <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
            Pickygraph tidak bertanggung jawab atas kerugian langsung, tidak langsung, insidental, atau konsekuensial yang timbul dari penggunaan atau ketidakmampuan menggunakan layanan kami, termasuk namun tidak terbatas pada hilangnya data klien Anda akibat kesalahan pengaturan Google Drive.
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}
