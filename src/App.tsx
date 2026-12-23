import { FormEvent, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { ArrowRight, Check, MessageCircle, PackageCheck, ShieldAlert, ShoppingBag, Truck } from 'lucide-react';
import { EXTRA_PACKING_FEE, PRODUCTS, SHIPPING_INFO, SHOPEE_STORE_URL, WHATSAPP_ORDER_URL } from './data/products';
import { auth, signOutFromFirebase } from './lib/firebase';
import { ActiveTab, CartItem, OrderRecord, Product, UserProfile } from './types';
import { Navbar } from './components/Navbar';
import { ProductCard } from './components/ProductCard';
import { QuickViewModal } from './components/QuickViewModal';
import { CartDrawer } from './components/CartDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { AccountModal } from './components/AccountModal';
import { ScrollReveal } from './components/ScrollReveal';

const CART_STORAGE_KEY = 'macer_cart_v2';
const ORDERS_STORAGE_KEY = 'macer_orders_v2';
const USER_STORAGE_KEY = 'macer_user_v1';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function normalizeOrders(raw: unknown): OrderRecord[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((entry) => {
    const obj = entry as Partial<OrderRecord>;
    const items = Array.isArray(obj.items) ? obj.items : [];
    const totalQty =
      typeof obj.totalQty === 'number'
        ? obj.totalQty
        : items.reduce((sum, item) => sum + (item.quantity || 1), 0);
    const packingFee =
      typeof obj.packingFee === 'number'
        ? obj.packingFee
        : items.reduce(
            (sum, item) => sum + (item.extraPacking ? EXTRA_PACKING_FEE * (item.quantity || 1) : 0),
            0
          );
    const subtotal = typeof obj.subtotal === 'number' ? obj.subtotal : 0;
    const productSubtotal =
      typeof obj.productSubtotal === 'number' ? obj.productSubtotal : Math.max(0, subtotal - packingFee);

    return {
      id: obj.id ?? 'MCR-0000',
      createdAt: obj.createdAt ?? '',
      customerName: obj.customerName ?? '',
      phone: obj.phone ?? '',
      address: obj.address ?? '',
      city: obj.city ?? '',
      items,
      productSubtotal,
      packingFee,
      subtotal,
      totalQty,
      status: obj.status ?? 'Menunggu Konfirmasi',
    };
  });
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(CART_STORAGE_KEY, []));
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    normalizeOrders(readStorage<unknown>(ORDERS_STORAGE_KEY, []))
  );
  const [user, setUser] = useState<UserProfile | null>(() =>
    readStorage<UserProfile | null>(USER_STORAGE_KEY, null)
  );

  // Contact form state
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [inquirySubmitted, setInquirySubmitted] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      if (user) {
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [user]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          name:
            firebaseUser.displayName?.trim() ||
            firebaseUser.email?.split('@')[0] ||
            'Pelanggan Macer',
          email: firebaseUser.email || '',
          photoURL: firebaseUser.photoURL || undefined,
          provider: 'google',
        });
      } else {
        setUser((prev) => (prev?.provider === 'google' ? null : prev));
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const displayedProducts = useMemo(() => {
    if (activeTab === 'all') return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === activeTab);
  }, [activeTab]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const handleAddToCart = (product: Product, extraPacking: boolean, quantity: number) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === product.id && i.extraPacking === extraPacking
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: Math.min(20, next[idx].quantity + quantity) };
        return next;
      }
      return [...prev, { productId: product.id, size: '30ml', extraPacking, quantity }];
    });
    setToastMessage(
      `Macer ${product.shortName}${extraPacking ? ' (+ Packing)' : ''} ditambahkan ke keranjang`
    );
    setCartOpen(true);
  };

  const handleUpdateQuantity = (productId: string, extraPacking: boolean, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId || item.extraPacking !== extraPacking) return item;
          return { ...item, quantity: item.quantity + delta };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, extraPacking: boolean) => {
    setCart((prev) =>
      prev.filter((i) => !(i.productId === productId && i.extraPacking === extraPacking))
    );
  };

  const handleCompleteOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  };

  const handleInquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inquiryEmail.trim() || !inquiryMessage.trim()) return;
    setInquirySubmitted(true);
    setInquiryEmail('');
    setInquiryMessage('');
  };

  return (
    <div id="home" className="min-h-screen bg-white text-black flex flex-col">
      <Navbar
        cartCount={cartCount}
        isSignedIn={Boolean(user)}
        userPhotoURL={user?.photoURL}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onNavigateCatalog={() => setActiveTab('all')}
      />

      <main className="flex-1">
        {/* Minimalist Storefront Hero */}
        <section className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 pt-10 pb-8 md:pt-14 md:pb-12 border-b border-black/[0.08]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <ScrollReveal direction="up" className="lg:col-span-7 space-y-5">
              <p className="text-[12px] font-medium tracking-[0.16em] text-[#6B7280] uppercase">
                Extrait de Parfum 30 ml · Made in Indonesia
              </p>
              <h1 className="text-[clamp(2rem,3.8vw,3.2rem)] font-bold leading-[1.1] tracking-[-0.025em] text-black [text-wrap:balance]">
                Enam karakter aroma untuk kehadiran yang tenang dan berkelas.
              </h1>
              <p className="text-[15px] leading-[1.68] text-black/65 max-w-[56ch]">
                Koleksi resmi Macer Extrait de Parfum dalam botol 30 ml — mulai dari kesegaran tropis Blue Haven hingga kedalaman oud Amber Intense.
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-3.5 sm:gap-4">
                <a
                  href="#products"
                  onClick={() => setActiveTab('all')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-black text-white text-[13px] font-semibold tracking-[0.02em] hover:bg-black/85 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 whitespace-nowrap"
                >
                  <span>Lihat Etalase</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.8} />
                </a>
                <a
                  href={SHOPEE_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Beli di Shopee"
                  className="inline-flex items-center gap-2.5 h-[44px] px-5 rounded-lg bg-white border border-black/15 text-black text-[13px] font-semibold tracking-[0.02em] hover:border-[#EE4D2D] hover:bg-[#FFF5F2] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 whitespace-nowrap"
                >
                  <img
                    src="/assets/aistudio/image_7c72fea5.png"
                    alt="Shopee"
                    referrerPolicy="no-referrer"
                    className="h-7 w-auto object-contain shrink-0"
                  />
                  <span>Beli di Shopee</span>
                </a>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="left" delay={120} className="lg:col-span-5 flex items-center justify-center lg:justify-end">
              <button
                type="button"
                onClick={() => setSelectedProduct(PRODUCTS[0])}
                className="group relative w-full max-w-[360px] aspect-square bg-white rounded-lg flex items-center justify-center p-0 md:p-2 overflow-hidden transition-transform duration-300 ease-out hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
                aria-label="Lihat detail Macer Blue Haven Extrait de Parfum 30ml"
              >
                <img
                  src={PRODUCTS[0].image}
                  alt={PRODUCTS[0].title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain mix-blend-multiply brightness-[1.03] contrast-[1.02] opacity-0 md:opacity-100 transition-all duration-300 ease-out md:group-hover:opacity-0 md:group-hover:scale-[0.97]"
                />
                <img
                  src={PRODUCTS[0].boxImage}
                  alt={`${PRODUCTS[0].title} dengan kemasan box`}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover rounded-lg opacity-100 scale-100 md:opacity-0 md:scale-[1.04] transition-all duration-500 ease-out md:group-hover:opacity-100 md:group-hover:scale-100 md:group-focus-visible:opacity-100 md:group-focus-visible:scale-100 pointer-events-none"
                />
              </button>
            </ScrollReveal>
          </div>
        </section>

        {/* Etalase Produk (6 Real Macer Perfumes) */}
        <section
          id="products"
          className="scroll-mt-20 max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-12 md:py-16"
        >
          <ScrollReveal direction="up">
            <div className="flex flex-wrap items-baseline justify-between gap-4 mb-8">
            <div
              role="tablist"
              aria-label="Filter kategori parfum"
              className="flex flex-wrap items-baseline gap-6 sm:gap-8"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'all'}
                onClick={() => setActiveTab('all')}
                className={`text-[22px] sm:text-[26px] tracking-[-0.02em] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black rounded-sm ${
                  activeTab === 'all'
                    ? 'font-bold text-black'
                    : 'font-medium text-[#9CA3AF] hover:text-black/70'
                }`}
              >
                Semua Varian
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'gentleman'}
                onClick={() => setActiveTab('gentleman')}
                className={`text-[22px] sm:text-[26px] tracking-[-0.02em] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black rounded-sm ${
                  activeTab === 'gentleman'
                    ? 'font-bold text-black'
                    : 'font-medium text-[#9CA3AF] hover:text-black/70'
                }`}
              >
                Gentleman
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'woman'}
                onClick={() => setActiveTab('woman')}
                className={`text-[22px] sm:text-[26px] tracking-[-0.02em] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black rounded-sm ${
                  activeTab === 'woman'
                    ? 'font-bold text-black'
                    : 'font-medium text-[#9CA3AF] hover:text-black/70'
                }`}
              >
                Woman
              </button>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className="text-[13px] sm:text-[14px] font-medium text-black underline underline-offset-4 decoration-black/50 hover:decoration-black transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black rounded-sm"
            >
              {displayedProducts.length} Produk · Extrait 30 ml
            </button>
          </div>
          </ScrollReveal>

          <div
            key={activeTab}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7"
          >
            {displayedProducts.map((product, index) => (
              <ScrollReveal
                key={product.id}
                direction="up"
                delay={(index % 3) * 90}
                className="h-full"
              >
                <ProductCard
                  product={product}
                  onSelect={setSelectedProduct}
                />
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* Catatan, Pengiriman & Operasional */}
        <section
          id="pengiriman"
          className="scroll-mt-20 border-t border-black/10 bg-[#F7F7F7]"
        >
          <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-14 md:py-16">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
              <ScrollReveal direction="up" delay={0} className="space-y-2.5">
                <Truck className="w-5 h-5 text-black" strokeWidth={1.6} />
                <h2 className="text-[16px] font-bold text-black">Pengiriman &amp; Operasional</h2>
                <p className="text-[14px] leading-relaxed text-black/70">
                  {SHIPPING_INFO.weekdays}
                </p>
                <p className="text-[13px] leading-relaxed text-[#6B7280]">
                  {SHIPPING_INFO.holidays}
                </p>
              </ScrollReveal>

              <ScrollReveal direction="up" delay={100} className="space-y-2.5">
                <PackageCheck className="w-5 h-5 text-black" strokeWidth={1.6} />
                <h2 className="text-[16px] font-bold text-black">Keamanan Paket</h2>
                <p className="text-[14px] leading-relaxed text-black/70">
                  {SHIPPING_INFO.packingNote} Opsi ekstra packing tersedia langsung di setiap halaman detail produk (+Rp {EXTRA_PACKING_FEE.toLocaleString('id-ID')}).
                </p>
              </ScrollReveal>

              <ScrollReveal direction="up" delay={200} className="space-y-2.5">
                <ShieldAlert className="w-5 h-5 text-black" strokeWidth={1.6} />
                <h2 className="text-[16px] font-bold text-black">Ketentuan Komplain</h2>
                <p className="text-[14px] leading-relaxed text-black/70">
                  {SHIPPING_INFO.unboxingNote} Rekam dari kondisi paket tersegel hingga botol terlihat jelas tanpa jeda.
                </p>
              </ScrollReveal>
            </div>
          </div>
        </section>
      </main>

      {/* Footer & Kontak */}
      <footer
        id="contact"
        className="scroll-mt-20 border-t border-black/10 bg-white"
      >
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-12 md:py-16">
          <ScrollReveal direction="up">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8">
              <div className="md:col-span-4 space-y-3">
                <p className="text-[18px] font-extrabold tracking-[0.26em] text-black uppercase">
                  MACER
                </p>
                <p className="text-[13px] leading-relaxed text-[#6B7280] max-w-[32ch]">
                  Extrait de Parfum 30 ml · Made in Indonesia. Diformulasikan untuk daya tahan lama dan jejak aroma yang berkelas.
                </p>
                <p className="text-[13px] font-medium text-black">
                  atelier@macer.id
                </p>
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <a
                    href={SHOPEE_STORE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C93A12] text-white text-[13px] font-semibold hover:bg-[#AE320F] transition-colors whitespace-nowrap"
                  >
                    <ShoppingBag className="w-4 h-4" strokeWidth={1.8} />
                    <span>Beli di Shopee</span>
                  </a>
                  <a
                    href={WHATSAPP_ORDER_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#187E3C] text-white text-[13px] font-semibold hover:bg-[#146932] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" strokeWidth={1.8} />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              <div className="md:col-span-3 space-y-3">
                <p className="text-[12px] font-semibold tracking-[0.08em] uppercase text-black">
                  Etalase
                </p>
                <ul className="space-y-2 text-[13px] text-[#6B7280]">
                  {PRODUCTS.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(item)}
                        className="hover:text-black transition-colors cursor-pointer"
                      >
                        Macer {item.shortName}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="md:col-span-5 space-y-3">
                <p className="text-[12px] font-semibold tracking-[0.08em] uppercase text-black">
                Hubungi Kami
              </p>
              {inquirySubmitted ? (
                <div className="rounded-lg bg-[#F7F7F7] px-4 py-3.5 text-[13px] text-black flex items-center gap-2.5">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Terima kasih atas pesan Anda. Tim Macer akan membalas pada jam operasional.</span>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} className="space-y-2.5">
                  <input
                    type="email"
                    required
                    value={inquiryEmail}
                    onChange={(e) => setInquiryEmail(e.target.value)}
                    placeholder="Alamat email Anda"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-[13px] text-black placeholder:text-[#9CA3AF] focus:outline-none focus:border-black"
                  />
                  <div className="flex gap-2.5">
                    <input
                      type="text"
                      required
                      value={inquiryMessage}
                      onChange={(e) => setInquiryMessage(e.target.value)}
                      placeholder="Tanya varian, rekomendasi, atau pesanan..."
                      className="flex-1 min-w-0 px-3.5 py-2.5 rounded-lg border border-black/15 text-[13px] text-black placeholder:text-[#9CA3AF] focus:outline-none focus:border-black"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-lg bg-black text-white text-[13px] font-semibold hover:bg-black/85 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Kirim
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
          </ScrollReveal>

          <div className="mt-12 pt-6 border-t border-black/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#6B7280]">
            <span>© {new Date().getFullYear()} Macer Extrait de Parfum. Hak cipta dilindungi.</span>
            <span>Harga dalam Rupiah (IDR).</span>
          </div>
        </div>
      </footer>

      {/* Interactive Overlays */}
      <QuickViewModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        products={PRODUCTS}
        defaultName={user?.name || ''}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCompleteOrder={handleCompleteOrder}
      />

      <SearchOverlay
        isOpen={searchOpen}
        products={PRODUCTS}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={setSelectedProduct}
      />

      <AccountModal
        isOpen={accountOpen}
        user={user}
        orders={orders}
        onClose={() => setAccountOpen(false)}
        onSignIn={(profile) => {
          setUser(profile);
          setToastMessage(`Berhasil masuk sebagai ${profile.name}`);
        }}
        onSignOut={async () => {
          const isGoogle = user?.provider === 'google';
          setUser(null);
          if (isGoogle) {
            try {
              await signOutFromFirebase();
            } catch {
              // Ignore sign-out errors
            }
          }
          setToastMessage('Anda telah keluar dari akun');
        }}
      />

      {/* Floating WhatsApp Order Button */}
      <a
        href={WHATSAPP_ORDER_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Pesan via WhatsApp"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 h-12 px-4 sm:px-5 rounded-full bg-[#187E3C] text-white text-[13px] font-semibold shadow-lg hover:bg-[#146932] hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 whitespace-nowrap"
      >
        <MessageCircle className="w-[18px] h-[18px] shrink-0" strokeWidth={1.9} />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>

      {/* Toast feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg bg-black text-white text-[13px] font-medium shadow-lg animate-fade-slide-up whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
