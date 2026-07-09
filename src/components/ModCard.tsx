import { useState } from "react";
import { type Mod, CATEGORY_META, computeRating } from "../data/mods";
import ModIcon from "./ModIcon";
import StarRating from "./StarRating";

interface ModCardProps {
  mod: Mod;
  onView: (modId: string) => void;
}

export default function ModCard({ mod, onView }: ModCardProps) {
  const [hovered, setHovered] = useState(false);
  const meta = CATEGORY_META[mod.category] ?? CATEGORY_META["Miscellaneous"];
  const rating = computeRating(mod);
  const totalReviews = mod.baseReviewCount + mod.reviews.length;
  const visibleTags = mod.tags.slice(0, 3);
  const extraTags = mod.tags.length - 3;

  return (
    <div
      onClick={() => onView(mod.id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? "#1c2330" : "#161b22",
        border: `1px solid ${hovered ? "rgba(74,222,128,0.2)" : "rgba(255,255,255,0.07)"}`,
        borderRadius: 10,
        padding: "16px",
        cursor: "pointer",
        transition: "all 0.18s ease",
        transform: hovered ? "translateY(-2px)" : "none",
        boxShadow: hovered ? "0 8px 28px rgba(0,0,0,0.45)" : "none",
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      {/* Header row */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
        <div
          style={{
            background: meta.bg,
            border: `1px solid ${meta.border}`,
            borderRadius: 20,
            padding: "2px 8px",
            fontSize: 11,
            fontWeight: 500,
            color: meta.color,
            fontFamily: "'Outfit', sans-serif",
            whiteSpace: "nowrap",
          }}
        >
          {meta.emoji} {mod.category}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span style={{ color: "#f59e0b", fontSize: 13 }}>★</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>{rating.toFixed(1)}</span>
        </div>
      </div>

      {/* Mod identity */}
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        <ModIcon mod={mod} size={44} radius={8} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0", fontFamily: "'Outfit', sans-serif", lineHeight: 1.3, marginBottom: 2 }}>
            {mod.name}
          </div>
          <div style={{ fontSize: 12, color: "#64748b" }}>
            by {mod.author} · {mod.version}
          </div>
        </div>
      </div>

      {/* Description */}
      <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.55, margin: 0, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
        {mod.description}
      </p>

      {/* Tags */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
        {visibleTags.map(tag => (
          <span
            key={tag}
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 4,
              padding: "2px 7px",
              fontSize: 11,
              color: "#64748b",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            {tag}
          </span>
        ))}
        {extraTags > 0 && (
          <span style={{ fontSize: 11, color: "#475569", padding: "2px 4px" }}>
            +{extraTags} more
          </span>
        )}
      </div>

      {/* Footer */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 8, borderTop: "1px solid rgba(255,255,255,0.05)", marginTop: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 12, color: "#475569" }}>↓ {mod.downloadCount}</span>
          <StarRating value={Math.round(rating)} size={11} showEmpty={false} />
          <span style={{ fontSize: 11, color: "#475569" }}>({totalReviews.toLocaleString()})</span>
        </div>
        <span style={{ fontSize: 12, fontWeight: 500, color: hovered ? "#4ade80" : "#64748b", transition: "color 0.15s", fontFamily: "'Outfit', sans-serif" }}>
          View Mod →
        </span>
      </div>
    </div>
  );
}
