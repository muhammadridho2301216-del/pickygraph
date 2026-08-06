import ForgotPasswordClient from './ForgotPasswordClient';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Lupa Password - Pickygraph'
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordClient />;
}
