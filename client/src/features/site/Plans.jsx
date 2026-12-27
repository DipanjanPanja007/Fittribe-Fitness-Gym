import Section from '../../components/ui/Section.jsx';
import Reveal from '../../components/ui/Reveal.jsx';
import Button from '../../components/ui/Button.jsx';
import { whatsapp } from '../../utils/links.js';
export default function Plans({ plans, note, contact, brand }) {
  if (!plans?.length) return null; // no plans yet: hide the section
  return (
    <Section id="plans" title="Membership plans" note={note}>
      <div className="grid3">
        {plans.map((p, i) => (
          <Reveal key={p.id} delay={i * 90} className={`card ${p.popular ? 'hot' : ''}`}>
            {p.popular && <span className="badge">Most chosen</span>}
            <h3>{p.name}</h3>
            <p className="price">{p.price}<small>{p.per}</small></p>
            <ul>{p.perks.map((x) => <li key={x}>{x}</li>)}</ul>
            <Button variant={p.popular ? 'solid' : 'ghost'} href={whatsapp(contact.whatsapp, `Hi ${brand.name}, I am interested in the ${p.name} plan.`)}>Ask on WhatsApp</Button>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
