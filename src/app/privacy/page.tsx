import { Metadata } from 'next';
import PublicLayout from '../../components/PublicLayout';

export const metadata: Metadata = {
  title: 'Privacy Policy - Pickygraph',
};

export default function PrivacyPage() {
  return (
    <PublicLayout>
      <div style={{ padding: '6rem 2rem', maxWidth: '800px', margin: '0 auto', width: '100%', minHeight: '60vh' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem', fontWeight: 800 }}>Privacy Policy</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '3rem' }}>Pembaruan Terakhir: 15 Juni 2026</p>
        
        <div className="glass-panel" style={{ padding: '3rem', borderRadius: '1.5rem', fontSize: '1rem', lineHeight: 1.8, color: 'var(--text-primary)' }}>
          <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
            Kebijakan Privasi ini menjelaskan bagaimana Pickygraph mengumpulkan, menggunakan, dan melindungi informasi pribadi Anda saat menggunakan platform kami.
          </p>

          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>1. Informasi yang Kami Kumpulkan</h2>
          <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
            Saat Anda mendaftar, kami mengumpulkan alamat email, nama, nomor telepon, dan nama studio Anda. Kami juga menyimpan konfigurasi akses dasar ke Google Drive Anda secara aman untuk mengoperasikan layanan kami.
          </p>

          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>2. Penggunaan Informasi</h2>
          <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
            Kami hanya menggunakan informasi pribadi Anda untuk menyediakan, memelihara, dan meningkatkan layanan kami. Kami tidak pernah menjual atau menyewakan data Anda kepada pihak ketiga mana pun.
          </p>

          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>3. Data Klien Anda</h2>
          <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
            Pickygraph tidak menyimpan foto-foto resolusi tinggi milik klien Anda. Foto tetap berada di server Google Drive Anda sendiri. Kami hanya menyimpan daftar nama file yang disukai (di-love) atau dipilih oleh klien Anda ke dalam basis data kami.
          </p>

          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>4. Hak Anda</h2>
          <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
            Anda berhak kapan saja untuk meminta penghapusan permanen akun dan seluruh data yang terkait dari server kami dengan menghubungi dukungan kami di email@rfx.web.id.
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}
