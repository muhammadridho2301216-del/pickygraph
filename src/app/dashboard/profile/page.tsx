import ProfileClient from './ProfileClient';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Profil Akun - Pickygraph'
};

export default function ProfilePage() {
  return <ProfileClient />;
}
