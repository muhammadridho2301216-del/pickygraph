import { getDbClient } from '../../lib/db';
import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Portfolio - Powered by Pickygraph',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function EnterpriseRootPage({ searchParams }: { searchParams: { domain?: string } }) {
  const resolvedParams = await Promise.resolve(searchParams);
  const domain = resolvedParams?.domain;

  if (!domain) {
    return (
      <div className="min-h-screen bg-neutral-50 flex flex-col items-center justify-center p-4">
        <h1 className="text-2xl font-bold text-neutral-800 mb-2">Domain Tidak Valid</h1>
        <p className="text-neutral-500 mb-6">Domain ini tidak dikenali oleh sistem.</p>
        <Link href="https://pickygraph.biz.id" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
          Kembali ke Pickygraph
        </Link>
      </div>
    );
  }

  const client = getDbClient();
  const res = await client.execute({
    sql: 'SELECT studio_name, custom_logo FROM pg_users WHERE custom_domain = ? LIMIT 1',
    args: [domain]
  });

  if (!res.rows || res.rows.length === 0) {
    return (
      <div className="min-h-screen bg-neutral-50 flex flex-col items-center justify-center p-4">
        <h1 className="text-2xl font-bold text-neutral-800 mb-2">Domain Belum Dikonfigurasi</h1>
        <p className="text-neutral-500 mb-6">Domain {domain} belum terhubung ke akun Enterprise manapun.</p>
        <Link href="https://pickygraph.biz.id" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
          Beranda Pickygraph
        </Link>
      </div>
    );
  }

  const user = res.rows[0];
  const studioName = user.studio_name as string || 'Portfolio Klien';
  const logo = user.custom_logo as string | null;

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
      {logo ? (
        <img src={logo} alt={studioName} className="h-20 object-contain mb-6" />
      ) : (
        <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center mb-6">
          <span className="text-2xl font-bold text-neutral-400">{studioName.charAt(0)}</span>
        </div>
      )}
      
      <h1 className="text-3xl font-bold text-neutral-800 mb-4">{studioName}</h1>
      <p className="text-neutral-500 max-w-md mx-auto mb-12">
        Halaman utama dari {studioName}. Silakan akses link galeri spesifik yang telah dibagikan kepada Anda untuk melihat dan memilih foto.
      </p>

      <div className="flex flex-col items-center space-y-4">
        <p className="text-sm text-neutral-400">Powered by Pickygraph</p>
        <Link href="https://pickygraph.biz.id" className="px-6 py-2 border border-neutral-200 text-neutral-600 rounded-lg hover:bg-neutral-50 transition">
          Kunjungi Beranda Pickygraph
        </Link>
      </div>
    </div>
  );
}
