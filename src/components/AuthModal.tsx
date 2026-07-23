import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { Github, KeyRound, Mail, UserPlus } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { PrimaryButton, SecondaryButton, Input } from "./FormElements";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

type AuthScreen =
  | "methods"
  | "email-signin"
  | "email-signup"
  | "password-reset";

type OAuthProvider = "google" | "github";

const providerButtonStyle: CSSProperties = {
  width: "100%",
  minHeight: 48,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 10,
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: 8,
  color: "#e2e8f0",
  padding: "11px 16px",
  fontSize: 14,
  fontWeight: 600,
  fontFamily: "'Outfit', sans-serif",
  cursor: "pointer",
  transition: "background 0.15s, border-color 0.15s, opacity 0.15s",
};

function getAuthErrorMessage(error: unknown) {
  const code =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
      ? error.code
      : "";

  switch (code) {
    case "auth/popup-closed-by-user":
      return "The sign-in window was closed before login finished.";
    case "auth/popup-blocked":
      return "Your browser blocked the sign-in window. Allow pop-ups for this site and try again.";
    case "auth/account-exists-with-different-credential":
      return "An account already exists with this email. Sign in using the method you originally chose.";
    case "auth/email-already-in-use":
      return "An account already exists with this email. Try signing in instead.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "The email or password is incorrect.";
    case "auth/weak-password":
      return "Choose a stronger password with at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many attempts were made. Wait a few minutes and try again.";
    case "auth/network-request-failed":
      return "The network request failed. Check your connection and try again.";
    case "auth/operation-not-allowed":
      return "This login method has not been enabled in Firebase yet.";
    default:
      return "Authentication failed. Please try again.";
  }
}

export default function AuthModal({ open, onClose }: AuthModalProps) {
  const {
    signIn,
    signUp,
    signInWithGoogle,
    signInWithGitHub,
    resetPassword,
  } = useAuth();

  const [screen, setScreen] = useState<AuthScreen>("methods");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [activeProvider, setActiveProvider] =
    useState<OAuthProvider | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!open) return;

    setScreen("methods");
    setDisplayName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setSubmitting(false);
    setActiveProvider(null);
    setError("");
    setSuccess("");
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open, onClose, submitting]);

  if (!open) return null;

  const changeScreen = (nextScreen: AuthScreen) => {
    setScreen(nextScreen);
    setPassword("");
    setConfirmPassword("");
    setError("");
    setSuccess("");
  };

  const handleOAuthSignIn = async (provider: OAuthProvider) => {
    if (submitting) return;

    setSubmitting(true);
    setActiveProvider(provider);
    setError("");
    setSuccess("");

    try {
      if (provider === "google") {
        await signInWithGoogle();
      } else {
        await signInWithGitHub();
      }

      onClose();
    } catch (err) {
      console.error("Authentication failed:", err);
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
      setActiveProvider(null);
    }
  };

  const handleEmailSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedEmail = email.trim();

    if (!trimmedEmail || submitting) return;

    if (
      (screen === "email-signin" || screen === "email-signup") &&
      password.length < 6
    ) {
      setError("Your password must be at least 6 characters.");
      return;
    }

    if (screen === "email-signup") {
      if (!displayName.trim()) {
        setError("Enter a display name.");
        return;
      }

      if (password !== confirmPassword) {
        setError("The passwords do not match.");
        return;
      }
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      if (screen === "email-signin") {
        await signIn(trimmedEmail, password);
        onClose();
      } else if (screen === "email-signup") {
        await signUp(trimmedEmail, password, displayName.trim());
        onClose();
      } else if (screen === "password-reset") {
        await resetPassword(trimmedEmail);
        setSuccess(
          "If an account uses this email, a password-reset link has been sent."
        );
      }
    } catch (err) {
      console.error("Authentication failed:", err);
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const titles: Record<AuthScreen, string> = {
    methods: "Sign In",
    "email-signin": "Sign In with Email",
    "email-signup": "Create an Account",
    "password-reset": "Reset Your Password",
  };

  const descriptions: Record<AuthScreen, string> = {
    methods: "Choose how you would like to continue.",
    "email-signin": "Enter your email and password to continue.",
    "email-signup": "Create an account to submit mods and reviews.",
    "password-reset": "Enter your email and we will send you a reset link.",
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onMouseDown={() => {
        if (!submitting) onClose();
      }}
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
          maxWidth: 440,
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
              id="auth-modal-title"
              style={{
                margin: 0,
                fontFamily: "'Outfit', sans-serif",
                color: "#e2e8f0",
                fontSize: 24,
              }}
            >
              {titles[screen]}
            </h2>

            <p style={{ margin: "6px 0 0", color: "#8b949e", fontSize: 13 }}>
              {descriptions[screen]}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close login window"
            disabled={submitting}
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "#94a3b8",
              borderRadius: 8,
              cursor: "pointer",
              width: 34,
              height: 34,
              fontSize: 18,
              opacity: submitting ? 0.5 : 1,
            }}
          >
            ×
          </button>
        </div>

        {screen === "methods" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <button
              type="button"
              onClick={() => handleOAuthSignIn("google")}
              disabled={submitting}
              style={{
                ...providerButtonStyle,
                opacity: submitting ? 0.55 : 1,
                cursor: submitting ? "not-allowed" : "pointer",
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 22,
                  height: 22,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: "50%",
                  background: "#ffffff",
                  color: "#4285f4",
                  fontFamily: "Arial, sans-serif",
                  fontSize: 14,
                  fontWeight: 800,
                }}
              >
                G
              </span>
              {activeProvider === "google"
                ? "Opening Google..."
                : "Continue with Google"}
            </button>

            <button
              type="button"
              onClick={() => handleOAuthSignIn("github")}
              disabled={submitting}
              style={{
                ...providerButtonStyle,
                opacity: submitting ? 0.55 : 1,
                cursor: submitting ? "not-allowed" : "pointer",
              }}
            >
              <Github size={21} aria-hidden="true" />
              {activeProvider === "github"
                ? "Opening GitHub..."
                : "Continue with GitHub"}
            </button>

            <div
              aria-hidden="true"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                color: "#64748b",
                fontSize: 12,
                margin: "2px 0",
              }}
            >
              <span
                style={{
                  height: 1,
                  background: "rgba(255,255,255,0.09)",
                  flex: 1,
                }}
              />
              or
              <span
                style={{
                  height: 1,
                  background: "rgba(255,255,255,0.09)",
                  flex: 1,
                }}
              />
            </div>

            <button
              type="button"
              onClick={() => changeScreen("email-signin")}
              disabled={submitting}
              style={{
                ...providerButtonStyle,
                opacity: submitting ? 0.55 : 1,
                cursor: submitting ? "not-allowed" : "pointer",
              }}
            >
              <Mail size={21} aria-hidden="true" />
              Continue with Email and Password
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleEmailSubmit}
            style={{ display: "flex", flexDirection: "column", gap: 14 }}
          >
            {screen === "email-signup" && (
              <Input
                label="Display Name"
                placeholder="e.g. SkyBlockPlayer"
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                autoComplete="nickname"
                maxLength={30}
                autoFocus
              />
            )}

            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
              required
              autoFocus={screen !== "email-signup"}
            />

            {screen !== "password-reset" && (
              <Input
                label="Password"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete={
                  screen === "email-signup"
                    ? "new-password"
                    : "current-password"
                }
                minLength={6}
                required
              />
            )}

            {screen === "email-signup" && (
              <Input
                label="Confirm Password"
                type="password"
                placeholder="Enter your password again"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                minLength={6}
                required
              />
            )}

            {error && (
              <p
                role="alert"
                style={{ margin: 0, color: "#f87171", fontSize: 13 }}
              >
                {error}
              </p>
            )}

            {success && (
              <p
                role="status"
                style={{ margin: 0, color: "#4ade80", fontSize: 13 }}
              >
                {success}
              </p>
            )}

            <PrimaryButton type="submit" disabled={submitting}>
              {submitting
                ? "Please wait..."
                : screen === "email-signin"
                  ? "Sign In"
                  : screen === "email-signup"
                    ? "Create Account"
                    : "Send Reset Link"}
            </PrimaryButton>

            {screen === "email-signin" && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                }}
              >
                <SecondaryButton
                  type="button"
                  onClick={() => changeScreen("password-reset")}
                  disabled={submitting}
                  style={{
                    padding: "9px 10px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: 7,
                    opacity: submitting ? 0.5 : 1,
                  }}
                >
                  <KeyRound size={16} aria-hidden="true" />
                  Reset Password
                </SecondaryButton>

                <SecondaryButton
                  type="button"
                  onClick={() => changeScreen("email-signup")}
                  disabled={submitting}
                  style={{
                    padding: "9px 10px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: 7,
                    opacity: submitting ? 0.5 : 1,
                  }}
                >
                  <UserPlus size={16} aria-hidden="true" />
                  Create Account
                </SecondaryButton>
              </div>
            )}

            {screen === "email-signup" && (
              <SecondaryButton
                type="button"
                onClick={() => changeScreen("email-signin")}
                disabled={submitting}
                style={{ opacity: submitting ? 0.5 : 1 }}
              >
                Already have an account? Sign in
              </SecondaryButton>
            )}

            {screen === "password-reset" && (
              <SecondaryButton
                type="button"
                onClick={() => changeScreen("email-signin")}
                disabled={submitting}
                style={{ opacity: submitting ? 0.5 : 1 }}
              >
                Back to Email Sign In
              </SecondaryButton>
            )}

            <button
              type="button"
              onClick={() => changeScreen("methods")}
              disabled={submitting}
              style={{
                marginTop: 2,
                background: "transparent",
                border: "none",
                color: "#4ade80",
                fontSize: 13,
                fontWeight: 600,
                fontFamily: "'Outfit', sans-serif",
                cursor: submitting ? "not-allowed" : "pointer",
                opacity: submitting ? 0.5 : 1,
                padding: "6px 8px",
              }}
            >
              ← Use a Different Sign-In Method
            </button>
          </form>
        )}

        {screen === "methods" && error && (
          <p
            role="alert"
            style={{ margin: "14px 0 0", color: "#f87171", fontSize: 13 }}
          >
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
