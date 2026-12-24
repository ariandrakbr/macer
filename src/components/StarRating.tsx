import { Star } from 'lucide-react';

interface StarRatingProps {
  value: number;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

const SIZE_CLASS: Record<NonNullable<StarRatingProps['size']>, string> = {
  xs: 'w-3 h-3',
  sm: 'w-3.5 h-3.5',
  md: 'w-4 h-4',
};

/**
 * Read-only 1–5 star indicator rendered in neutral gray tones.
 */
export function StarRating({ value, size = 'sm', className = '' }: StarRatingProps) {
  const clamped = Math.min(5, Math.max(0, value));
  const iconClass = SIZE_CLASS[size];

  return (
    <span
      className={`inline-flex items-center gap-0.5 shrink-0 ${className}`}
      role="img"
      aria-label={`Rating ${clamped.toFixed(1)} dari 5 bintang`}
    >
      {[1, 2, 3, 4, 5].map((index) => {
        const fillRatio = Math.min(1, Math.max(0, clamped - (index - 1)));
        const widthPct = Math.round(fillRatio * 100);

        return (
          <span key={index} className={`relative inline-block ${iconClass}`} aria-hidden="true">
            <Star
              className={`${iconClass} text-[#d2d2d7] fill-[#e8e8ed]`}
              strokeWidth={1.6}
            />
            {widthPct > 0 && (
              <span
                className="absolute inset-y-0 left-0 overflow-hidden"
                style={{ width: `${widthPct}%` }}
              >
                <Star
                  className={`${iconClass} text-[#6e6e73] fill-[#6e6e73]`}
                  strokeWidth={1.6}
                />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}
