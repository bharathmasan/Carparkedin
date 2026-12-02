import { useState } from 'react';
import { Car } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-slate-100 via-slate-200/80 to-slate-300/60 flex flex-col items-center justify-center p-6 text-center select-none"
      >
        <div className="w-11 h-11 rounded-lg bg-white/90 border border-slate-200 flex items-center justify-center mb-3 text-slate-600">
          <Car className="w-5 h-5" aria-hidden="true" />
        </div>
        <span className="text-xs font-medium text-slate-700 max-w-[200px] leading-snug">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
}
