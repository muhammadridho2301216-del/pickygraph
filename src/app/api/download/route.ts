import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const fileId = url.searchParams.get('fileId');
    const inline = url.searchParams.get('inline');

    if (!fileId) return NextResponse.json({ error: 'File ID required' }, { status: 400 });

    const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_DRIVE_API_KEY || process.env.GOOGLE_DRIVE_API_KEY;
    if (!API_KEY) {
      return NextResponse.json({ error: 'Google Drive API Key is missing on the server' }, { status: 500 });
    }

    const metaUrl = `https://www.googleapis.com/drive/v3/files/${fileId}?fields=name,mimeType,size&key=${API_KEY}`;
    const metaRes = await fetch(metaUrl);
    
    if (!metaRes.ok) {
      const errData = await metaRes.json().catch(() => ({}));
      return NextResponse.json({ error: errData.error?.message || 'Failed to fetch file metadata' }, { status: metaRes.status });
    }

    const meta = await metaRes.json();

    const downloadUrl = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media&key=${API_KEY}`;
    const downloadRes = await fetch(downloadUrl);

    if (!downloadRes.ok) {
      const errData = await downloadRes.json().catch(() => ({}));
      return NextResponse.json({ error: errData.error?.message || 'Failed to download original file' }, { status: downloadRes.status });
    }

    const contentType = meta.mimeType || 'image/jpeg';
    const fileName = meta.name || `photo_${fileId}.jpg`;
    
    const headers = new Headers();
    headers.set('Content-Type', contentType);
    if (inline === 'true') {
      headers.set('Content-Disposition', `inline; filename="${fileName}"`);
    } else {
      headers.set('Content-Disposition', `attachment; filename="${fileName}"`);
    }
    headers.set('Cache-Control', 'public, max-age=86400');
    
    if (meta.size) {
      headers.set('Content-Length', meta.size);
    }

    const buffer = await downloadRes.arrayBuffer();
    return new NextResponse(buffer, { headers, status: 200 });

  } catch (e: any) {
    console.error('Download proxy error:', e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
