import Section from '../../components/ui/Section.jsx';
export default function Faq({ items = [] }) {
  if (!items.length) return null;
  return (
    <Section id="faq" title="Frequently asked questions">
      <div className="faq">{items.map((f) => <details key={f.id}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
    </Section>
  );
}
