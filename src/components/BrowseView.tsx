import { useState, useMemo } from "react";
import { type Mod, type Category, CATEGORIES, CATEGORY_META, VERSIONS, computeRating, parseDownloads } from "../data/mods";
import ModCard from "./ModCard";

interface BrowseViewProps {
  mods: Mod[];
  onModClick: (modId: string) => void;
  initialSearch?: string;
  initialCategory?: Category | null;
}

type SortKey = "rating" | "downloads" | "updated" | "name";

const SORT_LABELS: { key: SortKey; label: string }[] = [
  { key: "rating", label: "Highest Rated" },
  { key: "downloads", label: "Most Downloaded" },
  { key: "updated", label: "Recently Updated" },
  { key: "name", label: "A → Z" },
];

export default function BrowseView({ mods, onModClick, initialSearch = "", initialCategory = null }: BrowseViewProps) {
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState<Category | null>(initialCategory);
  const [minRating, setMinRating] = useState(0);
  const [version, setVersion] = useState<string | null>(null);
  const [sort, setSort] = useState<SortKey>("rating");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    let result = mods.filter(mod => {
      if (q) {
        const haystack = [mod.name, mod.author, mod.description, mod.longDescription, ...mod.tags, mod.category].join(" ").toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (category && mod.category !== category) return false;
      if (minRating > 0 && computeRating(mod) < minRating) return false;
      if (version) {
        const compat = mod.compatibility.find(c => c.version === version);
        if (!compat?.supported) return false;
      }
      return true;
    });

    result = [...result].sort((a, b) => {
      if (sort === "rating") return computeRating(b) - computeRating(a);
      if (sort === "downloads") return parseDownloads(b.downloadCount) - parseDownloads(a.downloadCount);
      if (sort === "name") return a.name.localeCompare(b.name);
      return 0; // updated: keep original order (already newest first)
    });

    return result;
  }, [mods, search, category, minRating, version, sort]);

  const hasFilters = !!category || minRating > 0 || !!version;

  const clearFilters = () => {
    setCategory(null);
    setMinRating(0);
    setVersion(null);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Top bar */}
      <div
        style={{
          background: "#0d1117",
          borderBottom: "1px solid rgba(255,255,255,0.07)",
          padding: "14px 24px",
          display: "flex",
          gap: 12,
          alignItems: "center",
          flexShrink: 0,
        }}
      >
        <div style={{ flex: 1, position: "relative" }}>
          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 15, color: "#475569" }}>🔍</span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search mods by name, feature, author, or keyword..."
            style={{
              width: "100%",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 7,
              color: "#e2e8f0",
              padding: "10px 12px 10px 40px",
              fontSize: 14,
              fontFamily: "'Inter', sans-serif",
              outline: "none",
              boxSizing: "border-box",
              transition: "border-color 0.15s",
            }}
            onFocus={e => { e.target.style.borderColor = "#4ade80"; }}
            onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
          />
        </div>
        <select
          value={sort}
          onChange={e => setSort(e.target.value as SortKey)}
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 7,
            color: "#e2e8f0",
            padding: "10px 12px",
            fontSize: 13,
            fontFamily: "'Inter', sans-serif",
            outline: "none",
            cursor: "pointer",
          }}
        >
          {SORT_LABELS.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
        <button
          onClick={() => setSidebarOpen(v => !v)}
          style={{
            background: sidebarOpen ? "rgba(74,222,128,0.1)" : "rgba(255,255,255,0.04)",
            border: `1px solid ${sidebarOpen ? "rgba(74,222,128,0.25)" : "rgba(255,255,255,0.1)"}`,
            borderRadius: 7,
            color: sidebarOpen ? "#4ade80" : "#8b949e",
            padding: "10px 14px",
            fontSize: 13,
            fontFamily: "'Outfit', sans-serif",
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          ⚙ Filters{hasFilters ? " •" : ""}
        </button>
      </div>

      {/* Active filter chips */}
      {hasFilters && (
        <div style={{ padding: "8px 24px", background: "#0d1117", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ fontSize: 11, color: "#64748b", fontFamily: "'JetBrains Mono', monospace", letterSpacing: "0.06em" }}>ACTIVE:</span>
          {category && (
            <Chip label={`${CATEGORY_META[category].emoji} ${category}`} onRemove={() => setCategory(null)} />
          )}
          {minRating > 0 && (
            <Chip label={`${minRating}+ Stars`} onRemove={() => setMinRating(0)} />
          )}
          {version && (
            <Chip label={version} onRemove={() => setVersion(null)} />
          )}
          <button onClick={clearFilters} style={{ background: "none", border: "none", color: "#64748b", fontSize: 11, cursor: "pointer", padding: "2px 4px", textDecoration: "underline" }}>
            clear all
          </button>
        </div>
      )}

      {/* Content */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* Sidebar */}
        {sidebarOpen && (
          <aside
            style={{
              width: 210,
              flexShrink: 0,
              background: "#0d1117",
              borderRight: "1px solid rgba(255,255,255,0.07)",
              padding: "20px 16px",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 24,
            }}
          >
            {/* Category */}
            <div>
              <FilterLabel>Category</FilterLabel>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <FilterRadio selected={category === null} onClick={() => setCategory(null)} label="All Categories" />
                {CATEGORIES.map(cat => {
                  const meta = CATEGORY_META[cat];
                  return (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat === category ? null : cat)}
                      style={{
                        background: category === cat ? meta.bg : "transparent",
                        border: `1px solid ${category === cat ? meta.border : "transparent"}`,
                        borderRadius: 5,
                        padding: "6px 8px",
                        display: "flex",
                        alignItems: "center",
                        gap: 7,
                        cursor: "pointer",
                        textAlign: "left",
                        width: "100%",
                        transition: "all 0.1s",
                      }}
                    >
                      <span style={{ fontSize: 13 }}>{meta.emoji}</span>
                      <span style={{ fontSize: 13, color: category === cat ? meta.color : "#8b949e", fontFamily: "'Outfit', sans-serif" }}>
                        {cat}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rating */}
            <div>
              <FilterLabel>Minimum Rating</FilterLabel>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {[0, 3, 4, 4.5].map(r => (
                  <FilterRadio
                    key={r}
                    selected={minRating === r}
                    onClick={() => setMinRating(r)}
                    label={r === 0 ? "Any rating" : `${r}+ ★`}
                  />
                ))}
              </div>
            </div>

            {/* Version */}
            <div>
              <FilterLabel>Minecraft Versions</FilterLabel>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <FilterRadio selected={version === null} onClick={() => setVersion(null)} label="Any Minecraft Version" />
                {VERSIONS.map(v => (
                  <FilterRadio key={v} selected={version === v} onClick={() => setVersion(v)} label={v} mono />
                ))}
              </div>
            </div>
          </aside>
        )}

        {/* Grid */}
        <main style={{ flex: 1, overflowY: "auto", padding: "20px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <span style={{ fontSize: 13, color: "#64748b" }}>
              Showing <span style={{ color: "#e2e8f0", fontWeight: 600 }}>{filtered.length}</span> of {mods.length} mods
            </span>
          </div>

          {filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 0", color: "#475569" }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>🔍</div>
              <div style={{ fontSize: 16, fontWeight: 500, color: "#64748b", marginBottom: 8 }}>No mods found</div>
              <div style={{ fontSize: 14 }}>Try adjusting your search or filters</div>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
              {filtered.map(mod => (
                <ModCard key={mod.id} mod={mod} onView={onModClick} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

const FilterLabel = ({ children }: { children: string }) => (
  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: "#4ade80", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 8 }}>
    {children}
  </div>
);

const FilterRadio = ({ selected, onClick, label, mono }: { selected: boolean; onClick: () => void; label: string; mono?: boolean }) => (
  <button
    onClick={onClick}
    style={{
      background: "transparent",
      border: "none",
      padding: "6px 8px",
      display: "flex",
      alignItems: "center",
      gap: 8,
      cursor: "pointer",
      width: "100%",
      textAlign: "left",
      borderRadius: 4,
    }}
  >
    <div style={{ width: 14, height: 14, borderRadius: "50%", border: `2px solid ${selected ? "#4ade80" : "#334155"}`, background: selected ? "#4ade80" : "transparent", flexShrink: 0, transition: "all 0.1s" }} />
    <span style={{ fontSize: 13, color: selected ? "#e2e8f0" : "#8b949e", fontFamily: mono ? "'JetBrains Mono', monospace" : "'Outfit', sans-serif" }}>
      {label}
    </span>
  </button>
);

const Chip = ({ label, onRemove }: { label: string; onRemove: () => void }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 4, background: "rgba(74,222,128,0.1)", border: "1px solid rgba(74,222,128,0.2)", borderRadius: 20, padding: "3px 10px", fontSize: 12, color: "#4ade80" }}>
    {label}
    <button onClick={onRemove} style={{ background: "none", border: "none", color: "#4ade80", cursor: "pointer", padding: 0, fontSize: 14, lineHeight: 1, marginLeft: 2 }}>×</button>
  </div>
);
