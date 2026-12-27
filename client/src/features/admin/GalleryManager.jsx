import { useState } from 'react';
import { api } from '../../services/api.js';
import { uploadImage } from '../../services/upload.js';
import Picture from '../../components/ui/Picture.jsx';
const MAX = 12;
export default function GalleryManager({ images, reload }) {
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const full = images.length >= MAX;
  const upload = async (file) => {
    if (!file || busy) return;
    setBusy(true); setMsg('Compressing and uploading...');
    try {
      const d = await uploadImage(file, 'gallery', 1600);
      const r = await api('/gallery', { method: 'POST', body: { publicId: d.public_id } });
      setMsg(r.published ? 'Photo added and published.' : r.warning); reload();
    } catch (e) { setMsg(e.message); }
    setBusy(false);
  };
  const remove = async (id) => {
    if (!confirm('Delete this photo?')) return;
    try { const r = await api(`/gallery/${encodeURIComponent(id)}`, { method: 'DELETE' }); setMsg(r.published ? 'Photo deleted.' : r.warning); reload(); } catch (e) { setMsg(e.message); }
  };
  return (
    <div>
      <p><b>{images.length}/{MAX}</b> photos{full && '. Gallery is full. Delete a photo to add a new one.'}</p>
      <p className="msg">{msg}</p>
      <div className="thumbs">
        {images.map((g) => (
          <figure key={g.id}><Picture sources={g.thumb} src={g.url} alt={g.alt || ''} loading="lazy" /><button className="danger" onClick={() => remove(g.id)}>Delete</button></figure>
        ))}
        {!full && (
          <label className="addtile"><b>+</b>{busy ? 'Uploading...' : 'Add photo'}
            <input type="file" hidden accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => { upload(e.target.files[0]); e.target.value = ''; }} />
          </label>
        )}
      </div>
    </div>
  );
}
