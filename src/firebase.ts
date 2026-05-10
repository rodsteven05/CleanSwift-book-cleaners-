import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, setPersistence, browserSessionPersistence, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCszgfbvaWr2R2x5zl2iInW6yC8ryEUcbc",
  authDomain: "clean-swift-6111e.firebaseapp.com",
  projectId: "clean-swift-6111e",
  storageBucket: "clean-swift-6111e.firebasestorage.app",
  messagingSenderId: "395839422217",
  appId: "1:395839422217:web:dad9102b5aafc70ceeddd8",
  measurementId: "G-9PK9946L99",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account",
});

void setPersistence(auth, browserSessionPersistence).catch(() => undefined);

export const analytics = getAnalytics(app);
