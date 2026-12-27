import { makeListController } from './list.controller.js';
import Review from '../models/Review.js';
import { reviewItem } from '../validators/lists.validator.js';
// Reviews (maximum 5 shown): /api/reviews
export default makeListController({ Model: Review, itemSchema: reviewItem, max: 5, area: 'reviews' });
