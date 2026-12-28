import React from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  size?: number;
  showValue?: boolean;
  count?: number;
}

export const StarRating: React.FC<StarRatingProps> = ({ rating, size = 14, showValue = false, count }) => {
  const full = Math.round(rating);
  return (
    <span className="stars-row" aria-label={`${rating.toFixed(2)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          fill={i <= full ? '#c28e2c' : 'transparent'}
          stroke={i <= full ? '#c28e2c' : '#cfc5b6'}
          strokeWidth={1.6}
        />
      ))}
      {showValue && (
        <span style={{ color: 'var(--ink-primary)', fontWeight: 600, fontSize: 12.5, marginLeft: 4 }}>
          {rating.toFixed(2)}
        </span>
      )}
      {typeof count === 'number' && (
        <span style={{ color: 'var(--ink-muted)', fontSize: 12, marginLeft: 3 }}>
          ({count.toLocaleString()})
        </span>
      )}
    </span>
  );
};
