import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  PauseCircle,
  Search,
  Play,
  Trash2,
  Printer,
  Clock,
  User,
  Phone,
  UtensilsCrossed,
  ShoppingBag,
  Bike,
  Receipt,
  Sparkles,
  FileText,
} from 'lucide-react';
import { HoldOrder } from '../types/pos';

interface HoldOrdersPageProps {
  onBack: () => void;
  holdOrders: HoldOrder[];
  onResumeHoldOrder: (order: HoldOrder) => void;
  onDiscardHoldOrder: (orderId: string) => void;
}

const CHANNEL_FILTERS: Array<'All' | HoldOrder['orderType']> = [
  'All',
  'Dine In',
  'Counter',
  'Delivery',
  'Pick Up',
];

export const HoldOrdersPage: React.FC<HoldOrdersPageProps> = ({
  onBack,
  holdOrders,
  onResumeHoldOrder,
  onDiscardHoldOrder,
}) => {
  const [channelFilter, setChannelFilter] = useState<'All' | HoldOrder['orderType']>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    holdOrders[0]?.id ?? null
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return holdOrders.filter((ord) => {
      if (channelFilter !== 'All' && ord.orderType !== channelFilter) return false;
      if (q) {
        const matchHoldNo = ord.holdNo.toLowerCase().includes(q);
        const matchTable = ord.tableLabel.toLowerCase().includes(q);
        const matchCustomer = ord.customerName?.toLowerCase().includes(q) || false;
        const matchReason = ord.reason.toLowerCase().includes(q);
        const matchServer = ord.serverName?.toLowerCase().includes(q) || false;
        if (!matchHoldNo && !matchTable && !matchCustomer && !matchReason && !matchServer) {
          return false;
        }
      }
      return true;
    });
  }, [holdOrders, channelFilter, searchQuery]);

  useEffect(() => {
    if (filteredOrders.length === 0) {
      setSelectedOrderId(null);
    } else if (!filteredOrders.some((o) => o.id === selectedOrderId)) {
      setSelectedOrderId(filteredOrders[0].id);
    }
  }, [filteredOrders, selectedOrderId]);

  const selectedOrder = useMemo(
    () => filteredOrders.find((o) => o.id === selectedOrderId) || null,
    [filteredOrders, selectedOrderId]
  );

  const stats = useMemo(() => {
    const dineInCount = holdOrders.filter((o) => o.orderType === 'Dine In').length;
    const otherCount = holdOrders.length - dineInCount;
    const totalAmount = holdOrders.reduce((sum, o) => sum + o.amount, 0);
    return {
      total: holdOrders.length,
      dineInCount,
      otherCount,
      totalAmount,
    };
  }, [holdOrders]);

  const getOrderTypeIcon = (type: HoldOrder['orderType']) => {
    switch (type) {
      case 'Dine In':
        return <UtensilsCrossed className="w-3.5 h-3.5" />;
      case 'Delivery':
        return <Bike className="w-3.5 h-3.5" />;
      case 'Pick Up':
        return <ShoppingBag className="w-3.5 h-3.5" />;
      default:
        return <Receipt className="w-3.5 h-3.5" />;
    }
  };

  const handlePrintHoldSlip = (order: HoldOrder) => {
    showToast(`Printing Hold Slip for ${order.holdNo} (${order.tableLabel})...`);
  };

  const handleDiscard = (order: HoldOrder) => {
    if (window.confirm(`Release and discard ${order.holdNo} (${order.tableLabel})?`)) {
      onDiscardHoldOrder(order.id);
      showToast(`${order.holdNo} removed from hold queue.`);
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#f7f4ed] overflow-hidden select-none text-stone-800 font-sans">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-16 right-5 z-50 bg-stone-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 border border-stone-700 animate-slideIn">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Sub-header Bar */}
      <div className="bg-[#ede8dd] border-b border-[#ded5c2] px-4 sm:px-6 py-2.5 flex items-center justify-between flex-shrink-0 flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center shadow-2xs">
            <PauseCircle className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-roman font-bold text-lg sm:text-xl text-maroon-950 tracking-normal leading-tight">
              Hold Orders
            </h2>
            <p className="text-[11px] text-stone-600 font-medium">
              {stats.total > 0
                ? `${stats.total} paused bill${stats.total === 1 ? '' : 's'} ready to resume into billing`
                : 'No bills currently on hold'}
            </p>
          </div>
        </div>

        <button
          onClick={onBack}
          className="px-3.5 py-1.5 rounded-md border border-[#731b21] bg-white hover:bg-stone-50 text-[#731b21] text-xs font-bold transition-all shadow-2xs cursor-pointer flex items-center gap-1.5 active:scale-95"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#731b21]" />
          <span>Back</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-4">
        {/* KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl border border-amber-200 p-3.5 shadow-2xs flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">On Hold</div>
              <div className="text-xl font-bold font-mono text-maroon-950 mt-0.5">{stats.total}</div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <PauseCircle className="w-4 h-4" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#e2dacf] p-3.5 shadow-2xs flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Dine In Holds</div>
              <div className="text-xl font-bold font-mono text-stone-900 mt-0.5">{stats.dineInCount}</div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-[#f7f3ea] border border-[#e7e0d3] flex items-center justify-center text-maroon-800">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#e2dacf] p-3.5 shadow-2xs flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Counter / Other</div>
              <div className="text-xl font-bold font-mono text-stone-900 mt-0.5">{stats.otherCount}</div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-[#f7f3ea] border border-[#e7e0d3] flex items-center justify-center text-maroon-800">
              <Receipt className="w-4 h-4" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#e2dacf] p-3.5 shadow-2xs flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Held Value</div>
              <div className="text-xl font-bold font-mono text-maroon-900 mt-0.5">
                ₹{stats.totalAmount.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-maroon-50 border border-maroon-200 flex items-center justify-center text-maroon-800">
              <FileText className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white rounded-xl border border-[#ded5c2] p-3 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {CHANNEL_FILTERS.map((ch) => (
              <button
                key={ch}
                onClick={() => setChannelFilter(ch)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  channelFilter === ch
                    ? 'bg-maroon-800 border-maroon-800 text-white shadow-2xs'
                    : 'bg-[#fdfaf6] border-[#ded5c2] text-stone-700 hover:bg-stone-100'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Hold No., Table, Customer, Reason..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#fdfaf6] border border-[#ded5c2] rounded-lg focus:outline-none focus:border-maroon-800 text-stone-800 font-medium"
            />
          </div>
        </div>

        {/* Split Content: Hold Orders List + Selected Order Preview */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#ded5c2] p-12 text-center shadow-2xs">
            <div className="w-12 h-12 rounded-full bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto mb-3">
              <PauseCircle className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-stone-900">No Hold Orders Found</h3>
            <p className="text-xs text-stone-500 mt-1">
              {searchQuery || channelFilter !== 'All'
                ? 'Try clearing your search or switching order type filters.'
                : 'Any order placed on Hold from the POS Billing screen will appear here.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Hold Orders List */}
            <div className="lg:col-span-7 space-y-2.5">
              {filteredOrders.map((order) => {
                const isSelected = selectedOrder?.id === order.id;
                const itemsCount = order.items.reduce((sum, it) => sum + it.quantity, 0);

                return (
                  <div
                    key={order.id}
                    onClick={() => setSelectedOrderId(order.id)}
                    className={`rounded-xl border p-4 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white border-maroon-800 ring-2 ring-maroon-800/10 shadow-xs'
                        : 'bg-white border-[#e2dacf] hover:border-maroon-300 shadow-2xs'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-mono text-[11px] font-bold">
                            {order.holdNo}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#f7f4ed] border border-[#ded5c2] text-maroon-900 text-[11px] font-bold">
                            {getOrderTypeIcon(order.orderType)}
                            <span>{order.orderType}</span>
                          </span>
                          <span className="text-xs font-bold text-stone-900">
                            {order.tableLabel}
                          </span>
                        </div>

                        <div className="text-xs text-stone-700 font-medium flex flex-wrap items-center gap-x-3 gap-y-1">
                          {order.customerName && (
                            <span className="inline-flex items-center gap-1">
                              <User className="w-3 h-3 text-stone-400" />
                              <span>{order.customerName}</span>
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 text-stone-500">
                            <Clock className="w-3 h-3 text-stone-400" />
                            <span>Held at {order.heldAt}</span>
                          </span>
                          {order.serverName && (
                            <span className="text-stone-500">• Server: {order.serverName}</span>
                          )}
                        </div>

                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50/80 border border-amber-200 text-[11px] font-semibold text-amber-950">
                          <PauseCircle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                          <span>Reason: {order.reason}</span>
                        </div>
                      </div>

                      <div className="text-left sm:text-right flex-shrink-0">
                        <div className="text-base font-bold font-mono text-maroon-950">
                          ₹{order.amount.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[11px] text-stone-500 font-medium">
                          {itemsCount} {itemsCount === 1 ? 'item' : 'items'}
                        </div>
                      </div>
                    </div>

                    {/* Action Row */}
                    <div
                      className="mt-3 pt-3 border-t border-stone-100 flex flex-wrap items-center justify-end gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => handlePrintHoldSlip(order)}
                        className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Slip</span>
                      </button>

                      <button
                        onClick={() => handleDiscard(order)}
                        className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-stone-600 text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Discard</span>
                      </button>

                      <button
                        onClick={() => onResumeHoldOrder(order)}
                        className="btn-premium-maroon px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 active:scale-95"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Resume Order</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Order Item Breakdown Panel */}
            {selectedOrder && (
              <div className="lg:col-span-5 bg-white rounded-xl border border-[#ded5c2] shadow-2xs overflow-hidden sticky top-4">
                <div className="bg-[#ede8dd] px-4 py-3 border-b border-[#ded5c2] flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                        {selectedOrder.holdNo}
                      </span>
                      <span className="text-sm font-bold text-maroon-950">
                        {selectedOrder.tableLabel}
                      </span>
                    </div>
                    <div className="text-[11px] text-stone-600 mt-0.5">
                      Held at {selectedOrder.heldAt} • {selectedOrder.orderType}
                    </div>
                  </div>
                  <div className="text-right font-mono font-bold text-base text-maroon-950">
                    ₹{selectedOrder.amount.toLocaleString('en-IN')}
                  </div>
                </div>

                {/* Customer & Reason Info */}
                <div className="p-4 border-b border-stone-100 space-y-2 text-xs bg-[#fdfaf6]">
                  {selectedOrder.customerName && (
                    <div className="flex items-center justify-between">
                      <span className="text-stone-500 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5" />
                        <span>Customer</span>
                      </span>
                      <span className="font-bold text-stone-800">{selectedOrder.customerName}</span>
                    </div>
                  )}
                  {selectedOrder.customerPhone && (
                    <div className="flex items-center justify-between">
                      <span className="text-stone-500 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5" />
                        <span>Phone</span>
                      </span>
                      <span className="font-mono font-semibold text-stone-700">
                        {selectedOrder.customerPhone}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500">Hold Reason</span>
                    <span className="font-bold text-amber-900">{selectedOrder.reason}</span>
                  </div>
                  {selectedOrder.notes && (
                    <div className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200 text-[11px] text-stone-700 italic">
                      "{selectedOrder.notes}"
                    </div>
                  )}
                </div>

                {/* Items Table */}
                <div className="p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-2">
                    Held Items ({selectedOrder.items.length})
                  </div>
                  <div className="divide-y divide-stone-100 max-h-64 overflow-y-auto">
                    {selectedOrder.items.map((item, idx) => (
                      <div key={`${item.id}-${idx}`} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                        <div className="flex items-start gap-2 min-w-0">
                          <div
                            className={`mt-0.5 w-3.5 h-3.5 border flex items-center justify-center rounded-xs flex-shrink-0 ${
                              item.isVeg !== false ? 'border-emerald-600' : 'border-rose-600'
                            }`}
                          >
                            <div
                              className={`w-1.5 h-1.5 rounded-full ${
                                item.isVeg !== false ? 'bg-emerald-600' : 'bg-rose-600'
                              }`}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-stone-900 truncate">{item.name}</div>
                            {item.customization && (
                              <div className="text-[10px] text-stone-500">{item.customization}</div>
                            )}
                            {item.notes && (
                              <div className="text-[10px] text-amber-800 font-medium">
                                Note: {item.notes}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="text-right flex-shrink-0 font-mono">
                          <div className="font-bold text-stone-900">
                            {item.quantity} × ₹{item.price}
                          </div>
                          <div className="text-[11px] text-stone-500">
                            ₹{(item.quantity * item.price).toFixed(2)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Resume CTA */}
                <div className="px-4 py-3 bg-[#ede8dd] border-t border-[#ded5c2] flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleDiscard(selectedOrder)}
                    className="px-3 py-2 rounded-lg border border-stone-300 bg-white hover:bg-rose-50 hover:text-rose-700 text-stone-700 text-xs font-bold transition-all cursor-pointer"
                  >
                    Discard Hold
                  </button>
                  <button
                    onClick={() => onResumeHoldOrder(selectedOrder)}
                    className="btn-premium-maroon flex-1 py-2 px-4 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 active:scale-95"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Resume Into Billing</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
