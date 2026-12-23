import { FormEvent, useEffect, useState } from 'react';
import { LogOut, Package, X } from 'lucide-react';
import { formatRupiah } from '../data/products';
import { OrderRecord, UserProfile } from '../types';

interface AccountModalProps {
  isOpen: boolean;
  user: UserProfile | null;
  orders: OrderRecord[];
  onClose: () => void;
  onSignIn: (profile: UserProfile) => void;
  onSignOut: () => void;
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

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !email.includes('@')) {
      setError('Mohon masukkan nama lengkap dan alamat email yang valid.');
      return;
    }
    setError('');
    onSignIn({ name: name.trim(), email: email.trim() });
    setName('');
    setEmail('');
  };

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
              Simpan nama Anda dan pantau riwayat pesanan yang tersimpan di browser ini.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
                <p className="text-[12px] font-medium text-red-700" role="alert">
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
            <div className="pr-8">
              <p className="text-[12px] text-[#6B7280]">Masuk sebagai</p>
              <h2 className="text-[20px] font-bold text-black mt-0.5">{user.name}</h2>
              <p className="text-[13px] text-black/65">{user.email}</p>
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
