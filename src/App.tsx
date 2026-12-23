import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import { ArrowRight, Check, MessageCircle, PackageCheck, ShieldAlert, ShoppingBag, Truck } from 'lucide-react';
import { EXTRA_PACKING_FEE, PRODUCTS, SHIPPING_INFO, SHOPEE_STORE_URL, WHATSAPP_ORDER_URL } from './data/products';
import {
  ActiveTab,
  CartItem,
  LinkedSpreadsheet,
  OrderRecord,
  Product,
  SheetRowOrder,
  UserProfile,
} from './types';
import { getAccessToken, googleSignIn, initAuth, logout } from './lib/googleAuth';
import {
  appendOrdersToSheet,
  createOrderSpreadsheet,
  getSpreadsheetMeta,
  readOrdersFromSheet,
  SheetsApiError,
} from './lib/googleSheets';
import { Navbar } from './components/Navbar';
import { ProductCard } from './components/ProductCard';
import { QuickViewModal } from './components/QuickViewModal';
import { CartDrawer } from './components/CartDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { AccountModal } from './components/AccountModal';
import { SpreadsheetPanel } from './components/SpreadsheetPanel';

const CART_STORAGE_KEY = 'macer_cart_v2';
const ORDERS_STORAGE_KEY = 'macer_orders_v2';
const USER_STORAGE_KEY = 'macer_user_v1';
const SHEET_META_STORAGE_KEY = 'macer_linked_sheet_v1';
const AUTO_SYNC_STORAGE_KEY = 'macer_auto_sync_v1';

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
      syncedToSheet: Boolean(obj.syncedToSheet),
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

  // Google Sheets OAuth & Sync State (token kept strictly in memory via googleAuth.ts)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [googleUser, setGoogleUser] = useState<User | null>(null);

  const [linkedSpreadsheet, setLinkedSpreadsheet] = useState<LinkedSpreadsheet | null>(() =>
    readStorage<LinkedSpreadsheet | null>(SHEET_META_STORAGE_KEY, null)
  );
  const [autoSyncEnabled, setAutoSyncEnabled] = useState<boolean>(() =>
    readStorage<boolean>(AUTO_SYNC_STORAGE_KEY, true)
  );
  const [sheetRows, setSheetRows] = useState<SheetRowOrder[]>([]);
  const [isLoadingRows, setIsLoadingRows] = useState(false);
  const [isMutatingSheet, setIsMutatingSheet] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [sheetStatus, setSheetStatus] = useState<string | null>(null);

  // Contact form state
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [inquirySubmitted, setInquirySubmitted] = useState(false);

  // Persist non-sensitive local preferences/cart/orders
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
    try {
      if (linkedSpreadsheet) {
        window.localStorage.setItem(SHEET_META_STORAGE_KEY, JSON.stringify(linkedSpreadsheet));
      } else {
        window.localStorage.removeItem(SHEET_META_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [linkedSpreadsheet]);

  useEffect(() => {
    try {
      window.localStorage.setItem(AUTO_SYNC_STORAGE_KEY, JSON.stringify(autoSyncEnabled));
    } catch {
      // Ignore storage quota errors
    }
  }, [autoSyncEnabled]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleSheetsAuthError = useCallback((error: unknown, fallbackMsg: string) => {
    if (error instanceof SheetsApiError && error.status === 401) {
      setNeedsAuth(true);
      setGoogleUser(null);
      setAuthNotice('Sesi Google Sheets telah berakhir. Silakan masuk kembali untuk melanjutkan.');
      setSheetError(null);
      return;
    }
    setSheetError(error instanceof Error ? error.message : fallbackMsg);
  }, []);

  const refreshSheetRows = useCallback(
    async (spreadsheet: LinkedSpreadsheet | null = linkedSpreadsheet) => {
      const accessToken = getAccessToken();
      if (!accessToken || !spreadsheet) return;
      setIsLoadingRows(true);
      setSheetError(null);
      try {
        const rows = await readOrdersFromSheet(
          accessToken,
          spreadsheet.spreadsheetId,
          spreadsheet.sheetName
        );
        setSheetRows(rows);
      } catch (err) {
        handleSheetsAuthError(err, 'Gagal membaca data dari Google Sheets.');
      } finally {
        setIsLoadingRows(false);
      }
    },
    [linkedSpreadsheet, handleSheetsAuthError]
  );

  // Initialize Firebase Google Auth listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser) => {
        setGoogleUser(signedInUser);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setGoogleUser(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  // Load live spreadsheet rows once authenticated & sheet is linked
  useEffect(() => {
    if (!needsAuth && linkedSpreadsheet) {
      void refreshSheetRows(linkedSpreadsheet);
    } else if (needsAuth) {
      setSheetRows([]);
    }
  }, [needsAuth, linkedSpreadsheet?.spreadsheetId, linkedSpreadsheet?.sheetName, refreshSheetRows]);

  const handleGoogleSignIn = async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    setSheetError(null);
    try {
      const result = await googleSignIn();
      setGoogleUser(result.user);
      setNeedsAuth(false);
      setToastMessage('Berhasil terhubung ke Google Sheets');
    } catch {
      setAuthNotice('Proses masuk dibatalkan atau diblokir. Izinkan pop-up browser lalu coba lagi.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await logout();
    setGoogleUser(null);
    setNeedsAuth(true);
    setSheetRows([]);
    setSheetStatus(null);
    setSheetError(null);
    setToastMessage('Koneksi Google Sheets diputus');
  };

  const handleCreateSpreadsheet = async () => {
    const accessToken = getAccessToken();
    if (!accessToken) {
      setNeedsAuth(true);
      setAuthNotice('Silakan masuk kembali ke Google Sheets terlebih dahulu.');
      return;
    }

    setIsMutatingSheet(true);
    setSheetError(null);
    setSheetStatus(null);
    try {
      const created = await createOrderSpreadsheet(accessToken);
      setLinkedSpreadsheet(created);
      setSheetRows([]);
      setSheetStatus(`Spreadsheet "${created.title}" berhasil dibuat dengan 13 kolom rekap pesanan.`);
      setToastMessage('Spreadsheet Google Sheets berhasil dibuat');
    } catch (err) {
      handleSheetsAuthError(err, 'Gagal membuat spreadsheet baru.');
    } finally {
      setIsMutatingSheet(false);
    }
  };

  const handleLinkSpreadsheet = async (spreadsheetId: string) => {
    const accessToken = getAccessToken();
    if (!accessToken) {
      setNeedsAuth(true);
      setAuthNotice('Silakan masuk kembali ke Google Sheets terlebih dahulu.');
      return;
    }

    setIsMutatingSheet(true);
    setSheetError(null);
    setSheetStatus(null);
    try {
      const meta = await getSpreadsheetMeta(accessToken, spreadsheetId);
      setLinkedSpreadsheet(meta);
      setSheetStatus(`Terhubung ke "${meta.title}" (Tab: ${meta.sheetName}).`);
      setToastMessage('Spreadsheet berhasil ditautkan');
    } catch (err) {
      handleSheetsAuthError(err, 'Gagal menautkan spreadsheet tersebut.');
    } finally {
      setIsMutatingSheet(false);
    }
  };

  const handleUnlinkSpreadsheet = () => {
    setLinkedSpreadsheet(null);
    setSheetRows([]);
    setSheetStatus(null);
    setSheetError(null);
    setToastMessage('Tautan spreadsheet dilepas');
  };

  const handleSyncLocalOrders = async (ordersToSync: OrderRecord[]) => {
    const accessToken = getAccessToken();
    if (!accessToken || !linkedSpreadsheet || ordersToSync.length === 0) return;

    setIsMutatingSheet(true);
    setSheetError(null);
    setSheetStatus(null);
    try {
      await appendOrdersToSheet(
        accessToken,
        linkedSpreadsheet.spreadsheetId,
        linkedSpreadsheet.sheetName,
        ordersToSync
      );
      const syncedIds = new Set(ordersToSync.map((o) => o.id));
      setOrders((prev) =>
        prev.map((order) =>
          syncedIds.has(order.id) ? { ...order, syncedToSheet: true } : order
        )
      );
      setSheetStatus(`${ordersToSync.length} pesanan lokal berhasil ditambahkan ke Google Sheets.`);
      await refreshSheetRows(linkedSpreadsheet);
      setToastMessage(`${ordersToSync.length} pesanan disinkronkan ke Google Sheets`);
    } catch (err) {
      handleSheetsAuthError(err, 'Gagal menyinkronkan pesanan ke Google Sheets.');
    } finally {
      setIsMutatingSheet(false);
    }
  };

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

  const handleCompleteOrder = async (
    order: OrderRecord
  ): Promise<{ synced: boolean; error?: string }> => {
    let synced = false;
    let errorMessage: string | undefined;

    const accessToken = getAccessToken();
    if (!needsAuth && accessToken && linkedSpreadsheet && autoSyncEnabled) {
      try {
        await appendOrdersToSheet(
          accessToken,
          linkedSpreadsheet.spreadsheetId,
          linkedSpreadsheet.sheetName,
          [order]
        );
        synced = true;
        setSheetStatus(`Pesanan baru ${order.id} otomatis tercatat ke Google Sheets.`);
        void refreshSheetRows(linkedSpreadsheet);
      } catch (err) {
        if (err instanceof SheetsApiError && err.status === 401) {
          setNeedsAuth(true);
          setGoogleUser(null);
          errorMessage = 'Sesi Google Sheets berakhir. Silakan hubungkan ulang.';
        } else {
          errorMessage = err instanceof Error ? err.message : 'Gagal menulis ke Google Sheets.';
        }
      }
    }

    setOrders((prev) => [{ ...order, syncedToSheet: synced }, ...prev]);
    setCart([]);
    return { synced, error: errorMessage };
  };

  const handleInquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inquiryEmail.trim() || !inquiryMessage.trim()) return;
    setInquirySubmitted(true);
    setInquiryEmail('');
    setInquiryMessage('');
  };

  const handleJumpToRekap = () => {
    document.getElementById('rekap')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div id="home" className="min-h-screen bg-white text-black flex flex-col">
      <Navbar
        cartCount={cartCount}
        isSignedIn={Boolean(user)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onNavigateCatalog={() => setActiveTab('all')}
      />

      <main className="flex-1">
        {/* Minimalist Storefront Hero */}
        <section className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 pt-10 pb-8 md:pt-14 md:pb-12 border-b border-black/[0.08]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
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
            </div>

            <div className="lg:col-span-5 flex items-center justify-center lg:justify-end">
              <button
                type="button"
                onClick={() => setSelectedProduct(PRODUCTS[0])}
                className="group w-full max-w-[360px] aspect-square bg-white rounded-lg flex items-center justify-center p-2 transition-transform duration-300 ease-out hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
                aria-label="Lihat detail Macer Blue Haven Extrait de Parfum 30ml"
              >
                <img
                  src={PRODUCTS[0].image}
                  alt={PRODUCTS[0].title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain mix-blend-multiply brightness-[1.03] contrast-[1.02] group-hover:scale-[1.03] transition-transform duration-300"
                />
              </button>
            </div>
          </div>
        </section>

        {/* Etalase Produk (6 Real Macer Perfumes) */}
        <section
          id="products"
          className="scroll-mt-20 max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-12 md:py-16"
        >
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

          <div
            key={activeTab}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7 animate-fade-slide-up"
          >
            {displayedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={setSelectedProduct}
              />
            ))}
          </div>
        </section>

        {/* Google Sheets Rekap Spreadsheet Checkout */}
        <SpreadsheetPanel
          isCheckingAuth={isCheckingAuth}
          needsAuth={needsAuth}
          isLoggingIn={isLoggingIn}
          authNotice={authNotice}
          googleUser={googleUser}
          linkedSpreadsheet={linkedSpreadsheet}
          autoSyncEnabled={autoSyncEnabled}
          sheetRows={sheetRows}
          isLoadingRows={isLoadingRows}
          isMutating={isMutatingSheet}
          sheetError={sheetError}
          sheetStatus={sheetStatus}
          localOrders={orders}
          onSignIn={() => void handleGoogleSignIn()}
          onSignOut={() => void handleGoogleSignOut()}
          onCreateSpreadsheet={() => void handleCreateSpreadsheet()}
          onLinkSpreadsheet={(id) => void handleLinkSpreadsheet(id)}
          onUnlinkSpreadsheet={handleUnlinkSpreadsheet}
          onRefreshRows={() => void refreshSheetRows()}
          onSyncLocalOrders={(ordersToSync) => void handleSyncLocalOrders(ordersToSync)}
          onToggleAutoSync={setAutoSyncEnabled}
        />

        {/* Catatan, Pengiriman & Operasional */}
        <section
          id="pengiriman"
          className="scroll-mt-20 border-t border-black/10 bg-[#F7F7F7]"
        >
          <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-14 md:py-16">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
              <div className="space-y-2.5">
                <Truck className="w-5 h-5 text-black" strokeWidth={1.6} />
                <h2 className="text-[16px] font-bold text-black">Pengiriman &amp; Operasional</h2>
                <p className="text-[14px] leading-relaxed text-black/70">
                  {SHIPPING_INFO.weekdays}
                </p>
                <p className="text-[13px] leading-relaxed text-[#6B7280]">
                  {SHIPPING_INFO.holidays}
                </p>
              </div>

              <div className="space-y-2.5">
                <PackageCheck className="w-5 h-5 text-black" strokeWidth={1.6} />
                <h2 className="text-[16px] font-bold text-black">Keamanan Paket</h2>
                <p className="text-[14px] leading-relaxed text-black/70">
                  {SHIPPING_INFO.packingNote} Opsi ekstra packing tersedia langsung di setiap halaman detail produk (+Rp {EXTRA_PACKING_FEE.toLocaleString('id-ID')}).
                </p>
              </div>

              <div className="space-y-2.5">
                <ShieldAlert className="w-5 h-5 text-black" strokeWidth={1.6} />
                <h2 className="text-[16px] font-bold text-black">Ketentuan Komplain</h2>
                <p className="text-[14px] leading-relaxed text-black/70">
                  {SHIPPING_INFO.unboxingNote} Rekam dari kondisi paket tersegel hingga botol terlihat jelas tanpa jeda.
                </p>
              </div>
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
        defaultName={user?.name || googleUser?.displayName || ''}
        linkedSpreadsheet={linkedSpreadsheet}
        autoSyncEnabled={autoSyncEnabled}
        isGoogleConnected={!needsAuth}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCompleteOrder={handleCompleteOrder}
        onJumpToRekap={handleJumpToRekap}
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
        onSignIn={(profile) => setUser(profile)}
        onSignOut={() => setUser(null)}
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
