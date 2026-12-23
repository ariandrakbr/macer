import { LinkedSpreadsheet, OrderRecord, SheetRowOrder } from '../types';

export const SHEET_HEADERS = [
  'No. Pesanan',
  'Tanggal & Waktu',
  'Nama Pelanggan',
  'No. WhatsApp',
  'Alamat Lengkap',
  'Kota / Kode Pos',
  'Detail Produk (30ml)',
  'Ekstra Packing',
  'Total Qty',
  'Subtotal Produk (Rp)',
  'Biaya Ekstra Packing (Rp)',
  'Total Bayar (Rp)',
  'Status',
];

const SHEETS_BASE_URL = 'https://sheets.googleapis.com/v4/spreadsheets';

export class SheetsApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'SheetsApiError';
    this.status = status;
  }
}

export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match?.[1]) return match[1];
  if (/^[a-zA-Z0-9-_]{20,}$/.test(trimmed)) return trimmed;
  return null;
}

function formatOrderToRow(order: OrderRecord): (string | number)[] {
  const hasPacking = order.packingFee > 0;
  const productSummary = order.items
    .map(
      (item) =>
        `Macer ${item.title} (${item.size}${item.extraPacking ? ' + Packing' : ''}) x${item.quantity}`
    )
    .join(', ');

  return [
    order.id,
    order.createdAt,
    order.customerName,
    order.phone,
    order.address,
    order.city,
    productSummary,
    hasPacking ? 'Ya' : 'Tidak',
    order.totalQty,
    order.productSubtotal,
    order.packingFee,
    order.subtotal,
    order.status || 'Menunggu Konfirmasi',
  ];
}

function quoteSheetName(sheetName: string): string {
  return `'${sheetName.replace(/'/g, "''")}'`;
}

async function parseError(res: Response, fallback: string): Promise<SheetsApiError> {
  let detail = fallback;
  try {
    const json = (await res.json()) as { error?: { message?: string } };
    if (json?.error?.message) {
      detail = json.error.message;
    }
  } catch {
    // Keep fallback error message
  }
  return new SheetsApiError(detail, res.status);
}

export async function createOrderSpreadsheet(accessToken: string): Promise<LinkedSpreadsheet> {
  const defaultSheetTitle = 'Rekap Pesanan';

  const createRes = await fetch(SHEETS_BASE_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: 'MACER — Rekap Pesanan Checkout',
        locale: 'id_ID',
      },
      sheets: [
        {
          properties: {
            title: defaultSheetTitle,
            gridProperties: {
              frozenRowCount: 1,
              columnCount: SHEET_HEADERS.length,
              rowCount: 200,
            },
          },
        },
      ],
    }),
  });

  if (!createRes.ok) {
    throw await parseError(createRes, 'Gagal membuat spreadsheet baru di Google Sheets.');
  }

  const created = (await createRes.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties: { title: string };
    sheets: Array<{ properties: { sheetId: number; title: string } }>;
  };

  const firstSheet = created.sheets[0]?.properties;
  const sheetId = firstSheet?.sheetId ?? 0;
  const sheetName = firstSheet?.title ?? defaultSheetTitle;

  // Write column headers
  const headerRange = encodeURIComponent(`${quoteSheetName(sheetName)}!A1:M1`);
  const headerRes = await fetch(
    `${SHEETS_BASE_URL}/${created.spreadsheetId}/values/${headerRange}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: [SHEET_HEADERS],
      }),
    }
  );

  if (!headerRes.ok) {
    throw await parseError(headerRes, 'Spreadsheet dibuat, namun header kolom gagal ditulis.');
  }

  // Apply clean monochrome header styling + currency formatting + column widths
  const colWidths = [125, 165, 175, 145, 240, 160, 290, 115, 85, 150, 160, 150, 165];
  const requests = [
    {
      repeatCell: {
        range: {
          sheetId,
          startRowIndex: 0,
          endRowIndex: 1,
          startColumnIndex: 0,
          endColumnIndex: SHEET_HEADERS.length,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: { red: 0.08, green: 0.08, blue: 0.08 },
            textFormat: {
              foregroundColor: { red: 1, green: 1, blue: 1 },
              bold: true,
              fontSize: 10,
            },
            horizontalAlignment: 'LEFT',
            verticalAlignment: 'MIDDLE',
            wrapStrategy: 'WRAP',
          },
        },
        fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment,verticalAlignment,wrapStrategy)',
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: 'ROWS', startIndex: 0, endIndex: 1 },
        properties: { pixelSize: 38 },
        fields: 'pixelSize',
      },
    },
    {
      repeatCell: {
        range: {
          sheetId,
          startRowIndex: 1,
          endRowIndex: 200,
          startColumnIndex: 9,
          endColumnIndex: 12,
        },
        cell: {
          userEnteredFormat: {
            numberFormat: {
              type: 'NUMBER',
              pattern: '"Rp "#,##0',
            },
          },
        },
        fields: 'userEnteredFormat.numberFormat',
      },
    },
    {
      setBasicFilter: {
        filter: {
          range: {
            sheetId,
            startRowIndex: 0,
            endRowIndex: 200,
            startColumnIndex: 0,
            endColumnIndex: SHEET_HEADERS.length,
          },
        },
      },
    },
    ...colWidths.map((pixelSize, index) => ({
      updateDimensionProperties: {
        range: {
          sheetId,
          dimension: 'COLUMNS',
          startIndex: index,
          endIndex: index + 1,
        },
        properties: { pixelSize },
        fields: 'pixelSize',
      },
    })),
  ];

  await fetch(`${SHEETS_BASE_URL}/${created.spreadsheetId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ requests }),
  }).catch(() => {
    // Non-fatal: styling enhancement failed, core spreadsheet still works
  });

  return {
    spreadsheetId: created.spreadsheetId,
    spreadsheetUrl: created.spreadsheetUrl,
    title: created.properties.title,
    sheetName,
  };
}

export async function getSpreadsheetMeta(
  accessToken: string,
  spreadsheetId: string
): Promise<LinkedSpreadsheet> {
  const res = await fetch(
    `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties.title`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!res.ok) {
    throw await parseError(res, 'Tidak dapat membuka spreadsheet tersebut. Pastikan ID atau link valid.');
  }

  const data = (await res.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties: { title: string };
    sheets: Array<{ properties: { title: string } }>;
  };

  const firstSheetName = data.sheets?.[0]?.properties?.title;
  if (!firstSheetName) {
    throw new SheetsApiError('Spreadsheet tidak memiliki tab yang dapat dibaca.', 400);
  }

  return {
    spreadsheetId: data.spreadsheetId,
    spreadsheetUrl: data.spreadsheetUrl,
    title: data.properties.title,
    sheetName: firstSheetName,
  };
}

export async function ensureSheetHeaders(
  accessToken: string,
  spreadsheetId: string,
  sheetName: string
): Promise<void> {
  const range = encodeURIComponent(`${quoteSheetName(sheetName)}!A1:M1`);
  const checkRes = await fetch(
    `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}/values/${range}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!checkRes.ok) {
    throw await parseError(checkRes, 'Gagal membaca header spreadsheet.');
  }

  const checkData = (await checkRes.json()) as { values?: string[][] };
  const hasContent = Boolean(checkData.values?.[0]?.some((cell) => String(cell).trim().length > 0));
  if (!hasContent) {
    const putRes = await fetch(
      `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}/values/${range}?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: [SHEET_HEADERS] }),
      }
    );
    if (!putRes.ok) {
      throw await parseError(putRes, 'Gagal menyiapkan header kolom spreadsheet.');
    }
  }
}

export async function appendOrdersToSheet(
  accessToken: string,
  spreadsheetId: string,
  sheetName: string,
  orders: OrderRecord[]
): Promise<void> {
  if (orders.length === 0) return;

  await ensureSheetHeaders(accessToken, spreadsheetId, sheetName);

  const range = encodeURIComponent(`${quoteSheetName(sheetName)}!A:M`);
  const res = await fetch(
    `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: orders.map(formatOrderToRow),
      }),
    }
  );

  if (!res.ok) {
    throw await parseError(res, 'Gagal mencatat pesanan ke Google Sheets.');
  }
}

export async function readOrdersFromSheet(
  accessToken: string,
  spreadsheetId: string,
  sheetName: string
): Promise<SheetRowOrder[]> {
  const range = encodeURIComponent(`${quoteSheetName(sheetName)}!A2:M500`);
  const res = await fetch(
    `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}/values/${range}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!res.ok) {
    throw await parseError(res, 'Gagal memuat data pesanan dari Google Sheets.');
  }

  const data = (await res.json()) as { values?: string[][] };
  const rows = data.values ?? [];

  return rows
    .filter((row) => row.some((cell) => String(cell ?? '').trim().length > 0))
    .map((row) => ({
      orderId: row[0] ?? '',
      timestamp: row[1] ?? '',
      customerName: row[2] ?? '',
      phone: row[3] ?? '',
      address: row[4] ?? '',
      city: row[5] ?? '',
      productSummary: row[6] ?? '',
      extraPacking: row[7] ?? '',
      totalQty: row[8] ?? '',
      productSubtotal: row[9] ?? '',
      packingFee: row[10] ?? '',
      totalAmount: row[11] ?? '',
      status: row[12] ?? '',
    }))
    .reverse();
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadOrdersCsv(orders: OrderRecord[]): void {
  const rows = [
    SHEET_HEADERS.map(escapeCsvCell).join(','),
    ...orders.map((order) => formatOrderToRow(order).map(escapeCsvCell).join(',')),
  ];
  const csvContent = '\uFEFF' + rows.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `macer-rekap-pesanan-${today}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
