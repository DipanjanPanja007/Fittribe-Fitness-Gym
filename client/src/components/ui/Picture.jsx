// Shows a photo as WebP in browsers that support it, and as JPEG in the others.
// The browser uses the first <source> it understands; if it understands none, it uses the JPEG in <img>.
// `sources` = { webp, jpg } links. `src` is the single older link, used when `sources` is missing.
export default function Picture({ sources, src, alt, ...imgProps }) {
  return (
    <picture>
      {sources?.webp && <source type="image/webp" srcSet={sources.webp} />}
      <img src={sources?.jpg || src} alt={alt} {...imgProps} />
    </picture>
  );
}
