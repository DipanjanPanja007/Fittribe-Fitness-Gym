import Plan from '../models/Plan.js';
import Trainer from '../models/Trainer.js';
import TimetableEntry from '../models/TimetableEntry.js';
import Facility from '../models/Facility.js';
import Faq from '../models/Faq.js';
import Review from '../models/Review.js';
import Offer from '../models/Offer.js';
// Every list feature. The key is the name used in content.json and in the API path (/api/<key>).
export const LIST_RESOURCES = [
  { key: 'plans', Model: Plan },
  { key: 'trainers', Model: Trainer },
  { key: 'timetable', Model: TimetableEntry },
  { key: 'facilities', Model: Facility },
  { key: 'faqs', Model: Faq },
  { key: 'reviews', Model: Review },
  { key: 'offers', Model: Offer },
];
