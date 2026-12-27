// Builds the page title, description and Google "LocalBusiness" data from content.json.
// Used in the browser (hooks/useSeo.js) and at build time (scripts/seo-snapshot.mjs), so both always agree.
export const seoTitle = (c) => [c.brand?.name, c.brand?.tagline].filter(Boolean).join(' | ').slice(0, 70);
export const seoDescription = (c) => String(c.about?.text || c.brand?.tagline || '').slice(0, 155);
const realLink = (u) => u && /^https:\/\/.+/.test(u) && !/^https:\/\/www\.(facebook|instagram)\.com\/?$/.test(u); // skip placeholder links
export function localBusiness(c) {
  const sameAs = [c.social?.facebook, c.social?.instagram].filter(realLink);
  return {
    '@context': 'https://schema.org',
    '@type': 'HealthClub',
    name: c.brand?.name,
    description: seoDescription(c),
    telephone: c.contact?.phone,
    address: { '@type': 'PostalAddress', streetAddress: c.contact?.address },
    ...(c.contact?.lat != null ? { geo: { '@type': 'GeoCoordinates', latitude: c.contact.lat, longitude: c.contact.lng } } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}
