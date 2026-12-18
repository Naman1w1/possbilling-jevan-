import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowDownCircle,
  Search,
  Plus,
  CheckCircle2,
  Clock,
  Printer,
  X,
  Sparkles,
  Check,
} from 'lucide-react';
import { WithdrawalEntry } from '../types/pos';
import { MOCK_WITHDRAWALS } from '../data/operationsMockData';

interface WithdrawalPageProps {
  onBack: () => void;
}

const WITHDRAWAL_TYPES: Array<'All' | WithdrawalEntry['type']> = [
  'All',
  'Safe Drop',
  'Bank Deposit',
  'Vendor Payout',
  'Petty Cash',
  'Staff Advance',
];

export const WithdrawalPage: React.FC<WithdrawalPageProps> = ({ onBack }) => {
  const [withdrawals, setWithdrawals] = useState<WithdrawalEntry[]>(MOCK_WITHDRAWALS);
  const [typeFilter, setTypeFilter] = useState<'All' | WithdrawalEntry['type']>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [isAddOpen, setIsAddOpen] = useState<boolean>(false);
  const [formType, setFormType] = useState<WithdrawalEntry['type']>('Safe Drop');
  const [formRecipient, setFormRecipient] = useState<string>('');
  const [formSource, setFormSource] =
    useState<WithdrawalEntry['paymentSource']>('Main Cash Drawer');
  const [formCounter, setFormCounter] = useState<string>('Counter #1');
  const [formAmount, setFormAmount] = useState<string>('');
  const [formNote, setFormNote] = useState<string>('');

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  const stats = useMemo(() => {
    const total = withdrawals.reduce((s, w) => s + w.amount, 0);
    const safeDrops = withdrawals
      .filter((w) => w.type === 'Safe Drop')
      .reduce((s, w) => s + w.amount, 0);
    const bankDeposits = withdrawals
      .filter((w) => w.type === 'Bank Deposit')
      .reduce((s, w) => s + w.amount, 0);
    const vendorPetty = withdrawals
      .filter((w) => w.type === 'Vendor Payout' || w.type === 'Petty Cash' || w.type === 'Staff Advance')
      .reduce((s, w) => s + w.amount, 0);
    return { total, safeDrops, bankDeposits, vendorPetty };
  }, [withdrawals]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return withdrawals.filter((w) => {
      if (typeFilter !== 'All' && w.type !== typeFilter) return false;
      if (q) {
        const match =
          w.voucherNo.toLowerCase().includes(q) ||
          w.recipient.toLowerCase().includes(q) ||
          w.note.toLowerCase().includes(q) ||
          w.approvedBy.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [withdrawals, typeFilter, searchQuery]);

  const handleVerify = (id: string) => {
    setWithdrawals((prev) =>
      prev.map((w) => (w.id === id ? { ...w, status: 'Completed' } : w))
    );
    showToast('Withdrawal verified and marked Completed.');
  };

  const handleCreateWithdrawal = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(formAmount);
    if (isNaN(amt) || amt <= 0 || !formRecipient.trim()) {
      alert('Please enter recipient and a valid withdrawal amount.');
      return;
    }

    const entry: WithdrawalEntry = {
      id: `wd-${Date.now()}`,
      voucherNo: `WD-${Math.floor(210 + Math.random() * 780)}`,
      date: '18 Dec 2026',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: formType,
      recipient: formRecipient.trim(),
      approvedBy: 'Riya Sharma (Manager)',
      counterName: formCounter,
      paymentSource: formSource,
      amount: amt,
      status: formType === 'Bank Deposit' ? 'Pending Verification' : 'Completed',
      note: formNote.trim() || `${formType} processed from ${formCounter}`,
    };

    setWithdrawals((prev) => [entry, ...prev]);
    setIsAddOpen(false);
    setFormRecipient('');
    setFormAmount('');
    setFormNote('');
    showToast(`Withdrawal ${entry.voucherNo} of ₹${amt.toLocaleString('en-IN')} recorded.`);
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
            <ArrowDownCircle className="w-4 h-4 text-amber-300" />
          </div>
          <div>
            <h2 className="font-roman font-bold text-lg sm:text-xl text-maroon-950 leading-tight">
              Cash Withdrawals & Safe Drops
            </h2>
            <p className="text-[11px] text-stone-600 font-medium">
              Safe drops, bank deposits, vendor payouts, petty cash & manager approvals
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddOpen(true)}
            className="btn-premium-maroon px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Withdrawal</span>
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

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-4">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl border border-rose-200 p-3.5 shadow-2xs">
            <div className="text-[11px] font-bold uppercase text-rose-800">Total Withdrawn</div>
            <div className="text-xl font-bold font-mono text-rose-700 mt-0.5">
              ₹{stats.total.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="bg-white rounded-xl border border-[#ded5c2] p-3.5 shadow-2xs">
            <div className="text-[11px] font-bold uppercase text-stone-500">Safe Drops</div>
            <div className="text-xl font-bold font-mono text-maroon-950 mt-0.5">
              ₹{stats.safeDrops.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="bg-white rounded-xl border border-blue-200 p-3.5 shadow-2xs">
            <div className="text-[11px] font-bold uppercase text-blue-800">Bank Deposits</div>
            <div className="text-xl font-bold font-mono text-blue-800 mt-0.5">
              ₹{stats.bankDeposits.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="bg-white rounded-xl border border-amber-200 p-3.5 shadow-2xs">
            <div className="text-[11px] font-bold uppercase text-amber-800">Vendor & Petty Cash</div>
            <div className="text-xl font-bold font-mono text-amber-800 mt-0.5">
              ₹{stats.vendorPetty.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-xl border border-[#ded5c2] p-3.5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {WITHDRAWAL_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  typeFilter === t
                    ? 'bg-maroon-800 border-maroon-800 text-white'
                    : 'bg-[#fdfaf6] border-[#ded5c2] text-stone-700 hover:bg-stone-100'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search voucher, recipient, note..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#fdfaf6] border border-[#ded5c2] rounded-lg focus:outline-none focus:border-maroon-800"
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-[#ded5c2] overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#faf7f0] border-b border-[#ded5c2] text-[11px] font-bold uppercase text-stone-500">
                  <th className="py-3 px-4">Voucher & Time</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Recipient & Note</th>
                  <th className="py-3 px-4">Source Counter</th>
                  <th className="py-3 px-4">Approved By</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.map((w) => (
                  <tr key={w.id} className="hover:bg-[#fdfaf6]">
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-maroon-900">{w.voucherNo}</div>
                      <div className="text-[11px] text-stone-500">
                        {w.date} • {w.time}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#f7f4ed] border border-[#ded5c2] text-maroon-900">
                        {w.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 max-w-[240px]">
                      <div className="font-bold text-stone-900">{w.recipient}</div>
                      <div className="text-[11px] text-stone-500">{w.note}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-stone-800">{w.counterName}</div>
                      <div className="text-[10px] text-stone-500">{w.paymentSource}</div>
                    </td>
                    <td className="py-3 px-4 font-medium text-stone-700">{w.approvedBy}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          w.status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {w.status === 'Completed' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        <span>{w.status}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-sm text-rose-700">
                      -₹{w.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {w.status === 'Pending Verification' && (
                          <button
                            onClick={() => handleVerify(w.id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3 h-3" />
                            <span>Verify</span>
                          </button>
                        )}
                        <button
                          onClick={() => showToast(`Printing Withdrawal Voucher ${w.voucherNo}...`)}
                          className="p-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 cursor-pointer"
                          title="Print Voucher"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Withdrawal Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/70 backdrop-blur-xs">
          <div className="bg-[#f7f4ed] w-full max-w-md rounded-2xl shadow-2xl border border-stone-300 overflow-hidden">
            <div className="bg-gradient-to-r from-maroon-900 to-maroon-800 px-5 py-3.5 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <ArrowDownCircle className="w-4 h-4 text-amber-300" />
                <span>New Cash Withdrawal</span>
              </h3>
              <button
                onClick={() => setIsAddOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateWithdrawal} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Withdrawal Type</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as WithdrawalEntry['type'])}
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg font-semibold"
                  >
                    <option value="Safe Drop">Safe Drop</option>
                    <option value="Bank Deposit">Bank Deposit</option>
                    <option value="Vendor Payout">Vendor Payout</option>
                    <option value="Petty Cash">Petty Cash</option>
                    <option value="Staff Advance">Staff Advance</option>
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
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Counter</label>
                  <select
                    value={formCounter}
                    onChange={(e) => setFormCounter(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg"
                  >
                    <option value="Counter #1">Counter #1</option>
                    <option value="Counter #2">Counter #2</option>
                    <option value="Manager Desk">Manager Desk</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Source Drawer</label>
                  <select
                    value={formSource}
                    onChange={(e) =>
                      setFormSource(e.target.value as WithdrawalEntry['paymentSource'])
                    }
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg"
                  >
                    <option value="Main Cash Drawer">Main Cash Drawer</option>
                    <option value="Counter #2 Cash">Counter #2 Cash</option>
                    <option value="Petty Cash Box">Petty Cash Box</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Recipient / Destination *</label>
                <input
                  type="text"
                  value={formRecipient}
                  onChange={(e) => setFormRecipient(e.target.value)}
                  placeholder="e.g. Back-Office Vault Safe / Vendor Name"
                  className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Reason / Notes</label>
                <input
                  type="text"
                  value={formNote}
                  onChange={(e) => setFormNote(e.target.value)}
                  placeholder="e.g. Shift cash drop / Vegetable supply bill"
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
                  Record Withdrawal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
