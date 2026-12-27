import { api } from './api.js';
import { compressImage } from '../utils/compressImage.js';
// Compress in the browser, then upload straight to Cloudinary with a server-signed request.
export async function uploadImage(file, kind, max) {
  const blob = await compressImage(file, max);
  const s = await api('/uploads/signature', { method: 'POST', body: { kind } });
  const fd = new FormData();
  fd.append('file', blob); fd.append('api_key', s.apiKey); fd.append('timestamp', s.timestamp);
  fd.append('signature', s.signature); fd.append('folder', s.folder); fd.append('allowed_formats', s.allowed_formats);
  const r = await fetch(`https://api.cloudinary.com/v1_1/${s.cloudName}/image/upload`, { method: 'POST', body: fd });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error?.message || 'Upload failed');
  return d;
}
