import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Banknote,
  Search,
  Plus,
  Download,
  Printer,
  UtensilsCrossed,
  ShoppingBag,
  Bike,
  ArrowUpRight,
  ArrowDownLeft,
  FileSpreadsheet,
  X,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { CashFlowEntry } from '../types/pos';
import { MOCK_CASH_FLOW } from '../data/operationsMockData';

interface CashFlowPageProps {
  onBack: () => void;
}

const CHANNEL_FILTERS = [
  'All',
  'Dine In',
  'Pick Up',
  'Delivery',
  'Online Aggregator',
  'Opening Float',
  'Manual Cash In',
  'Expense',
  'Withdrawal',
] as const;

export const CashFlowPage: React.FC<CashFlowPageProps> = ({ onBack }) => {
  const [entries, setEntries] = useState<CashFlowEntry[]>(MOCK_CASH_FLOW);
  const [selectedFilter, setSelectedFilter] = useState<string>('All');
  const [paymentFilter, setPaymentFilter] = useState<'All' | CashFlowEntry['paymentMode']>('All');
  const [directionFilter, setDirectionFilter] = useState<'all' | 'in' | 'out'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isFileMenuOpen, setIsFileMenuOpen] = useState<boolean>(false);

  // Add entry modal
  const [isAddOpen, setIsAddOpen] = useState<boolean>(false);
  const [formCategory, setFormCategory] = useState<CashFlowEntry['category']>('Manual Cash In');
  const [formChannel, setFormChannel] = useState<CashFlowEntry['channel']>('Counter');
  const [formPaymentMode, setFormPaymentMode] = useState<CashFlowEntry['paymentMode']>('Cash');
  const [formAmount, setFormAmount] = useState<string>('');
  const [formParty, setFormParty] = useState<string>('');
  const [formRef, setFormRef] = useState<string>('');
  const [formNote, setFormNote] = useState<string>('');

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  // Channel & drawer summaries
  const summary = useMemo(() => {
    let totalIn = 0;
    let totalOut = 0;
    let dineInTotal = 0;
    let pickupTotal = 0;
    let deliveryTotal = 0;
    let physicalCashDrawer = 0;

    entries.forEach((e) => {
      if (e.flowDirection === 'in') {
        totalIn += e.amount;
        if (e.category === 'Dine In') dineInTotal += e.amount;
        if (e.category === 'Pick Up') pickupTotal += e.amount;
        if (e.category === 'Delivery' || e.category === 'Online Aggregator') {
          deliveryTotal += e.amount;
        }
        if (e.paymentMode === 'Cash' || e.paymentMode === 'COD Cash') {
          physicalCashDrawer += e.amount;
        }
      } else {
        totalOut += e.amount;
        if (e.paymentMode === 'Cash' || e.paymentMode === 'COD Cash') {
          physicalCashDrawer -= e.amount;
        }
      }
    });

    return {
      totalIn,
      totalOut,
      netFlow: totalIn - totalOut,
      physicalCashDrawer,
      dineInTotal,
      pickupTotal,
      deliveryTotal,
    };
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((e) => {
      if (selectedFilter !== 'All' && e.category !== selectedFilter && e.channel !== selectedFilter) {
        return false;
      }
      if (paymentFilter !== 'All' && e.paymentMode !== paymentFilter) return false;
      if (directionFilter !== 'all' && e.flowDirection !== directionFilter) return false;
      if (q) {
        const match =
          e.voucherNo.toLowerCase().includes(q) ||
          e.customerOrParty.toLowerCase().includes(q) ||
          e.note.toLowerCase().includes(q) ||
          (e.referenceNo?.toLowerCase().includes(q) ?? false) ||
          e.handledBy.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [entries, selectedFilter, paymentFilter, directionFilter, searchQuery]);

  const handleExportFile = (channelLabel: string, rowsToExport: CashFlowEntry[]) => {
    const headers = [
      'Voucher No',
      'Date',
      'Time',
      'Category',
      'Channel',
      'Direction',
      'Payment Mode',
      'Reference',
      'Customer / Party',
      'Note',
      'Handled By',
      'Amount (INR)',
    ];
    const csvRows = [
      headers.join(','),
      ...rowsToExport.map((r) =>
        [
          r.voucherNo,
          `"${r.date}"`,
          `"${r.time}"`,
          `"${r.category}"`,
          `"${r.channel}"`,
          r.flowDirection.toUpperCase(),
          `"${r.paymentMode}"`,
          `"${r.referenceNo || ''}"`,
          `"${r.customerOrParty.replace(/"/g, '""')}"`,
          `"${r.note.replace(/"/g, '""')}"`,
          `"${r.handledBy}"`,
          r.flowDirection === 'out' ? -r.amount : r.amount,
        ].join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cashflow-${channelLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setIsFileMenuOpen(false);
    showToast(`Downloaded ${channelLabel} Cash Flow CSV file (${rowsToExport.length} records).`);
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(formAmount);
    if (isNaN(amt) || amt <= 0) {
      alert('Please enter a valid positive amount.');
      return;
    }

    const isOut = formCategory === 'Expense' || formCategory === 'Withdrawal';
    const newEntry: CashFlowEntry = {
      id: `cf-${Date.now()}`,
      voucherNo: `CF-${Math.floor(1010 + Math.random() * 890)}`,
      date: '18 Dec 2026',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      category: formCategory,
      flowDirection: isOut ? 'out' : 'in',
      channel: formChannel,
      paymentMode: formPaymentMode,
      referenceNo: formRef.trim() || undefined,
      customerOrParty: formParty.trim() || `${formCategory} Entry`,
      note: formNote.trim() || `${formCategory} recorded by Manager`,
      handledBy: 'Riya Sharma',
      amount: amt,
    };

    setEntries((prev) => [newEntry, ...prev]);
    setIsAddOpen(false);
    setFormAmount('');
    setFormParty('');
    setFormRef('');
    setFormNote('');
    showToast(`${newEntry.category} entry of ₹${amt.toLocaleString('en-IN')} added.`);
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
            <Banknote className="w-4 h-4 text-amber-300" />
          </div>
          <div>
            <h2 className="font-roman font-bold text-lg sm:text-xl text-maroon-950 leading-tight">
              Cash Flow & Channel Collections
            </h2>
            <p className="text-[11px] text-stone-600 font-medium">
              Dine In, Pick Up, Delivery, Online COD, Opening Float, Expenses & Drawer Balance
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* File / Export Options Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsFileMenuOpen((v) => !v)}
              className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
              <span>Files / Export</span>
              <ChevronDown className="w-3.5 h-3.5 text-stone-500" />
            </button>

            {isFileMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-60 bg-white rounded-xl border border-[#ded5c2] shadow-xl z-40 py-1.5 text-xs">
                <button
                  onClick={() => handleExportFile('All Cash Flow', entries)}
                  className="w-full px-3.5 py-2 text-left hover:bg-[#fdfaf6] font-semibold text-stone-800 flex items-center justify-between cursor-pointer"
                >
                  <span>All Cash Flow File (CSV)</span>
                  <Download className="w-3.5 h-3.5 text-maroon-800" />
                </button>
                <button
                  onClick={() =>
                    handleExportFile(
                      'Dine In',
                      entries.filter((e) => e.category === 'Dine In' || e.channel === 'Dine In')
                    )
                  }
                  className="w-full px-3.5 py-2 text-left hover:bg-[#fdfaf6] font-semibold text-stone-800 flex items-center justify-between cursor-pointer"
                >
                  <span>Dine In Cash File (CSV)</span>
                  <Download className="w-3.5 h-3.5 text-maroon-800" />
                </button>
                <button
                  onClick={() =>
                    handleExportFile(
                      'Pick Up',
                      entries.filter((e) => e.category === 'Pick Up' || e.channel === 'Pick Up')
                    )
                  }
                  className="w-full px-3.5 py-2 text-left hover:bg-[#fdfaf6] font-semibold text-stone-800 flex items-center justify-between cursor-pointer"
                >
                  <span>Pick Up Cash File (CSV)</span>
                  <Download className="w-3.5 h-3.5 text-maroon-800" />
                </button>
                <button
                  onClick={() =>
                    handleExportFile(
                      'Delivery',
                      entries.filter(
                        (e) =>
                          e.category === 'Delivery' ||
                          e.category === 'Online Aggregator' ||
                          e.channel === 'Delivery'
                      )
                    )
                  }
                  className="w-full px-3.5 py-2 text-left hover:bg-[#fdfaf6] font-semibold text-stone-800 flex items-center justify-between cursor-pointer"
                >
                  <span>Delivery & COD File (CSV)</span>
                  <Download className="w-3.5 h-3.5 text-maroon-800" />
                </button>
                <div className="my-1 border-t border-stone-100" />
                <button
                  onClick={() => handleExportFile(`Filtered (${selectedFilter})`, filteredEntries)}
                  className="w-full px-3.5 py-2 text-left hover:bg-[#fdfaf6] font-bold text-maroon-900 flex items-center justify-between cursor-pointer"
                >
                  <span>Export Current View ({filteredEntries.length})</span>
                  <Download className="w-3.5 h-3.5 text-maroon-800" />
                </button>
              </div>
            )}
          </div>

          <button
            onClick={() => showToast('Printing Cash Flow Summary Ledger...')}
            className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Ledger</span>
          </button>

          <button
            onClick={() => setIsAddOpen(true)}
            className="btn-premium-maroon px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Entry</span>
          </button>

          <button
            onClick={onBack}
            className="px-3.5 py-1.5 rounded-lg border border-[#731b21] bg-white hover:bg-stone-50 text-[#731b21] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-4">
        {/* Channel Breakdown Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="bg-white rounded-xl border border-maroon-200 p-3.5 shadow-2xs">
            <div className="text-[11px] font-bold uppercase text-maroon-900">Physical Cash Drawer</div>
            <div className="text-xl font-bold font-mono text-maroon-950 mt-0.5">
              ₹{summary.physicalCashDrawer.toLocaleString('en-IN')}
            </div>
            <div className="text-[10px] text-stone-500 mt-0.5">Live counter cash in hand</div>
          </div>

          <div className="bg-white rounded-xl border border-[#ded5c2] p-3.5 shadow-2xs">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-stone-500">
              <span>Dine In Flow</span>
              <UtensilsCrossed className="w-3.5 h-3.5 text-maroon-800" />
            </div>
            <div className="text-xl font-bold font-mono text-emerald-700 mt-0.5">
              ₹{summary.dineInTotal.toLocaleString('en-IN')}
            </div>
            <div className="text-[10px] text-stone-500 mt-0.5">Cash + UPI Dine In tables</div>
          </div>

          <div className="bg-white rounded-xl border border-[#ded5c2] p-3.5 shadow-2xs">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-stone-500">
              <span>Pick Up Flow</span>
              <ShoppingBag className="w-3.5 h-3.5 text-blue-700" />
            </div>
            <div className="text-xl font-bold font-mono text-blue-800 mt-0.5">
              ₹{summary.pickupTotal.toLocaleString('en-IN')}
            </div>
            <div className="text-[10px] text-stone-500 mt-0.5">Takeaway counter collections</div>
          </div>

          <div className="bg-white rounded-xl border border-[#ded5c2] p-3.5 shadow-2xs">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-stone-500">
              <span>Delivery & COD</span>
              <Bike className="w-3.5 h-3.5 text-amber-700" />
            </div>
            <div className="text-xl font-bold font-mono text-amber-800 mt-0.5">
              ₹{summary.deliveryTotal.toLocaleString('en-IN')}
            </div>
            <div className="text-[10px] text-stone-500 mt-0.5">Direct + Swiggy/Zomato COD</div>
          </div>

          <div className="bg-white rounded-xl border border-rose-200 p-3.5 shadow-2xs">
            <div className="text-[11px] font-bold uppercase text-rose-800">Outflow (Exp / Wd)</div>
            <div className="text-xl font-bold font-mono text-rose-700 mt-0.5">
              -₹{summary.totalOut.toLocaleString('en-IN')}
            </div>
            <div className="text-[10px] text-stone-500 mt-0.5">Expenses & safe withdrawals</div>
          </div>
        </div>

        {/* Channel & Payment Filters */}
        <div className="bg-white rounded-xl border border-[#ded5c2] p-3.5 shadow-2xs space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {CHANNEL_FILTERS.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedFilter(cat)}
                className={`px-3 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  selectedFilter === cat
                    ? 'bg-maroon-800 border-maroon-800 text-white'
                    : 'bg-[#fdfaf6] border-[#ded5c2] text-stone-700 hover:bg-stone-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1 border-t border-stone-100">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-stone-500">Mode:</span>
              {(['All', 'Cash', 'COD Cash', 'UPI', 'Card'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setPaymentFilter(m)}
                  className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                    paymentFilter === m
                      ? 'bg-amber-100 border-amber-400 text-maroon-950'
                      : 'bg-stone-50 border-stone-200 text-stone-600'
                  }`}
                >
                  {m}
                </button>
              ))}

              <span className="font-bold text-stone-500 ml-2">Flow:</span>
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'in', label: 'Cash In (+)' },
                  { id: 'out', label: 'Cash Out (-)' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  onClick={() => setDirectionFilter(d.id)}
                  className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                    directionFilter === d.id
                      ? 'bg-maroon-100 border-maroon-300 text-maroon-950'
                      : 'bg-stone-50 border-stone-200 text-stone-600'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search voucher, bill no, party..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#fdfaf6] border border-[#ded5c2] rounded-lg focus:outline-none focus:border-maroon-800"
              />
            </div>
          </div>
        </div>

        {/* Ledger Table */}
        <div className="bg-white rounded-xl border border-[#ded5c2] overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#faf7f0] border-b border-[#ded5c2] text-[11px] font-bold uppercase text-stone-500">
                  <th className="py-3 px-4">Voucher & Time</th>
                  <th className="py-3 px-4">Channel & Category</th>
                  <th className="py-3 px-4">Customer / Party & Note</th>
                  <th className="py-3 px-4">Mode & Ref</th>
                  <th className="py-3 px-4">Handled By</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#fdfaf6]">
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-maroon-900">{entry.voucherNo}</div>
                      <div className="text-[11px] text-stone-500">
                        {entry.date} • {entry.time}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#f7f4ed] border border-[#ded5c2] text-maroon-900">
                        {entry.flowDirection === 'in' ? (
                          <ArrowDownLeft className="w-3 h-3 text-emerald-700" />
                        ) : (
                          <ArrowUpRight className="w-3 h-3 text-rose-700" />
                        )}
                        <span>{entry.category}</span>
                      </span>
                      <div className="text-[10px] text-stone-500 mt-0.5">Channel: {entry.channel}</div>
                    </td>
                    <td className="py-3 px-4 max-w-[260px]">
                      <div className="font-bold text-stone-900">{entry.customerOrParty}</div>
                      <div className="text-[11px] text-stone-500">{entry.note}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-stone-800">{entry.paymentMode}</div>
                      {entry.referenceNo && (
                        <div className="text-[10px] font-mono text-stone-500">Ref: {entry.referenceNo}</div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-stone-700 font-medium">{entry.handledBy}</td>
                    <td
                      className={`py-3 px-4 text-right font-mono font-bold text-sm ${
                        entry.flowDirection === 'in' ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {entry.flowDirection === 'in' ? '+' : '-'}₹{entry.amount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Cash Flow Entry Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/70 backdrop-blur-xs">
          <div className="bg-[#f7f4ed] w-full max-w-md rounded-2xl shadow-2xl border border-stone-300 overflow-hidden">
            <div className="bg-gradient-to-r from-maroon-900 to-maroon-800 px-5 py-3.5 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <Banknote className="w-4 h-4 text-amber-300" />
                <span>Record Cash Flow Transaction</span>
              </h3>
              <button
                onClick={() => setIsAddOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddEntry} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as CashFlowEntry['category'])}
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg font-semibold"
                  >
                    <option value="Dine In">Dine In</option>
                    <option value="Pick Up">Pick Up</option>
                    <option value="Delivery">Delivery</option>
                    <option value="Online Aggregator">Online Aggregator</option>
                    <option value="Opening Float">Opening Float</option>
                    <option value="Manual Cash In">Manual Cash In</option>
                    <option value="Expense">Expense (-)</option>
                    <option value="Withdrawal">Withdrawal (-)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Channel</label>
                  <select
                    value={formChannel}
                    onChange={(e) => setFormChannel(e.target.value as CashFlowEntry['channel'])}
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg"
                  >
                    <option value="Dine In">Dine In</option>
                    <option value="Pick Up">Pick Up</option>
                    <option value="Delivery">Delivery</option>
                    <option value="Counter">Counter</option>
                    <option value="Bank / Safe">Bank / Safe</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Payment Mode</label>
                  <select
                    value={formPaymentMode}
                    onChange={(e) => setFormPaymentMode(e.target.value as CashFlowEntry['paymentMode'])}
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg"
                  >
                    <option value="Cash">Cash</option>
                    <option value="COD Cash">COD Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Amount (₹) *</label>
                  <input
                    type="number"
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Customer / Party</label>
                  <input
                    type="text"
                    value={formParty}
                    onChange={(e) => setFormParty(e.target.value)}
                    placeholder="Table A4 / Rider / Vendor"
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Bill / Order Ref</label>
                  <input
                    type="text"
                    value={formRef}
                    onChange={(e) => setFormRef(e.target.value)}
                    placeholder="e.g. B-1045"
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Note / Remarks</label>
                <input
                  type="text"
                  value={formNote}
                  onChange={(e) => setFormNote(e.target.value)}
                  placeholder="Details of cash transaction..."
                  className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 rounded-lg border border-stone-300 bg-white text-stone-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-premium-maroon px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Save Cash Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
