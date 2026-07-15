import { useState } from "react";
import { type Category, type Mod, CATEGORIES, CATEGORY_META, VERSIONS } from "../data/mods";
import { Input, Textarea, Select, FormSection, PrimaryButton, SecondaryButton } from "./FormElements";

export type NewModData = Omit<Mod, "id" | "reviews" | "baseRating" | "baseReviewCount" | "downloadCount" | "lastUpdated">;

interface SubmitModViewProps {
  onSubmit: (data: NewModData) => Promise<void>;
  onCancel: () => void;
}

export default function SubmitModView({ onSubmit, onCancel }: SubmitModViewProps) {
  const [name, setName] = useState("");
  const [author, setAuthor] = useState("");
  const [version, setVersion] = useState("");
  const [category, setCategory] = useState<Category>("Miscellaneous");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [description, setDescription] = useState("");
  const [longDescription, setLongDescription] = useState("");
  const [tags, setTags] = useState("");
  const [compat, setCompat] = useState<Record<string, boolean>>({ "v0.19.4": false, "v0.20.0": true, "v0.21.0": true });
  const [screenshots, setScreenshots] = useState(["", ""]);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  
  const MAX_TAGS = 40;
  const MAX_SCREENSHOTS = 6;

  const tagList = tags
    .split(",")
    .map(t => t.trim().toLowerCase())
    .filter(Boolean);

  const screenshotList = screenshots
    .map(s => s.trim())
    .filter(Boolean);

  const valid =
    name.trim().length > 0 &&
    author.trim().length > 0 &&
    version.trim().length > 0 &&
    downloadUrl.trim().startsWith("https://") &&
    description.trim().length >= 10 &&
    description.trim().length <= 300 &&
    longDescription.trim().length >= 10 &&
    longDescription.trim().length <= 10000 &&
    tagList.length <= MAX_TAGS &&
    screenshotList.length <= MAX_SCREENSHOTS;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const MAX_TAGS = 40;
    const MAX_SCREENSHOTS = 6;

    const cleanedTags = tags
      .split(",")
      .map(t => t.trim().toLowerCase())
      .filter(Boolean);

    const cleanedScreenshots = screenshotList
      .map(s => s.trim())
      .filter(Boolean);

    if (submitting) return;

    if (!name.trim()) {
      setError("Please enter a mod name.");
      return;
    }

    if (!author.trim()) {
      setError("Please enter the mod author.");
      return;
    }

    if (!version.trim()) {
      setError("Please enter the mod version.");
      return;
    }

    if (!downloadUrl.trim().startsWith("https://")) {
      setError("The download URL must start with https://");
      return;
    }

    if (description.trim().length < 10) {
      setError("The short description must be at least 10 characters.");
      return;
    }

    if (description.trim().length > 300) {
      setError("The short description must be 300 characters or fewer.");
      return;
    }

    if (longDescription.trim().length < 10) {
      setError("The full description must be at least 10 characters.");
      return;
    }

    if (longDescription.trim().length > 10000) {
      setError("The full description must be 10000 characters or fewer.");
      return;
    }

    if (cleanedTags.length > MAX_TAGS) {
      setError(
       `You can only add up to ${MAX_TAGS} tags. You currently have ${cleanedTags.length}.`
      );
      return;
    }

    if (cleanedScreenshots.length > MAX_SCREENSHOTS) {
      setError(`You can only add up to ${MAX_SCREENSHOTS} screenshots.`);
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await onSubmit({
        name: name.trim(),
        author: author.trim(),
        version: version.trim(),
        category,
        downloadUrl: downloadUrl.trim(),
        description: description.trim(),
        longDescription: longDescription.trim(),
        tags: cleanedTags,
        compatibility: VERSIONS.map(v => ({
          version: v,
          supported: compat[v] ?? false,
        })),
        screenshots: cleanedScreenshots,
      });

      setSubmitted(true);
    } catch (err) {
      console.error("Mod submission failed:", err);

      setError(
        "The mod could not be saved to Firebase. Check that your Firestore rules allow this submission and that your tags/screenshots/descriptions are within the allowed limits."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div style={{ maxWidth: 600, margin: "80px auto", padding: "0 24px", textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🎉</div>
        <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 26, color: "#e2e8f0", marginBottom: 8 }}>Mod Submitted!</h2>
        <p style={{ color: "#8b949e", fontSize: 14, lineHeight: 1.6, marginBottom: 28 }}>
          <strong style={{ color: "#e2e8f0" }}>{name}</strong> has been sent to the developer approval queue. It will appear in the directory after a developer approves it.
        </p>
        <PrimaryButton onClick={onCancel}>Browse All Mods →</PrimaryButton>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", padding: "32px 24px 80px" }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#4ade80", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 8 }}>
          Mod Directory
        </div>
        <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 26, fontWeight: 700, color: "#e2e8f0", margin: "0 0 8px" }}>
          Submit a Mod
        </h1>
        <p style={{ fontSize: 14, color: "#8b949e", margin: 0, lineHeight: 1.6 }}>
          Share a Hypixel Skyblock QOL mod with the community. Submissions are reviewed by developers before they go live. Please only submit mods that are safe, functional, and genuinely QOL-focused.
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 28 }}>

        {/* Mod info */}
        <FormSection title="Mod Information">
          <Input label="Mod Name *" placeholder="e.g. Farming Simulator Pro" value={name} onChange={e => setName(e.target.value)} maxLength={60} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Input label="Author / Developer *" placeholder="e.g. FarmKing99" value={author} onChange={e => setAuthor(e.target.value)} />
            <Input label="Current Version *" placeholder="e.g. 2.1.4" value={version} onChange={e => setVersion(e.target.value)} />
          </div>
          <Input
            label="Download URL *"
            type="url"
            placeholder="https://modrinth.com/mod/... or GitHub release link"
            value={downloadUrl}
            onChange={e => setDownloadUrl(e.target.value)}
          />
          <Select
            label="Category *"
            value={category}
            onChange={e => setCategory(e.target.value as Category)}
          >
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat} style={{ background: "#0d1117" }}>
                {CATEGORY_META[cat].emoji} {cat}
              </option>
            ))}
          </Select>
        </FormSection>

        {/* Version compat */}
        <FormSection title="Version Compatibility">
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: "#c9d1d9", fontFamily: "'Outfit', sans-serif" }}>
              Select all Minecraft versions this mod supports:
            </label>
            {VERSIONS.map(v => (
              <label
                key={v}
                style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", padding: "6px 0" }}
              >
                <input
                  type="checkbox"
                  checked={!!compat[v]}
                  onChange={e => setCompat(prev => ({ ...prev, [v]: e.target.checked }))}
                  style={{ width: 16, height: 16, accentColor: "#4ade80", cursor: "pointer" }}
                />
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: "#94a3b8" }}>{v}</span>
              </label>
            ))}
          </div>
        </FormSection>

        {/* Descriptions */}
        <FormSection title="Descriptions">
          <Textarea
            label="Short Description * (shown on mod cards)"
            placeholder="A one-to-two sentence summary of what the mod does and why it's useful."
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={2}
            hint={`${description.length}/200 characters`}
          />
          <Textarea
            label="Full Description * (shown on mod detail page)"
            placeholder={`Write 2-3 paragraphs covering:\n- What the mod does and its key features\n- Who it's best for\n- Any important notes about installation or compatibility with other mods`}
            value={longDescription}
            onChange={e => setLongDescription(e.target.value)}
            rows={8}
          />
        </FormSection>

        {/* Tags */}
        <FormSection title="Tags & Keywords">
          <Input
            label="Tags (comma-separated)"
            placeholder="farming, visitor solver, fortune tracker, qol, garden"
            value={tags}
            onChange={e => setTags(e.target.value)}
            hint={`${tagList.length}/${MAX_TAGS} tags — add keywords players might search for`}
          />
          {tags && (
            <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginTop: 4 }}>
              {tags.split(",").map(t => t.trim()).filter(Boolean).map((tag, i) => (
                <span
                  key={i}
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 4, padding: "2px 7px", fontSize: 11, color: "#64748b", fontFamily: "'JetBrains Mono', monospace" }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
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
                placeholder={`https://i.imgur.com/screenshot${i + 1}.png`}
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
            <button
              type="button"
              onClick={() => setScreenshots(prev => [...prev, ""])}
              style={{ background: "none", border: "none", color: "#4ade80", fontSize: 13, cursor: "pointer", padding: "2px 0", textAlign: "left", fontFamily: "'Outfit', sans-serif" }}
            >
              + Add another screenshot
            </button>
          </div>
        </FormSection>

        {/* Submit */}
        <div style={{ display: "flex", gap: 10, paddingTop: 8, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <PrimaryButton type="submit" disabled={!valid || submitting} style={{ flex: 1 }}>
            {submitting ? "Submitting..." : "Submit Mod for Review"}
          </PrimaryButton>
          <SecondaryButton type="button" onClick={onCancel}>
            Cancel
          </SecondaryButton>
        </div>

        {!valid && (
          <p style={{ fontSize: 12, color: "#64748b", margin: 0, textAlign: "center" }}>
            Fill in all required (*) fields to submit. (The description must be at least 10 characters long.)
          </p>
        )}

        {error && (
          <p style={{ fontSize: 12, color: "#f87171", margin: 0, textAlign: "center" }}>
            {error}
          </p>
        )}
      </form>
    </div>
  );
}