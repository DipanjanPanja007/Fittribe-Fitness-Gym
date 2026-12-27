import { useEffect, useRef } from 'react';
import Picture from '../../components/ui/Picture.jsx';

// Full-screen photo viewer, like Facebook: the WHOLE photo is shown, as large as the screen allows.
// Close: X button, Esc key, or a click on the dark area. Move: arrow buttons, arrow keys, or swipe on a phone.
export default function Lightbox({ images, index, onClose, onMove }) {
  const g = images[index];
  const closeRef = useRef(null);
  const touchX = useRef(null); // where a swipe started
  const many = images.length > 1;

  // When it opens: focus the close button and stop the page behind from scrolling
  useEffect(() => {
    closeRef.current?.focus();
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = before; };
  }, []);

  // Keyboard: Esc closes, left and right arrows change the photo
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' && many) onMove(1);
      else if (e.key === 'ArrowLeft' && many) onMove(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onMove, many]);

  // Swipe: a horizontal move of more than 50 px changes the photo
  const touchStart = (e) => { touchX.current = e.touches[0].clientX; };
  const touchEnd = (e) => {
    if (touchX.current == null || !many) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50) onMove(dx < 0 ? 1 : -1);
  };
  const stop = (fn) => (e) => { e.stopPropagation(); fn(); }; // so a button click does not also count as a click on the dark area

  return (
    <div className="lb" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={onClose} onTouchStart={touchStart} onTouchEnd={touchEnd}>
      <button ref={closeRef} className="lb-btn lb-close" onClick={stop(onClose)} aria-label="Close photo">×</button>
      {many && <button className="lb-btn lb-prev" onClick={stop(() => onMove(-1))} aria-label="Previous photo">‹</button>}
      {/* key makes the browser load a fresh image each time the photo changes */}
      <Picture key={g.id} sources={g.full} src={g.url} alt={g.alt || 'Gym photo'} className="lb-img" onClick={(e) => e.stopPropagation()} />
      {many && <button className="lb-btn lb-next" onClick={stop(() => onMove(1))} aria-label="Next photo">›</button>}
      <p className="lb-count">{index + 1} / {images.length}{g.alt ? ` · ${g.alt}` : ''}</p>
    </div>
  );
}
