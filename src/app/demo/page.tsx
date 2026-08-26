import DemoClient from './DemoClient';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Demo Klien - Favora.pics',
  description: 'Coba dan rasakan sendiri pengalaman memilih foto sebagai klien di Favora.pics.',
};

export default function DemoPage() {
  return <DemoClient />;
}
