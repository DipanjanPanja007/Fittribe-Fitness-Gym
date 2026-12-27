import Section from '../../components/ui/Section.jsx';
import Reveal from '../../components/ui/Reveal.jsx';
export default function Timetable({ items }) {
  if (!items?.length) return null;
  return (
    <Section id="timetable" title="Class timetable">
      <div className="grid3">{[...new Set(items.map((i) => i.day))].map((d) => (
        <Reveal key={d} className="card"><h3>{d}</h3>
          <ul>{items.filter((i) => i.day === d).map((i) => <li key={i.id}><b>{i.time}</b> {i.className}{i.trainer && <small> · {i.trainer}</small>}</li>)}</ul>
        </Reveal>
      ))}</div>
    </Section>
  );
}
