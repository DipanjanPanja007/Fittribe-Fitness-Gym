import { useEffect } from 'react';
import Button from '../components/ui/Button.jsx';
export default function NotFound() {
  useEffect(() => {
    document.title = 'Page not found';
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m);
    return () => m.remove();
  }, []);
  return (
    <main className="nf">
      <p className="nf-code">404</p>
      <h1>This page does not exist</h1>
      <p>The link may be wrong, or the page was moved.</p>
      <div><Button href="/">Back to home</Button></div>
    </main>
  );
}
