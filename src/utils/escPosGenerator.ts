// Utility for generating raw ESC/POS command buffers for thermal receipt printers (58mm / 80mm)

export type PaperSize = '58MM' | '80MM' | '58MM-ON-80MM';

export interface ReceiptPrintSettings {
  paperSize: PaperSize;
  showAddress: boolean;
  showPhone: boolean;
  showCustomerName: boolean;
  showCashierName: boolean;
  showTax: boolean;
  showDiscount: boolean;
  footerMessage: string;
}

export interface ReceiptItem {
  name: string;
  quantity: number;
  price: number;
  discount?: number;
  subtotal?: number;
}

export interface ReceiptPayloadData {
  storeName?: string;
  storeAddress?: string;
  storePhone?: string;
  receiptNumber?: string;
  orderNumber?: string;
  date?: string | Date;
  cashierName?: string;
  customerName?: string;
  items: ReceiptItem[];
  subtotal: number;
  discountPromo?: number;
  manualDiscount?: number;
  taxAmount?: number;
  total: number;
  paymentMethod: string;
  cashReceived?: number;
  change?: number;
  footerMessage?: string;
}

export const defaultReceiptSettings: ReceiptPrintSettings = {
  paperSize: '58MM-ON-80MM',
  showAddress: true,
  showPhone: true,
  showCustomerName: true,
  showCashierName: true,
  showTax: true,
  showDiscount: true,
  footerMessage: 'Barang yang sudah dibeli tidak dapat ditukar/dikembalikan. Stay Glowing! ✨'
};

export const ESC = 0x1b;
export const FS = 0x1c;
export const GS = 0x1d;

export const ESC_POS_COMMANDS = {
  INIT: [ESC, 0x40],
  ALIGN_LEFT: [ESC, 0x61, 0x00],
  ALIGN_CENTER: [ESC, 0x61, 0x01],
  ALIGN_RIGHT: [ESC, 0x61, 0x02],
  BOLD_ON: [ESC, 0x45, 0x01],
  BOLD_OFF: [ESC, 0x45, 0x00],
  DOUBLE_HEIGHT_ON: [ESC, 0x21, 0x10],
  DOUBLE_WIDTH_ON: [ESC, 0x21, 0x20],
  DOUBLE_SIZE_ON: [ESC, 0x21, 0x30],
  RESET_SIZE: [ESC, 0x21, 0x00],
  LINE_FEED: [0x0a],
  FEED_LINES: (n: number) => [ESC, 0x64, Math.max(1, Math.min(255, n))],
  PAPER_CUT_FULL: [GS, 0x56, 0x00],
  PAPER_CUT_PARTIAL: [GS, 0x56, 0x42, 0x00],
};

export function encodeText(text: string): Uint8Array {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(text);
  }
  const arr = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) {
    arr[i] = text.charCodeAt(i) & 0xff;
  }
  return arr;
}

export function formatTwoColumns(left: string, right: string, maxChars: number): string {
  const rightLen = right.length;
  const leftMax = Math.max(1, maxChars - rightLen - 1);
  const truncatedLeft = left.length > leftMax ? left.slice(0, Math.max(1, leftMax - 1)) + '…' : left;
  const spaces = Math.max(1, maxChars - truncatedLeft.length - rightLen);
  return truncatedLeft + ' '.repeat(spaces) + right;
}

export function wrapText(text: string, maxWidth: number): string[] {
  if (text.length <= maxWidth) return [text];
  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    if (!currentLine) {
      currentLine = word;
    } else if ((currentLine + ' ' + word).length <= maxWidth) {
      currentLine += ' ' + word;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

export function generateEscPosBuffer(
  receiptData: ReceiptPayloadData,
  settings: ReceiptPrintSettings = defaultReceiptSettings
): Uint8Array {
  const buffer: number[] = [];

  const pushBytes = (...bytes: number[]) => {
    buffer.push(...bytes);
  };

  const pushText = (text: string) => {
    const encoded = encodeText(text);
    for (let i = 0; i < encoded.length; i++) {
      buffer.push(encoded[i]);
    }
  };

  const pushLine = (text: string = '') => {
    if (text) pushText(text);
    pushBytes(...ESC_POS_COMMANDS.LINE_FEED);
  };

  const maxChars = settings.paperSize === '80MM' ? 48 : 32;
  const dividerLine = '-'.repeat(maxChars);
  const doubleDivider = '='.repeat(maxChars);

  // 1. Initialize printer
  pushBytes(...ESC_POS_COMMANDS.INIT);

  // 2. Header Section
  pushBytes(...ESC_POS_COMMANDS.ALIGN_CENTER);
  pushBytes(...ESC_POS_COMMANDS.DOUBLE_SIZE_ON);
  pushBytes(...ESC_POS_COMMANDS.BOLD_ON);
  pushLine(receiptData.storeName || 'SKINCAREKU CLINIC & POS');
  pushBytes(...ESC_POS_COMMANDS.RESET_SIZE);
  pushBytes(...ESC_POS_COMMANDS.BOLD_OFF);
  pushLine('Skin Health, Bright & Care');

  if (settings.showAddress && receiptData.storeAddress) {
    const addressLines = wrapText(receiptData.storeAddress, maxChars);
    addressLines.forEach((line) => pushLine(line));
  }

  if (settings.showPhone && receiptData.storePhone) {
    pushLine('Telp / WA: ' + receiptData.storePhone);
  }

  pushLine(dividerLine);

  // 3. Metadata
  pushBytes(...ESC_POS_COMMANDS.ALIGN_LEFT);
  if (receiptData.receiptNumber) {
    pushLine(formatTwoColumns('No. Struk:', receiptData.receiptNumber, maxChars));
  }
  if (receiptData.orderNumber) {
    pushLine(formatTwoColumns('No. Antrian:', '#' + receiptData.orderNumber, maxChars));
  }
  const dateStr =
    receiptData.date instanceof Date
      ? receiptData.date.toLocaleString('id-ID')
      : (receiptData.date || new Date().toLocaleString('id-ID'));
  pushLine(formatTwoColumns('Waktu:', dateStr, maxChars));

  if (settings.showCashierName && receiptData.cashierName) {
    pushLine(formatTwoColumns('Kasir:', receiptData.cashierName, maxChars));
  }
  if (settings.showCustomerName && receiptData.customerName) {
    pushLine(formatTwoColumns('Pelanggan:', receiptData.customerName, maxChars));
  }

  pushLine(dividerLine);

  // 4. Items List
  receiptData.items.forEach((item) => {
    const qtyPrice = `${item.quantity}x @Rp ${item.price.toLocaleString('id-ID')}`;
    const subtotalVal = item.subtotal ?? (item.quantity * item.price);
    const subtotalText = `Rp ${subtotalVal.toLocaleString('id-ID')}`;

    const nameLines = wrapText(item.name, maxChars);
    nameLines.forEach((nl) => pushLine(nl));
    pushLine(formatTwoColumns(`  ${qtyPrice}`, subtotalText, maxChars));
  });

  pushLine(dividerLine);

  // 5. Totals
  pushLine(formatTwoColumns('Subtotal', `Rp ${receiptData.subtotal.toLocaleString('id-ID')}`, maxChars));
  if (settings.showDiscount && receiptData.discountPromo && receiptData.discountPromo > 0) {
    pushLine(formatTwoColumns('Diskon Promo', `-Rp ${receiptData.discountPromo.toLocaleString('id-ID')}`, maxChars));
  }
  if (settings.showTax && receiptData.taxAmount && receiptData.taxAmount > 0) {
    pushLine(formatTwoColumns('PPN (11%)', `Rp ${receiptData.taxAmount.toLocaleString('id-ID')}`, maxChars));
  }

  pushBytes(...ESC_POS_COMMANDS.BOLD_ON);
  pushLine(formatTwoColumns('TOTAL TAGIHAN', `Rp ${receiptData.total.toLocaleString('id-ID')}`, maxChars));
  pushBytes(...ESC_POS_COMMANDS.BOLD_OFF);
  pushLine(doubleDivider);

  // 6. Payment info
  pushLine(formatTwoColumns('Metode Pembayaran', receiptData.paymentMethod, maxChars));
  if (receiptData.cashReceived !== undefined && receiptData.cashReceived > 0) {
    pushLine(formatTwoColumns('Tunai Diterima', `Rp ${receiptData.cashReceived.toLocaleString('id-ID')}`, maxChars));
  }
  if (receiptData.change !== undefined) {
    pushLine(formatTwoColumns('Kembalian', `Rp ${receiptData.change.toLocaleString('id-ID')}`, maxChars));
  }

  // 7. Footer
  pushBytes(...ESC_POS_COMMANDS.ALIGN_CENTER);
  pushLine();
  const footerText = settings.footerMessage || receiptData.footerMessage || 'Terima kasih telah berbelanja di Skincareku!';
  const footerLines = wrapText(footerText, maxChars);
  footerLines.forEach((fl) => pushLine(fl));
  pushLine('Solusi Kulit Sehat, Cerah & Terawat ✨');
  pushLine();

  // 8. Feed & Cut
  pushBytes(...ESC_POS_COMMANDS.FEED_LINES(4));
  pushBytes(...ESC_POS_COMMANDS.PAPER_CUT_PARTIAL);

  return new Uint8Array(buffer);
}

export default generateEscPosBuffer;
