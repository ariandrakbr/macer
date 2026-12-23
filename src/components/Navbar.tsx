import { useState } from 'react';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  isSignedIn: boolean;
  userPhotoURL?: string;
  onOpenSearch: () => void;
  onOpenAccount: () => void;
  onOpenCart: () => void;
  onNavigateCatalog: () => void;
}

const NAV_LINKS = [
  { label: 'BERANDA', href: '#home' },
  { label: 'ETALASE', href: '#products' },
  { label: 'PENGIRIMAN', href: '#pengiriman' },
  { label: 'KONTAK', href: '#contact' },
];

export function Navbar({
  cartCount,
  isSignedIn,
  userPhotoURL,
  onOpenSearch,
  onOpenAccount,
  onOpenCart,
  onNavigateCatalog,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);
    if (href === '#products') {
      onNavigateCatalog();
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm border-b border-black/10">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 h-16 md:h-[72px] flex items-center justify-between gap-8">
        {/* Brand logo */}
        <a
          href="#home"
          aria-label="MACER Beranda"
          className="flex items-center gap-2.5 sm:gap-3 shrink-0 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black rounded-sm"
        >
          <img
            src="/assets/aistudio/image_9b682238.png"
            alt="Logo MACER"
            referrerPolicy="no-referrer"
            className="w-9 h-9 sm:w-10 sm:h-10 object-contain mix-blend-multiply select-none shrink-0"
          />
          <span className="text-[17px] sm:text-[19px] font-extrabold tracking-[0.26em] text-black uppercase leading-none select-none">
            MACER
          </span>
        </a>

        {/* Primary navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-8 lg:gap-10"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => handleNavClick(item.href)}
              className="text-[12px] font-medium tracking-[0.14em] text-black/80 hover:text-black transition-colors relative py-1 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[1.5px] after:bg-black hover:after:w-full after:transition-all after:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black rounded-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Minimalist outline icons */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Cari parfum"
            className="w-10 h-10 flex items-center justify-center rounded-full text-black hover:bg-black/[0.04] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            aria-label="Akun saya"
            className="relative w-10 h-10 flex items-center justify-center rounded-full text-black hover:bg-black/[0.04] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black cursor-pointer"
          >
            {isSignedIn && userPhotoURL ? (
              <img
                src={userPhotoURL}
                alt="Foto profil"
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-full object-cover border border-black/15"
              />
            ) : (
              <>
                <User className="w-[18px] h-[18px]" strokeWidth={1.6} />
                {isSignedIn && (
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-black absolute top-2 right-2"
                  />
                )}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Keranjang belanja dengan ${cartCount} item`}
            className="relative w-10 h-10 flex items-center justify-center rounded-full text-black hover:bg-black/[0.04] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black cursor-pointer"
          >
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} />
            {cartCount > 0 && (
              <span className="absolute top-1 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-black text-white text-[10px] font-bold leading-none flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-full text-black hover:bg-black/[0.04] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" strokeWidth={1.6} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.6} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-black/10 bg-white animate-fade-in"
        >
          <div className="px-5 py-4 flex flex-col divide-y divide-black/5">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => handleNavClick(item.href)}
                className="py-3.5 text-[13px] font-semibold tracking-[0.14em] text-black hover:text-black/60 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
