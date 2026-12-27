export const labels = { brand: 'Gym', contact: 'Contact', social: 'Social links', rating: 'Rating', reviews: 'Reviews', offer: 'Offer strip', offers: 'Offer popups', about: 'About', facilities: 'Facilities', schedule: 'Opening hours', plans: 'Plans', plansNote: 'Plans note', trainers: 'Trainers', timetable: 'Timetable', faqs: 'FAQ', gallery: 'Gallery', team: 'Team', log: 'Activity log' };
// Field = [key, label, kind?]. One generic editor renders all of these.
export const sections = {
  brand: { type: 'object', fields: [['name', 'Gym name'], ['tagline', 'Tagline'], ['motto', 'Footer motivational line'], ['badges', 'Small labels (comma separated)']] },
  contact: { type: 'object', fields: [['phone', 'Phone number (shown on the website; used by every Call button)'], ['mapLink', 'Google Maps share link (optional)'], ['phone2', 'Second number (optional)'], ['phone3', 'Third number (optional)'], ['whatsapp', 'WhatsApp number (leave empty to use the phone number)'], ['countryCode', 'Country code for WhatsApp (for example 91)'], ['address', 'Address'], ['lat', 'Latitude', 'number'], ['lng', 'Longitude', 'number']] },
  social: { type: 'object', fields: [['facebook', 'Facebook URL (https://...)'], ['instagram', 'Instagram URL (https://...)']] },
  rating: { type: 'object', fields: [['value', 'Star rating (for example 4.5)', 'number'], ['count', 'Number of Google reviews (shown only if 100 or more)', 'number']] },
  reviews: { type: 'list', id: true, max: 5, fields: [['name', 'Reviewer name'], ['meta', 'Label (for example 5★ · Google review)'], ['text', 'Review text', 'area']] },
  offer: { type: 'object', fields: [['enabled', 'Show the offer strip at the top', 'bool'], ['text', 'Offer text'], ['ctaLabel', 'Button text (optional)']] },
  offers: { type: 'list', id: true, max: 5, note: 'A popup shown to visitors. When the end date and time pass, the offer disappears from the website and is deleted automatically.', fields: [['active', 'Show this offer on the website', 'bool', true], ['title', 'Title'], ['badge', 'Big highlight (for example 20% OFF)'], ['text', 'Offer details', 'area'], ['ctaLabel', 'Button text (optional, opens WhatsApp)'], ['expiresAt', 'Ends on (date and time)', 'datetime'], ['showExpiry', 'Show the end date and a countdown to visitors', 'bool', true]] },
  about: { type: 'object', fields: [['heading', 'Heading'], ['text', 'About text', 'area']] },
  facilities: { type: 'list', id: true, max: 12, fields: [['name', 'Name'], ['desc', 'Short description']] },
  schedule: { type: 'list', setting: true, max: 7, fields: [['day', 'Day (Mon, Tue...)'], ['open', 'Opens', 'time'], ['close', 'Closes', 'time'], ['closed', 'Closed all day', 'bool']] },
  plans: { type: 'list', id: true, max: 8, fields: [['name', 'Name'], ['price', 'Price'], ['per', 'Per (e.g. /month)'], ['perks', 'Perks (comma separated)', 'csv'], ['popular', 'Mark as most chosen', 'bool']] },
  plansNote: { type: 'text' },
  trainers: { type: 'list', id: true, max: 20, fields: [['photoId', 'Photo', 'photo'], ['name', 'Name'], ['role', 'Role / title'], ['bio', 'Credentials / short bio', 'area']] },
  timetable: { type: 'list', id: true, max: 60, fields: [['day', 'Day'], ['time', 'Time'], ['className', 'Class'], ['trainer', 'Trainer']] },
  faqs: { type: 'list', id: true, max: 30, fields: [['q', 'Question'], ['a', 'Answer', 'area']] },
};
