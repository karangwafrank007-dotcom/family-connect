import { initializeApp, getApps } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { getAuth, signInAnonymously, onAuthStateChanged, User } from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  getFirestore,
  Firestore,
} from 'firebase/firestore';

// Your web app's Firebase configuration
export const firebaseConfig = {
  apiKey: 'AIzaSyCAZT8SuMpBlqFQdCDMjwKfIADVyHWq9Xs',
  authDomain: 'family-connect-cfada.firebaseapp.com',
  projectId: 'family-connect-cfada',
  storageBucket: 'family-connect-cfada.firebasestorage.app',
  messagingSenderId: '882798063062',
  appId: '1:882798063062:web:211f3bed102ffc750c8877',
  measurementId: 'G-BDXHSNTFD4',
};

export const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);

// Safe Analytics initialization (only in supported browsers)
export const analyticsPromise = isSupported()
  .then((supported) => (supported ? getAnalytics(app) : null))
  .catch(() => null);

// Offline-first Firestore with IndexedDB persistence (multi-tab safe)
let firestoreInstance: Firestore;
try {
  firestoreInstance = initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager(),
    }),
  });
} catch {
  firestoreInstance = getFirestore(app);
}

export const db: Firestore = firestoreInstance;
export const auth = getAuth(app);

/**
 * Ensures there is an authenticated Firebase user (Anonymous Auth) so
 * Firestore security rules can require `request.auth != null`.
 * Returns null gracefully if offline before first sign-in or if Anonymous Auth
 * is not enabled yet in Firebase Console.
 */
export function ensureAnonymousAuth(): Promise<User | null> {
  return new Promise((resolve) => {
    if (auth.currentUser) {
      resolve(auth.currentUser);
      return;
    }

    const timeout = setTimeout(() => resolve(auth.currentUser), 6000);
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        clearTimeout(timeout);
        unsubscribe();
        resolve(user);
        return;
      }
      try {
        const cred = await signInAnonymously(auth);
        clearTimeout(timeout);
        unsubscribe();
        resolve(cred.user);
      } catch (err) {
        console.warn('[Firebase Auth] Anonymous sign-in unavailable:', err);
        clearTimeout(timeout);
        unsubscribe();
        resolve(null);
      }
    });
  });
}
