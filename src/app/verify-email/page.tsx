import { Metadata } from 'next';
import VerifyClient from './VerifyClient';

export const metadata: Metadata = {
  title: 'Verifikasi Email - Pickygraph',
};

export default function VerifyPage() {
  return <VerifyClient />;
}
