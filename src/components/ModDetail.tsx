import { type Mod, CATEGORY_META, computeRating } from "../data/mods";
import ModIcon from "./ModIcon";
import StarRating, { RatingDisplay } from "./StarRating";

interface ModDetailProps {
  mod: Mod;
  relatedMods: Mod[];
  onBack: () => void;
  onWriteReview: (modId: string) => void;
  onRelatedClick: (modId: string) => void;
}

export default function ModDetail({ mod, relatedMods, onBack, onWriteReview, onRelatedClick }: ModDetailProps) {
  const meta = CATEGORY_META[mod.category] ?? CATEGORY_META["Miscellaneous"];
  const rating = computeRating(mod);
  const totalReviews = mod.reviews.length;

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 24px 48px" }}>
      {/* Back button */}
      <button
        onClick={onBack}
        style={{
          background: "none",
          border: "none",
          color: "#8b949e",
          cursor: "pointer",
          fontSize: 13,
          padding: "0 0 20px",
          display: "flex",
          alignItems: "center",
          gap: 6,
          fontFamily: "'Outfit', sans-serif",
          transition: "color 0.12s",
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = "#4ade80"; }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = "#8b949e"; }}
      >
        ← Back to Browse
      </button>

      {/* Mod header */}
      <div
        style={{
          background: "#161b22",
          border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: 12,
          padding: "24px",
          marginBottom: 24,
        }}
      >
        <div style={{ display: "flex", gap: 18, alignItems: "flex-start", flexWrap: "wrap" }}>
          <ModIcon mod={mod} size={72} radius={12} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6, flexWrap: "wrap" }}>
              <div
                style={{
                  background: meta.bg,
                  border: `1px solid ${meta.border}`,
                  borderRadius: 20,
                  padding: "3px 10px",
                  fontSize: 12,
                  color: meta.color,
                  fontFamily: "'Outfit', sans-serif",
                }}
              >
                {meta.emoji} {mod.category}
              </div>
              <div
                style={{
                  background: "rgba(245,158,11,0.1)",
                  border: "1px solid rgba(245,158,11,0.25)",
                  borderRadius: 20,
                  padding: "3px 10px",
                  fontSize: 11,
                  color: "#fcd34d",
                  fontFamily: "'JetBrains Mono', monospace",
                }}
              >
                v{mod.version}
              </div>
            </div>
            <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 26, fontWeight: 700, color: "#e2e8f0", margin: "0 0 4px", lineHeight: 1.2 }}>
              {mod.name}
            </h1>
            <div style={{ fontSize: 14, color: "#64748b", marginBottom: 12 }}>
              by <span style={{ color: "#94a3b8" }}>{mod.author}</span>
            </div>
            <RatingDisplay rating={rating} count={totalReviews} size={15} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-end" }}>
            <a
              href={mod.downloadUrl}
              onClick={e => e.preventDefault()}
              style={{
                background: "#4ade80",
                color: "#052e10",
                borderRadius: 8,
                padding: "11px 22px",
                fontSize: 14,
                fontWeight: 700,
                fontFamily: "'Outfit', sans-serif",
                textDecoration: "none",
                cursor: "pointer",
                display: "inline-block",
                transition: "opacity 0.14s",
              }}
            >
              ↓ Download Mod
            </a>
            <div style={{ display: "flex", gap: 16, fontSize: 12, color: "#475569" }}>
              <span>↓ {mod.downloadCount} downloads</span>
              <span>Updated {mod.lastUpdated}</span>
            </div>
          </div>
        </div>

        {/* Tags */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 18, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
          {mod.tags.map(tag => (
            <span
              key={tag}
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: 4,
                padding: "3px 8px",
                fontSize: 11,
                color: "#64748b",
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Two-column layout */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 20, alignItems: "start" }}>
        {/* Left: description + reviews */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Description */}
          <Section title="Description">
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {mod.longDescription.split("\n\n").map((para, i) => (
                <p key={i} style={{ margin: 0, fontSize: 14, color: "#94a3b8", lineHeight: 1.7 }}>
                  {para}
                </p>
              ))}
            </div>
          </Section>

          {/* Reviews */}
          <Section title={`Community Reviews (${totalReviews.toLocaleString()})`}>
            {mod.reviews.length === 0 ? (
              <p style={{ color: "#475569", fontSize: 14 }}>No reviews yet. Be the first!</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {mod.reviews.map(review => (
                  <div
                    key={review.id}
                    style={{
                      background: "#1c2330",
                      border: "1px solid rgba(255,255,255,0.06)",
                      borderRadius: 8,
                      padding: "14px 16px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8, gap: 8 }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14, color: "#e2e8f0", marginBottom: 4, fontFamily: "'Outfit', sans-serif" }}>
                          {review.title}
                        </div>
                        <div style={{ fontSize: 12, color: "#64748b" }}>
                          {review.author} · {review.date}
                        </div>
                      </div>
                      <StarRating value={review.rating} size={14} />
                    </div>
                    <p style={{ margin: "0 0 0", fontSize: 13, color: "#94a3b8", lineHeight: 1.6 }}>
                      {review.description}
                    </p>
                    {review.screenshots && review.screenshots.filter(Boolean).length > 0 && (
                      <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                        {review.screenshots.filter(Boolean).map((url, i) => (
                          <a key={i} href={url} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: "#4ade80" }}>
                            Screenshot {i + 1} ↗
                          </a>
                        ))}
                      </div>
                    )}
                    {review.bugs && (
                      <div style={{ marginTop: 10, padding: "8px 12px", background: "rgba(248,113,113,0.07)", border: "1px solid rgba(248,113,113,0.2)", borderRadius: 6 }}>
                        <div style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", color: "#f87171", marginBottom: 3, letterSpacing: "0.08em" }}>BUG REPORT</div>
                        <p style={{ margin: 0, fontSize: 12, color: "#fca5a5", lineHeight: 1.5 }}>{review.bugs}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => onWriteReview(mod.id)}
              style={{
                marginTop: 16,
                width: "100%",
                background: "rgba(74,222,128,0.08)",
                border: "1px dashed rgba(74,222,128,0.3)",
                borderRadius: 8,
                padding: "14px",
                color: "#4ade80",
                fontSize: 14,
                fontWeight: 500,
                fontFamily: "'Outfit', sans-serif",
                cursor: "pointer",
                transition: "all 0.14s",
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(74,222,128,0.12)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(74,222,128,0.08)"; }}
            >
              ✏ Write a Review
            </button>
          </Section>
        </div>

        {/* Right sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Mod stats */}
          <SideCard title="Mod Info">
            {[
              { label: "Downloads", value: mod.downloadCount },
              { label: "Rating", value: `${rating}/5.0` },
              { label: "Reviews", value: totalReviews.toLocaleString() },
              { label: "Version", value: mod.version },
              { label: "Last Updated", value: mod.lastUpdated },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                <span style={{ fontSize: 12, color: "#64748b" }}>{label}</span>
                <span style={{ fontSize: 12, fontWeight: 500, color: "#c9d1d9", fontFamily: "'JetBrains Mono', monospace" }}>{value}</span>
              </div>
            ))}
          </SideCard>

          {/* Compatibility */}
          <SideCard title="Minecraft Compatibility">
            {mod.compatibility.map(({ version, supported }) => (
              <div key={version} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: supported ? "#4ade80" : "#f87171", flexShrink: 0 }} />
                <span style={{ fontSize: 12, fontFamily: "'JetBrains Mono', monospace", color: "#94a3b8", flex: 1 }}>{version}</span>
                <span style={{ fontSize: 11, color: supported ? "#4ade80" : "#f87171" }}>{supported ? "✓ Supported" : "✗ Unsupported"}</span>
              </div>
            ))}
          </SideCard>

          {/* Related mods */}
          {relatedMods.length > 0 && (
            <SideCard title="Related Mods">
              {relatedMods.map(related => (
                <button
                  key={related.id}
                  onClick={() => onRelatedClick(related.id)}
                  style={{
                    width: "100%",
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    display: "flex",
                    gap: 10,
                    alignItems: "center",
                    padding: "8px 0",
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                    textAlign: "left",
                    transition: "opacity 0.1s",
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.opacity = "0.7"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.opacity = "1"; }}
                >
                  <ModIcon mod={related} size={32} radius={6} />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: "#c9d1d9", fontFamily: "'Outfit', sans-serif" }}>{related.name}</div>
                    <div style={{ fontSize: 11, color: "#64748b" }}>★ {computeRating(related).toFixed(1)}</div>
                  </div>
                </button>
              ))}
            </SideCard>
          )}
        </div>
      </div>
    </div>
  );
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div style={{ background: "#161b22", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "20px" }}>
    <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 16, fontWeight: 600, color: "#e2e8f0", margin: "0 0 16px", paddingBottom: 12, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
      {title}
    </h2>
    {children}
  </div>
);

const SideCard = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div style={{ background: "#161b22", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "16px" }}>
    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: "#4ade80", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 10 }}>
      {title}
    </div>
    {children}
  </div>
);
