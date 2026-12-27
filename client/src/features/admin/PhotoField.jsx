import { useState } from 'react';
import { uploadImage } from '../../services/upload.js';
export default function PhotoField({ item, onPatch }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [note, setNote] = useState('');
  const pick = async (file) => {
    if (!file) return;
    setBusy(true); setErr(''); setNote('');
    try { const d = await uploadImage(file, 'trainer', 1200); onPatch({ photoId: d.public_id, photo: d.secure_url }); setNote('Photo uploaded. Now click Save changes at the bottom to publish it.'); } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <div className="photo">
      {item.photo && <img className="photo-prev" src={item.photo} alt="Preview" />}
      <label className="filebtn">{busy ? 'Uploading...' : item.photo ? 'Change photo' : 'Add photo'}
        <input type="file" hidden accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => { pick(e.target.files[0]); e.target.value = ''; }} />
      </label>
      {item.photo && <button type="button" className="danger" onClick={() => onPatch({ photoId: '', photo: '' })}>Remove photo</button>}
      <small className="hint">Shown on the website as a portrait (4:5). Choose a photo with the face near the top.</small>
      {err && <span className="msg">{err}</span>}
      {note && <span className="msg">{note}</span>}
    </div>
  );
}
