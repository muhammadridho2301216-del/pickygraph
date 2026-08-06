/**
 * Pickygraph Download Proxy
 * 
 * Proxy download file ORIGINAL dari Google Drive via server-side API key.
 * Ini mengatasi masalah thumbnail burik — client/admin tidak pernah download
 * thumbnail lagi, melainkan stream langsung file asli dari Google Drive.
 * 
 * Usage: GET /api/download?fileId=GOOGLE_DRIVE_FILE_ID
 */
export default async function handler(req, res) {
  // Setup CORS
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { fileId, inline } = req.query;
    if (!fileId) return res.status(400).json({ error: 'File ID required' });

    const API_KEY = process.env.VITE_GOOGLE_DRIVE_API_KEY || process.env.GOOGLE_DRIVE_API_KEY;
    if (!API_KEY) {
      return res.status(500).json({ error: 'Google Drive API Key is missing on the server' });
    }

    // Step 1: Get file metadata (name & mimeType) for proper Content-Disposition
    const metaUrl = `https://www.googleapis.com/drive/v3/files/${fileId}?fields=name,mimeType,size&key=${API_KEY}`;
    const metaRes = await fetch(metaUrl);
    
    if (!metaRes.ok) {
      const errData = await metaRes.json().catch(() => ({}));
      return res.status(metaRes.status).json({ 
        error: errData.error?.message || 'Failed to fetch file metadata from Google Drive' 
      });
    }

    const meta = await metaRes.json();

    // Step 2: Download the ORIGINAL file using alt=media (not thumbnail!)
    const downloadUrl = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media&key=${API_KEY}`;
    const downloadRes = await fetch(downloadUrl);

    if (!downloadRes.ok) {
      const errData = await downloadRes.json().catch(() => ({}));
      return res.status(downloadRes.status).json({ 
        error: errData.error?.message || 'Failed to download original file from Google Drive' 
      });
    }

    // Step 3: Stream the original file back to the client
    const contentType = meta.mimeType || 'image/jpeg';
    const fileName = meta.name || `photo_${fileId}.jpg`;

    res.setHeader('Content-Type', contentType);
    if (inline === 'true') {
      res.setHeader('Content-Disposition', `inline; filename="${fileName}"`);
    } else {
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    }
    res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache 24h

    // If we know the size, set it
    if (meta.size) {
      res.setHeader('Content-Length', meta.size);
    }

    // Pipe the response body
    const buffer = await downloadRes.arrayBuffer();
    res.status(200).end(Buffer.from(buffer));

  } catch (e) {
    console.error('Download proxy error:', e);
    return res.status(500).json({ error: e.message });
  }
}
