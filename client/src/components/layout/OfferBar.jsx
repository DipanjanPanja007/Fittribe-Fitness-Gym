import { useLayoutEffect, useRef, useState } from 'react';
import { whatsapp } from '../../utils/links.js';
const KEY = 'offer-closed';
const read = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } };

// Thin offer strip at the top. It is always ONE line, it never wraps:
//  - the text fits the screen  -> it stands still (for example on a laptop)
//  - the text is too long      -> it slides from right to left in a loop, like a train (for example on a phone)
// It measures again whenever the window changes size, so rotating a phone or resizing a laptop switches it correctly.
// The button stays fixed. The slide pauses on hover or touch-and-hold, and the x button closes the strip.
export default function OfferBar({ offer, contact, brand }) {
  const [closed, setClosed] = useState(read);
  const [slide, setSlide] = useState(false); // true = the text is longer than the space, so it slides
  const [dur, setDur] = useState(12);        // seconds for one full slide (about 45 pixels per second)
  const viewRef = useRef(null);              // the visible window the text moves in
  const textRef = useRef(null);              // the text itself, used to measure its natural width

  useLayoutEffect(() => {
    const view = viewRef.current, text = textRef.current;
    if (!view || !text) return undefined;
    const check = () => {
      const w = text.offsetWidth;                     // natural width of the text
      setSlide(w > view.clientWidth + 1);             // wider than the window? then slide, otherwise stand still
      setDur(Math.max(8, Math.round((w + 48) / 45)));
    };
    check();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(check) : null;
    ro?.observe(view);
    window.addEventListener('resize', check);
    return () => { ro?.disconnect(); window.removeEventListener('resize', check); };
  }, [offer?.enabled, offer?.text, closed]);

  if (!offer?.enabled || !offer.text || closed) return null;
  const close = () => { try { sessionStorage.setItem(KEY, '1'); } catch { /* storage blocked */ } setClosed(true); };
  return (
    <div className="offer" role="region" aria-label="Current offer">
      <div className="offer-main">
        <div ref={viewRef} className={`offer-view ${slide ? 'slide' : ''}`} style={{ '--dur': `${dur}s` }}>
          <span className="offer-track">
            <b className="seg"><span ref={textRef}>{offer.text}</span></b>
            {/* a second copy makes the loop seamless; screen readers skip it */}
            {slide && <b className="seg" aria-hidden="true"><span>{offer.text}</span></b>}
          </span>
        </div>
        {offer.ctaLabel && <a href={whatsapp(contact.whatsapp, `Hi ${brand.name}, I saw your offer: ${offer.text}`)} target="_blank" rel="noopener noreferrer">{offer.ctaLabel} →</a>}
      </div>
      <button onClick={close} aria-label="Dismiss offer">×</button>
    </div>
  );
}
