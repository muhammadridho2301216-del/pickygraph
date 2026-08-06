import { Metadata } from 'next';
import AdminClient from './AdminClient';

export const metadata: Metadata = {
  title: 'Admin Panel | Pickygraph',
  description: 'Admin dashboard for managing payments, docs, and blogs.',
};

export default function AdminPage() {
  return <AdminClient />;
}
