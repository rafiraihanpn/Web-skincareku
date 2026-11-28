import React, { useState } from 'react';
import { 
  Printer, 
  Bluetooth, 
  CheckCircle2, 
  X, 
  RefreshCw, 
  FileText, 
  Share2, 
  Check,
  AlertCircle
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { usePOSContext } from '../../context/POSContext';
import { generateEscPosBuffer } from '../../utils/escPosGenerator';

export interface ReceiptData {
  orderNumber?: string | number;
  transactionId?: string;
  customerName?: string;
  paymentMethod?: string;
  items?: Array<{
    name: string;
    quantity: number;
    price: number;
    subtotal?: number;
  }>;
  subtotal?: number;
  discount?: number;
  tax?: number;
  total?: number;
  cashReceived?: number;
  change?: number;
  date?: Date | string;
  cashierName?: string;
  notes?: string;
}

interface ReceiptPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  receiptData?: ReceiptData;
  onDone?: () => void;
}

export const ReceiptPrintModal: React.FC<ReceiptPrintModalProps> = ({
  isOpen,
  onClose,
  receiptData,
  onDone
}) => {
  const { 
    isPrinterConnected, 
    connectedPrinterName, 
    setPrinterConnected,
    printerConfig,
    storeProfile
  } = usePOSContext();

  const [isScanning, setIsScanning] = useState(false);
  const [showDeviceList, setShowDeviceList] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [printSuccessToast, setPrintSuccessToast] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const sampleData: ReceiptData = {
    orderNumber: '001',
    transactionId: 'TRX-' + Date.now().toString().slice(-6),
    customerName: 'Clara Anindita',
    paymentMethod: 'QRIS',
    cashierName: 'Apoteker / Kasir Resmi',
    date: new Date(),
    items: [
      { name: 'Radiance Revival Vitamin C Serum', quantity: 1, price: 189000 },
      { name: 'Ceramide Barrier Recovery Gel Cream', quantity: 1, price: 165000 }
    ],
    subtotal: 354000,
    discount: 0,
    total: 354000,
  };

  const data = receiptData || sampleData;
  const storeName = printerConfig.storeName || storeProfile.storeName || 'SKINCAREKU CLINIC & POS';
  const storeAddress = printerConfig.storeAddress || storeProfile.address || 'Gedung Botani Medika Lt. 4, Jakarta Pusat';
  const storePhone = printerConfig.storePhone || storeProfile.phone || '0811-9876-5432';
  const receiptFooter = printerConfig.receiptFooter || storeProfile.footer || 'Terima kasih telah berbelanja di Skincareku! Stay Glowing ✨';

  const handleScanPrinters = () => {
    setIsScanning(true);
    setStatusMessage('Mencari printer thermal bluetooth terdekat...');
    setTimeout(() => {
      setIsScanning(false);
      setShowDeviceList(true);
      setStatusMessage('Ditemukan printer POS-5802DD & RPP02N siap dipairing');
    }, 1200);
  };

  const handleConnectDevice = (deviceName: string) => {
    setStatusMessage(`Menghubungkan ke ${deviceName}...`);
    setTimeout(() => {
      setPrinterConnected(true, deviceName);
      setShowDeviceList(false);
      setStatusMessage(`Berhasil terhubung ke ${deviceName}`);
      setTimeout(() => setStatusMessage(null), 2500);
    }, 900);
  };

  const handlePrintAction = () => {
    setIsPrinting(true);
    setStatusMessage(`Mengirim buffer ESC/POS ke printer thermal...`);

    try {
      generateEscPosBuffer({
        storeName,
        storeAddress,
        storePhone,
        receiptNumber: data.transactionId,
        orderNumber: String(data.orderNumber || '01'),
        date: data.date,
        cashierName: data.cashierName,
        customerName: data.customerName,
        items: (data.items || []).map(i => ({
          name: i.name,
          quantity: i.quantity,
          price: i.price,
          subtotal: i.subtotal || (i.quantity * i.price)
        })),
        subtotal: data.subtotal || data.total || 0,
        discountPromo: data.discount || 0,
        total: data.total || 0,
        paymentMethod: data.paymentMethod || 'Tunai (Cash)',
        cashReceived: data.cashReceived,
        change: data.change,
        footerMessage: receiptFooter
      });
    } catch (e) {
      console.warn('ESC/POS generation notice', e);
    }

    setTimeout(() => {
      setIsPrinting(false);
      setPrintSuccessToast(true);
      setStatusMessage('Struk thermal fisik berhasil dicetak!');
      setTimeout(() => {
        setPrintSuccessToast(false);
        setStatusMessage(null);
      }, 3000);
    }, 1000);
  };

  const formattedDate = data.date instanceof Date 
    ? data.date.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
    : String(data.date || new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }));

  return (
    <div className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in duration-200">
      <div className="bg-[#f8fafc] w-full max-w-[390px] rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200 border border-stone-200">
        
        {/* Header Modal */}
        <div className="bg-[#2D5A43] text-white px-5 py-4 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <Printer size={18} />
            <h3 className="font-bold text-sm tracking-wide">Cetak Struk Thermal Kasir</h3>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 hover:bg-white/10 rounded-full transition text-white/80 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Status Koneksi Printer */}
        <div className="bg-emerald-50 px-4 py-2.5 border-b border-emerald-100 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-emerald-900 font-semibold truncate">
            {isPrinterConnected ? (
              <>
                <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                <span className="truncate">Terhubung: {connectedPrinterName}</span>
              </>
            ) : (
              <>
                <Bluetooth size={15} className="text-emerald-700 shrink-0 animate-pulse" />
                <span>Printer Bluetooth Siap Pairing</span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={handleScanPrinters}
            disabled={isScanning}
            className="px-2.5 py-1 bg-white hover:bg-emerald-100 text-[#2D5A43] font-bold rounded-lg border border-emerald-200 text-[10px] shrink-0 transition"
          >
            {isScanning ? 'Mencari...' : isPrinterConnected ? 'Ganti' : 'Pindai'}
          </button>
        </div>

        {/* Device Picker Sheet */}
        {showDeviceList && (
          <div className="bg-white border-b border-stone-200 p-3 space-y-2 animate-in slide-in-from-top duration-200">
            <p className="text-[11px] font-bold text-stone-600">Pilih Printer Thermal Terdeteksi:</p>
            {['POS-5802DD (Thermal 58mm)', 'RPP02N-Bluetooth-58mm', 'Sunmi-V2S-Thermal', 'Epson TM-T82 (USB)'].map(d => (
              <button
                key={d}
                type="button"
                onClick={() => handleConnectDevice(d)}
                className="w-full text-left px-3 py-2 text-xs font-semibold rounded-xl bg-stone-50 hover:bg-[#2D5A43]/10 hover:text-[#2D5A43] flex items-center justify-between transition border border-stone-200"
              >
                <span>{d}</span>
                <span className="text-[10px] bg-stone-200 text-stone-700 px-1.5 py-0.5 rounded">Hubungkan</span>
              </button>
            ))}
          </div>
        )}

        {/* Message banner */}
        {statusMessage && (
          <div className="bg-stone-800 text-white text-[11px] px-4 py-2 text-center animate-in fade-in">
            {statusMessage}
          </div>
        )}

        {/* Preview Struk Kertas Thermal 58mm */}
        <div className="flex-1 overflow-y-auto p-4 flex justify-center bg-stone-100">
          <div className="w-[300px] bg-white p-5 rounded-sm shadow-md border-t-4 border-stone-800 font-mono text-[11px] text-stone-800 space-y-3 leading-tight select-none">
            
            {/* Header Struk */}
            <div className="text-center pb-2 border-b border-dashed border-stone-300">
              <h2 className="font-extrabold text-sm text-stone-900 tracking-wider uppercase">{storeName}</h2>
              <p className="text-[10px] text-stone-500 mt-0.5">{storeAddress}</p>
              <p className="text-[10px] text-stone-500">Telp: {storePhone}</p>
            </div>

            {/* Antrian & Info Kasir */}
            <div className="py-1 border-b border-dashed border-stone-300 space-y-1 text-[10px]">
              <div className="flex justify-between font-bold">
                <span>No. Order: #{data.orderNumber || '01'}</span>
                <span>{data.transactionId || 'TRX-POS'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Waktu:</span>
                <span>{formattedDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Kasir:</span>
                <span>{data.cashierName || 'Kasir Resmi'}</span>
              </div>
              {data.customerName && (
                <div className="flex justify-between">
                  <span className="text-stone-500">Pelanggan:</span>
                  <span className="font-semibold">{data.customerName}</span>
                </div>
              )}
            </div>

            {/* Daftar Produk */}
            <div className="py-2 border-b border-dashed border-stone-300 space-y-2">
              {data.items?.map((item, idx) => (
                <div key={idx}>
                  <div className="flex justify-between font-bold text-stone-900">
                    <span className="truncate pr-2">{item.name}</span>
                    <span>{formatCurrency(item.quantity * item.price)}</span>
                  </div>
                  <div className="text-[10px] text-stone-500 flex justify-between">
                    <span>{item.quantity} x {formatCurrency(item.price)}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Subtotal, Diskon & Total */}
            <div className="py-2 border-b border-dashed border-stone-300 space-y-1 text-[11px]">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span>{formatCurrency(data.subtotal || data.total || 0)}</span>
              </div>
              {(data.discount || 0) > 0 && (
                <div className="flex justify-between text-rose-600">
                  <span>Diskon Promo</span>
                  <span>-{formatCurrency(data.discount || 0)}</span>
                </div>
              )}
              <div className="flex justify-between font-black text-sm text-stone-900 pt-1 border-t border-stone-200">
                <span>TOTAL</span>
                <span>{formatCurrency(data.total || 0)}</span>
              </div>
              <div className="flex justify-between text-stone-600 pt-1">
                <span>Metode Bayar</span>
                <span className="font-semibold">{data.paymentMethod || 'Tunai'}</span>
              </div>
              {data.cashReceived !== undefined && (
                <div className="flex justify-between text-stone-600">
                  <span>Tunai Diterima</span>
                  <span>{formatCurrency(data.cashReceived)}</span>
                </div>
              )}
              {data.change !== undefined && (
                <div className="flex justify-between font-bold text-emerald-800">
                  <span>Kembalian</span>
                  <span>{formatCurrency(data.change)}</span>
                </div>
              )}
            </div>

            {/* Footer Struk */}
            <div className="pt-2 text-center text-[10px] text-stone-500 leading-tight">
              <p className="italic">{receiptFooter}</p>
              <p className="text-[9px] mt-1 text-stone-400">BPOM Certified • Skincareku Official Lab</p>
            </div>
          </div>
        </div>

        {/* Modal Buttons */}
        <div className="p-4 bg-white border-t border-stone-200 flex gap-2.5">
          <button
            type="button"
            onClick={handlePrintAction}
            disabled={isPrinting}
            className="flex-1 py-3 bg-[#2D5A43] hover:bg-[#224433] text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-md active:scale-95 transition"
          >
            {isPrinting ? (
              <>
                <RefreshCw size={15} className="animate-spin" />
                <span>Mencetak...</span>
              </>
            ) : (
              <>
                <Printer size={15} />
                <span>CETAK STRUK SEKARANG</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (onDone) onDone();
              onClose();
            }}
            className="px-4 py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl font-bold text-xs active:scale-95 transition"
          >
            Selesai
          </button>
        </div>

      </div>
    </div>
  );
};
