import type { Metadata } from 'next';
import RegisterClient from './RegisterClient';

export const metadata: Metadata = {
  title: 'Sign Up - Favora.pics',
};

export default function RegisterPage() {
  return <RegisterClient />;
}
