import { makeListController } from './list.controller.js';
import Facility from '../models/Facility.js';
import { facilityItem } from '../validators/lists.validator.js';
// Facilities (About section): /api/facilities
export default makeListController({ Model: Facility, itemSchema: facilityItem, max: 12, area: 'facilities' });
