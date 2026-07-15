import { useState } from "react";
import { type Mod, type Category, CATEGORIES, CATEGORY_META, computeRating } from "../data/mods";
import ModCard from "./ModCard";
import ModIcon from "./ModIcon";
import StarRating from "./StarRating";

interface HomeViewProps {
  mods: Mod[];
  onModClick: (modId: string) => void;
  onCategoryBrowse: (cat: Category) => void;
  onSearch: (query: string) => void;
}

export default function HomeView({ mods, onModClick, onCategoryBrowse, onSearch }: HomeViewProps) {
  const [searchInput, setSearchInput] = useState("");

  const featured = mods.filter(m => m.featured);
  const allReviews = mods
    .flatMap(m => m.reviews.map(r => ({ ...r, mod: m })))
    .slice(0, 5);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) onSearch(searchInput.trim());
  };

  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {/* Hero */}
      <div
        style={{
          background: "linear-gradient(180deg, #0a0f17 0%, #0d1117 100%)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          padding: "56px 24px 48px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 0,
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Background grid */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(74,222,128,0.06) 1px, transparent 1px)", backgroundSize: "28px 28px", pointerEvents: "none" }} />
        {/* Glow */}
        <div style={{ position: "absolute", top: -60, left: "50%", transform: "translateX(-50%)", width: 500, height: 200, background: "radial-gradient(ellipse, rgba(74,222,128,0.08) 0%, transparent 70%)", pointerEvents: "none" }} />

        <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 0, maxWidth: 640, width: "100%", textAlign: "center" }}>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#4ade80", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 16 }}>
            Community-Powered Reviews
          </div>
          <h1
            style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: "clamp(28px, 4vw, 44px)",
              fontWeight: 700,
              color: "#e2e8f0",
              lineHeight: 1.2,
              margin: "0 0 14px",
              letterSpacing: "-0.02em",
            }}
          >
            The Best{" "}
            <span style={{ color: "#4ade80" }}>Hypixel Skyblock</span>
            <br />
            QOL Mods, Reviewed
          </h1>
          <p style={{ fontSize: 15, color: "#8b949e", lineHeight: 1.6, margin: "0 0 28px", maxWidth: 480 }}>
            Discover, compare, and review quality-of-life mods curated by the Skyblock community. Find exactly what you need to optimize your gameplay.
          </p>

          {/* Search */}
          <form onSubmit={handleSearch} style={{ display: "flex", gap: 8, width: "100%", maxWidth: 520 }}>
            <div style={{ flex: 1, position: "relative" }}>
              <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 16, color: "#475569" }}>🔍</span>
              <input
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                placeholder="Search mods, authors, or features..."
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: 8,
                  color: "#e2e8f0",
                  padding: "12px 12px 12px 40px",
                  fontSize: 14,
                  fontFamily: "'Inter', sans-serif",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>
            <button
              type="submit"
              style={{
                background: "#4ade80",
                color: "#052e10",
                border: "none",
                borderRadius: 8,
                padding: "12px 20px",
                fontSize: 14,
                fontWeight: 600,
                fontFamily: "'Outfit', sans-serif",
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              Search
            </button>
          </form>

          {/* Category pills */}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center", marginTop: 20 }}>
            {CATEGORIES.map(cat => {
              const meta = CATEGORY_META[cat];
              return (
                <button
                  key={cat}
                  onClick={() => onCategoryBrowse(cat)}
                  style={{
                    background: meta.bg,
                    border: `1px solid ${meta.border}`,
                    borderRadius: 20,
                    padding: "5px 12px",
                    fontSize: 12,
                    fontWeight: 500,
                    color: meta.color,
                    fontFamily: "'Outfit', sans-serif",
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                >
                  {meta.emoji} {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Body */}
      <div style={{ maxWidth: 1100, width: "100%", margin: "0 auto", padding: "40px 24px", display: "flex", flexDirection: "column", gap: 48 }}>

        {/* Featured mods */}
        <section>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#4ade80", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 4 }}>
                Staff Picks
              </div>
              <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 22, fontWeight: 700, color: "#e2e8f0", margin: 0 }}>
                Featured Mods
              </h2>
            </div>
            <button
              onClick={() => onCategoryBrowse("All Categories")}
              style={{ background: "none", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6, color: "#8b949e", fontSize: 13, padding: "6px 14px", cursor: "pointer", fontFamily: "'Outfit', sans-serif" }}
            >
              View all mods →
            </button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
            {featured.map(mod => (
              <ModCard key={mod.id} mod={mod} onView={onModClick} />
            ))}
          </div>
        </section>

        {/* Latest reviews */}
        <section>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#4ade80", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 4 }}>
              Community
            </div>
            <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 22, fontWeight: 700, color: "#e2e8f0", margin: 0 }}>
              Latest Reviews
            </h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 0, background: "#161b22", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, overflow: "hidden" }}>
            {allReviews.map((review, i) => {
              const mod = review.mod;
              return (
                <div
                  key={review.id}
                  onClick={() => onModClick(mod.id)}
                  style={{
                    display: "flex",
                    gap: 14,
                    alignItems: "center",
                    padding: "14px 18px",
                    borderBottom: i < allReviews.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none",
                    cursor: "pointer",
                    transition: "background 0.12s",
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = "#1c2330"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = "transparent"; }}
                >
                  <ModIcon mod={mod} size={38} radius={7} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 3 }}>
                      <span style={{ fontWeight: 600, fontSize: 14, color: "#e2e8f0", fontFamily: "'Outfit', sans-serif" }}>
                        {mod.name}
                      </span>
                      <span style={{ fontSize: 11, color: "#475569" }}>·</span>
                      <span style={{ fontSize: 12, fontStyle: "italic", color: "#64748b" }}>"{review.title}"</span>
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b", display: "flex", gap: 8, alignItems: "center" }}>
                      <span>by {review.author}</span>
                      <span>·</span>
                      <span>{review.date}</span>
                    </div>
                  </div>
                  <StarRating value={review.rating} size={13} />
                </div>
              );
            })}
          </div>
        </section>

        {/* Stats bar */}
        <section style={{ background: "#161b22", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "24px 32px", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 0 }}>
          {[
            { label: "Mods Listed", value: mods.length.toString() },
            { label: "Total Reviews", value: mods.reduce((s, m) => s + m.baseReviewCount + m.reviews.length, 0).toLocaleString() },
            { label: "Total Downloads", value: "3M+" },
          ].map((stat, i) => (
            <div key={stat.label} style={{ textAlign: "center", padding: "0 16px", borderLeft: i > 0 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 28, fontWeight: 700, color: "#4ade80" }}>{stat.value}</div>
              <div style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>{stat.label}</div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
