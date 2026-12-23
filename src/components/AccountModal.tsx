import { FormEvent, useEffect, useState } from 'react';
import { Loader2, LogOut, Package, X } from 'lucide-react';
import { formatRupiah } from '../data/products';
import { getFirebaseAuthErrorMessage, signInWithGoogle } from '../lib/firebase';
import { OrderRecord, UserProfile } from '../types';

interface AccountModalProps {
  isOpen: boolean;
  user: UserProfile | null;
  orders: OrderRecord[];
  onClose: () => void;
  onSignIn: (profile: UserProfile) => void;
  onSignOut: () => void | Promise<void>;
}

function GoogleIcon() {
  return (
    <svg
      className="w-[18px] h-[18px] shrink-0"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function AccountModal({
  isOpen,
  user,
  orders,
  onClose,
  onSignIn,
  onSignOut,
}: AccountModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setError('');
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    setError('');
    setIsGoogleLoading(true);
    try {
      const firebaseUser = await signInWithGoogle();
      onSignIn({
        uid: firebaseUser.uid,
        name: firebaseUser.displayName?.trim() || firebaseUser.email?.split('@')[0] || 'Pelanggan Macer',
        email: firebaseUser.email || '',
        photoURL: firebaseUser.photoURL || undefined,
        provider: 'google',
      });
    } catch (err) {
      setError(getFirebaseAuthErrorMessage(err));
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !email.includes('@')) {
      setError('Mohon masukkan nama lengkap dan alamat email yang valid.');
      return;
    }
    setError('');
    onSignIn({
      name: name.trim(),
      email: email.trim(),
      provider: 'local',
    });
    setName('');
    setEmail('');
  };

  const userInitial = (user?.name || user?.email || 'M').charAt(0).toUpperCase();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Akun member"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] bg-white rounded-xl shadow-2xl p-6 sm:p-8 relative animate-fade-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup akun"
          className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#F7F7F7] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.8} />
        </button>

        {!user ? (
          <div>
            <h2 className="text-[20px] font-bold text-black">Akun Pelanggan</h2>
            <p className="mt-1.5 text-[13px] text-[#6B7280] leading-relaxed">
              Masuk dengan akun Google (Gmail) Anda untuk memudahkan proses pemesanan dan memantau riwayat pesanan.
            </p>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isGoogleLoading}
              className="mt-6 w-full py-3 px-4 rounded-lg border border-black/20 bg-white text-black text-[13px] font-semibold hover:border-black hover:bg-[#F7F7F7] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
            >
              {isGoogleLoading ? (
                <Loader2 className="w-[18px] h-[18px] animate-spin text-black" strokeWidth={2} />
              ) : (
                <GoogleIcon />
              )}
              <span>{isGoogleLoading ? 'Menghubungkan ke Google...' : 'Masuk dengan Google (Gmail)'}</span>
            </button>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-black/10" />
              <span className="text-[11px] font-medium tracking-[0.06em] uppercase text-[#9CA3AF]">
                atau isi manual
              </span>
              <div className="h-px flex-1 bg-black/10" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="account-name" className="block text-[12px] font-semibold text-black">
                  Nama Lengkap
                </label>
                <input
                  id="account-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nadia Kusuma"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-[14px] text-black placeholder:text-black/35 focus:outline-none focus:border-black"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="account-email" className="block text-[12px] font-semibold text-black">
                  Alamat Email
                </label>
                <input
                  id="account-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nadia@contoh.id"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-[14px] text-black placeholder:text-black/35 focus:outline-none focus:border-black"
                />
              </div>

              {error && (
                <p className="text-[12px] font-medium text-red-700 leading-relaxed" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-black text-white text-[13px] font-semibold hover:bg-black/85 transition-colors cursor-pointer"
              >
                Simpan Profil
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="pr-8 flex items-center gap-3.5">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border border-black/10 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-black text-white text-[16px] font-bold flex items-center justify-center shrink-0">
                  {userInitial}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#6B7280] uppercase tracking-[0.06em]">
                  {user.provider === 'google' ? 'Akun Google' : 'Masuk sebagai'}
                </p>
                <h2 className="text-[18px] font-bold text-black truncate">{user.name}</h2>
                <p className="text-[13px] text-black/65 truncate">{user.email}</p>
              </div>
            </div>

            <div className="border-t border-black/10 pt-5">
              <div className="flex items-center gap-2 mb-3">
                <Package className="w-4 h-4 text-black" strokeWidth={1.6} />
                <h3 className="text-[13px] font-semibold text-black">
                  Riwayat Pesanan ({orders.length})
                </h3>
              </div>

              {orders.length === 0 ? (
                <p className="text-[13px] text-[#6B7280] py-4">
                  Belum ada pesanan yang tercatat.
                </p>
              ) : (
                <ul className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                  {orders.map((order) => (
                    <li
                      key={order.id}
                      className="rounded-lg bg-[#F7F7F7] p-3.5 space-y-1 text-[12px]"
                    >
                      <div className="flex items-center justify-between font-semibold text-black">
                        <span>{order.id}</span>
                        <span className="tabular-nums">{formatRupiah(order.subtotal)}</span>
                      </div>
                      <p className="text-[#6B7280]">
                        {order.createdAt} · {order.items.length} varian
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button
              type="button"
              onClick={onSignOut}
              className="w-full py-2.5 px-4 rounded-lg border border-black/15 text-[13px] font-semibold text-black hover:border-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
