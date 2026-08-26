import ForgotPasswordClient from './ForgotPasswordClient';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Lupa Password - Favora.pics'
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordClient />;
}
