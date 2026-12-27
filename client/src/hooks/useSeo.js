import { useEffect } from 'react';
import { seoTitle, seoDescription, localBusiness } from '../utils/seo.js';
// Keeps the browser tab title, description and Google data in step with the content the admin edits.
function setMeta(attr, key, value) {
  let m = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!m) { m = document.createElement('meta'); m.setAttribute(attr, key); document.head.appendChild(m); }
  m.setAttribute('content', value);
}
export default function useSeo(c) {
  useEffect(() => {
    if (!c?.brand) return;
    const title = seoTitle(c), desc = seoDescription(c);
    document.title = title;
    setMeta('name', 'description', desc);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', desc);
    let ld = document.getElementById('ld-json');
    if (!ld) { ld = document.createElement('script'); ld.id = 'ld-json'; ld.type = 'application/ld+json'; document.head.appendChild(ld); }
    ld.textContent = JSON.stringify(localBusiness(c)).replace(/</g, '\\u003c'); // < escaped so data can never close the tag
  }, [c]);
}
