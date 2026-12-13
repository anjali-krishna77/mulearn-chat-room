import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '../config/firebase';

const AUTH_ERROR_MESSAGES = {
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/weak-password': 'Password must be at least 6 characters long.',
  'auth/user-not-found': 'No account found with this email.',
  'auth/wrong-password': 'Incorrect password. Please try again.',
  'auth/invalid-credential': 'Invalid email or password.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/popup-closed-by-user': 'Google sign-in popup was closed before completing.',
  'auth/network-request-failed': 'Network error. Check your internet connection.',
  'auth/operation-not-allowed': 'This sign-in method is not enabled in your Firebase project.',
};

function assertFirebaseAuth() {
  if (!isFirebaseConfigured || !auth) {
    throw new Error(
      'Firebase is not configured. Copy .env.example to .env and add your Firebase Web App credentials.'
    );
  }
}

export function getFriendlyAuthError(error) {
  if (!error) return 'An unexpected authentication error occurred.';
  if (error.code && AUTH_ERROR_MESSAGES[error.code]) {
    return AUTH_ERROR_MESSAGES[error.code];
  }
  return error.message || 'Authentication failed. Please try again.';
}

async function upsertUserProfile(user, extra = {}) {
  if (!db || !user) return;
  try {
    await setDoc(
      doc(db, 'users', user.uid),
      {
        uid: user.uid,
        displayName: user.displayName || extra.displayName || 'Community Member',
        email: user.email || '',
        photoURL: user.photoURL || null,
        lastSeenAt: serverTimestamp(),
        ...extra,
      },
      { merge: true }
    );
  } catch {
    // Profile sync is best-effort so strict Firestore rules on /users don't block login
  }
}

export async function registerWithEmail({ displayName, email, password }) {
  assertFirebaseAuth();
  const cleanName = displayName.trim();
  const cleanEmail = email.trim();

  const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
  await updateProfile(credential.user, { displayName: cleanName });
  await upsertUserProfile(credential.user, {
    displayName: cleanName,
    createdAt: serverTimestamp(),
  });

  return {
    ...credential.user,
    displayName: cleanName,
  };
}

export async function loginWithEmail({ email, password }) {
  assertFirebaseAuth();
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  await upsertUserProfile(credential.user);
  return credential.user;
}

export async function loginWithGoogle() {
  assertFirebaseAuth();
  const credential = await signInWithPopup(auth, googleProvider);
  await upsertUserProfile(credential.user);
  return credential.user;
}

export async function logoutUser() {
  if (!isFirebaseConfigured || !auth) return;
  await signOut(auth);
}

export function subscribeToAuthChanges(callback) {
  if (!isFirebaseConfigured || !auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}
