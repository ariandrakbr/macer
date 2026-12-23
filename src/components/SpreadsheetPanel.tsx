import { FormEvent, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertCircle,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { formatRupiah } from '../data/products';
import {
  downloadOrdersCsv,
  extractSpreadsheetId,
} from '../lib/googleSheets';
import { LinkedSpreadsheet, OrderRecord, SheetRowOrder } from '../types';
import { GoogleSignInButton } from './GoogleSignInButton';

interface SpreadsheetPanelProps {
  isCheckingAuth: boolean;
  needsAuth: boolean;
  isLoggingIn: boolean;
  authNotice: string | null;
  googleUser: User | null;
  linkedSpreadsheet: LinkedSpreadsheet | null;
  autoSyncEnabled: boolean;
  sheetRows: SheetRowOrder[];
  isLoadingRows: boolean;
  isMutating: boolean;
  sheetError: string | null;
  sheetStatus: string | null;
  localOrders: OrderRecord[];
  onSignIn: () => void;
  onSignOut: () => void;
  onCreateSpreadsheet: () => void;
  onLinkSpreadsheet: (spreadsheetId: string) => void;
  onUnlinkSpreadsheet: () => void;
  onRefreshRows: () => void;
  onSyncLocalOrders: (ordersToSync: OrderRecord[]) => void;
  onToggleAutoSync: (enabled: boolean) => void;
}

export function SpreadsheetPanel({
  isCheckingAuth,
  needsAuth,
  isLoggingIn,
  authNotice,
  googleUser,
  linkedSpreadsheet,
  autoSyncEnabled,
  sheetRows,
  isLoadingRows,
  isMutating,
  sheetError,
  sheetStatus,
  localOrders,
  onSignIn,
  onSignOut,
  onCreateSpreadsheet,
  onLinkSpreadsheet,
  onUnlinkSpreadsheet,
  onRefreshRows,
  onSyncLocalOrders,
  onToggleAutoSync,
}: SpreadsheetPanelProps) {
  const [linkInput, setLinkInput] = useState('');
  const [linkError, setLinkError] = useState('');
  const [confirmSyncOpen, setConfirmSyncOpen] = useState(false);
  const [confirmDisconnectOpen, setConfirmDisconnectOpen] = useState(false);

  const unsyncedOrders = localOrders.filter((order) => !order.syncedToSheet);

  const handleLinkSubmit = (e: FormEvent) => {
    e.preventDefault();
    const id = extractSpreadsheetId(linkInput);
    if (!id) {
      setLinkError('Masukkan link Google Sheets atau ID spreadsheet yang valid.');
      return;
    }
    setLinkError('');
    onLinkSpreadsheet(id);
    setLinkInput('');
  };

  return (
    <section
      id="rekap"
      className="scroll-mt-20 border-t border-black/10 bg-white"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-14 md:py-16">
        {/* Section Heading */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="space-y-1.5">
            <p className="text-[12px] font-medium tracking-[0.14em] uppercase text-[#6B7280]">
              Google Sheets
            </p>
            <h2 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-black">
              Rekap Spreadsheet Checkout
            </h2>
            <p className="text-[14px] text-black/65 max-w-[60ch]">
              Setiap hasil checkout dicatat menjadi satu baris rapi berisi nomor pesanan, penerima, varian 30 ml, ekstra packing, dan total bayar Rupiah.
            </p>
          </div>

          <button
            type="button"
            onClick={() => downloadOrdersCsv(localOrders)}
            disabled={localOrders.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-black/15 text-[13px] font-semibold text-black hover:border-black transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" strokeWidth={1.7} />
            <span>Unduh CSV ({localOrders.length})</span>
          </button>
        </div>

        {/* Auth Checking State */}
        {isCheckingAuth ? (
          <div className="rounded-xl bg-[#F7F7F7] border border-black/[0.06] p-10 flex items-center justify-center gap-3 text-[14px] text-black/65">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Memeriksa koneksi Google Sheets...</span>
          </div>
        ) : needsAuth ? (
          /* Signed-Out State — No Fake/Seeded Workspace Data */
          <div className="rounded-xl bg-[#F7F7F7] border border-black/[0.06] p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="flex items-center gap-2.5 text-black">
                <FileSpreadsheet className="w-5 h-5" strokeWidth={1.6} />
                <h3 className="text-[17px] font-bold">Hubungkan ke Google Sheets</h3>
              </div>
              <p className="text-[14px] leading-relaxed text-black/70 max-w-[62ch]">
                Masuk dengan akun Google untuk membuat spreadsheet baru bernama{' '}
                <strong className="text-black">MACER — Rekap Pesanan Checkout</strong>, mencatat pesanan otomatis saat checkout selesai, dan melihat tabel data langsung dari Google Sheets Anda.
              </p>
              {authNotice && (
                <p className="text-[13px] font-medium text-red-700 pt-1" role="alert">
                  {authNotice}
                </p>
              )}
            </div>

            <div className="lg:col-span-4 flex flex-col items-start lg:items-end gap-3">
              <GoogleSignInButton onClick={onSignIn} disabled={isLoggingIn} />
              <p className="text-[12px] text-[#6B7280] lg:text-right">
                Akses digunakan khusus untuk membaca &amp; menulis spreadsheet pesanan Anda.
              </p>
            </div>
          </div>
        ) : (
          /* Authenticated Google Sheets Workspace */
          <div className="space-y-6">
            {/* Connected Bar */}
            <div className="rounded-xl bg-[#F7F7F7] border border-black/[0.06] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#6B7280]">
                  <span>Terhubung sebagai</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-black truncate">
                    {googleUser?.displayName || googleUser?.email}
                  </span>
                  {googleUser?.email && googleUser?.displayName && (
                    <span className="truncate">({googleUser.email})</span>
                  )}
                </div>

                {linkedSpreadsheet ? (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h3 className="text-[16px] font-bold text-black truncate">
                      {linkedSpreadsheet.title}
                    </h3>
                    <span className="text-[12px] text-[#6B7280]">
                      Tab: {linkedSpreadsheet.sheetName}
                    </span>
                    <a
                      href={linkedSpreadsheet.spreadsheetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[12px] font-semibold text-black underline underline-offset-4 decoration-black/40 hover:decoration-black whitespace-nowrap"
                    >
                      <span>Buka di Google Sheets</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ) : (
                  <p className="text-[14px] text-black/75">
                    Belum ada spreadsheet yang ditautkan. Buat baru atau tempel link spreadsheet Anda.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {linkedSpreadsheet && (
                  <>
                    <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-black/10 text-[12px] font-medium text-black cursor-pointer select-none whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={autoSyncEnabled}
                        onChange={(e) => onToggleAutoSync(e.target.checked)}
                        className="w-3.5 h-3.5 accent-black"
                      />
                      <span>Auto-catat checkout</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => setConfirmDisconnectOpen(true)}
                      className="px-3.5 py-2 rounded-lg border border-black/15 bg-white text-[12px] font-semibold text-black hover:border-black transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Ganti Sheet
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-black/15 bg-white text-[12px] font-semibold text-black hover:border-black transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar</span>
                </button>
              </div>
            </div>

            {/* Status / Error Messages */}
            {sheetStatus && (
              <div
                role="status"
                className="rounded-lg bg-[#F7F7F7] border border-black/10 px-4 py-3 text-[13px] font-medium text-black"
              >
                {sheetStatus}
              </div>
            )}

            {sheetError && (
              <div
                role="alert"
                className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-[13px] text-red-800 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{sheetError}</span>
                </div>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="text-[12px] font-semibold underline underline-offset-4 hover:text-red-950 cursor-pointer whitespace-nowrap"
                >
                  Hubungkan Ulang
                </button>
              </div>
            )}

            {/* Create / Link Spreadsheet Controls */}
            {!linkedSpreadsheet ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-xl border border-black/10 p-6 sm:p-7 flex flex-col justify-between gap-5">
                  <div className="space-y-2">
                    <h4 className="text-[16px] font-bold text-black">
                      Buat Spreadsheet Baru Otomatis
                    </h4>
                    <p className="text-[13.5px] leading-relaxed text-black/65">
                      Sistem akan membuat file baru lengkap dengan 13 kolom (No. Pesanan, Tanggal, Nama, WhatsApp, Alamat, Detail Produk, Ekstra Packing, Qty, Subtotal, Total Bayar, Status) dan format Rupiah.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={onCreateSpreadsheet}
                    className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-3 rounded-lg bg-black text-white text-[13px] font-semibold hover:bg-black/85 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isMutating ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                    <span>Buat Spreadsheet Baru</span>
                  </button>
                </div>

                <form
                  onSubmit={handleLinkSubmit}
                  className="rounded-xl border border-black/10 p-6 sm:p-7 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-2">
                    <h4 className="text-[16px] font-bold text-black">
                      Tautkan Spreadsheet yang Sudah Ada
                    </h4>
                    <p className="text-[13.5px] leading-relaxed text-black/65">
                      Tempel URL atau ID spreadsheet Google Sheets Anda jika sudah memiliki file rekap penjualan.
                    </p>
                    <input
                      type="text"
                      value={linkInput}
                      onChange={(e) => setLinkInput(e.target.value)}
                      placeholder="https://docs.google.com/spreadsheets/d/..."
                      className="mt-2 w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-[13px] text-black placeholder:text-[#9CA3AF] focus:outline-none focus:border-black"
                    />
                    {linkError && (
                      <p className="text-[12px] text-red-700 font-medium">{linkError}</p>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={isMutating}
                    className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-3 rounded-lg border border-black text-black text-[13px] font-semibold hover:bg-black hover:text-white disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Link2 className="w-4 h-4" />
                    <span>Tautkan Spreadsheet</span>
                  </button>
                </form>
              </div>
            ) : (
              /* Live Spreadsheet Data Table */
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[13px] text-[#6B7280] tabular-nums">
                    {sheetRows.length} baris pesanan tersimpan di Google Sheets
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {unsyncedOrders.length > 0 && (
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => setConfirmSyncOpen(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-black text-white text-[12px] font-semibold hover:bg-black/85 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Sinkronkan {unsyncedOrders.length} Pesanan Lokal</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isLoadingRows}
                      onClick={onRefreshRows}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-black/15 text-[12px] font-semibold text-black hover:border-black disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoadingRows ? 'animate-spin' : ''}`} />
                      <span>Muat Ulang</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-black/10 overflow-hidden bg-white">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[980px]">
                      <thead>
                        <tr className="bg-[#F7F7F7] border-b border-black/10 text-[12px] font-semibold text-black">
                          <th className="py-3.5 px-4 whitespace-nowrap">No. Pesanan</th>
                          <th className="py-3.5 px-4 whitespace-nowrap">Tanggal</th>
                          <th className="py-3.5 px-4 whitespace-nowrap">Pelanggan</th>
                          <th className="py-3.5 px-4 whitespace-nowrap">WhatsApp</th>
                          <th className="py-3.5 px-4">Detail Produk (30ml)</th>
                          <th className="py-3.5 px-4 whitespace-nowrap">Packing</th>
                          <th className="py-3.5 px-4 whitespace-nowrap text-right">Qty</th>
                          <th className="py-3.5 px-4 whitespace-nowrap text-right">Total Bayar</th>
                          <th className="py-3.5 px-4 whitespace-nowrap">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/[0.06] text-[13px] text-black/80">
                        {isLoadingRows ? (
                          Array.from({ length: 3 }).map((_, idx) => (
                            <tr key={idx}>
                              <td colSpan={9} className="py-4 px-4">
                                <div className="h-4 bg-[#F7F7F7] rounded animate-pulse w-full" />
                              </td>
                            </tr>
                          ))
                        ) : sheetRows.length === 0 ? (
                          <tr>
                            <td colSpan={9} className="py-12 px-4 text-center">
                              <p className="text-[14px] font-semibold text-black">
                                Belum ada pesanan di spreadsheet ini
                              </p>
                              <p className="text-[13px] text-[#6B7280] mt-1">
                                Setiap checkout baru akan otomatis masuk ke tabel ini dan file Google Sheets Anda.
                              </p>
                            </td>
                          </tr>
                        ) : (
                          sheetRows.map((row, idx) => (
                            <tr key={`${row.orderId}-${idx}`} className="hover:bg-[#FAFAFA]">
                              <td className="py-3.5 px-4 font-semibold text-black whitespace-nowrap tabular-nums">
                                {row.orderId}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap text-[#6B7280] text-[12px]">
                                {row.timestamp}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap font-medium text-black">
                                {row.customerName}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap tabular-nums">
                                {row.phone}
                              </td>
                              <td className="py-3.5 px-4 max-w-[260px]">
                                <span className="line-clamp-2">{row.productSummary}</span>
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                {row.extraPacking || 'Tidak'}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap text-right tabular-nums">
                                {row.totalQty}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap text-right font-semibold text-black tabular-nums">
                                {row.totalAmount}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap text-[12px] text-[#6B7280]">
                                {row.status || 'Menunggu Konfirmasi'}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Confirmation Dialog: Sync Local Orders to Google Sheets */}
        {confirmSyncOpen && linkedSpreadsheet && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px] animate-fade-in"
            role="dialog"
            aria-modal="true"
            aria-label="Konfirmasi sinkronisasi pesanan"
            onClick={() => setConfirmSyncOpen(false)}
          >
            <div
              className="w-full max-w-[440px] bg-white rounded-xl shadow-2xl p-6 space-y-5 animate-fade-slide-up"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-2">
                <h3 className="text-[18px] font-bold text-black">
                  Tulis {unsyncedOrders.length} pesanan ke Google Sheets?
                </h3>
                <p className="text-[13px] text-black/70 leading-relaxed">
                  Tindakan ini akan menambahkan {unsyncedOrders.length} baris pesanan berikut ke tab{' '}
                  <strong>{linkedSpreadsheet.sheetName}</strong> di spreadsheet{' '}
                  <strong>{linkedSpreadsheet.title}</strong>:
                </p>
                <ul className="max-h-[160px] overflow-y-auto rounded-lg bg-[#F7F7F7] p-3 space-y-1.5 text-[12px]">
                  {unsyncedOrders.map((order) => (
                    <li key={order.id} className="flex justify-between gap-2">
                      <span className="font-medium text-black truncate">
                        {order.id} · {order.customerName}
                      </span>
                      <span className="tabular-nums text-[#6B7280] shrink-0">
                        {formatRupiah(order.subtotal).replace(',00', '')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmSyncOpen(false)}
                  className="px-4 py-2.5 rounded-lg border border-black/15 text-[13px] font-semibold text-black hover:border-black transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmSyncOpen(false);
                    onSyncLocalOrders(unsyncedOrders);
                  }}
                  className="px-4 py-2.5 rounded-lg bg-black text-white text-[13px] font-semibold hover:bg-black/85 transition-colors cursor-pointer"
                >
                  Konfirmasi &amp; Kirim
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Confirmation Dialog: Unlink Spreadsheet */}
        {confirmDisconnectOpen && linkedSpreadsheet && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px] animate-fade-in"
            role="dialog"
            aria-modal="true"
            aria-label="Konfirmasi ganti spreadsheet"
            onClick={() => setConfirmDisconnectOpen(false)}
          >
            <div
              className="w-full max-w-[420px] bg-white rounded-xl shadow-2xl p-6 space-y-5 animate-fade-slide-up"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-2">
                <h3 className="text-[18px] font-bold text-black">
                  Lepas tautan spreadsheet?
                </h3>
                <p className="text-[13px] text-black/70 leading-relaxed">
                  Tautan ke <strong>{linkedSpreadsheet.title}</strong> akan dilepas dari aplikasi ini. File dan data di Google Sheets Anda tetap aman dan tidak dihapus.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmDisconnectOpen(false)}
                  className="px-4 py-2.5 rounded-lg border border-black/15 text-[13px] font-semibold text-black hover:border-black transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDisconnectOpen(false);
                    onUnlinkSpreadsheet();
                  }}
                  className="px-4 py-2.5 rounded-lg bg-black text-white text-[13px] font-semibold hover:bg-black/85 transition-colors cursor-pointer"
                >
                  Lepas Tautan
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
