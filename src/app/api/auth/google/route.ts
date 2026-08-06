import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID;
  
  if (!clientId) {
    return NextResponse.json({ error: 'Google Client ID is not configured.' }, { status: 500 });
  }

  // Construct the redirect URI based on the request's origin
  const url = new URL(req.url);
  const redirectUri = `${url.origin}/api/auth/google/callback`;

  // Standard Google OAuth 2.0 URL
  const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` + 
    `client_id=${clientId}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    `&response_type=code` +
    `&scope=email profile` +
    `&access_type=online` +
    `&prompt=select_account`;

  return NextResponse.redirect(googleAuthUrl);
}
