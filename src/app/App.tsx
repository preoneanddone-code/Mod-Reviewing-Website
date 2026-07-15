import {
  type NavSection,
  type SubView,
  type Category,
} from "../data/mods";
import type { ReviewFormData } from "../components/SubmitReviewView";
import type { NewModData } from "../components/SubmitModView";
import NavBar from "../components/NavBar";
import HomeView from "../components/HomeView";
import BrowseView from "../components/BrowseView";
import ModDetail from "../components/ModDetail";
import SubmitReviewView from "../components/SubmitReviewView";
import SubmitModView from "../components/SubmitModView";
import DeveloperView from "../components/DeveloperView";
import { db } from "../firebase";
import { useState } from "react";
import { collection, addDoc } from "firebase/firestore";
import useMods from "../hooks/useMods";
import AuthModal from "../components/AuthModal";
import { useAuth } from "../auth/AuthContext";

export default function App() {
  const mods = useMods();
  const { user, loading: authLoading, isDeveloper, developerLoading, signOutUser } = useAuth();
  const [navSection, setNavSection] = useState<NavSection>("home");
  const [subView, setSubView] = useState<SubView | null>(null);
  const [browseFilter, setBrowseFilter] = useState<{ search: string; category: Category | null }>({ search: "", category: null });
  const [authOpen, setAuthOpen] = useState(false);

  // ── Navigation helpers ──────────────────────────────────────────
  const navigateTo = (section: NavSection) => {
    if (section === "submit-mod" && !user) {
      setAuthOpen(true);
      return;
    }

    if (section === "developer" && !isDeveloper) {
      if (!user) setAuthOpen(true);
      return;
    }

    setNavSection(section);
    setSubView(null);

    if (section !== "browse") {
      setBrowseFilter({ search: "", category: null });
    }
  };

  const viewMod = (modId: string) => {
    setSubView({ type: "mod-detail", modId });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const writeReview = (modId: string) => {
    if (!user) {
      setAuthOpen(true);
      return;
    }

    setSubView({ type: "submit-review", modId });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goBack = () => {
    if (subView?.type === "submit-review") {
      setSubView({ type: "mod-detail", modId: subView.modId });
    } else {
      setSubView(null);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goToBrowseWithCategory = (cat: Category) => {
    setBrowseFilter({ search: "", category: cat });
    setNavSection("browse");
    setSubView(null);
  };

  const goToBrowseWithSearch = (query: string) => {
    setBrowseFilter({ search: query, category: null });
    setNavSection("browse");
    setSubView(null);
  };

  // ── Data mutations ──────────────────────────────────────────────
  const handleSubmitReview = async (
    modId: string,
    data: ReviewFormData
  ) => {
    if (!user) {
      setAuthOpen(true);
      throw new Error("You must be signed in to submit a review.");
    }

    const now = new Date();

    const dateStr = now.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    const newReview = {
      ...data,
      modId,
      author: user.displayName || user.email?.split("@")[0] || "User",
      authorUid: user.uid,
      date: dateStr,
      createdAt: Date.now(),
      status: "pending",
    };

    const docRef = await addDoc(
      collection(db, "reviews"),
      newReview
    );

    console.log("Created review document:", docRef.id);

    setSubView({
      type: "mod-detail",
      modId,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleSubmitMod = async (data: NewModData) => {
    if (!user) {
      setAuthOpen(true);
      throw new Error("You must be signed in to submit a mod.");
    }

    const now = new Date();

    const dateStr = now.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    const newMod = {
      ...data,
      baseRating: 0,
      baseReviewCount: 0,
      downloadCount: "0",
      lastUpdated: dateStr,
      featured: false,
      createdAt: Date.now(),
      submittedByUid: user.uid,
      submittedByName: user.displayName || user.email?.split("@")[0] || "User",
      status: "pending",
    };

    console.log("Trying to save mod:", newMod);

    const docRef = await addDoc(collection(db, "mods"), newMod);

    console.log("Created mod document:", docRef.id);
  };

  // ── Derived state ───────────────────────────────────────────────
  const activeMod = subView ? mods.find(m => m.id === subView.modId) ?? null : null;
  const relatedMods = activeMod
    ? mods.filter(m => m.category === activeMod.category && m.id !== activeMod.id).slice(0, 3)
    : [];

  // ── Render ──────────────────────────────────────────────────────
  const renderContent = () => {
    // Subview: mod detail
    if (subView?.type === "mod-detail" && activeMod) {
      return (
        <ModDetail
          mod={activeMod}
          relatedMods={relatedMods}
          onBack={goBack}
          onWriteReview={writeReview}
          onRelatedClick={viewMod}
        />
      );
    }

    // Subview: submit review
    if (subView?.type === "submit-review" && activeMod) {
      return (
        <SubmitReviewView
          mod={activeMod}
          onSubmit={handleSubmitReview}
          onCancel={goBack}
        />
      );
    }

    // Main nav sections
    if (navSection === "home") {
      return (
        <HomeView
          mods={mods}
          onModClick={viewMod}
          onCategoryBrowse={goToBrowseWithCategory}
          onSearch={goToBrowseWithSearch}
        />
      );
    }

    if (navSection === "browse") {
      return (
        <BrowseView
          key={`${browseFilter.search}__${browseFilter.category}`}
          mods={mods}
          onModClick={viewMod}
          initialSearch={browseFilter.search}
          initialCategory={browseFilter.category}
        />
      );
    }

    if (navSection === "developer") {
      return <DeveloperView />;
    }

    if (navSection === "submit-mod") {
      return (
        <SubmitModView
          onSubmit={handleSubmitMod}
          onCancel={() => navigateTo("browse")}
        />
      );
    }
  };

  // Active nav section (hide subview indicator from nav)
  const activeNavSection = subView ? navSection : navSection;

  if (authLoading || developerLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#0d1117",
          color: "#8b949e",
          fontFamily: "'Outfit', sans-serif",
        }}
      >
        Loading...
      </div>
    );
  }

  return (
    <div
      style={{
        fontFamily: "'Outfit', 'Inter', sans-serif",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "#0d1117",
        color: "#e2e8f0",
      }}
    >
      <NavBar
        active={activeNavSection}
        onNavigate={navigateTo}
        user={user}
        isDeveloper={isDeveloper}
        onOpenAuth={() => setAuthOpen(true)}
        onSignOut={signOutUser}
      />

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />

      {/* Breadcrumb for subviews */}
      {subView && activeMod && (
        <div
          style={{
            background: "#0a0f17",
            borderBottom: "1px solid rgba(255,255,255,0.05)",
            padding: "0 24px",
            height: 34,
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontSize: 12,
            color: "#475569",
            flexShrink: 0,
          }}
        >
          <button
            onClick={() => navigateTo(navSection)}
            style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: 12, padding: 0, fontFamily: "'Outfit', sans-serif" }}
          >
            {navSection === "home" ? "Home" : "Browse Mods"}
          </button>
          <span>›</span>
          <button
            onClick={() => setSubView({ type: "mod-detail", modId: activeMod.id })}
            style={{ background: "none", border: "none", color: subView.type === "submit-review" ? "#64748b" : "#94a3b8", cursor: "pointer", fontSize: 12, padding: 0, fontFamily: "'Outfit', sans-serif" }}
          >
            {activeMod.name}
          </button>
          {subView.type === "submit-review" && (
            <>
              <span>›</span>
              <span style={{ color: "#4ade80" }}>Write Review</span>
            </>
          )}
        </div>
      )}

      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: navSection === "browse" && !subView ? "hidden" : "auto",
        }}
      >
        {renderContent()}
      </main>
    </div>
  );
}
