import { useEffect } from 'react';
import useContent from '../hooks/useContent.js';
export default function Privacy() {
  const [c] = useContent();
  const name = c?.brand?.name || 'this gym';
  useEffect(() => { document.title = `Privacy notice | ${name}`; }, [name]);
  return (
    <div className="legal-page">
      <main className="wrap legal">
        <a href="/">← Back to home</a>
        <h1>Privacy notice</h1>
        <p>This website for {name} is for information only. It has no sign-up, no payment and no contact form, so it does not collect personal details from visitors.</p>
        <h2>What happens when you use it</h2>
        <ul>
          <li>The Call and WhatsApp buttons open your phone or WhatsApp. What you send there is handled by those services and by the gym team who reply.</li>
          <li>The map is provided by Google Maps and may set its own cookies.</li>
          <li>Ratings and reviews are taken from public Google reviews.</li>
          <li>Photos are delivered by Cloudinary. Our hosting providers may keep standard server logs.</li>
          <li>This site does not use advertising or tracking cookies. Staff sign-in uses a cookie that is only for signing in.</li>
        </ul>
        {c?.contact && <><h2>Questions</h2><p>Call us on {c.contact.phoneDisplay}.</p></>}
        <p className="note">This is a general notice, not legal advice.</p>
      </main>
      {/* tiny, low-contrast corner link for admin and staff */}
      <a className="staff-link" href="/admin" rel="nofollow">Login</a>
    </div>
  );
}
