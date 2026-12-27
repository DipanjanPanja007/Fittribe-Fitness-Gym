import Section from '../../components/ui/Section.jsx';
import Reveal from '../../components/ui/Reveal.jsx';
export default function About({ about, facilities = [] }) {
  if (!about?.text && !facilities.length) return null;
  return (
    <Section id="about" title={about?.heading || 'About us'}>
      {about?.text && <p className="about-text">{about.text}</p>}
      {facilities.length > 0 && (
        <div className="grid3">{facilities.map((f, i) => (
          <Reveal key={f.id} delay={i * 80} className="card fac"><h3>{f.name}</h3><p>{f.desc}</p></Reveal>
        ))}</div>
      )}
    </Section>
  );
}
