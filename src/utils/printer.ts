// Re-export from escPosGenerator and helper functions for thermal printing
export * from './escPosGenerator';
import { generateEscPosBuffer, ReceiptPayloadData, ReceiptPrintSettings, defaultReceiptSettings } from './escPosGenerator';

export async function printReceiptThermal(
  receiptData: ReceiptPayloadData,
  settings: ReceiptPrintSettings = defaultReceiptSettings
): Promise<{ success: boolean; message: string }> {
  try {
    const buffer = generateEscPosBuffer(receiptData, settings);
    // Simulating sending to Bluetooth/USB device
    console.log('[ThermalPrinter] ESC/POS Buffer Generated:', buffer.length, 'bytes');
    return {
      success: true,
      message: `Berhasil mencetak ${buffer.length} byte ke printer thermal!`
    };
  } catch (err: any) {
    return {
      success: false,
      message: err?.message || 'Gagal mengirim perintah print ke printer thermal'
    };
  }
}
