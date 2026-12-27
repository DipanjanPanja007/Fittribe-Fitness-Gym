import { useEffect, useRef, useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import { whatsapp } from '../../utils/links.js';
import { liveOffers, timeLeft, endText, seenKey } from '../../utils/offers.js';

const wasSeen = (o) => { try { return sessionStorage.getItem(seenKey(o)) === '1'; } catch { return false; } };
const markSeen = (list) => { try { list.forEach((o) => sessionStorage.setItem(seenKey(o), '1')); } catch { /* storage blocked */ } };

// Offer popup. The offers come from content.json (offers); the server only publishes offers that are switched on and not ended.
// This component ALSO checks the end time in the visitor's browser, so an offer disappears the moment it ends, even without a reload.
// Laptop: a card in the middle of the screen. Phone: a sheet that slides up from the bottom.
// It opens once per visit, a moment after the page loads, and the visitor can close it (X, Esc, a click outside, "Maybe later").
export default function OfferPopup({ offers = [], contact, brand, tz }) {
  const [now, setNow] = useState(() => Date.now());
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const closeRef = useRef(null);
  const list = liveOffers(offers, now); // ended or switched-off offers are never in this list

  // Clock: every 30 seconds. It refreshes the countdown and drops an offer the moment it ends.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  // Opens 1.2 seconds after the page loads, if there is an offer this visitor has not closed yet
  useEffect(() => {
    if (!liveOffers(offers).some((o) => !wasSeen(o))) return undefined;
    const t = setTimeout(() => setOpen(true), 1200);
    return () => clearTimeout(t);
  }, [offers]);

  const close = () => { markSeen(list); setOpen(false); };
  const move = (dir) => setIndex((i) => (i + dir + list.length) % list.length);

  // While open: the page behind does not scroll, the close button gets focus, Esc closes, arrow keys change the offer
  useEffect(() => {
    if (!open || !list.length) return undefined;
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight' && list.length > 1) move(1);
      else if (e.key === 'ArrowLeft' && list.length > 1) move(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = before; window.removeEventListener('keydown', onKey); };
  }, [open, list.length]);

  if (!open || !list.length) return null;
  const idx = Math.min(index, list.length - 1);
  const o = list[idx];
  return (
    <div className="opop-wrap" onClick={close}>
      <div className="opop" role="dialog" aria-modal="true" aria-labelledby="opop-title" onClick={(e) => e.stopPropagation()}>
        <div className="opop-tape" aria-hidden="true" />
        <button ref={closeRef} type="button" className="opop-x" onClick={close} aria-label="Close offer">×</button>
        <div className="opop-body" key={o.id}>
          {o.badge && <p className="opop-badge">{o.badge}</p>}
          <h2 id="opop-title">{o.title}</h2>
          {o.text && <p className="opop-text">{o.text}</p>}
          {o.showExpiry && <p className="opop-time"><span>Ends {endText(o.expiresAt, tz)}</span><b>{timeLeft(Date.parse(o.expiresAt) - now)}</b></p>}
          <div className="opop-actions">
            {o.ctaLabel && <Button href={whatsapp(contact.whatsapp, `Hi ${brand.name}, I want to claim this offer: ${o.title}`)}>{o.ctaLabel}</Button>}
            <button type="button" className="btn ghost" onClick={close}>Maybe later</button>
          </div>
        </div>
        {list.length > 1 && (
          <div className="opop-nav">
            <button type="button" onClick={() => move(-1)} aria-label="Previous offer">‹</button>
            <span aria-live="polite">{idx + 1} / {list.length}</span>
            <button type="button" onClick={() => move(1)} aria-label="Next offer">›</button>
          </div>
        )}
      </div>
    </div>
  );
}
