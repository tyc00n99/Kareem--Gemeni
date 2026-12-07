import { useState } from "react";

type Props = {
  src: string;
  alt: string;
  fallbackEmoji: string;
  eager?: boolean;
  className?: string;
  emojiClassName?: string;
};

/**
 * Renders a Wudu watercolor illustration with fixed aspect dimensions (zero layout shift),
 * lazy loading by default, and automatic fallback to the original emoji if loading fails.
 */
export function WuduIllustration({
  src,
  alt,
  fallbackEmoji,
  eager = false,
  className = "size-full object-contain",
  emojiClassName = "text-7xl leading-none",
}: Props) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <span role="img" aria-label={alt} className={`select-none ${emojiClassName}`}>
        {fallbackEmoji}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={800}
      height={800}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
