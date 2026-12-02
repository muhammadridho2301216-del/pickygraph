import { NextResponse } from 'next/server';
import { getDbClient } from '../../../lib/db';

export const maxDuration = 60;

// ---------------------------------------------------------------------------
// Otorisasi unduhan.
// Drive API TIDAK mengembalikan field `parents` untuk akses via API key,
// jadi keanggotaan folder tidak bisa dicek per-file lewat metadata.
// Sebagai gantinya dibangun indeks file yang boleh diunduh:
//   (1) photo_id yang sudah tersimpan di pg_selections, dan
//   (2) file anak langsung dari folder Drive milik proyek terdaftar
//       (persis model listing yang dipakai galeri klien).
// Indeks di-cache 5 menit; file yang baru ditambahkan ke folder bisa
// tertunda maksimal selama itu sebelum bisa diunduh.
// ---------------------------------------------------------------------------
const INDEX_TTL = 5 * 60_000;
let allowedCache: { ids: Set<string>; at: number } | null = null;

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

async function buildAllowedFileIds(apiKey: string): Promise<Set<string>> {
  const ids = new Set<string>();
  const client = getDbClient();

  // (1) File yang sudah pernah dipilih klien
  const selRes = await client.execute({
    sql: 'SELECT DISTINCT photo_id FROM pg_selections WHERE photo_id IS NOT NULL'
  });
  for (const row of selRes.rows) {
    const pid = String(row.photo_id || '');
    if (pid) ids.add(pid);
  }

  // (2) Anak langsung setiap folder proyek terdaftar
  const prjRes = await client.execute({
    sql: 'SELECT DISTINCT drive_folder_id FROM pg_projects WHERE drive_folder_id IS NOT NULL'
  });
  for (const row of prjRes.rows) {
    const folderId = extractFolderId(String(row.drive_folder_id || ''));
    if (!folderId) continue;
    let pageToken = '';
    do {
      const listUrl =
        `https://www.googleapis.com/drive/v3/files?q='${folderId}'+in+parents+and+trashed=false` +
        `&fields=nextPageToken,files(id)&pageSize=1000&key=${apiKey}` +
        (pageToken ? `&pageToken=${pageToken}` : '');
      let listRes: Response;
      try {
        listRes = await fetch(listUrl, { signal: AbortSignal.timeout(20000) });
      } catch (e) {
        console.error('Download proxy: listing folder timeout/error', folderId, e);
        break;
      }
      if (!listRes.ok) {
        console.error('Download proxy: gagal listing folder', folderId, 'status', listRes.status);
        break;
      }
      const listData = await listRes.json();
      for (const f of listData.files || []) {
        if (f.id) ids.add(f.id);
      }
      pageToken = listData.nextPageToken || '';
    } while (pageToken);
  }

  return ids;
}

async function getAllowedFileIds(apiKey: string): Promise<Set<string>> {
  if (allowedCache && Date.now() - allowedCache.at < INDEX_TTL) {
    return allowedCache.ids;
  }
  const ids = await buildAllowedFileIds(apiKey);
  allowedCache = { ids, at: Date.now() };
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

    // Otorisasi: fileId harus termasuk file proyek terdaftar / pilihan klien
    const allowed = await getAllowedFileIds(API_KEY);
    if (!allowed.has(fileId)) {
      console.warn('Download proxy: akses ditolak untuk file', fileId, '(bukan file proyek terdaftar)');
      return NextResponse.json({ error: 'Akses ditolak' }, { status: 403 });
    }

    // Metadata untuk header respons (nama, tipe, ukuran)
    const metaRes = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?fields=name,mimeType,size&key=${API_KEY}`,
      { signal: AbortSignal.timeout(15000) }
    );

    if (!metaRes.ok) {
      console.error('Download proxy: metadata Drive gagal untuk file', fileId, 'status', metaRes.status);
      return NextResponse.json(
        { error: 'File tidak ditemukan' },
        { status: metaRes.status === 404 ? 404 : 502 }
      );
    }

    const meta = await metaRes.json();

    // Unduh media: jalur utama Drive API (alt=media). Bila Google menolak
    // jalur API dari IP server (halaman blokir "Sorry..." 403 — teramati
    // 2 Des 2026: metadata lolos, media diblokir per-IP), jatuh ke jalur
    // unduh publik drive.usercontent.google.com yang dipakai Drive sendiri
    // untuk file berbagi publik (model berbagi folder galeri memang publik).
    // Kedua jalur diberi timeout: Google bisa menahan (tarpit) respons
    // jalur API hingga menit-an untuk IP yang diblokir — tanpa timeout,
    // fallback tidak pernah sempat dimulai.
    let downloadRes: Response | null = null;
    try {
      downloadRes = await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&key=${API_KEY}`,
        { signal: AbortSignal.timeout(20000) }
      );
      if (!downloadRes.ok || !downloadRes.body) {
        console.warn('Download proxy: jalur API gagal untuk file', fileId, 'status', downloadRes.status, '— mencoba jalur usercontent');
        if (downloadRes.body) {
          try { await downloadRes.body.cancel(); } catch { /* abaikan */ }
        }
        downloadRes = null;
      }
    } catch (e: any) {
      console.warn('Download proxy: jalur API error/timeout untuk file', fileId, '—', e?.name || e, '— mencoba jalur usercontent');
      downloadRes = null;
    }

    if (!downloadRes) {
      const fallbackRes = await fetch(
        `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download&authuser=0`,
        {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'
          },
          signal: AbortSignal.timeout(30000)
        }
      );
      const fbType = (fallbackRes.headers.get('content-type') || '').toLowerCase();
      if (fallbackRes.ok && fallbackRes.body && !fbType.includes('text/html')) {
        downloadRes = fallbackRes;
      } else {
        console.error('Download proxy: jalur usercontent juga gagal untuk file', fileId, 'status', fallbackRes.status, 'tipe', fbType);
        return NextResponse.json({ error: 'Gagal mengunduh file' }, { status: 502 });
      }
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
