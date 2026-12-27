import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
// The same 5 routes for every list feature. `c` is the controller made by makeListController.
export function listRouter(c) {
  const router = Router();
  router.use(requireAuth);          // admins and staff
  router.get('/', c.list);          // all items in order
  router.put('/', c.replaceAll);    // save the whole ordered list (admin panel Save button)
  router.post('/', c.create);       // add one item
  router.put('/:id', c.update);     // change one item
  router.delete('/:id', c.remove);  // remove one item
  return router;
}
