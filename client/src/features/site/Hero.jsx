import Button from '../../components/ui/Button.jsx';
import RatingBadge from '../../components/ui/RatingBadge.jsx';
import { tel, whatsapp } from '../../utils/links.js';
// First screen. The "weight plate" rings are plain CSS, so there is no image to download.
export default function Hero({ brand, contact, rating }) {
  return (
    <section id="top" className="hero">
      <div className="plate" aria-hidden="true" />
      <div className="wrap hero-in">
        <h1 aria-label={brand.name}>{brand.name.split(' ').map((w, i) => <span key={i} aria-hidden="true" style={{ '--i': i }}>{w}</span>)}</h1>
        {brand.tagline && <p className="lead">{brand.tagline}</p>}
        <div className="row">
          <Button href={tel(contact.phone)}>Call {contact.phoneDisplay}</Button>
          <Button variant="ghost" href={whatsapp(contact.whatsapp, `Hi ${brand.name}, I want to join.`)}>WhatsApp us</Button>
        </div>
        <RatingBadge rating={rating} />
      </div>
    </section>
  );
}
