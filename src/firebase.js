import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

function isFirebaseConfigValid() {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.projectId &&
      firebaseConfig.appId
  );
}

export const isFirebaseConfigured = isFirebaseConfigValid();

let _app = null;
let _auth = null;
let _db = null;

if (isFirebaseConfigured) {
  _app = initializeApp(firebaseConfig);
  _auth = getAuth(_app);
  _db = getFirestore(_app);
}

export const app = _app;
export const auth = _auth;
export const db = _db;

export const analytics =
  typeof window !== "undefined" && _app && firebaseConfig.measurementId
    ? getAnalytics(_app)
    : null;

if (typeof window !== "undefined" && !isFirebaseConfigured && process.env.NODE_ENV === "development") {
  console.warn(
    "[firebase] Missing NEXT_PUBLIC_FIREBASE_* env vars. Copy .env.example to .env.local and add your Firebase web app config."
  );
}
