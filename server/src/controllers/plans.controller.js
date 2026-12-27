import { makeListController } from './list.controller.js';
import Plan from '../models/Plan.js';
import { planItem } from '../validators/lists.validator.js';
// Membership plans: /api/plans
export default makeListController({ Model: Plan, itemSchema: planItem, max: 8, area: 'plans' });
