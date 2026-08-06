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
    const { folderId } = req.query;
    if (!folderId) return res.status(400).json({ error: 'Folder ID required' });

    const API_KEY = process.env.VITE_GOOGLE_DRIVE_API_KEY || process.env.GOOGLE_DRIVE_API_KEY;
    if (!API_KEY) {
      return res.status(500).json({ error: 'Google Drive API Key is missing on the server' });
    }

    // Google Drive API Endpoint to list files in a folder
    // Requires the folder to be shared as "Anyone with the link can view"
    const url = `https://www.googleapis.com/drive/v3/files?q='${folderId}'+in+parents+and+trashed=false+and+mimeType+contains+'image/'&fields=files(id,name,thumbnailLink,webContentLink)&key=${API_KEY}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      const errorData = await response.json();
      return res.status(response.status).json({ error: errorData.error?.message || 'Failed to fetch from Google Drive' });
    }

    const data = await response.json();
    
    // Transform into a simpler format
    const photos = (data.files || []).map(f => ({
      id: f.id,
      name: f.name,
      // Thumbnail URL for fast gallery preview (=s1000)
      url: f.thumbnailLink ? f.thumbnailLink.replace('=s220', '=s1000') : f.webContentLink,
      // Original quality download URL via proxy endpoint (uses Google Drive alt=media)
      originalUrl: `https://pickygraph.rfx.web.id/api/download?fileId=${f.id}`
    }));

    return res.status(200).json({ photos });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message });
  }
}
