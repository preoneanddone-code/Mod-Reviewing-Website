import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  GithubAuthProvider,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../firebase";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isDeveloper: boolean;
  developerLoading: boolean;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithGitHub: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account",
});

const githubProvider = new GithubAuthProvider();

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDeveloper, setIsDeveloper] = useState(false);
  const [developerLoading, setDeveloperLoading] = useState(false);

  useEffect(() => {
    console.log("Starting Firebase auth listener...");

    const timeout = window.setTimeout(() => {
      console.warn("Firebase auth took too long. Continuing without a signed-in user.");
      setUser(null);
      setLoading(false);
    }, 5000);

    const unsubscribe = onAuthStateChanged(
      auth,
      currentUser => {
        console.log("Firebase auth loaded:", currentUser?.email ?? "No user");
        window.clearTimeout(timeout);
        setUser(currentUser);
        setLoading(false);
      },
      error => {
        console.error("Firebase auth listener failed:", error);
        window.clearTimeout(timeout);
        setUser(null);
        setLoading(false);
      }
    );

    return () => {
      window.clearTimeout(timeout);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setIsDeveloper(false);
      setDeveloperLoading(false);
      return;
    }

    setDeveloperLoading(true);

    const developerRef = doc(db, "developers", user.uid);

    const unsubscribe = onSnapshot(
      developerRef,
      snapshot => {
        const data = snapshot.data();
        setIsDeveloper(snapshot.exists() && data?.active === true);
        setDeveloperLoading(false);
      },
      error => {
        console.error("Error checking developer permissions:", error);
        setIsDeveloper(false);
        setDeveloperLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isDeveloper,
      developerLoading,

      signUp: async (email, password, displayName) => {
        const credential = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

        if (displayName.trim()) {
          await updateProfile(credential.user, {
            displayName: displayName.trim(),
          });
        }
      },

      signIn: async (email, password) => {
        await signInWithEmailAndPassword(auth, email, password);
      },

      signInWithGoogle: async () => {
        await signInWithPopup(auth, googleProvider);
      },

      signInWithGitHub: async () => {
        await signInWithPopup(auth, githubProvider);
      },

      resetPassword: async email => {
        await sendPasswordResetEmail(auth, email);
      },

      signOutUser: async () => {
        await signOut(auth);
      },
    }),
    [user, loading, isDeveloper, developerLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
