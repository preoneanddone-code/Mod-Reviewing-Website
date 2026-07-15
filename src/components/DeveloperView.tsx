import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  updateDoc,
  where,
  type DocumentData,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../auth/AuthContext";
import { CATEGORY_META, type Category } from "../data/mods";
import { PrimaryButton, SecondaryButton } from "./FormElements";
import StarRating from "./StarRating";

type CompatibilityItem = {
  version: string;
  supported: boolean;
};

type PendingMod = {
  id: string;
  name: string;
  author: string;
  version: string;
  category: Category;
  tags: string[];
  description: string;
  longDescription: string;
  compatibility: CompatibilityItem[];
  screenshots: string[];
  downloadUrl: string;
  submittedByName: string;
  submittedByUid: string;
  createdAt: number;
  lastUpdated: string;
  downloadCount: string;
};

type PendingReview = {
  id: string;
  modId: string;
  author: string;
  authorUid: string;
  rating: number;
  title: string;
  description: string;
  bugs: string;
  screenshots: string[];
  createdAt: number;
};

const formatDate = (value: number) => {
  if (!value) return "Unknown date";

  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const toStringArray = (value: unknown) => {
  if (!Array.isArray(value)) return [];

  return value.map(item => String(item)).filter(Boolean);
};

const toCompatibilityList = (value: unknown): CompatibilityItem[] => {
  if (!Array.isArray(value)) return [];

  return value
    .map(item => {
      const compatibilityItem = item as {
        version?: unknown;
        supported?: unknown;
      };

      return {
        version: String(compatibilityItem.version ?? ""),
        supported: Boolean(compatibilityItem.supported),
      };
    })
    .filter(item => item.version);
};

const toPendingMod = (id: string, data: DocumentData): PendingMod => {
  return {
    id,
    name: String(data.name ?? ""),
    author: String(data.author ?? ""),
    version: String(data.version ?? ""),
    category: String(data.category ?? "Miscellaneous") as Category,
    tags: toStringArray(data.tags),
    description: String(data.description ?? ""),
    longDescription: String(data.longDescription ?? ""),
    compatibility: toCompatibilityList(data.compatibility),
    screenshots: toStringArray(data.screenshots),
    downloadUrl: String(data.downloadUrl ?? ""),
    submittedByName: String(data.submittedByName ?? "Unknown user"),
    submittedByUid: String(data.submittedByUid ?? ""),
    createdAt: Number(data.createdAt ?? 0),
    lastUpdated: String(data.lastUpdated ?? ""),
    downloadCount: String(data.downloadCount ?? "0"),
  };
};

const toPendingReview = (id: string, data: DocumentData): PendingReview => {
  return {
    id,
    modId: String(data.modId ?? ""),
    author: String(data.author ?? "Anonymous"),
    authorUid: String(data.authorUid ?? ""),
    rating: Number(data.rating ?? 0),
    title: String(data.title ?? ""),
    description: String(data.description ?? ""),
    bugs: String(data.bugs ?? ""),
    screenshots: toStringArray(data.screenshots),
    createdAt: Number(data.createdAt ?? 0),
  };
};

const cardStyle: CSSProperties = {
  background: "#161b22",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 12,
  padding: 18,
  display: "flex",
  flexDirection: "column",
  gap: 12,
};

const labelStyle: CSSProperties = {
  color: "#64748b",
  fontSize: 11,
  fontFamily: "'JetBrains Mono', monospace",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
};

const sectionStyle: CSSProperties = {
  background: "#161b22",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 12,
  padding: 18,
};

export default function DeveloperView() {
  const { user, isDeveloper } = useAuth();

  const [pendingMods, setPendingMods] = useState<PendingMod[]>([]);
  const [pendingReviews, setPendingReviews] = useState<PendingReview[]>([]);

  const [selectedMod, setSelectedMod] = useState<PendingMod | null>(null);
  const [selectedReview, setSelectedReview] = useState<PendingReview | null>(null);
  const [selectedReviewMod, setSelectedReviewMod] = useState<PendingMod | null>(null);
  const [reviewPreviewLoading, setReviewPreviewLoading] = useState(false);

  const [workingId, setWorkingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isDeveloper) return;

    const pendingModsQuery = query(
      collection(db, "mods"),
      where("status", "==", "pending")
    );

    const unsubscribe = onSnapshot(
      pendingModsQuery,
      snapshot => {
        const nextMods = snapshot.docs.map(docSnap =>
          toPendingMod(docSnap.id, docSnap.data())
        );

        setPendingMods(nextMods.sort((a, b) => b.createdAt - a.createdAt));
      },
      err => {
        console.error("Error loading pending mods:", err);
        setError(
          "Could not load pending mods. Check Firestore Rules and developer permissions."
        );
      }
    );

    return unsubscribe;
  }, [isDeveloper]);

  useEffect(() => {
    if (!isDeveloper) return;

    const pendingReviewsQuery = query(
      collection(db, "reviews"),
      where("status", "==", "pending")
    );

    const unsubscribe = onSnapshot(
      pendingReviewsQuery,
      snapshot => {
        const nextReviews = snapshot.docs.map(docSnap =>
          toPendingReview(docSnap.id, docSnap.data())
        );

        setPendingReviews(nextReviews.sort((a, b) => b.createdAt - a.createdAt));
      },
      err => {
        console.error("Error loading pending reviews:", err);
        setError(
          "Could not load pending reviews. Check Firestore Rules and developer permissions."
        );
      }
    );

    return unsubscribe;
  }, [isDeveloper]);

  const moderate = async (
    collectionName: "mods" | "reviews",
    id: string,
    status: "approved" | "rejected"
  ) => {
    if (!user || !isDeveloper) return false;

    setWorkingId(`${collectionName}:${id}`);
    setError("");

    try {
      await updateDoc(doc(db, collectionName, id), {
        status,
        moderatedAt: Date.now(),
        moderatedByUid: user.uid,
      });

      return true;
    } catch (err) {
      console.error(`Error setting ${collectionName}/${id} to ${status}:`, err);
      setError(
        "Moderation failed. Check your Firestore Rules and developer document."
      );
      return false;
    } finally {
      setWorkingId(null);
    }
  };

  const openReviewPreview = async (review: PendingReview) => {
    setSelectedReview(review);
    setSelectedReviewMod(null);
    setReviewPreviewLoading(true);
    setError("");

    try {
      const modSnap = await getDoc(doc(db, "mods", review.modId));

      if (!modSnap.exists()) {
        setError("Could not find the mod that this review belongs to.");
        return;
      }

      setSelectedReviewMod(toPendingMod(modSnap.id, modSnap.data()));
    } catch (err) {
      console.error("Error loading mod for review preview:", err);
      setError("Could not load the mod for this review. Check Firestore Rules.");
    } finally {
      setReviewPreviewLoading(false);
    }
  };

  if (!isDeveloper) {
    return (
      <div
        style={{
          maxWidth: 700,
          margin: "60px auto",
          padding: "0 24px",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 46, marginBottom: 14 }}>🔒</div>

        <h1
          style={{
            fontFamily: "'Outfit', sans-serif",
            color: "#e2e8f0",
            marginBottom: 8,
          }}
        >
          Developer Access Required
        </h1>

        <p style={{ color: "#8b949e", lineHeight: 1.6 }}>
          This page is only available to approved website developers.
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: 1100,
        margin: "0 auto",
        padding: "32px 24px 80px",
        width: "100%",
      }}
    >
      <div style={{ marginBottom: 28 }}>
        <div style={{ ...labelStyle, color: "#4ade80", marginBottom: 8 }}>
          Developer Tools
        </div>

        <h1
          style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: 28,
            color: "#e2e8f0",
            margin: "0 0 8px",
          }}
        >
          Approval Queue
        </h1>

        <p style={{ color: "#8b949e", fontSize: 14, margin: 0, lineHeight: 1.6 }}>
          Approve safe submissions to make them public, or reject content that
          should not appear on the site.
        </p>
      </div>

      {error && (
        <div
          style={{
            background: "rgba(248,113,113,0.1)",
            border: "1px solid rgba(248,113,113,0.25)",
            color: "#f87171",
            borderRadius: 10,
            padding: 12,
            marginBottom: 20,
            fontSize: 13,
          }}
        >
          {error}
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 22,
        }}
      >
        <section>
          <h2
            style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: 20,
              color: "#e2e8f0",
              marginBottom: 14,
            }}
          >
            Pending Mods ({pendingMods.length})
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {pendingMods.length === 0 && (
              <div style={cardStyle}>
                <p style={{ color: "#8b949e", margin: 0 }}>
                  No mods are waiting for approval.
                </p>
              </div>
            )}

            {pendingMods.map(mod => {
              const id = `mods:${mod.id}`;
              const busy = workingId === id;

              return (
                <article key={mod.id} style={cardStyle}>
                  <div>
                    <div style={labelStyle}>
                      {mod.category} • {formatDate(mod.createdAt)}
                    </div>

                    <h3
                      style={{
                        color: "#e2e8f0",
                        fontSize: 18,
                        margin: "6px 0 4px",
                        fontFamily: "'Outfit', sans-serif",
                      }}
                    >
                      {mod.name}
                    </h3>

                    <p style={{ color: "#64748b", fontSize: 12, margin: 0 }}>
                      by {mod.author} • submitted by {mod.submittedByName}
                    </p>
                  </div>

                  <p
                    style={{
                      color: "#cbd5e1",
                      fontSize: 13,
                      lineHeight: 1.55,
                      margin: 0,
                    }}
                  >
                    {mod.description}
                  </p>

                  <div>
                    <div style={labelStyle}>Download URL</div>

                    <a
                      href={mod.downloadUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        color: "#4ade80",
                        fontSize: 12,
                        wordBreak: "break-all",
                      }}
                    >
                      {mod.downloadUrl}
                    </a>
                  </div>

                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <SecondaryButton
                      type="button"
                      onClick={() => setSelectedMod(mod)}
                    >
                      Preview Full Mod Page
                    </SecondaryButton>

                    <PrimaryButton
                      type="button"
                      disabled={busy}
                      onClick={() => moderate("mods", mod.id, "approved")}
                    >
                      Approve
                    </PrimaryButton>

                    <SecondaryButton
                      type="button"
                      disabled={busy}
                      onClick={() => moderate("mods", mod.id, "rejected")}
                    >
                      Reject
                    </SecondaryButton>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section>
          <h2
            style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: 20,
              color: "#e2e8f0",
              marginBottom: 14,
            }}
          >
            Pending Reviews ({pendingReviews.length})
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {pendingReviews.length === 0 && (
              <div style={cardStyle}>
                <p style={{ color: "#8b949e", margin: 0 }}>
                  No reviews are waiting for approval.
                </p>
              </div>
            )}

            {pendingReviews.map(review => {
              const id = `reviews:${review.id}`;
              const busy = workingId === id;

              return (
                <article key={review.id} style={cardStyle}>
                  <div>
                    <div style={labelStyle}>
                      Rating {review.rating}/5 • {formatDate(review.createdAt)}
                    </div>

                    <h3
                      style={{
                        color: "#e2e8f0",
                        fontSize: 18,
                        margin: "6px 0 4px",
                        fontFamily: "'Outfit', sans-serif",
                      }}
                    >
                      {review.title}
                    </h3>

                    <p style={{ color: "#64748b", fontSize: 12, margin: 0 }}>
                      by {review.author} • mod ID: {review.modId}
                    </p>
                  </div>

                  <StarRating value={review.rating} size={14} />

                  <p
                    style={{
                      color: "#cbd5e1",
                      fontSize: 13,
                      lineHeight: 1.55,
                      margin: 0,
                    }}
                  >
                    {review.description}
                  </p>

                  {review.bugs && (
                    <div>
                      <div style={labelStyle}>Bugs mentioned</div>

                      <p
                        style={{
                          color: "#94a3b8",
                          fontSize: 12,
                          margin: "4px 0 0",
                          lineHeight: 1.5,
                        }}
                      >
                        {review.bugs}
                      </p>
                    </div>
                  )}

                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <SecondaryButton
                      type="button"
                      onClick={() => openReviewPreview(review)}
                    >
                      Preview Review + Mod
                    </SecondaryButton>

                    <PrimaryButton
                      type="button"
                      disabled={busy}
                      onClick={() => moderate("reviews", review.id, "approved")}
                    >
                      Approve
                    </PrimaryButton>

                    <SecondaryButton
                      type="button"
                      disabled={busy}
                      onClick={() => moderate("reviews", review.id, "rejected")}
                    >
                      Reject
                    </SecondaryButton>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      {selectedMod && (
        <PendingModPreviewModal
          mod={selectedMod}
          busy={workingId === `mods:${selectedMod.id}`}
          onClose={() => setSelectedMod(null)}
          onApprove={async () => {
            const ok = await moderate("mods", selectedMod.id, "approved");
            if (ok) setSelectedMod(null);
          }}
          onReject={async () => {
            const ok = await moderate("mods", selectedMod.id, "rejected");
            if (ok) setSelectedMod(null);
          }}
        />
      )}

      {selectedReview && (
        <PendingReviewPreviewModal
          review={selectedReview}
          mod={selectedReviewMod}
          loadingMod={reviewPreviewLoading}
          busy={workingId === `reviews:${selectedReview.id}`}
          onClose={() => {
            setSelectedReview(null);
            setSelectedReviewMod(null);
          }}
          onApprove={async () => {
            const ok = await moderate("reviews", selectedReview.id, "approved");

            if (ok) {
              setSelectedReview(null);
              setSelectedReviewMod(null);
            }
          }}
          onReject={async () => {
            const ok = await moderate("reviews", selectedReview.id, "rejected");

            if (ok) {
              setSelectedReview(null);
              setSelectedReviewMod(null);
            }
          }}
        />
      )}
    </div>
  );
}

function PendingModPreviewModal({
  mod,
  busy,
  onClose,
  onApprove,
  onReject,
}: {
  mod: PendingMod;
  busy: boolean;
  onClose: () => void;
  onApprove: () => Promise<void>;
  onReject: () => Promise<void>;
}) {
  return (
    <BaseModal
      title="Pending Mod Preview"
      subtitle={`Submitted by ${mod.submittedByName} • ${formatDate(mod.createdAt)}`}
      onClose={onClose}
      footer={
        <>
          <SecondaryButton type="button" onClick={onClose}>
            Close
          </SecondaryButton>

          <SecondaryButton type="button" disabled={busy} onClick={onReject}>
            Reject Mod
          </SecondaryButton>

          <PrimaryButton type="button" disabled={busy} onClick={onApprove}>
            Approve Mod
          </PrimaryButton>
        </>
      }
    >
      <ModPreviewContent mod={mod} />
    </BaseModal>
  );
}

function PendingReviewPreviewModal({
  review,
  mod,
  loadingMod,
  busy,
  onClose,
  onApprove,
  onReject,
}: {
  review: PendingReview;
  mod: PendingMod | null;
  loadingMod: boolean;
  busy: boolean;
  onClose: () => void;
  onApprove: () => Promise<void>;
  onReject: () => Promise<void>;
}) {
  return (
    <BaseModal
      title="Pending Review Preview"
      subtitle={`Review submitted by ${review.author} • ${formatDate(review.createdAt)}`}
      onClose={onClose}
      maxWidth={1180}
      footer={
        <>
          <SecondaryButton type="button" onClick={onClose}>
            Close
          </SecondaryButton>

          <SecondaryButton type="button" disabled={busy} onClick={onReject}>
            Reject Review
          </SecondaryButton>

          <PrimaryButton type="button" disabled={busy} onClick={onApprove}>
            Approve Review
          </PrimaryButton>
        </>
      }
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 0.9fr) minmax(0, 1.1fr)",
          gap: 20,
          alignItems: "start",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <PreviewSection title="Submitted Review">
            <div style={{ marginBottom: 12 }}>
              <div style={labelStyle}>Rating</div>

              <div style={{ marginTop: 6 }}>
                <StarRating value={review.rating} size={18} />
              </div>
            </div>

            <h3
              style={{
                margin: "0 0 10px",
                color: "#e2e8f0",
                fontFamily: "'Outfit', sans-serif",
                fontSize: 20,
              }}
            >
              {review.title}
            </h3>

            <p
              style={{
                color: "#cbd5e1",
                fontSize: 14,
                lineHeight: 1.7,
                margin: 0,
                whiteSpace: "pre-wrap",
              }}
            >
              {review.description}
            </p>
          </PreviewSection>

          <PreviewSection title="Review Details">
            <InfoRow label="Review ID" value={review.id} />
            <InfoRow label="Mod ID" value={review.modId} />
            <InfoRow label="Reviewer" value={review.author} />
            <InfoRow label="Reviewer UID" value={review.authorUid} />
            <InfoRow label="Submitted" value={formatDate(review.createdAt)} />
          </PreviewSection>

          <PreviewSection title="Bugs Mentioned">
            {review.bugs ? (
              <p
                style={{
                  color: "#94a3b8",
                  fontSize: 13,
                  margin: 0,
                  lineHeight: 1.6,
                  whiteSpace: "pre-wrap",
                }}
              >
                {review.bugs}
              </p>
            ) : (
              <p style={{ color: "#64748b", fontSize: 13, margin: 0 }}>
                No bugs were mentioned.
              </p>
            )}
          </PreviewSection>

          <ScreenshotGrid
            title={`Review Screenshots (${review.screenshots.length})`}
            screenshots={review.screenshots}
            labelPrefix="Review Screenshot"
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {loadingMod && (
            <PreviewSection title="Mod Being Reviewed">
              <p style={{ color: "#8b949e", margin: 0 }}>
                Loading related mod...
              </p>
            </PreviewSection>
          )}

          {!loadingMod && !mod && (
            <PreviewSection title="Mod Being Reviewed">
              <p style={{ color: "#f87171", margin: 0 }}>
                This review points to a mod that could not be found.
              </p>
            </PreviewSection>
          )}

          {!loadingMod && mod && <ModPreviewContent mod={mod} compact />}
        </div>
      </div>
    </BaseModal>
  );
}

function BaseModal({
  title,
  subtitle,
  children,
  footer,
  onClose,
  maxWidth = 1000,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
  onClose: () => void;
  maxWidth?: number;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      onMouseDown={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "rgba(0,0,0,0.78)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "32px 18px",
        overflowY: "auto",
      }}
    >
      <div
        onMouseDown={e => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth,
          background: "#0d1117",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 16,
          boxShadow: "0 24px 90px rgba(0,0,0,0.55)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            background: "#161b22",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            padding: 20,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 16,
          }}
        >
          <div>
            <div style={{ ...labelStyle, color: "#4ade80", marginBottom: 8 }}>
              Developer Review
            </div>

            <h2
              style={{
                margin: 0,
                color: "#e2e8f0",
                fontFamily: "'Outfit', sans-serif",
                fontSize: 26,
                lineHeight: 1.2,
              }}
            >
              {title}
            </h2>

            <p style={{ color: "#64748b", margin: "6px 0 0", fontSize: 13 }}>
              {subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#94a3b8",
              width: 36,
              height: 36,
              borderRadius: 8,
              cursor: "pointer",
              fontSize: 20,
              flexShrink: 0,
            }}
          >
            ×
          </button>
        </div>

        <div style={{ padding: 22 }}>{children}</div>

        <div
          style={{
            background: "#161b22",
            borderTop: "1px solid rgba(255,255,255,0.08)",
            padding: 18,
            display: "flex",
            justifyContent: "flex-end",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          {footer}
        </div>
      </div>
    </div>
  );
}

function ModPreviewContent({
  mod,
  compact = false,
}: {
  mod: PendingMod;
  compact?: boolean;
}) {
  const meta = CATEGORY_META[mod.category] ?? CATEGORY_META["Miscellaneous"];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div
        style={{
          background: "#161b22",
          border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: 12,
          padding: compact ? 18 : 22,
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 18,
            alignItems: "flex-start",
            flexWrap: "wrap",
          }}
        >
          <div
            style={{
              width: compact ? 58 : 72,
              height: compact ? 58 : 72,
              borderRadius: 14,
              background: meta.bg,
              border: `1px solid ${meta.border}`,
              display: "grid",
              placeItems: "center",
              fontSize: compact ? 28 : 34,
              flexShrink: 0,
            }}
          >
            {meta.emoji}
          </div>

          <div style={{ flex: 1, minWidth: 220 }}>
            <div
              style={{
                display: "flex",
                gap: 8,
                alignItems: "center",
                marginBottom: 8,
                flexWrap: "wrap",
              }}
            >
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

            <h1
              style={{
                fontFamily: "'Outfit', sans-serif",
                fontSize: compact ? 22 : 26,
                fontWeight: 700,
                color: "#e2e8f0",
                margin: "0 0 4px",
                lineHeight: 1.2,
              }}
            >
              {mod.name}
            </h1>

            <div style={{ fontSize: 14, color: "#64748b", marginBottom: 12 }}>
              by <span style={{ color: "#94a3b8" }}>{mod.author}</span>
            </div>

            <p
              style={{
                color: "#cbd5e1",
                fontSize: 14,
                lineHeight: 1.6,
                margin: 0,
              }}
            >
              {mod.description}
            </p>
          </div>

          {!compact && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 10,
                alignItems: "flex-end",
              }}
            >
              <a
                href={mod.downloadUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  background: "#4ade80",
                  color: "#052e10",
                  borderRadius: 8,
                  padding: "11px 22px",
                  fontSize: 14,
                  fontWeight: 700,
                  fontFamily: "'Outfit', sans-serif",
                  textDecoration: "none",
                  display: "inline-block",
                }}
              >
                Open Download Link ↗
              </a>

              <div style={{ fontSize: 12, color: "#475569", textAlign: "right" }}>
                Updated {mod.lastUpdated || "Unknown"}
              </div>
            </div>
          )}
        </div>

        {compact && (
          <div style={{ marginTop: 14 }}>
            <a
              href={mod.downloadUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                color: "#4ade80",
                fontSize: 12,
                wordBreak: "break-all",
              }}
            >
              Open Download Link ↗
            </a>
          </div>
        )}

        {mod.tags.length > 0 && (
          <div
            style={{
              display: "flex",
              gap: 6,
              flexWrap: "wrap",
              marginTop: 18,
              paddingTop: 16,
              borderTop: "1px solid rgba(255,255,255,0.05)",
            }}
          >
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
        )}
      </div>

      <PreviewSection title="Full Description">
        {mod.longDescription ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {mod.longDescription.split("\n\n").map((paragraph, index) => (
              <p
                key={index}
                style={{
                  margin: 0,
                  fontSize: 14,
                  color: "#94a3b8",
                  lineHeight: 1.7,
                  whiteSpace: "pre-wrap",
                }}
              >
                {paragraph}
              </p>
            ))}
          </div>
        ) : (
          <p style={{ color: "#64748b", fontSize: 13, margin: 0 }}>
            No full description was submitted.
          </p>
        )}
      </PreviewSection>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: compact
            ? "1fr"
            : "minmax(0, 1fr) minmax(220px, 280px)",
          gap: 18,
          alignItems: "start",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <ScreenshotGrid
            title={`Mod Screenshots (${mod.screenshots.length})`}
            screenshots={mod.screenshots}
            labelPrefix="Mod Screenshot"
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <PreviewSection title="Submission Info">
            <InfoRow label="Mod ID" value={mod.id} />
            <InfoRow label="Submitted By" value={mod.submittedByName} />
            <InfoRow label="Submitter UID" value={mod.submittedByUid} />
            <InfoRow label="Submitted" value={formatDate(mod.createdAt)} />
          </PreviewSection>

          <PreviewSection title="Mod Info">
            <InfoRow label="Author" value={mod.author} />
            <InfoRow label="Minecraft Version" value={mod.version} />
            <InfoRow label="Category" value={mod.category} />
            <InfoRow label="Downloads" value={mod.downloadCount} />
            <InfoRow label="Last Updated" value={mod.lastUpdated} />
          </PreviewSection>

          <PreviewSection title="Compatibility">
            {mod.compatibility.length === 0 ? (
              <p style={{ color: "#64748b", fontSize: 13, margin: 0 }}>
                No compatibility data submitted.
              </p>
            ) : (
              mod.compatibility.map(({ version, supported }) => (
                <div
                  key={version}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "7px 0",
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                  }}
                >
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: supported ? "#4ade80" : "#f87171",
                      flexShrink: 0,
                    }}
                  />

                  <span
                    style={{
                      fontSize: 12,
                      fontFamily: "'JetBrains Mono', monospace",
                      color: "#94a3b8",
                      flex: 1,
                    }}
                  >
                    {version}
                  </span>

                  <span
                    style={{
                      fontSize: 11,
                      color: supported ? "#4ade80" : "#f87171",
                    }}
                  >
                    {supported ? "✓ Supported" : "✗ Unsupported"}
                  </span>
                </div>
              ))
            )}
          </PreviewSection>
        </div>
      </div>
    </div>
  );
}

function PreviewSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div style={sectionStyle}>
      <h2
        style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: 16,
          fontWeight: 600,
          color: "#e2e8f0",
          margin: "0 0 16px",
          paddingBottom: 12,
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        {title}
      </h2>

      {children}
    </div>
  );
}

function ScreenshotGrid({
  title,
  screenshots,
  labelPrefix,
}: {
  title: string;
  screenshots: string[];
  labelPrefix: string;
}) {
  return (
    <PreviewSection title={title}>
      {screenshots.length === 0 ? (
        <p style={{ color: "#64748b", fontSize: 13, margin: 0 }}>
          No screenshots were submitted.
        </p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: 10,
          }}
        >
          {screenshots.map((url, index) => (
            <a
              key={`${url}-${index}`}
              href={url}
              target="_blank"
              rel="noreferrer"
              style={{
                display: "block",
                textDecoration: "none",
                color: "#4ade80",
                fontSize: 12,
              }}
            >
              <div
                style={{
                  background: "#0d1117",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 10,
                  overflow: "hidden",
                  marginBottom: 6,
                }}
              >
                <img
                  src={url}
                  alt={`${labelPrefix} ${index + 1}`}
                  style={{
                    width: "100%",
                    height: 120,
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              </div>

              {labelPrefix} {index + 1} ↗
            </a>
          ))}
        </div>
      )}
    </PreviewSection>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: 12,
        padding: "7px 0",
        borderBottom: "1px solid rgba(255,255,255,0.04)",
      }}
    >
      <span style={{ fontSize: 12, color: "#64748b", flexShrink: 0 }}>
        {label}
      </span>

      <span
        style={{
          fontSize: 12,
          color: "#c9d1d9",
          fontFamily: "'JetBrains Mono', monospace",
          textAlign: "right",
          wordBreak: "break-word",
        }}
      >
        {value || "—"}
      </span>
    </div>
  );
}