import jwt from 'jsonwebtoken';

/**
 * Bukti unlock galeri klien: JWT bertanda tangan JWT_SECRET, disimpan
 * sebagai cookie httpOnly oleh endpoint /api/gallery/[slug]/unlock
 * setelah password galeri diverifikasi DI SERVER.
 */

export function galleryCookieName(slug: string): string {
  return `favora_gallery_${slug}`;
}

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET belum dikonfigurasi di environment.');
  }
  return secret;
}

export function signGalleryUnlock(slug: string, projectId: string): string {
  return jwt.sign({ scope: 'gallery', slug, projectId }, getSecret(), { expiresIn: '12h' });
}

export function verifyGalleryUnlock(
  token: string | undefined | null,
  slug: string,
  projectId: string
): boolean {
  if (!token) return false;
  try {
    const decoded = jwt.verify(token, getSecret()) as any;
    return decoded.scope === 'gallery' && decoded.slug === slug && decoded.projectId === projectId;
  } catch {
    return false;
  }
}
