import Section from '../../components/ui/Section.jsx';
import Button from '../../components/ui/Button.jsx';
import OpenBadge from '../../components/ui/OpenBadge.jsx';
import { tel, directions } from '../../utils/links.js';
import { groupHours } from '../../utils/schedule.js';
export default function Visit({ contact, schedule, tz }) {
  return (
    <Section id="visit" title="Visit us">
      <div className="visit">
        <div>
          <OpenBadge schedule={schedule} tz={tz} />
          <p>{contact.address}</p>
          <dl>{groupHours(schedule).map((h) => <div key={h.label}><dt>{h.label}</dt><dd>{h.text.split(', ').map((p) => <span key={p}>{p}</span>)}</dd></div>)}</dl>
          <div className="row">
            <Button href={tel(contact.phone)}>Call {contact.phoneDisplay}</Button>
            <Button variant="ghost" href={contact.mapLink || directions(contact.lat, contact.lng)}>Get directions</Button>
            {contact.others?.map((n) => <Button key={n.phone} variant="ghost" href={tel(n.phone)}>Call {n.display}</Button>)}
          </div>
        </div>
        {/* the box sets the size, the map fills it */}
        <div className="map"><iframe title="Map of the gym" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
          src={`https://www.google.com/maps?q=${contact.lat},${contact.lng}&z=16&output=embed`} /></div>
      </div>
    </Section>
  );
}
