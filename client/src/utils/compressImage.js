// Shrinks photos in the browser before upload (max 1600px, WebP, under ~700 KB).
export async function compressImage(file, max = 1600) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  let type = 'image/webp';
  for (let q = 0.85; q > 0.3; q -= 0.1) {
    const b = await new Promise((r) => c.toBlob(r, type, q));
    // Safari cannot create WebP (it silently returns PNG), so switch to JPEG and retry
    if (b && b.type !== type) { type = 'image/jpeg'; q += 0.1; continue; }
    if (b && b.size <= 700_000) return b;
  }
  throw new Error('Image is too large even after compression');
}
