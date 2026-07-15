import { useState } from "react";
import { type Mod, type Review } from "../data/mods";
import { Input, Textarea, FormSection, PrimaryButton, SecondaryButton } from "./FormElements";
import StarRating from "./StarRating";
import ModIcon from "./ModIcon";

export interface ReviewFormData {
  rating: number;
  title: string;
  description: string;
  screenshots: string[];
  bugs: string;
}

interface SubmitReviewViewProps {
  mod: Mod;
  onSubmit: (modId: string, data: ReviewFormData) => void;
  onCancel: () => void;
}

export default function SubmitReviewView({ mod, onSubmit, onCancel }: SubmitReviewViewProps) {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [screenshots, setScreenshots] = useState(["", "", ""]);
  const [bugs, setBugs] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const valid = rating > 0 && title.trim().length > 0 && description.trim().length > 10;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    onSubmit(mod.id, {
      rating,
      title: title.trim(),
      description: description.trim(),
      screenshots: screenshots.filter(s => s.trim().length > 0),
      bugs: bugs.trim(),
    });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div style={{ maxWidth: 600, margin: "60px auto", padding: "0 24px", textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
        <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 24, color: "#e2e8f0", marginBottom: 8 }}>Review Submitted!</h2>
        <p style={{ color: "#8b949e", fontSize: 14, marginBottom: 24 }}>Thanks for helping the community. Your review for <strong style={{ color: "#e2e8f0" }}>{mod.name}</strong> was sent to the developer approval queue.</p>
        <PrimaryButton onClick={onCancel}>← Back to Mod</PrimaryButton>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: "32px 24px 60px" }}>
      {/* Header */}
      <button
        onClick={onCancel}
        style={{ background: "none", border: "none", color: "#8b949e", cursor: "pointer", fontSize: 13, padding: "0 0 20px", display: "flex", alignItems: "center", gap: 6, fontFamily: "'Outfit', sans-serif" }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = "#4ade80"; }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = "#8b949e"; }}
      >
        ← Back to Mod
      </button>

      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 28, padding: "16px 18px", background: "#161b22", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10 }}>
        <ModIcon mod={mod} size={44} radius={8} />
        <div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#4ade80", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 3 }}>
            Writing a Review For
          </div>
          <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 18, fontWeight: 600, color: "#e2e8f0" }}>{mod.name}</div>
          <div style={{ fontSize: 12, color: "#64748b" }}>by {mod.author}</div>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 28 }}>

        {/* Rating */}
        <FormSection title="Your Rating">
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <StarRating value={rating} onChange={setRating} size={32} />
            {rating === 0 && (
              <span style={{ fontSize: 12, color: "#64748b", fontStyle: "italic" }}>Click a star to rate this mod *</span>
            )}
            {rating > 0 && (
              <span style={{ fontSize: 13, color: "#94a3b8" }}>
                {["", "Poor", "Fair", "Good", "Great", "Outstanding"][rating]} — {rating}/5
              </span>
            )}
          </div>
        </FormSection>

        {/* Core review */}
        <FormSection title="Your Review">
          <Input
            label="Review Title *"
            placeholder="Summarize your experience in a few words..."
            value={title}
            onChange={e => setTitle(e.target.value)}
            maxLength={100}
          />
          <Textarea
            label="Full Review *"
            placeholder="Share the details — what did you like, what could be improved? Minimum 10 characters."
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={5}
            hint={`${description.length} characters`}
          />
        </FormSection>

        {/* Screenshots */}
        <FormSection title="Screenshots (optional)">
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: "#c9d1d9", fontFamily: "'Outfit', sans-serif" }}>
              Screenshot URLs
            </label>
            {screenshots.map((url, i) => (
              <input
                key={i}
                type="url"
                value={url}
                onChange={e => {
                  const next = [...screenshots];
                  next[i] = e.target.value;
                  setScreenshots(next);
                }}
                placeholder={`https://i.imgur.com/example${i + 1}.png`}
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 6,
                  color: "#e2e8f0",
                  padding: "9px 12px",
                  fontSize: 14,
                  fontFamily: "'JetBrains Mono', monospace",
                  outline: "none",
                  boxSizing: "border-box",
                }}
                onFocus={e => { e.target.style.borderColor = "#4ade80"; }}
                onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
              />
            ))}
            <span style={{ fontSize: 12, color: "#64748b" }}>Paste direct image links (Imgur, Discord CDN, etc.)</span>
          </div>
        </FormSection>

        {/* Bug report */}
        <FormSection title="Bug Report (optional)">
          <Textarea
            label="Describe any bugs you encountered"
            placeholder="e.g. The fortune overlay disappears when switching to a different island. Occurs consistently on v0.21.0."
            value={bugs}
            onChange={e => setBugs(e.target.value)}
            rows={3}
            hint="Include your game version and steps to reproduce if possible"
          />
        </FormSection>

        {/* Submit */}
        <div style={{ display: "flex", gap: 10, paddingTop: 8 }}>
          <PrimaryButton type="submit" disabled={!valid} style={{ flex: 1 }}>
            Submit Review
          </PrimaryButton>
          <SecondaryButton type="button" onClick={onCancel}>
            Cancel
          </SecondaryButton>
        </div>

        {!valid && rating > 0 && (
          <p style={{ fontSize: 12, color: "#f59e0b", margin: 0, textAlign: "center" }}>
            Please fill in all required fields (*) to submit your review.
          </p>
        )}
      </form>
    </div>
  );
}
