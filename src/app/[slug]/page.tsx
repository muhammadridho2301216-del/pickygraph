import type { Metadata } from 'next';
import ClientGalleryClient from './ClientGalleryClient';

export const metadata: Metadata = {
  title: 'Client Gallery - Favora.pics',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ClientGalleryPage({ params }: { params: { slug: string } }) {
  const { slug } = await Promise.resolve(params);
  return <ClientGalleryClient slug={slug} />;
}
