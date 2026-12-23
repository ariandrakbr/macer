import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyC3r5bd_jZ-qgy3Jhp0HksJBEmcfYtnadg',
  authDomain: 'macer-a073a.firebaseapp.com',
  projectId: 'macer-a073a',
  storageBucket: 'macer-a073a.firebasestorage.app',
  messagingSenderId: '247568624602',
  appId: '1:247568624602:web:5ab667a1c548870ed0eee3',
  measurementId: 'G-690D74N81C',
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function getFirebaseAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Jendela login Google ditutup sebelum proses selesai.';
    case 'auth/cancelled-popup-request':
      return 'Permintaan login sebelumnya dibatalkan. Silakan coba lagi.';
    case 'auth/popup-blocked':
      return 'Browser memblokir jendela popup login. Izinkan popup untuk situs ini lalu coba lagi.';
    case 'auth/unauthorized-domain':
      return 'Domain situs ini belum ditambahkan ke Authorized domains di Firebase Console (Authentication → Settings → Authorized domains).';
    case 'auth/operation-not-allowed':
      return 'Metode login Google belum diaktifkan di Firebase Console (Authentication → Sign-in method → Google).';
    case 'auth/network-request-failed':
      return 'Koneksi internet bermasalah. Periksa jaringan Anda lalu coba lagi.';
    default:
      return 'Gagal masuk dengan Google. Pastikan login Google sudah aktif dan domain situs sudah diizinkan di Firebase.';
  }
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFromFirebase(): Promise<void> {
  await signOut(auth);
}
