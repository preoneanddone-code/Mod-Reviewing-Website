import { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { PrimaryButton, SecondaryButton, Input } from "./FormElements";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export default function AuthModal({ open, onClose }: AuthModalProps) {
  const { signIn, signUp } = useAuth();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const isSignUp = mode === "signup";

  const valid =
    email.trim().length > 0 &&
    password.length >= 6 &&
    (!isSignUp || displayName.trim().length > 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!valid || submitting) return;

    setSubmitting(true);
    setError("");

    try {
      if (isSignUp) {
        await signUp(email.trim(), password, displayName.trim());
      } else {
        await signIn(email.trim(), password);
      }

      setDisplayName("");
      setEmail("");
      setPassword("");
      onClose();
    } catch (err) {
      console.error("Authentication failed:", err);
      setError(
        "Login failed. Check your email/password and make sure Email/Password auth is enabled in Firebase."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onMouseDown={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "rgba(0,0,0,0.72)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        onMouseDown={e => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 420,
          background: "#161b22",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 14,
          padding: 24,
          boxShadow: "0 24px 80px rgba(0,0,0,0.45)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            marginBottom: 18,
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                fontFamily: "'Outfit', sans-serif",
                color: "#e2e8f0",
                fontSize: 24,
              }}
            >
              {isSignUp ? "Create Account" : "Sign In"}
            </h2>

            <p style={{ margin: "6px 0 0", color: "#8b949e", fontSize: 13 }}>
              {isSignUp
                ? "Create an account to submit mods and reviews."
                : "Sign in to submit mods and reviews."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close login window"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "#94a3b8",
              borderRadius: 8,
              cursor: "pointer",
              width: 34,
              height: 34,
              fontSize: 18,
            }}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {isSignUp && (
            <Input
              label="Display Name"
              placeholder="e.g. SkyBlockPlayer"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              maxLength={30}
            />
          )}

          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />

          <Input
            label="Password"
            type="password"
            placeholder="At least 6 characters"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />

          {error && (
            <p style={{ margin: 0, color: "#f87171", fontSize: 13 }}>
              {error}
            </p>
          )}

          <PrimaryButton type="submit" disabled={!valid || submitting}>
            {submitting
              ? "Please wait..."
              : isSignUp
                ? "Create Account"
                : "Sign In"}
          </PrimaryButton>
        </form>

        <div style={{ marginTop: 16, display: "flex", justifyContent: "center" }}>
          <SecondaryButton
            type="button"
            onClick={() => {
              setMode(isSignUp ? "signin" : "signup");
              setError("");
            }}
          >
            {isSignUp
              ? "Already have an account? Sign in"
              : "Need an account? Create one"}
          </SecondaryButton>
        </div>
      </div>
    </div>
  );
}