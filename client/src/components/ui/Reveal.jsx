import useReveal from '../../hooks/useReveal.js';
export default function Reveal({ children, delay = 0, as: Tag = 'div', className = '' }) {
  const [ref, seen] = useReveal();
  return <Tag ref={ref} className={`reveal ${seen ? 'in' : ''} ${className}`} style={{ '--d': `${delay}ms` }}>{children}</Tag>;
}
