import { useState } from 'react';

interface GameImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  /** Hero portraits on detail pages load eagerly; everything else lazy. */
  eager?: boolean;
}

/**
 * Renders a game image from /images (exact-case paths via src/data/imageMap.ts).
 * On load error the element is removed, revealing the badge/placeholder placed
 * behind it by the parent — broken images never show a broken-image icon.
 * Paths are validated at build time by scripts/generate-image-map.mjs and
 * audited on production by the CDP image audit, so failures are not hidden.
 */
export default function GameImage({ src, alt, className, eager }: GameImageProps) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
