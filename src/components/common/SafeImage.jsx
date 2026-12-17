import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';

/**
 * Stadium-aware resilient image component.
 * Never shows a broken browser image icon — gracefully renders a crisp
 * cricket stadium placeholder if `src` is missing or fails to load.
 */
export default function SafeImage({
  src,
  alt = '',
  className = '',
  style,
  loading,
  placeholderTitle = 'Stadium View Unavailable',
  placeholderSubtitle = 'Illustrative preview placeholder',
  compact = false,
  ...rest
}) {
  const [hasError, setHasError] = useState(!src);

  useEffect(() => {
    setHasError(!src);
  }, [src]);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt || placeholderTitle}
        data-testid="safe-image-fallback"
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#172B25] via-[#101820] to-[#172B25] text-center ${className}`}
        style={style}
      >
        {/* Subtle decorative cricket oval lines */}
        <svg
          viewBox="0 0 240 120"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-15"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <ellipse cx="120" cy="60" rx="95" ry="44" fill="none" stroke="#35D07F" strokeWidth="1.5" />
          <ellipse cx="120" cy="60" rx="46" ry="22" fill="none" stroke="#35D07F" strokeWidth="1" strokeDasharray="4 4" />
          <rect x="112" y="47" width="16" height="26" rx="2" fill="#F5B942" opacity="0.6" />
        </svg>

        <div className="relative z-10 flex flex-col items-center px-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#35D07F]/30 bg-[#101820]/80 text-[#35D07F]">
            <ImageOff className="h-4 w-4" />
          </div>
          {!compact && (
            <>
              <p className="mt-2 font-display text-sm font-bold tracking-wider text-white">
                {placeholderTitle}
              </p>
              {placeholderSubtitle && (
                <p className="mt-0.5 text-[10px] text-[#9CA3AF]">{placeholderSubtitle}</p>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      loading={loading}
      onError={() => setHasError(true)}
      {...rest}
    />
  );
}
