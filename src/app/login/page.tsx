import type { Metadata } from 'next';
import LoginClient from './LoginClient';

export const metadata: Metadata = {
  title: 'Log In - Favora.pics',
};

export default function LoginPage() {
  return <LoginClient />;
}
