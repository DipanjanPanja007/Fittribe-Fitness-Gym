export default function Section({ id, title, note, children }) {
  return (
    <section id={id} className="section">
      <div className="wrap">
        <h2>{title}</h2>
        {note && <p className="note">{note}</p>}
        {children}
      </div>
    </section>
  );
}
