import { makeListController } from './list.controller.js';
import Offer from '../models/Offer.js';
import { offerItem } from '../validators/lists.validator.js';
import { scheduleOfferExpiry } from '../services/offerExpiry.service.js';
// Offer popups: /api/offers. After every change the expiry timer is planned again (afterSave).
export default makeListController({ Model: Offer, itemSchema: offerItem, max: 5, area: 'offers', hooks: { afterSave: scheduleOfferExpiry } });
