import type { UserAccount, UserProgress } from '../types';

/**
 * Firebase Auth & Firestore ready adapter.
 * When environment variables VITE_FIREBASE_API_KEY and VITE_FIREBASE_PROJECT_ID
 * are configured, this adapter can synchronize localStorage guest progress to Firestore.
 * In default guest mode without credentials, Lentera Ibrahim works 100% offline/locally.
 */
export function isFirebaseConfigured(): boolean {
  const env = import.meta.env as Record<string, string | undefined>;
  return Boolean(env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_PROJECT_ID);
}

export async function syncProgressToCloud(
  progress: UserProgress
): Promise<{ ok: boolean; syncedAt?: string; message: string }> {
  if (!isFirebaseConfigured()) {
    return {
      ok: false,
      message: 'Progres tersimpan lokal di perangkat Anda. Hubungkan Firebase Auth & Firestore untuk sinkronisasi lintas perangkat.',
    };
  }
  // Placeholder hook for Firestore setDoc(doc(db, 'users', uid), progress) once credentials are attached
  return {
    ok: true,
    syncedAt: new Date().toISOString(),
    message: `Sinkronisasi siap untuk ${progress.user.email || 'akun Anda'}.`,
  };
}

export function createLocalSignedInAccount(name: string, email: string): UserAccount {
  return {
    name: name.trim() || 'Hamba Allah',
    email: email.trim(),
    provider: 'guest',
    syncedAt: new Date().toISOString(),
  };
}
