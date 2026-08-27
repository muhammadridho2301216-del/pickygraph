import { Metadata } from 'next';
import VerifyClient from './VerifyClient';

export const metadata: Metadata = {
  title: 'Verifikasi Email - Favora.pics',
};

export default function VerifyPage() {
  return <VerifyClient />;
}
