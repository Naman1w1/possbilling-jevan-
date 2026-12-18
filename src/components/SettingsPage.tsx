import React, { useState } from 'react';
import {
  ArrowLeft,
  Settings,
  Store,
  Receipt,
  Printer,
  Bell,
  Save,
  Check,
  Database,
  Sparkles,
} from 'lucide-react';

interface SettingsPageProps {
  onBack: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onBack }) => {
  const [activeSection, setActiveSection] = useState<
    'restaurant' | 'billing' | 'hardware' | 'notifications'
  >('restaurant');

  // Restaurant Identity
  const [restaurantName, setRestaurantName] = useState('जेवण फॅमिली रेस्टॉरंट');
  const [outletCode, setOutletCode] = useState('JVN-PNQ-01');
  const [gstin, setGstin] = useState('27AABCT1234F1Z5');
  const [fssai, setFssai] = useState('11524034001892');
  const [phone, setPhone] = useState('07969 223344');
  const [address, setAddress] = useState('Sinhagad Road, Pune, Maharashtra 411030');

  // Billing & Tax
  const [gstRate, setGstRate] = useState('5');
  const [serviceCharge, setServiceCharge] = useState('0');
  const [invoicePrefix, setInvoicePrefix] = useState('JVN-');
  const [kotPrefix, setKotPrefix] = useState('KOT-');
  const [roundOffBill, setRoundOffBill] = useState(true);
  const [autoSendEBill, setAutoSendEBill] = useState(true);

  // Hardware & Printers
  const [billPrinterIp, setBillPrinterIp] = useState('192.168.1.100');
  const [kitchenPrinterIp, setKitchenPrinterIp] = useState('192.168.1.102');
  const [paperSize, setPaperSize] = useState<'80mm' | '58mm'>('80mm');
  const [autoPrintKot, setAutoPrintKot] = useState(true);

  // Notifications & KDS
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [autoAcceptSwiggy, setAutoAcceptSwiggy] = useState(false);
  const [lowStockThreshold, setLowStockThreshold] = useState('5');
  const [autoCloudBackup, setAutoCloudBackup] = useState(true);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('All POS & Outlet Settings saved successfully!');
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#f7f4ed] overflow-hidden select-none text-stone-800 font-sans">
      {toastMsg && (
        <div className="fixed top-16 right-5 z-50 bg-stone-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 border border-stone-700">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-[#ede8dd] border-b border-[#ded5c2] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-maroon-800 text-white flex items-center justify-center shadow-2xs">
            <Settings className="w-4 h-4 text-amber-300" />
          </div>
          <div>
            <h2 className="font-roman font-bold text-lg sm:text-xl text-maroon-950 leading-tight">
              POS & Restaurant Settings
            </h2>
            <p className="text-[11px] text-stone-600 font-medium">
              Outlet configuration, billing defaults, thermal printers, KDS audio & backups
            </p>
          </div>
        </div>

        <button
          onClick={onBack}
          className="px-3.5 py-1.5 rounded-lg border border-[#731b21] bg-white hover:bg-stone-50 text-[#731b21] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </button>
      </div>

      {/* Main Content */}
      <form
        onSubmit={handleSaveSettings}
        className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5"
      >
        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'restaurant', label: 'Restaurant Identity', icon: <Store className="w-3.5 h-3.5" /> },
              { id: 'billing', label: 'Billing & Taxation', icon: <Receipt className="w-3.5 h-3.5" /> },
              { id: 'hardware', label: 'Printers & Hardware', icon: <Printer className="w-3.5 h-3.5" /> },
              { id: 'notifications', label: 'KDS, Alerts & Backup', icon: <Bell className="w-3.5 h-3.5" /> },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 transition-all cursor-pointer ${
                activeSection === tab.id
                  ? 'bg-maroon-800 border-maroon-800 text-white shadow-2xs'
                  : 'bg-white border-[#ded5c2] text-stone-700 hover:bg-[#fdfaf6]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {activeSection === 'restaurant' && (
          <div className="bg-white rounded-2xl border border-[#ded5c2] p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 text-xs font-extrabold text-maroon-900 uppercase tracking-wider border-b border-stone-100 pb-2">
              <Store className="w-4 h-4" />
              <span>Outlet & Legal Details</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Restaurant Name</label>
                <input
                  type="text"
                  value={restaurantName}
                  onChange={(e) => setRestaurantName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#fdfaf6] border border-stone-300 rounded-lg font-semibold"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">Outlet Code</label>
                <input
                  type="text"
                  value={outletCode}
                  onChange={(e) => setOutletCode(e.target.value)}
                  className="w-full px-3 py-2 bg-[#fdfaf6] border border-stone-300 rounded-lg font-mono font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">GSTIN Number</label>
                <input
                  type="text"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value)}
                  className="w-full px-3 py-2 bg-[#fdfaf6] border border-stone-300 rounded-lg font-mono font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">FSSAI License No</label>
                <input
                  type="text"
                  value={fssai}
                  onChange={(e) => setFssai(e.target.value)}
                  className="w-full px-3 py-2 bg-[#fdfaf6] border border-stone-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">Helpline / Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-[#fdfaf6] border border-stone-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">Outlet Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-[#fdfaf6] border border-stone-300 rounded-lg"
                />
              </div>
            </div>
          </div>
        )}

        {activeSection === 'billing' && (
          <div className="bg-white rounded-2xl border border-[#ded5c2] p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 text-xs font-extrabold text-maroon-900 uppercase tracking-wider border-b border-stone-100 pb-2">
              <Receipt className="w-4 h-4" />
              <span>Billing, Invoice Numbering & Taxes</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Default GST Rate (%)</label>
                <input
                  type="number"
                  value={gstRate}
                  onChange={(e) => setGstRate(e.target.value)}
                  className="w-full px-3 py-2 bg-[#fdfaf6] border border-stone-300 rounded-lg font-mono font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">Service Charge (%)</label>
                <input
                  type="number"
                  value={serviceCharge}
                  onChange={(e) => setServiceCharge(e.target.value)}
                  className="w-full px-3 py-2 bg-[#fdfaf6] border border-stone-300 rounded-lg font-mono font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">Bill / Invoice Prefix</label>
                <input
                  type="text"
                  value={invoicePrefix}
                  onChange={(e) => setInvoicePrefix(e.target.value)}
                  className="w-full px-3 py-2 bg-[#fdfaf6] border border-stone-300 rounded-lg font-mono font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">KOT Sequence Prefix</label>
                <input
                  type="text"
                  value={kotPrefix}
                  onChange={(e) => setKotPrefix(e.target.value)}
                  className="w-full px-3 py-2 bg-[#fdfaf6] border border-stone-300 rounded-lg font-mono font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-2">
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#fdfaf6] border border-[#e5dccb] cursor-pointer">
                <span className="font-bold text-stone-800">Auto Round-Off Final Bill Amount</span>
                <input
                  type="checkbox"
                  checked={roundOffBill}
                  onChange={(e) => setRoundOffBill(e.target.checked)}
                  className="accent-[#731b21] w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-[#fdfaf6] border border-[#e5dccb] cursor-pointer">
                <span className="font-bold text-stone-800">Send WhatsApp / SMS E-Bill on Settle</span>
                <input
                  type="checkbox"
                  checked={autoSendEBill}
                  onChange={(e) => setAutoSendEBill(e.target.checked)}
                  className="accent-[#731b21] w-4 h-4"
                />
              </label>
            </div>
          </div>
        )}

        {activeSection === 'hardware' && (
          <div className="bg-white rounded-2xl border border-[#ded5c2] p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 text-xs font-extrabold text-maroon-900 uppercase tracking-wider border-b border-stone-100 pb-2">
              <Printer className="w-4 h-4" />
              <span>Thermal Printers & Terminal Hardware</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Bill Thermal Printer IP</label>
                <input
                  type="text"
                  value={billPrinterIp}
                  onChange={(e) => setBillPrinterIp(e.target.value)}
                  className="w-full px-3 py-2 bg-[#fdfaf6] border border-stone-300 rounded-lg font-mono font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">Kitchen KOT Printer IP</label>
                <input
                  type="text"
                  value={kitchenPrinterIp}
                  onChange={(e) => setKitchenPrinterIp(e.target.value)}
                  className="w-full px-3 py-2 bg-[#fdfaf6] border border-stone-300 rounded-lg font-mono font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">Receipt Paper Width</label>
                <select
                  value={paperSize}
                  onChange={(e) => setPaperSize(e.target.value as '80mm' | '58mm')}
                  className="w-full px-3 py-2 bg-[#fdfaf6] border border-stone-300 rounded-lg font-bold"
                >
                  <option value="80mm">80mm Standard Thermal</option>
                  <option value="58mm">58mm Compact Thermal</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#fdfaf6] border border-[#e5dccb] cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={autoPrintKot}
                  onChange={(e) => setAutoPrintKot(e.target.checked)}
                  className="accent-[#731b21] w-4 h-4"
                />
                <span className="font-bold text-stone-800">Auto-Print KOT Slip when order is fired</span>
              </label>

              <button
                type="button"
                onClick={() => showToast(`Test receipt sent to ${billPrinterIp} (${paperSize})!`)}
                className="px-3.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-bold text-stone-800 flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Send Test Print</span>
              </button>
            </div>
          </div>
        )}

        {activeSection === 'notifications' && (
          <div className="bg-white rounded-2xl border border-[#ded5c2] p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 text-xs font-extrabold text-maroon-900 uppercase tracking-wider border-b border-stone-100 pb-2">
              <Database className="w-4 h-4" />
              <span>KDS Audio Alerts, Online Aggregators & Cloud Backup</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#fdfaf6] border border-[#e5dccb] cursor-pointer">
                <span className="font-bold text-stone-800">Play Kitchen Buzzer on New KOT & Orders</span>
                <input
                  type="checkbox"
                  checked={soundAlerts}
                  onChange={(e) => setSoundAlerts(e.target.checked)}
                  className="accent-[#731b21] w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-[#fdfaf6] border border-[#e5dccb] cursor-pointer">
                <span className="font-bold text-stone-800">Auto-Accept Swiggy / Zomato Incoming Orders</span>
                <input
                  type="checkbox"
                  checked={autoAcceptSwiggy}
                  onChange={(e) => setAutoAcceptSwiggy(e.target.checked)}
                  className="accent-[#731b21] w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-[#fdfaf6] border border-[#e5dccb] cursor-pointer">
                <span className="font-bold text-stone-800">Automatic Hourly Encrypted Cloud Sync</span>
                <input
                  type="checkbox"
                  checked={autoCloudBackup}
                  onChange={(e) => setAutoCloudBackup(e.target.checked)}
                  className="accent-[#731b21] w-4 h-4"
                />
              </label>

              <div className="p-3 rounded-xl bg-[#fdfaf6] border border-[#e5dccb] flex items-center justify-between">
                <span className="font-bold text-stone-800">Low Inventory Alert Threshold</span>
                <input
                  type="number"
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(e.target.value)}
                  className="w-20 px-2.5 py-1 bg-white border border-stone-300 rounded-lg font-mono font-bold text-right"
                />
              </div>
            </div>
          </div>
        )}

        {/* Save Bar */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="btn-premium-maroon px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Configuration</span>
          </button>
        </div>
      </form>
    </div>
  );
};
