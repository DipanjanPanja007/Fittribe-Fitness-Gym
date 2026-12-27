import { makeListController } from './list.controller.js';
import Faq from '../models/Faq.js';
import { faqItem } from '../validators/lists.validator.js';
// FAQ: /api/faqs
export default makeListController({ Model: Faq, itemSchema: faqItem, max: 30, area: 'faqs' });
