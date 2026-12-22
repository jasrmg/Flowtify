import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { clientConfig } from "./publicConfig";

let firebaseApp;
let authInstance;

function app() {
  if (firebaseApp) return firebaseApp;

  const existing = getApps()[0];
  if (existing) {
    firebaseApp = existing;
    return firebaseApp;
  }

  const config = clientConfig().firebase;
  if (!config?.apiKey || !config?.projectId) return null;

  firebaseApp = initializeApp(config);
  return firebaseApp;
}

export function getDb() {
  const firebase = app();
  if (!firebase) {
    throw new Error("Firebase is not configured");
  }
  return getFirestore(firebase);
}

export function currentAuth() {
  return authInstance;
}

export async function ensureAuth() {
  if (authInstance) return authInstance;
  if (typeof window === "undefined") return null;

  const firebase = app();
  if (!firebase) return null;

  const { getAuth } = await import("firebase/auth");
  authInstance = getAuth(firebase);
  return authInstance;
}
