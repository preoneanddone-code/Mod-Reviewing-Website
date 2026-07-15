import { useState } from "react";

interface StarRatingProps {
  value: number;
  onChange?: (v: number) => void;
  size?: number;
  showEmpty?: boolean;
}

export default function StarRating({ value, onChange, size = 16, showEmpty = true }: StarRatingProps) {
  const [hover, setHover] = useState(0);
  const interactive = !!onChange;
  const active = hover || value;

  return (
    <div style={{ display: "flex", gap: size * 0.2, alignItems: "center" }}>
      {[1, 2, 3, 4, 5].map(i => (
        <button
          key={i}
          type="button"
          onClick={interactive ? () => onChange!(i) : undefined}
          onMouseEnter={interactive ? () => setHover(i) : undefined}
          onMouseLeave={interactive ? () => setHover(0) : undefined}
          style={{
            background: "none",
            border: "none",
            padding: 0,
            cursor: interactive ? "pointer" : "default",
            fontSize: size,
            lineHeight: 1,
            color: i <= active ? "#f59e0b" : (showEmpty ? "#334155" : "transparent"),
            transition: "color 0.1s, transform 0.1s",
            transform: interactive && i <= hover ? "scale(1.15)" : "scale(1)",
          }}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export function RatingDisplay({ rating, count, size = 14 }: { rating: number; count?: number; size?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <StarRating value={Math.round(rating)} size={size} />
      <span style={{ fontSize: size, fontWeight: 600, color: "#e2e8f0" }}>{rating.toFixed(1)}</span>
      {count !== undefined && (
        <span style={{ fontSize: size - 2, color: "#64748b" }}>({count.toLocaleString()})</span>
      )}
    </div>
  );
}
