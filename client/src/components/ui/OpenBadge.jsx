import useOpenStatus from '../../hooks/useOpenStatus.js';
export default function OpenBadge({ schedule, tz }) {
  const s = useOpenStatus(schedule, tz);
  if (!s) return null;
  return <p className={`openb ${s.open ? 'on' : 'off'}`}><i aria-hidden="true" />{s.text}</p>;
}
