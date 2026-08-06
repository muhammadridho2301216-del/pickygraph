import { Metadata } from 'next';
import PublicLayout from '../../components/PublicLayout';

export const metadata: Metadata = {
  title: 'Komunitas Fotografer - Pickygraph',
};

export default function CommunityPage() {
  return (
    <PublicLayout>
      <div style={{ padding: '6rem 2rem', maxWidth: '900px', margin: '0 auto', width: '100%', minHeight: '60vh' }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <h1 style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', marginBottom: '1.5rem', fontWeight: 800, lineHeight: 1.1 }}>
            Bergabunglah dengan <span style={{ color: 'var(--primary)' }}>Revolusi Fotografi</span>
          </h1>
          <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)' }}>Membangun ekosistem profesional bersama Pickygraph.</p>
        </div>

        <div className="glass-panel" style={{ padding: '3rem', borderRadius: '1.5rem' }}>
          <div style={{ fontSize: '1.125rem', lineHeight: 1.8, color: 'var(--text-primary)', textAlign: 'left' }}>
            <p style={{ marginBottom: '1.5rem' }}>
              Di Pickygraph, kami percaya bahwa masa depan industri fotografi tidak hanya dibangun oleh teknologi, tetapi oleh ikatan komunitas yang kuat. Kami mengundang seluruh komunitas fotografer, asosiasi kreator visual, dan perkumpulan studio foto di seluruh Indonesia untuk menjalin kerja sama strategis dengan kami.
            </p>
            <p style={{ marginBottom: '1.5rem' }}>
              Melalui kemitraan ini, komunitas Anda akan mendapatkan akses eksklusif ke fitur-fitur premium, lokakarya pengembangan bisnis fotografi, dan dukungan teknis prioritas. Tujuan kami adalah memberdayakan fotografer lokal agar dapat mengelola klien mereka dengan standar kelas dunia tanpa harus pusing memikirkan infrastruktur teknis.
            </p>
            <p style={{ marginBottom: '2rem' }}>
              Mari bersama-sama meningkatkan standar industri kreatif. Jika Anda adalah perwakilan atau ketua dari komunitas fotografer, jangan ragu untuk menghubungi tim kemitraan kami. Kami siap mendengarkan aspirasi Anda dan menciptakan solusi yang saling menguntungkan.
            </p>
            
            <div style={{ textAlign: 'center', marginTop: '3rem' }}>
              <a href="mailto:email@rfx.web.id" className="btn-primary" style={{ display: 'inline-block', padding: '1rem 2rem', fontSize: '1.125rem' }}>
                Ajukan Kolaborasi Komunitas
              </a>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
