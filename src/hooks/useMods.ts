import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { type Mod, type Review, type Category } from "../data/mods";

type FirestoreReview = Review & {
  modId: string;
  createdAt: number;
};

const formatDate = (value: unknown): string => {
  if (typeof value === "string") return value;

  if (typeof value === "number") {
    return new Date(value).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof (value as { toDate: () => Date }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  return "";
};

const normalizeStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  return value.filter(Boolean).map(String);
};

const normalizeBugs = (value: unknown): string => {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.filter(Boolean).map(String).join(", ");
  return "";
};

export default function useMods(): Mod[] {
  const [mods, setMods] = useState<Mod[]>([]);
  const [reviews, setReviews] = useState<FirestoreReview[]>([]);

  useEffect(() => {
    const approvedModsQuery = query(
      collection(db, "mods"),
      where("status", "==", "approved")
    );

    const unsubscribe = onSnapshot(
      approvedModsQuery,
      (snapshot) => {
        const modData = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();

          const mod: Mod = {
            id: docSnap.id,
            name: String(data.name ?? ""),
            author: String(data.author ?? ""),
            version: String(data.version ?? ""),
            category: String(data.category ?? "Miscellaneous") as Category,
            tags: normalizeStringArray(data.tags),
            description: String(data.description ?? ""),
            longDescription: String(data.longDescription ?? data.description ?? ""),
            baseRating: Number(data.baseRating ?? 0),
            baseReviewCount: Number(data.baseReviewCount ?? 0),
            downloadCount: String(data.downloadCount ?? "0"),
            lastUpdated: String(data.lastUpdated ?? ""),
            compatibility: Array.isArray(data.compatibility) ? data.compatibility : [],
            reviews: [],
            featured: Boolean(data.featured ?? false),
            downloadUrl: String(data.downloadUrl ?? "#"),
            screenshots: normalizeStringArray(data.screenshots),
          };

          return mod;
        });

        setMods(modData);
      },
      (error) => {
        console.error("Error loading approved mods:", error);
      }
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    const approvedReviewsQuery = query(
      collection(db, "reviews"),
      where("status", "==", "approved")
    );

    const unsubscribe = onSnapshot(
      approvedReviewsQuery,
      (snapshot) => {
        const reviewData = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();

          const review: FirestoreReview = {
            id: docSnap.id,
            modId: String(data.modId ?? ""),
            author: String(data.author ?? "Anonymous"),
            date: formatDate(data.date),
            rating: Number(data.rating ?? 0),
            title: String(data.title ?? ""),
            description: String(data.description ?? ""),
            screenshots: normalizeStringArray(data.screenshots),
            bugs: normalizeBugs(data.bugs),
            createdAt: Number(data.createdAt ?? 0),
          };

          return review;
        });

        setReviews(reviewData);
      },
      (error) => {
        console.error("Error loading approved reviews:", error);
      }
    );

    return unsubscribe;
  }, []);

  const modsWithReviews = useMemo(() => {
    return mods.map((mod) => ({
      ...mod,
      reviews: reviews
        .filter((review) => review.modId === mod.id)
        .sort((a, b) => b.createdAt - a.createdAt),
    }));
  }, [mods, reviews]);

  return modsWithReviews;
}
