import type { Metadata } from 'next';
import RegisterClient from './RegisterClient';

export const metadata: Metadata = {
  title: 'Sign Up - Pickygraph',
};

export default function RegisterPage() {
  return <RegisterClient />;
}
