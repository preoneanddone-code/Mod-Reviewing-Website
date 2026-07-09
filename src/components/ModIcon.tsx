import { type Mod, CATEGORY_META } from "../data/mods";

interface ModIconProps {
  mod: Mod;
  size?: number;
  radius?: number;
}

export default function ModIcon({ mod, size = 48, radius = 10 }: ModIconProps) {
  const meta = CATEGORY_META[mod.category] ?? CATEGORY_META["Miscellaneous"];
  const initials = mod.name
    .split(" ")
    .slice(0, 2)
    .map(w => w[0])
    .join("")
    .toUpperCase();

  return (
    <div
      style={{
        width: size,
        height: size,
        minWidth: size,
        background: `linear-gradient(135deg, ${meta.bg} 0%, ${meta.bg}cc 100%)`,
        border: `2px solid ${meta.border}`,
        borderRadius: radius,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Outfit', sans-serif",
        fontSize: size * 0.35,
        fontWeight: 700,
        color: meta.color,
        flexShrink: 0,
        letterSpacing: "-0.02em",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -size * 0.15,
          right: -size * 0.15,
          width: size * 0.5,
          height: size * 0.5,
          borderRadius: "50%",
          background: meta.color,
          opacity: 0.08,
        }}
      />
      {initials}
    </div>
  );
}
