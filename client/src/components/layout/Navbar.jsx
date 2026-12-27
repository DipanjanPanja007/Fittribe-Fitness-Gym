import Button from '../ui/Button.jsx';
import OpenBadge from '../ui/OpenBadge.jsx';
import { tel } from '../../utils/links.js';
export default function Navbar({ brand, contact, hasGallery, schedule, tz }) {
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <a href="#top" className="logo">{brand.name}</a>
        <span className="nav-open"><OpenBadge schedule={schedule} tz={tz} /></span>
        <nav aria-label="Sections"><a href="#about">About</a><a href="#plans">Plans</a><a href="#reviews">Reviews</a>{hasGallery && <a href="#gallery">Gallery</a>}<a href="#visit">Visit</a><a href="#faq">FAQ</a></nav>
        <Button href={tel(contact.phone)}>Call now</Button>
      </div>
    </header>
  );
}
