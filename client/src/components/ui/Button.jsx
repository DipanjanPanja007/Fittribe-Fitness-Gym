export default function Button({ href, variant = 'solid', children, ...rest }) {
  const ext = href.startsWith('http');
  return <a className={`btn ${variant}`} href={href} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>{children}</a>;
}
