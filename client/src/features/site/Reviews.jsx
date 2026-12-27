import Section from '../../components/ui/Section.jsx';
import Reveal from '../../components/ui/Reveal.jsx';
import RatingBadge from '../../components/ui/RatingBadge.jsx';
export default function Reviews({ rating, reviews = [] }) {
  return (
    <Section id="reviews" title="What members say">
      <RatingBadge rating={rating} size="lg" />
      <div className="grid3">
        {reviews.slice(0, 5).map((r, i) => (
          <Reveal as="figure" key={r.name + i} delay={i * 90} className="card quote">
            <blockquote>{r.text}</blockquote>
            <figcaption>{r.name}<small>{r.meta}</small></figcaption>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
