// Shows the Google rating. The review count is shown only when there are 100 or more.
export default function RatingBadge({ rating, size = 'md' }) {
  const { value, count } = rating;
  return (
    <p className={`rating ${size}`}>
      <span className="rate-num">{Number(value).toFixed(1)}</span>
      <span className="stars" style={{ '--p': `${(value / 5) * 100}%` }} role="img" aria-label={`${value} out of 5 stars`}>★★★★★</span>
      <span className="rate-txt">{count >= 100 ? `from ${count} Google reviews` : 'on Google'}</span>
    </p>
  );
}
