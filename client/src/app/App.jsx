import { Suspense } from 'react';
import { routes, NotFound } from './routes.js';
export default function App() {
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const { Page } = routes.find((r) => r.match(path)) || { Page: NotFound };
  return <Suspense fallback={<div className="boot" />}><Page /></Suspense>;
}
