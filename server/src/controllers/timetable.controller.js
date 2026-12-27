import { makeListController } from './list.controller.js';
import TimetableEntry from '../models/TimetableEntry.js';
import { timetableItem } from '../validators/lists.validator.js';
// Class timetable: /api/timetable
export default makeListController({ Model: TimetableEntry, itemSchema: timetableItem, max: 60, area: 'timetable' });
