import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import CompleteProfileClient from './CompleteProfileClient';
import jwt from 'jsonwebtoken';

export default async function CompleteProfilePage({ searchParams }: { searchParams: Promise<{ temp_token?: string }> }) {
  const resolvedParams = await searchParams;
  const tempToken = resolvedParams?.temp_token;

  if (!tempToken) {
    redirect('/login');
  }

  let decoded: any = null;
  try {
    decoded = jwt.decode(tempToken);
  } catch (e) {
    redirect('/login');
  }

  if (!decoded || !decoded.email) {
    redirect('/login');
  }

  return <CompleteProfileClient initialName={decoded.full_name || ''} email={decoded.email} tempToken={tempToken} />;
}
