import { useEffect, useState } from 'react';
import { loadContent } from '../services/content.js';
export default function useContent() {
  const [c, setC] = useState(null);
  const [err, setErr] = useState(false);
  useEffect(() => { loadContent().then(setC).catch(() => setErr(true)); }, []);
  return [c, err];
}
