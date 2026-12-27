import { useState } from 'react';
import Section from '../../components/ui/Section.jsx';
import Reveal from '../../components/ui/Reveal.jsx';
// Trainers come from content.json (trainers). Every card has the same portrait picture box:
// the trainer's photo if there is one, otherwise a letter placeholder of exactly the same size.
export default function Trainers({ items }) {
  const [all, setAll] = useState(false); // false = only the first few
  if (!items?.length) return null;
  const first = matchMedia('(max-width: 700px)').matches ? 4 : 6;
  return (
    <Section id="trainers" title="Meet the trainers">
      <div className="grid3">{(all ? items : items.slice(0, first)).map((t, i) => (
        <Reveal key={t.id} delay={i * 80} className="card trainer">
          <div className="pic">
            {t.photo
              ? <img src={t.photo} alt={t.name} width="480" height="600" loading="lazy" decoding="async" />
              : <div className="avatar" aria-hidden="true">{t.name?.[0]}</div>}
          </div>
          <h3>{t.name}</h3><p className="note">{t.role}</p><p>{t.bio}</p>
        </Reveal>
      ))}</div>
      {items.length > first && <div className="more"><button className="btn ghost" onClick={() => setAll(!all)}>{all ? 'Show less' : 'Show more'}</button></div>}
    </Section>
  );
}
