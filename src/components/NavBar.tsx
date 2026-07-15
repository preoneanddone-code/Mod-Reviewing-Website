import { type User } from "firebase/auth";
import { type NavSection } from "../data/mods";

interface NavBarProps {
  active: NavSection;
  onNavigate: (section: NavSection) => void;
  user: User | null;
  isDeveloper: boolean;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export default function NavBar({
  active,
  onNavigate,
  user,
  isDeveloper,
  onOpenAuth,
  onSignOut,
}: NavBarProps) {
  const userLabel = user?.displayName || user?.email || "Signed in";

  const navItems: { id: NavSection; label: string }[] = [
    { id: "home", label: "Home" },
    { id: "browse", label: "Browse Mods" },
    { id: "submit-mod", label: "Submit a Mod" },
    ...(isDeveloper ? [{ id: "developer" as NavSection, label: "Developer" }] : []),
  ];

  return (
    <nav
      style={{
        height: 58,
        background: "#0a0f17",
        borderBottom: "1px solid rgba(255,255,255,0.07)",
        display: "flex",
        alignItems: "center",
        padding: "0 24px",
        gap: 8,
        flexShrink: 0,
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      <button
        onClick={() => onNavigate("home")}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "4px 0",
          marginRight: 16,
        }}
      >
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: 6,
            background: "linear-gradient(135deg, #4ade80, #22c55e)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 14,
          }}
        >
          ⚡
        </div>

        <span
          style={{
            fontFamily: "'Outfit', sans-serif",
            fontWeight: 700,
            fontSize: 17,
            color: "#e2e8f0",
            letterSpacing: "-0.02em",
          }}
        >
          Sky<span style={{ color: "#4ade80" }}>Mod</span> Reviews
        </span>
      </button>

      <div style={{ display: "flex", gap: 2, flex: 1 }}>
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            style={{
              background:
                active === item.id ? "rgba(74,222,128,0.1)" : "transparent",
              border: `1px solid ${
                active === item.id
                  ? "rgba(74,222,128,0.25)"
                  : "transparent"
              }`,
              borderRadius: 6,
              padding: "6px 14px",
              fontSize: 13,
              fontWeight: 500,
              fontFamily: "'Outfit', sans-serif",
              color: active === item.id ? "#4ade80" : "#8b949e",
              cursor: "pointer",
              transition: "all 0.14s",
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {user ? (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            title={userLabel}
            style={{
              maxWidth: 170,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              background: "rgba(74,222,128,0.08)",
              border: "1px solid rgba(74,222,128,0.18)",
              borderRadius: 20,
              padding: "4px 10px",
              fontSize: 11,
              fontFamily: "'JetBrains Mono', monospace",
              color: "#4ade80",
            }}
          >
            {userLabel}
          </div>

          <button
            type="button"
            onClick={onSignOut}
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 20,
              padding: "4px 10px",
              fontSize: 11,
              fontFamily: "'JetBrains Mono', monospace",
              color: "#8b949e",
              cursor: "pointer",
            }}
          >
            Sign Out
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onOpenAuth}
          style={{
            background: "rgba(74,222,128,0.1)",
            border: "1px solid rgba(74,222,128,0.25)",
            borderRadius: 20,
            padding: "6px 12px",
            fontSize: 12,
            fontFamily: "'Outfit', sans-serif",
            color: "#4ade80",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Sign In
        </button>
      )}
    </nav>
  );
}
