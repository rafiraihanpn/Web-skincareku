import React, { useState } from 'react';
import { 
  Printer, 
  Bluetooth, 
  CheckCircle2, 
  Store, 
  Save, 
  RefreshCw, 
  Check, 
  FileText 
} from 'lucide-react';
import { usePOSContext } from '../../context/POSContext';
import { ReceiptPrintModal } from './ReceiptPrintModal';

export const POSPrinterSettingsView: React.FC = () => {
  const { 
    printerConfig, 
    updatePrinterConfig, 
    storeProfile, 
    updateStoreProfile,
    isPrinterConnected,
    connectedPrinterName,
    setPrinterConnected
  } = usePOSContext();

  const [storeName, setStoreName] = useState(storeProfile.storeName);
  const [storeAddress, setStoreAddress] = useState(storeProfile.address);
  const [storePhone, setStorePhone] = useState(storeProfile.phone);
  const [receiptFooter, setReceiptFooter] = useState(printerConfig.receiptFooter);
  const [paperSize, setPaperSize] = useState<'58mm' | '80mm'>(printerConfig.paperSize || '58mm');
  const [autoPrint, setAutoPrint] = useState(printerConfig.autoPrint);

  const [isSaved, setIsSaved] = useState(false);
  const [showTestPrint, setShowTestPrint] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateStoreProfile({
      storeName,
      address: storeAddress,
      phone: storePhone,
      footer: receiptFooter
    });
    updatePrinterConfig({
      storeName,
      storeAddress,
      storePhone,
      receiptFooter,
      paperSize,
      autoPrint
    });

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      
      {/* Header */}
      <div>
        <h2 className="text-xl font-black text-stone-900 tracking-tight flex items-center gap-2">
          <span className="material-symbols-outlined text-[#2D5A43]">print</span>
          <span>Pengaturan Mesin Kasir & Thermal Printer</span>
        </h2>
        <p className="text-xs text-stone-500 mt-0.5">
          Konfigurasi koneksi printer thermal Bluetooth/USB ESC/POS dan template cetak struk
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Printer Connection Card */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#2D5A43] flex items-center justify-center">
                <Printer size={18} />
              </div>
              <div>
                <h3 className="font-bold text-sm text-stone-900">Perangkat Printer Thermal</h3>
                <p className="text-[11px] text-stone-500">Standar ESC/POS 58mm / 80mm</p>
              </div>
            </div>

            <span className={`text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5 ${
              isPrinterConnected ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-stone-600'
            }`}>
              {isPrinterConnected ? <CheckCircle2 size={13} /> : <Bluetooth size={13} />}
              <span>{isPrinterConnected ? `Terhubung (${connectedPrinterName})` : 'Mode Virtual / Siap Sambung'}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">Ukuran Kertas Thermal</label>
              <select
                value={paperSize}
                onChange={(e) => setPaperSize(e.target.value as any)}
                className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none font-bold text-stone-800"
              >
                <option value="58mm">58mm (Standar POS Mobile / Desktop)</option>
                <option value="80mm">80mm (Lebar / Printer Kasir Resto & Klinik)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">Opsi Auto Print</label>
              <label className="flex items-center gap-2 p-2.5 bg-stone-50 border border-stone-200 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoPrint}
                  onChange={(e) => setAutoPrint(e.target.checked)}
                  className="rounded text-[#2D5A43] focus:ring-[#2D5A43]"
                />
                <span className="text-xs font-medium text-stone-700">Otomatis cetak struk setelah pembayaran</span>
              </label>
            </div>
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setPrinterConnected(!isPrinterConnected, 'POS-5802DD (Thermal 58mm)');
              }}
              className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-xs font-bold transition"
            >
              {isPrinterConnected ? 'Putus Sambungan Printer' : 'Hubungkan Printer Default'}
            </button>

            <button
              type="button"
              onClick={() => setShowTestPrint(true)}
              className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-[#2D5A43] border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Printer size={14} />
              <span>Coba Cetak Struk Uji Coba</span>
            </button>
          </div>
        </div>

        {/* Store Profile Card */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs space-y-4">
          <div className="flex items-center gap-2.5 border-b border-stone-100 pb-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#2D5A43] flex items-center justify-center">
              <Store size={18} />
            </div>
            <div>
              <h3 className="font-bold text-sm text-stone-900">Header & Identitas Toko di Struk Kasir</h3>
              <p className="text-[11px] text-stone-500">Teks ini akan tercetak di bagian atas dan bawah struk</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">Nama Klinik / Toko</label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none font-medium focus:border-[#2D5A43]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">Alamat Fisik</label>
              <input
                type="text"
                value={storeAddress}
                onChange={(e) => setStoreAddress(e.target.value)}
                className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none font-medium focus:border-[#2D5A43]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">Nomor Telepon / WhatsApp Kasir</label>
              <input
                type="text"
                value={storePhone}
                onChange={(e) => setStorePhone(e.target.value)}
                className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none font-medium focus:border-[#2D5A43]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">Pesan Footer Struk Kasir</label>
              <textarea
                rows={2}
                value={receiptFooter}
                onChange={(e) => setReceiptFooter(e.target.value)}
                className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none font-medium focus:border-[#2D5A43]"
              />
            </div>
          </div>
        </div>

        {/* Save CTA */}
        <div className="flex items-center justify-between">
          <div>
            {isSaved && (
              <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5 animate-in fade-in">
                <Check size={16} /> Pengaturan kasir & template struk berhasil disimpan!
              </span>
            )}
          </div>
          <button
            type="submit"
            className="px-6 py-3 bg-[#2D5A43] hover:bg-[#224433] text-white rounded-xl text-xs font-black shadow-md transition active:scale-95 flex items-center gap-2"
          >
            <Save size={16} />
            <span>Simpan Pengaturan Kasir</span>
          </button>
        </div>

      </form>

      {/* Modal Preview Cetak Struk */}
      {showTestPrint && (
        <ReceiptPrintModal
          isOpen={showTestPrint}
          onClose={() => setShowTestPrint(false)}
        />
      )}

    </div>
  );
};
