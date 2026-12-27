import { lazy } from 'react';
import Home from '../pages/Home.jsx';
import NotFound from '../pages/NotFound.jsx';
const Privacy = lazy(() => import('../pages/Privacy.jsx'));
const Admin = lazy(() => import('../features/admin/Admin.jsx')); // admin code never loads for visitors
// First match wins. Add a new page by adding one line here.
export const routes = [
  { match: (p) => p === '/', Page: Home },
  { match: (p) => p === '/privacy', Page: Privacy },
  { match: (p) => p === '/admin' || p.startsWith('/admin/'), Page: Admin },
];
export { NotFound };
