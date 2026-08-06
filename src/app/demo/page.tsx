import DemoClient from './DemoClient';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Demo Klien - PickyGraph',
  description: 'Coba dan rasakan sendiri pengalaman memilih foto sebagai klien di PickyGraph.',
};

export default function DemoPage() {
  return <DemoClient />;
}
