import Button from '../ui/Button.jsx';
import { whatsapp } from '../../utils/links.js';
const svg = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
const icons = {
  fb: <svg {...svg}><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>,
  ig: <svg {...svg}><rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></svg>,
};
export default function Footer({ brand, contact, social = {} }) {
  const links = [['Facebook', social.facebook, 'fb'], ['Instagram', social.instagram, 'ig']].filter(([, u]) => u);
  return (
    <footer className="foot">
      <div className="wrap">
        <p className="motto">{brand.motto || 'Not today? Then never. Start now.'}</p>
        <p className="motto-sub">The first workout is the hardest one. Come and get it done.</p>
        <Button href={whatsapp(contact.whatsapp, `Hi ${brand.name}, I want to start today.`)}>Start today</Button>
        {links.length > 0 && (
          <ul className="social">{links.map(([n, u, k]) => (
            <li key={k}><a className={k} href={u} target="_blank" rel="noopener noreferrer" aria-label={n}>{icons[k]}</a></li>
          ))}</ul>
        )}
        <p className="foot-brand">{brand.name}</p>
        <p>{contact.address}</p>
        {contact.others?.map((n) => <p key={n.phone}><a href={`tel:${n.phone}`}>{n.display}</a></p>)}
        {brand.badges && <ul className="badges">{brand.badges.split(',').map((b) => <li key={b}>{b.trim()}</li>)}</ul>}
        <p className="copy">© {new Date().getFullYear()} {brand.name}. All rights reserved. · <a href="/privacy">Privacy</a></p>
      </div>
      {/* tiny, low-contrast corner link for admin and staff */}
      <a className="staff-link" href="/admin" rel="nofollow">Login</a>
    </footer>
  );
}
