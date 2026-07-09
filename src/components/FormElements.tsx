import { useState } from "react";

const baseStyle = (focused: boolean, extra?: React.CSSProperties): React.CSSProperties => ({
  width: "100%",
  background: "rgba(255,255,255,0.04)",
  border: `1px solid ${focused ? "#4ade80" : "rgba(255,255,255,0.1)"}`,
  borderRadius: 6,
  color: "#e2e8f0",
  padding: "9px 12px",
  fontSize: 14,
  fontFamily: "'Inter', 'Outfit', sans-serif",
  outline: "none",
  transition: "border-color 0.15s",
  boxSizing: "border-box",
  ...extra,
});

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
}
export const Input = ({ label, hint, ...props }: InputProps) => {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {label && (
        <label style={{ fontSize: 13, fontWeight: 500, color: "#c9d1d9", fontFamily: "'Outfit', sans-serif" }}>
          {label}
        </label>
      )}
      <input
        {...props}
        onFocus={e => { setFocused(true); props.onFocus?.(e); }}
        onBlur={e => { setFocused(false); props.onBlur?.(e); }}
        style={baseStyle(focused)}
      />
      {hint && <span style={{ fontSize: 12, color: "#64748b" }}>{hint}</span>}
    </div>
  );
};

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
}
export const Textarea = ({ label, hint, ...props }: TextareaProps) => {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {label && (
        <label style={{ fontSize: 13, fontWeight: 500, color: "#c9d1d9", fontFamily: "'Outfit', sans-serif" }}>
          {label}
        </label>
      )}
      <textarea
        {...props}
        onFocus={e => { setFocused(true); props.onFocus?.(e); }}
        onBlur={e => { setFocused(false); props.onBlur?.(e); }}
        style={baseStyle(focused, { resize: "vertical", minHeight: 100 })}
      />
      {hint && <span style={{ fontSize: 12, color: "#64748b" }}>{hint}</span>}
    </div>
  );
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  children: React.ReactNode;
}
export const Select = ({ label, children, ...props }: SelectProps) => {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {label && (
        <label style={{ fontSize: 13, fontWeight: 500, color: "#c9d1d9", fontFamily: "'Outfit', sans-serif" }}>
          {label}
        </label>
      )}
      <select
        {...props}
        onFocus={e => { setFocused(true); props.onFocus?.(e); }}
        onBlur={e => { setFocused(false); props.onBlur?.(e); }}
        style={baseStyle(focused, { cursor: "pointer" })}
      >
        {children}
      </select>
    </div>
  );
};

export const FormSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#4ade80", letterSpacing: "0.12em", textTransform: "uppercase", paddingBottom: 8, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
      {title}
    </div>
    {children}
  </div>
);

export const PrimaryButton = ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    {...props}
    style={{
      background: "#4ade80",
      color: "#052e10",
      border: "none",
      borderRadius: 6,
      padding: "10px 20px",
      fontSize: 14,
      fontWeight: 600,
      fontFamily: "'Outfit', sans-serif",
      cursor: props.disabled ? "not-allowed" : "pointer",
      opacity: props.disabled ? 0.5 : 1,
      transition: "all 0.15s",
      ...props.style,
    }}
  >
    {children}
  </button>
);

export const SecondaryButton = ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    {...props}
    style={{
      background: "transparent",
      color: "#8b949e",
      border: "1px solid rgba(255,255,255,0.12)",
      borderRadius: 6,
      padding: "10px 20px",
      fontSize: 14,
      fontWeight: 500,
      fontFamily: "'Outfit', sans-serif",
      cursor: "pointer",
      transition: "all 0.15s",
      ...props.style,
    }}
  >
    {children}
  </button>
);
