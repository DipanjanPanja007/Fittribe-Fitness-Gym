import { useRef, useState } from 'react';
import Section from '../../components/ui/Section.jsx';
import Reveal from '../../components/ui/Reveal.jsx';
import Picture from '../../components/ui/Picture.jsx';
import Lightbox from './Lightbox.jsx';
// Photos shown before "Show more": 4 on phones, 6 on larger screens
const FIRST = matchMedia('(max-width: 700px)').matches ? 4 : 6;

// Photos come from the published content.json (gallery). Clicking a photo opens it big in the Lightbox.
export default function Gallery({ images = [] }) {
  const [all, setAll] = useState(false);   // false = first 6 only
  const [open, setOpen] = useState(null);  // index of the photo in the viewer, or null when closed
  const trigger = useRef(null);            // the tile that opened the viewer, so focus can return to it
  if (!images.length) return null;         // no photos yet: no empty space
  const shown = all ? images : images.slice(0, FIRST);
  const close = () => { setOpen(null); trigger.current?.focus(); };
  const move = (dir) => setOpen((i) => (i + dir + images.length) % images.length); // wraps around at both ends
  return (
    <Section id="gallery" title="Inside the gym">
      <div className="gallery">
        {shown.map((g, i) => (
          <Reveal key={g.id} delay={(i % 3) * 80} className="tile">
            <button type="button" aria-label={`Open photo ${i + 1} of ${images.length}`} onClick={(e) => { trigger.current = e.currentTarget; setOpen(i); }}>
              <Picture sources={g.thumb} src={g.url} alt={g.alt || 'The gym'} width="600" height="450" loading="lazy" decoding="async" />
            </button>
          </Reveal>
        ))}
      </div>
      {images.length > FIRST && (
        <div className="more"><button className="btn ghost" onClick={() => setAll(!all)}>{all ? 'Show less' : `Show more (${images.length - FIRST})`}</button></div>
      )}
      {open !== null && <Lightbox images={images} index={open} onClose={close} onMove={move} />}
    </Section>
  );
}
