import { useEffect, useState } from 'react';

interface GameImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  /** Hero portraits on detail pages load eagerly; everything else lazy. */
  eager?: boolean;
  /** Shown when the primary image fails to load; omitted if the element should be removed instead. */
  fallbackSrc?: string | null;
}

/**
 * Renders a game image from /images (exact-case paths via src/data/imageMap.ts).
 * On load error: shows fallbackSrc if provided, otherwise removes the element
 * to reveal the badge/placeholder placed behind it by the parent — broken images
 * never show a broken-image icon.
 * Paths are validated at build time by scripts/generate-image-map.mjs and
 * audited on production by the CDP image audit, so failures are not hidden.
 */
export default function GameImage({ src, alt, className, eager, fallbackSrc }: GameImageProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [src, fallbackSrc]);
  const displaySrc = failed && fallbackSrc ? fallbackSrc : src;
  if (!displaySrc) return null;
  return (
    <img
      src={displaySrc}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
