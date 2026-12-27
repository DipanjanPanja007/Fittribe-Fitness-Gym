import { useEffect, useState } from 'react';
// Scroll meter: the barbell gets one more plate on each side as the visitor scrolls down.
const PLATES = ['var(--red)', 'var(--blue)', 'var(--accent)', 'var(--green)', 'var(--text)'];
export default function Barbell() {
  const [n, setN] = useState(0); // plates loaded on each side
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      setN(max > 0 ? Math.round((scrollY / max) * PLATES.length) : 0);
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);
  const side = PLATES.map((color, i) => <i key={i} className={i < n ? 'on' : ''} style={{ background: color, height: 44 - i * 6 }} />);
  return <div className="barbell" aria-hidden="true"><span>{[...side].reverse()}</span><b /><span>{side}</span></div>;
}
