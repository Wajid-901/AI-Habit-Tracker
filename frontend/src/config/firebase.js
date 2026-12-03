import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

let authInstance = null;
let googleProvider = null;

function getFirebaseAuth() {
  if (!isFirebaseConfigured) {
    throw new Error(
      "Firebase is not configured. Add VITE_FIREBASE_* variables to your .env file."
    );
  }

  if (!authInstance) {
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    authInstance = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: "select_account" });
  }

  return { auth: authInstance, provider: googleProvider };
}

/**
 * Opens the Firebase Google sign-in popup and returns the Firebase ID token.
 */
export async function signInWithGoogle() {
  const { auth, provider } = getFirebaseAuth();
  const result = await signInWithPopup(auth, provider);
  return await result.user.getIdToken();
}
