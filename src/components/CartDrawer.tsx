import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  buildWhatsAppCheckoutUrl,
  EXTRA_PACKING_FEE,
  FREE_SHIPPING_THRESHOLD,
  formatRupiah,
  SHIPPING_INFO,
} from '../data/products';
import { downloadOrdersCsv } from '../lib/googleSheets';
import { CartItem, LinkedSpreadsheet, OrderRecord, Product } from '../types';
import { ProductMedia } from './ProductMedia';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  products: Product[];
  defaultName?: string;
  linkedSpreadsheet: LinkedSpreadsheet | null;
  autoSyncEnabled: boolean;
  isGoogleConnected: boolean;
  onClose: () => void;
  onUpdateQuantity: (productId: string, extraPacking: boolean, delta: number) => void;
  onRemoveItem: (productId: string, extraPacking: boolean) => void;
  onCompleteOrder: (order: OrderRecord) => Promise<{ synced: boolean; error?: string }>;
  onJumpToRekap: () => void;
}

type DrawerStep = 'cart' | 'checkout' | 'confirmed';

export function CartDrawer({
  isOpen,
  items,
  products,
  defaultName = '',
  linkedSpreadsheet,
  autoSyncEnabled,
  isGoogleConnected,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCompleteOrder,
  onJumpToRekap,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [customerName, setCustomerName] = useState(defaultName);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Jakarta Selatan');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);
  const [syncResult, setSyncResult] = useState<{ synced: boolean; error?: string } | null>(null);

  useEffect(() => {
    if (defaultName && !customerName) {
      setCustomerName(defaultName);
    }
  }, [defaultName, customerName]);

  useEffect(() => {
    if (!isOpen) {
      const timeout = setTimeout(() => {
        if (step === 'confirmed') {
          setStep('cart');
          setSyncResult(null);
        }
        setFormError('');
      }, 200);
      return () => clearTimeout(timeout);
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose, step]);

  if (!isOpen) return null;

  const detailedItems = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      const unitPackingFee = item.extraPacking ? EXTRA_PACKING_FEE : 0;
      const unitPrice = product.price + unitPackingFee;
      return {
        ...item,
        product,
        unitPackingFee,
        unitPrice,
        lineProductSubtotal: product.price * item.quantity,
        linePackingFee: unitPackingFee * item.quantity,
        lineTotal: unitPrice * item.quantity,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const productSubtotal = detailedItems.reduce((sum, entry) => sum + entry.lineProductSubtotal, 0);
  const packingFee = detailedItems.reduce((sum, entry) => sum + entry.linePackingFee, 0);
  const subtotal = productSubtotal + packingFee;
  const totalCount = detailedItems.reduce((sum, entry) => sum + entry.quantity, 0);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim() || !city.trim()) {
      setFormError('Mohon lengkapi seluruh alamat dan data penerima.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);
    const now = new Date();
    const formattedDate = now.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const orderNumber = `MCR-${Math.floor(1000 + Math.random() * 9000)}`;
    const record: OrderRecord = {
      id: orderNumber,
      createdAt: `${formattedDate} WIB`,
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      items: detailedItems.map((entry) => ({
        title: entry.product.shortName,
        size: entry.size,
        extraPacking: entry.extraPacking,
        quantity: entry.quantity,
        unitPrice: entry.unitPrice,
      })),
      productSubtotal,
      packingFee,
      subtotal,
      totalQty: totalCount,
      status: 'Menunggu Konfirmasi',
    };

    try {
      const result = await onCompleteOrder(record);
      setLastOrder({ ...record, syncedToSheet: result.synced });
      setSyncResult(result);
      setStep('confirmed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang belanja"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-[430px] h-full bg-white shadow-2xl flex flex-col animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-black/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Kembali ke keranjang"
                className="w-8 h-8 -ml-1.5 rounded-full flex items-center justify-center hover:bg-[#F7F7F7] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="text-[15px] font-bold tracking-[0.02em] text-black">
              {step === 'cart' && `Keranjang Belanja (${totalCount})`}
              {step === 'checkout' && 'Data Pengiriman'}
              {step === 'confirmed' && 'Pesanan Dikonfirmasi'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="w-9 h-9 rounded-full flex items-center justify-center text-black hover:bg-[#F7F7F7] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.8} />
          </button>
        </div>

        {/* Cart View */}
        {step === 'cart' && (
          <>
            {detailedItems.length > 0 && (
              <div className="px-6 py-3.5 bg-[#F7F7F7] border-b border-black/[0.06]">
                <p className="text-[12px] text-black/80 mb-2">
                  {remainingForFreeShipping === 0
                    ? 'Selamat, Anda mendapatkan gratis ongkir.'
                    : `Tambah ${formatRupiah(remainingForFreeShipping).replace(',00', '')} lagi untuk gratis ongkir.`}
                </p>
                <div className="w-full h-[3px] bg-black/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-black transition-all duration-300"
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {detailedItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-10 h-10 text-black/20 mb-4" strokeWidth={1.3} />
                  <p className="text-[15px] font-semibold text-black">Keranjang Anda masih kosong</p>
                  <p className="mt-1.5 text-[13px] text-[#6B7280] max-w-[250px]">
                    Pilih salah satu dari 6 varian Macer Extrait de Parfum 30ml di etalase kami.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 px-5 py-2.5 rounded-lg bg-black text-white text-[13px] font-semibold hover:bg-black/85 transition-colors cursor-pointer"
                  >
                    Lihat Etalase
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-black/10">
                  {detailedItems.map((entry) => {
                    const key = `${entry.productId}-${entry.extraPacking ? 'pack' : 'std'}`;
                    return (
                      <li key={key} className="py-4 first:pt-0 flex gap-4">
                        <div className="w-20 h-20 rounded-md bg-white border border-black/[0.06] p-1 shrink-0 flex items-center justify-center">
                          <ProductMedia product={entry.product} />
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[13px] font-semibold text-black truncate">
                                Macer {entry.product.shortName}
                              </p>
                              <p className="text-[12px] text-[#6B7280] mt-0.5">
                                {entry.size} · {entry.extraPacking ? 'Dengan Ekstra Packing' : 'Packing Standar'}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(entry.productId, entry.extraPacking)}
                              aria-label={`Hapus ${entry.product.shortName}`}
                              className="p-1 text-black/40 hover:text-black transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center border border-black/15 rounded-md">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(entry.productId, entry.extraPacking, -1)}
                                aria-label="Kurangi jumlah"
                                className="w-7 h-7 flex items-center justify-center text-black hover:bg-[#F7F7F7] transition-colors cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-7 text-center text-[12px] font-semibold tabular-nums">
                                {entry.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(entry.productId, entry.extraPacking, 1)}
                                aria-label="Tambah jumlah"
                                className="w-7 h-7 flex items-center justify-center text-black hover:bg-[#F7F7F7] transition-colors cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <span className="text-[13px] font-bold text-black tabular-nums">
                              {formatRupiah(entry.lineTotal)}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {detailedItems.length > 0 && (
              <div className="px-6 py-5 border-t border-black/10 bg-[#F7F7F7] space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[13px] text-black/70">
                    <span>Ongkos Kirim</span>
                    <span>
                      {remainingForFreeShipping === 0 ? 'Gratis' : 'Dihitung saat checkout'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[15px] font-bold text-black">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatRupiah(subtotal)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full py-3 rounded-lg bg-black text-white text-[13px] font-semibold hover:bg-black/85 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
                >
                  Lanjut Checkout
                </button>
              </div>
            )}
          </>
        )}

        {/* Checkout Form */}
        {step === 'checkout' && (
          <form onSubmit={handleSubmitOrder} className="flex-1 flex flex-col">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              <p className="text-[12.5px] text-[#6B7280] leading-relaxed">
                {SHIPPING_INFO.weekdays} {SHIPPING_INFO.unboxingNote}
              </p>

              {isGoogleConnected && linkedSpreadsheet && autoSyncEnabled && (
                <div className="rounded-lg bg-[#F7F7F7] px-3.5 py-2.5 text-[12px] text-black/75">
                  Output checkout akan otomatis dicatat ke{' '}
                  <strong className="text-black">{linkedSpreadsheet.title}</strong>.
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="checkout-name" className="block text-[12px] font-semibold text-black">
                  Nama Lengkap
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Raka Pratama"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-[14px] text-black placeholder:text-black/35 focus:outline-none focus:border-black"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="checkout-phone" className="block text-[12px] font-semibold text-black">
                  Nomor WhatsApp / Telepon
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812 3456 7890"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-[14px] text-black placeholder:text-black/35 focus:outline-none focus:border-black"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="checkout-address" className="block text-[12px] font-semibold text-black">
                  Alamat Lengkap
                </label>
                <textarea
                  id="checkout-address"
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Jl. Senopati No. 28, Kebayoran Baru"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-[14px] text-black placeholder:text-black/35 focus:outline-none focus:border-black resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="checkout-city" className="block text-[12px] font-semibold text-black">
                  Kota &amp; Kode Pos
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Jakarta Selatan 12190"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-[14px] text-black placeholder:text-black/35 focus:outline-none focus:border-black"
                />
              </div>

              {formError && (
                <p className="text-[12px] font-medium text-red-700" role="alert">
                  {formError}
                </p>
              )}

              <div className="pt-3 border-t border-black/10 space-y-1.5">
                {detailedItems.map((entry) => (
                  <div
                    key={`${entry.productId}-${entry.extraPacking ? 'pack' : 'std'}`}
                    className="flex justify-between text-[13px] text-black/75"
                  >
                    <span>
                      {entry.product.shortName} ({entry.size}
                      {entry.extraPacking ? ' + Packing' : ''}) × {entry.quantity}
                    </span>
                    <span className="tabular-nums">{formatRupiah(entry.lineTotal)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-6 py-5 border-t border-black/10 bg-[#F7F7F7] space-y-3">
              <div className="flex items-center justify-between text-[15px] font-bold text-black">
                <span>Total Pesanan</span>
                <span className="tabular-nums">{formatRupiah(subtotal)}</span>
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-lg bg-black text-white text-[13px] font-semibold hover:bg-black/85 disabled:opacity-60 transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isSubmitting ? 'Menyimpan Pesanan...' : 'Buat Pesanan'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Order Confirmation */}
        {step === 'confirmed' && lastOrder && (
          <div className="flex-1 flex flex-col justify-between px-6 py-8 overflow-y-auto">
            <div className="space-y-5">
              <div className="flex flex-col items-start gap-3">
                <CheckCircle2 className="w-8 h-8 text-black" strokeWidth={1.6} />
                <div>
                  <p className="text-[12px] text-[#6B7280] font-medium">
                    Pesanan {lastOrder.id} · {lastOrder.createdAt}
                  </p>
                  <h3 className="text-[20px] font-bold text-black mt-1">
                    Terima kasih, {lastOrder.customerName}
                  </h3>
                  <p className="text-[13px] text-black/70 mt-1.5 leading-relaxed">
                    Pesanan Anda siap diproses untuk pengiriman ke {lastOrder.city}. {SHIPPING_INFO.unboxingNote}
                  </p>
                </div>
              </div>

              {/* Google Sheets Sync Status */}
              {syncResult?.synced && linkedSpreadsheet ? (
                <div className="rounded-lg bg-[#F7F7F7] border border-black/10 p-3.5 text-[12.5px] space-y-1.5">
                  <p className="font-semibold text-black">
                    Tersimpan ke Google Sheets
                  </p>
                  <p className="text-black/65">
                    Baris pesanan sudah ditambahkan ke <strong>{linkedSpreadsheet.title}</strong>.
                  </p>
                  <a
                    href={linkedSpreadsheet.spreadsheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-black underline underline-offset-4"
                  >
                    <span>Buka Spreadsheet</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ) : (
                <div className="rounded-lg bg-[#F7F7F7] border border-black/10 p-3.5 text-[12.5px] space-y-2">
                  <p className="text-black/75">
                    {syncResult?.error
                      ? `Belum tersinkron ke Google Sheets: ${syncResult.error}`
                      : 'Pesanan tersimpan lokal. Hubungkan Google Sheets atau unduh CSV di bagian Rekap.'}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => downloadOrdersCsv([lastOrder])}
                      className="inline-flex items-center gap-1 font-semibold text-black underline underline-offset-4 cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      <span>Unduh CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onJumpToRekap();
                      }}
                      className="font-semibold text-black underline underline-offset-4 cursor-pointer"
                    >
                      Atur Google Sheets
                    </button>
                  </div>
                </div>
              )}

              <div className="rounded-lg bg-[#F7F7F7] p-4 space-y-2.5">
                <p className="text-[12px] font-semibold text-black">Ringkasan Pesanan</p>
                <div className="divide-y divide-black/10">
                  {lastOrder.items.map((item, idx) => (
                    <div
                      key={`${item.title}-${idx}`}
                      className="py-2 flex items-center justify-between text-[13px]"
                    >
                      <span className="text-black/80">
                        Macer {item.title} · {item.size}
                        {item.extraPacking ? ' (+ Packing)' : ''} × {item.quantity}
                      </span>
                      <span className="font-semibold text-black tabular-nums">
                        {formatRupiah(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-black/10 flex justify-between text-[14px] font-bold text-black">
                  <span>Total</span>
                  <span className="tabular-nums">{formatRupiah(lastOrder.subtotal)}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <a
                href={buildWhatsAppCheckoutUrl(
                  [
                    `Halo saya ${lastOrder.customerName}, ingin memesan:`,
                    `No. Pesanan: ${lastOrder.id}`,
                    ...lastOrder.items.map(
                      (item) =>
                        `- Macer ${item.title} (${item.size}${item.extraPacking ? ' + Ekstra Packing' : ''}) x${item.quantity}`
                    ),
                    `Total: ${formatRupiah(lastOrder.subtotal)}`,
                    `Alamat: ${lastOrder.address}, ${lastOrder.city}`,
                    `No. WA: ${lastOrder.phone}`,
                  ].join('\n')
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-lg bg-[#187E3C] text-white text-[13px] font-semibold hover:bg-[#146932] transition-colors inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={1.8} />
                <span>Kirim Pesanan via WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-lg bg-black text-white text-[13px] font-semibold hover:bg-black/85 transition-colors cursor-pointer"
              >
                Kembali ke Etalase
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
