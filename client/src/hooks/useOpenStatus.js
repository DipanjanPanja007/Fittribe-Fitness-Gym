import { useEffect, useState } from 'react';
import { openStatus } from '../utils/schedule.js';
export default function useOpenStatus(schedule, tz) {
  const [s, setS] = useState(() => openStatus(schedule, tz));
  useEffect(() => { const f = () => setS(openStatus(schedule, tz)); f(); const id = setInterval(f, 60000); return () => clearInterval(id); }, [schedule, tz]);
  return s;
}
