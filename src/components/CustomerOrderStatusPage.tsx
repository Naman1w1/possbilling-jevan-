import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Sliders,
  Search,
  Clock,
  CheckCircle2,
  ChefHat,
  BellRing,
  User,
  Phone,
  MapPin,
  Eye,
  Printer,
  Receipt,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { CustomerOrderStatusRecord } from '../types/pos';
import { MOCK_CUSTOMER_ORDER_STATUS } from '../data/operationsMockData';

interface CustomerOrderStatusPageProps {
  onBack: () => void;
}

export const CustomerOrderStatusPage: React.FC<CustomerOrderStatusPageProps> = ({ onBack }) => {
  const [orders, setOrders] = useState<CustomerOrderStatusRecord[]>(MOCK_CUSTOMER_ORDER_STATUS);
  const [statusFilter, setStatusFilter] = useState<'All' | CustomerOrderStatusRecord['status']>('All');
  const [typeFilter, setTypeFilter] = useState<'All' | CustomerOrderStatusRecord['orderType']>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewingOrder, setViewingOrder] = useState<CustomerOrderStatusRecord | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  const counts = useMemo(() => {
    const newCount = orders.filter((o) => o.status === 'New Order').length;
    const prepCount = orders.filter((o) => o.status === 'Preparing').length;
    const readyCount = orders.filter((o) => o.status === 'Ready').length;
    return { all: orders.length, newCount, prepCount, readyCount };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (typeFilter !== 'All' && o.orderType !== typeFilter) return false;
      if (q) {
        const itemsText = o.items.map((i) => i.name.toLowerCase()).join(' ');
        const match =
          o.kotNo.toLowerCase().includes(q) ||
          o.billNo.toLowerCase().includes(q) ||
          o.tableOrChannel.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.toLowerCase().includes(q) ||
          itemsText.includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [orders, statusFilter, typeFilter, searchQuery]);

  const handleUpdateStatus = (
    orderId: string,
    nextStatus: CustomerOrderStatusRecord['status']
  ) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status: nextStatus, estimatedReadyMinutes: nextStatus === 'Ready' ? 0 : o.estimatedReadyMinutes }
          : o
      )
    );
    if (viewingOrder?.id === orderId) {
      setViewingOrder((prev) => (prev ? { ...prev, status: nextStatus } : null));
    }
    const target = orders.find((o) => o.id === orderId);
    showToast(`${target?.kotNo || 'Order'} moved to ${nextStatus}.`);
  };

  const getStatusStyle = (status: CustomerOrderStatusRecord['status']) => {
    switch (status) {
      case 'New Order':
        return {
          pill: 'bg-blue-100 text-blue-800 border-blue-200',
          header: 'bg-[#fdfaf6] border-b border-[#e5dccb]',
          border: 'border-blue-200',
          icon: <BellRing className="w-3.5 h-3.5 text-blue-700" />,
        };
      case 'Preparing':
        return {
          pill: 'bg-amber-100 text-amber-900 border-amber-300',
          header: 'bg-amber-50/70 border-b border-amber-200',
          border: 'border-amber-300',
          icon: <ChefHat className="w-3.5 h-3.5 text-amber-700" />,
        };
      case 'Ready':
        return {
          pill: 'bg-emerald-100 text-emerald-800 border-emerald-300',
          header: 'bg-emerald-50/70 border-b border-emerald-200',
          border: 'border-emerald-300',
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />,
        };
    }
  };

  // Full KOT & Customer Detail Screen (matching Screenshot 2)
  if (viewingOrder) {
    const totalUnits = viewingOrder.items.reduce((s, i) => s + i.quantity, 0);
    return (
      <div className="flex-1 min-h-0 flex flex-col bg-[#f7f4ed] overflow-y-auto select-none text-stone-800 font-sans p-4 sm:p-6">
        {toastMsg && (
          <div className="fixed top-16 right-5 z-50 bg-stone-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 border border-stone-700">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>{toastMsg}</span>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-[#ded5c2] shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#ded5c2] flex flex-wrap items-center justify-between gap-3 bg-[#fdfaf6]">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setViewingOrder(null)}
                className="w-8 h-8 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 flex items-center justify-center text-stone-700 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-extrabold text-stone-900 font-mono">
                    {viewingOrder.kotNo}
                  </h2>
                  <span className="px-2 py-0.5 rounded bg-maroon-50 text-maroon-900 border border-maroon-200 text-xs font-bold">
                    {viewingOrder.tableOrChannel}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getStatusStyle(viewingOrder.status).pill}`}>
                    {viewingOrder.status}
                  </span>
                </div>
                <p className="text-xs text-stone-500 mt-0.5">
                  Bill No: <strong className="text-stone-700">{viewingOrder.billNo}</strong> • Created at:{' '}
                  {viewingOrder.orderTime} ({viewingOrder.orderDate})
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {viewingOrder.status === 'New Order' && (
                <button
                  onClick={() => handleUpdateStatus(viewingOrder.id, 'Preparing')}
                  className="px-3 py-1.5 rounded-lg bg-[#CC7722] hover:bg-[#b5671a] text-white text-xs font-bold cursor-pointer"
                >
                  Move to Preparing
                </button>
              )}
              {viewingOrder.status === 'Preparing' && (
                <button
                  onClick={() => handleUpdateStatus(viewingOrder.id, 'Ready')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  Mark Ready
                </button>
              )}
              <button
                onClick={() => showToast(`Printing Kitchen KOT Slip ${viewingOrder.kotNo}...`)}
                className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print KOT Slip</span>
              </button>
              <button
                onClick={() => showToast(`Printing Bill Invoice ${viewingOrder.billNo}...`)}
                className="btn-premium-maroon px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Receipt className="w-3.5 h-3.5" />
                <span>Print Bill Invoice</span>
              </button>
              <button
                onClick={() => setViewingOrder(null)}
                className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 text-xs font-bold cursor-pointer"
              >
                Back
              </button>
            </div>
          </div>

          <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#fdfaf6] rounded-xl border border-[#e5dccb] p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-[#ebe2d2] pb-2">
                <span className="font-extrabold uppercase tracking-wider text-maroon-900">
                  Table & Floor Information
                </span>
                <span className="font-bold text-maroon-800">{viewingOrder.tableOrChannel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Table / Channel:</span>
                <span className="font-bold text-stone-900">{viewingOrder.tableOrChannel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Floor / Zone:</span>
                <span className="font-bold text-stone-900">{viewingOrder.floorZone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Order Type:</span>
                <span className="font-bold text-stone-900">{viewingOrder.orderType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Order Time:</span>
                <span className="font-bold font-mono text-stone-900">{viewingOrder.orderTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Captain / Server:</span>
                <span className="font-bold text-stone-900">{viewingOrder.serverName}</span>
              </div>
            </div>

            <div className="bg-[#fdfaf6] rounded-xl border border-[#e5dccb] p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-[#ebe2d2] pb-2">
                <span className="font-extrabold uppercase tracking-wider text-maroon-900">
                  Customer Details
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                  {viewingOrder.customerName === 'Walk-in Guest' ? 'Walk-in' : 'Customer'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Customer Name:</span>
                <span className="font-bold text-stone-900">{viewingOrder.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Mobile No:</span>
                <span className="font-bold font-mono text-stone-900">{viewingOrder.customerPhone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Location:</span>
                <span className="font-bold text-stone-900">{viewingOrder.customerLocation}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Elapsed Time:</span>
                <span className="font-bold font-mono text-maroon-900">{viewingOrder.elapsedMinutes} mins</span>
              </div>
            </div>

            <div className="bg-[#fdfaf6] rounded-xl border border-[#e5dccb] p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-[#ebe2d2] pb-2">
                <span className="font-extrabold uppercase tracking-wider text-maroon-900">
                  Bill & Financials
                </span>
                <span className="font-mono font-bold text-stone-700">{viewingOrder.billNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Items Subtotal:</span>
                <span className="font-mono font-bold text-stone-900">₹{viewingOrder.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">CGST (2.5%):</span>
                <span className="font-mono font-bold text-stone-900">₹{viewingOrder.cgst.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">SGST (2.5%):</span>
                <span className="font-mono font-bold text-stone-900">₹{viewingOrder.sgst.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-[#ebe2d2] text-sm font-extrabold text-maroon-900">
                <span>Grand Total:</span>
                <span className="font-mono">₹{viewingOrder.grandTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Payment Mode:</span>
                <span className="font-bold text-stone-900">{viewingOrder.paymentMode}</span>
              </div>
            </div>
          </div>

          <div className="px-5 pb-5">
            <div className="rounded-xl border border-[#e5dccb] overflow-hidden bg-white">
              <div className="px-4 py-2.5 bg-[#fdfaf6] border-b border-[#e5dccb] flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-maroon-900">
                  Ordered Dishes in {viewingOrder.kotNo}
                </span>
                <span className="px-2 py-0.5 rounded bg-maroon-50 text-maroon-900 border border-maroon-200 text-[10px] font-bold">
                  {viewingOrder.items.length} ITEMS ({totalUnits} UNITS)
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#faf7f0] border-b border-[#ebe2d2] text-[11px] font-bold uppercase text-stone-500">
                      <th className="py-2.5 px-4">#</th>
                      <th className="py-2.5 px-4">Item Name</th>
                      <th className="py-2.5 px-4">Category</th>
                      <th className="py-2.5 px-4 text-center">Qty</th>
                      <th className="py-2.5 px-4 text-right">Rate (₹)</th>
                      <th className="py-2.5 px-4">Kitchen Notes / Addons</th>
                      <th className="py-2.5 px-4 text-right">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {viewingOrder.items.map((item, idx) => (
                      <tr key={idx} className="hover:bg-[#fdfaf6]">
                        <td className="py-2.5 px-4 text-stone-500 font-mono">{idx + 1}</td>
                        <td className="py-2.5 px-4 font-bold text-stone-900">{item.name}</td>
                        <td className="py-2.5 px-4 text-stone-600">{item.category}</td>
                        <td className="py-2.5 px-4 text-center font-mono font-bold text-maroon-900">
                          {item.quantity}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono text-stone-700">
                          ₹{item.rate.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-4 text-stone-500 italic">{item.notes || '—'}</td>
                        <td className="py-2.5 px-4 text-right font-mono font-bold text-stone-900">
                          ₹{(item.quantity * item.rate).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#f7f4ed] overflow-hidden select-none text-stone-800 font-sans">
      {toastMsg && (
        <div className="fixed top-16 right-5 z-50 bg-stone-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 border border-stone-700">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="bg-[#ede8dd] border-b border-[#ded5c2] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-maroon-800 text-white flex items-center justify-center shadow-2xs">
            <Sliders className="w-4 h-4 text-amber-300" />
          </div>
          <div>
            <h2 className="font-roman font-bold text-lg sm:text-xl text-maroon-950 leading-tight">
              Customer Order Status
            </h2>
            <p className="text-[11px] text-stone-600 font-medium">
              Live status tracker for New Orders, Preparing & Ready orders with KOT and Customer details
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
      <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-4">
        {/* Status KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            onClick={() => setStatusFilter('All')}
            className={`text-left bg-white rounded-xl border p-3.5 shadow-2xs cursor-pointer transition-all ${
              statusFilter === 'All' ? 'border-maroon-800 ring-1 ring-maroon-800/20' : 'border-[#ded5c2]'
            }`}
          >
            <div className="text-[11px] font-bold uppercase text-stone-500">All Live Orders</div>
            <div className="text-xl font-bold font-mono text-maroon-950 mt-0.5">{counts.all}</div>
          </button>

          <button
            onClick={() => setStatusFilter('New Order')}
            className={`text-left bg-white rounded-xl border p-3.5 shadow-2xs cursor-pointer transition-all ${
              statusFilter === 'New Order' ? 'border-blue-600 ring-1 ring-blue-500/25' : 'border-blue-200'
            }`}
          >
            <div className="text-[11px] font-bold uppercase text-blue-800 flex items-center gap-1">
              <BellRing className="w-3.5 h-3.5" />
              <span>New Order</span>
            </div>
            <div className="text-xl font-bold font-mono text-blue-800 mt-0.5">{counts.newCount}</div>
          </button>

          <button
            onClick={() => setStatusFilter('Preparing')}
            className={`text-left bg-white rounded-xl border p-3.5 shadow-2xs cursor-pointer transition-all ${
              statusFilter === 'Preparing' ? 'border-amber-600 ring-1 ring-amber-500/25' : 'border-amber-200'
            }`}
          >
            <div className="text-[11px] font-bold uppercase text-amber-800 flex items-center gap-1">
              <ChefHat className="w-3.5 h-3.5" />
              <span>Preparing</span>
            </div>
            <div className="text-xl font-bold font-mono text-amber-800 mt-0.5">{counts.prepCount}</div>
          </button>

          <button
            onClick={() => setStatusFilter('Ready')}
            className={`text-left bg-white rounded-xl border p-3.5 shadow-2xs cursor-pointer transition-all ${
              statusFilter === 'Ready' ? 'border-emerald-600 ring-1 ring-emerald-500/25' : 'border-emerald-200'
            }`}
          >
            <div className="text-[11px] font-bold uppercase text-emerald-800 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Ready</span>
            </div>
            <div className="text-xl font-bold font-mono text-emerald-800 mt-0.5">{counts.readyCount}</div>
          </button>
        </div>

        {/* Channel Filter & Search */}
        <div className="bg-white rounded-xl border border-[#ded5c2] p-3.5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Dine In', 'Pick Up', 'Delivery', 'Swiggy', 'Zomato'] as const).map((t) => (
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

          <div className="relative w-full lg:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search KOT No., Bill, Table, Customer, Phone..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#fdfaf6] border border-[#ded5c2] rounded-lg focus:outline-none focus:border-maroon-800"
            />
          </div>
        </div>

        {/* Orders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
          {filteredOrders.map((ord) => {
            const st = getStatusStyle(ord.status);
            return (
              <div
                key={ord.id}
                className={`bg-white rounded-2xl border shadow-2xs overflow-hidden flex flex-col justify-between ${st.border}`}
              >
                <div>
                  {/* Card Header */}
                  <div className={`px-4 py-3 flex items-center justify-between ${st.header}`}>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-extrabold text-sm text-maroon-950">
                          {ord.kotNo}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white border border-stone-200 text-[11px] font-bold text-stone-800">
                          {ord.tableOrChannel}
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-500 mt-0.5">
                        Bill: <strong className="font-mono">{ord.billNo}</strong> • {ord.orderType} ({ord.floorZone})
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border inline-flex items-center gap-1 ${st.pill}`}
                    >
                      {st.icon}
                      <span>{ord.status}</span>
                    </span>
                  </div>

                  {/* Customer Info Block */}
                  <div className="px-4 py-2.5 bg-[#fdfaf6] border-b border-stone-100 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-stone-900 inline-flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-maroon-800" />
                        <span>{ord.customerName}</span>
                      </span>
                      <span className="text-[11px] font-mono text-stone-600 inline-flex items-center gap-1">
                        <Phone className="w-3 h-3 text-stone-400" />
                        <span>{ord.customerPhone}</span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-stone-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-stone-400" />
                        <span>{ord.customerLocation}</span>
                      </span>
                      <span className="font-mono font-semibold text-stone-600 inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{ord.elapsedMinutes}m ago</span>
                      </span>
                    </div>
                  </div>

                  {/* Full KOT Items */}
                  <div className="px-4 py-3 space-y-1.5 text-xs">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-stone-400 flex items-center gap-1">
                      <UtensilsCrossed className="w-3 h-3" />
                      <span>KOT Items ({ord.items.length})</span>
                    </div>
                    {ord.items.map((item, idx) => (
                      <div key={idx} className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono font-bold text-maroon-900 mr-1.5">
                            {item.quantity}×
                          </span>
                          <span className="font-semibold text-stone-800">{item.name}</span>
                          {item.notes && (
                            <span className="block text-[10px] text-amber-800 italic pl-5">
                              {item.notes}
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-stone-600">
                          ₹{(item.quantity * item.rate).toFixed(0)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="px-4 py-3 bg-[#fdfaf6] border-t border-stone-100 flex items-center justify-between gap-2">
                  <div className="text-xs">
                    <span className="text-stone-500">Total: </span>
                    <strong className="font-mono text-sm text-maroon-950">
                      ₹{ord.grandTotal.toFixed(2)}
                    </strong>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setViewingOrder(ord)}
                      className="px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-bold text-stone-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Details</span>
                    </button>

                    {ord.status === 'New Order' && (
                      <button
                        onClick={() => handleUpdateStatus(ord.id, 'Preparing')}
                        className="px-3 py-1.5 rounded-lg bg-[#CC7722] hover:bg-[#b5671a] text-white text-xs font-bold cursor-pointer"
                      >
                        Prepare
                      </button>
                    )}
                    {ord.status === 'Preparing' && (
                      <button
                        onClick={() => handleUpdateStatus(ord.id, 'Ready')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Mark Ready
                      </button>
                    )}
                    {ord.status === 'Ready' && (
                      <button
                        onClick={() => showToast(`${ord.kotNo} handed over / served to ${ord.customerName}.`)}
                        className="btn-premium-maroon px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                      >
                        Serve / Handover
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
