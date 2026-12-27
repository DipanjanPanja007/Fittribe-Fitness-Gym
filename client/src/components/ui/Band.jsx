// Slanted moving band. Its words come from the admin data, nothing is typed here.
export default function Band({ words, flip }) {
  const list = words.filter(Boolean);
  if (!list.length) return null;
  const half = [...list, ...list, ...list, ...list]; // long enough for wide screens
  return (
    <div className={`band ${flip ? 'flip' : ''}`} aria-hidden="true">
      <p>{[...half, ...half].map((w, i) => <span key={i}>{w}</span>)}</p>
    </div>
  );
}
