import { NextResponse } from 'next/server';
import { getDbClient } from '../../../lib/db';

export const maxDuration = 60;

// Cache daftar folder Drive milik proyek terdaftar (untuk otorisasi unduhan)
let folderCache: { ids: Set<string>; at: number } | null = null;
const FOLDER_CACHE_TTL = 60_000;

function extractFolderId(raw: string): string {
  if (!raw) return '';
  if (raw.includes('/folders/')) {
    return raw.split('/folders/')[1].split('?')[0].split('/')[0];
  }
  if (raw.includes('id=')) {
    try {
      return new URL(raw).searchParams.get('id') || raw;
    } catch {
      return raw;
    }
  }
  return raw;
}

async function getRegisteredFolderIds(): Promise<Set<string>> {
  if (folderCache && Date.now() - folderCache.at < FOLDER_CACHE_TTL) {
    return folderCache.ids;
  }
  const client = getDbClient();
  const res = await client.execute({
    sql: 'SELECT drive_folder_id FROM pg_projects WHERE drive_folder_id IS NOT NULL',
  });
  const ids = new Set<string>();
  for (const row of res.rows) {
    const folderId = extractFolderId(String(row.drive_folder_id || ''));
    if (folderId) ids.add(folderId);
  }
  folderCache = { ids, at: Date.now() };
  return ids;
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const fileId = url.searchParams.get('fileId');
    const inline = url.searchParams.get('inline');

    if (!fileId) {
      return NextResponse.json({ error: 'File ID required' }, { status: 400 });
    }

    const API_KEY = process.env.GOOGLE_DRIVE_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_DRIVE_API_KEY;
    if (!API_KEY) {
      console.error('Download proxy: Google Drive API key belum dikonfigurasi di server');
      return NextResponse.json({ error: 'Layanan unduhan belum dikonfigurasi' }, { status: 500 });
    }

    // Satu panggilan metadata: sekaligus untuk otorisasi (parents) dan header respons
    const metaRes = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?fields=name,mimeType,size,parents&key=${API_KEY}`
    );

    if (!metaRes.ok) {
      console.error('Download proxy: metadata Drive gagal untuk file', fileId, 'status', metaRes.status);
      return NextResponse.json(
        { error: 'File tidak ditemukan' },
        { status: metaRes.status === 404 ? 404 : 502 }
      );
    }

    const meta = await metaRes.json();

    // Otorisasi: file hanya boleh diunduh bila berada di folder Drive proyek terdaftar
    const parents: string[] = Array.isArray(meta.parents) ? meta.parents : [];
    const registeredFolders = await getRegisteredFolderIds();
    if (!parents.some((p) => registeredFolders.has(p))) {
      console.warn('Download proxy: akses ditolak untuk file', fileId, '(di luar folder proyek terdaftar)');
      return NextResponse.json({ error: 'Akses ditolak' }, { status: 403 });
    }

    const downloadRes = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&key=${API_KEY}`
    );

    if (!downloadRes.ok || !downloadRes.body) {
      console.error('Download proxy: unduh media Drive gagal untuk file', fileId, 'status', downloadRes.status);
      return NextResponse.json({ error: 'Gagal mengunduh file' }, { status: 502 });
    }

    const contentType = meta.mimeType || downloadRes.headers.get('content-type') || 'image/jpeg';
    const fileName = String(meta.name || `photo_${fileId}.jpg`).replace(/"/g, '');

    const headers = new Headers();
    headers.set('Content-Type', contentType);
    headers.set(
      'Content-Disposition',
      `${inline === 'true' ? 'inline' : 'attachment'}; filename="${fileName}"`
    );
    headers.set('Cache-Control', 'private, max-age=3600');
    if (meta.size) {
      headers.set('Content-Length', String(meta.size));
    }

    // Streaming: teruskan body dari Drive tanpa menampung seluruh file di memori
    return new NextResponse(downloadRes.body, { headers, status: 200 });
  } catch (e: any) {
    console.error('Download proxy error:', e);
    return NextResponse.json({ error: 'Terjadi kesalahan saat mengunduh file' }, { status: 500 });
  }
}
