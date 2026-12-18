import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Search,
  Users,
  Phone,
  Mail,
  MapPin,
  Award,
  Eye,
  Plus,
  Printer,
  Receipt,
  Clock,
  UtensilsCrossed,
  ShoppingBag,
  Bike,
  Globe,
  MessageSquare,
  Star,
  Calendar,
  X,
  Sparkles,
  Check,
  Edit2,
} from 'lucide-react';
import {
  CustomerProfile,
  CustomerOrderHistoryRecord,
  CustomerFeedbackRecord,
} from '../types/pos';
import {
  MOCK_CUSTOMERS,
  MOCK_CUSTOMER_HISTORY,
  MOCK_FEEDBACK,
} from '../data/operationsMockData';

interface CustomersPageProps {
  onBack: () => void;
}

const HISTORY_CHANNELS: Array<
  'All Orders' | CustomerOrderHistoryRecord['orderType']
> = ['All Orders', 'Dine In', 'Takeaway', 'Delivery', 'Zomato', 'Swiggy', 'Direct Online'];

export const CustomersPage: React.FC<CustomersPageProps> = ({ onBack }) => {
  const [customers, setCustomers] = useState<CustomerProfile[]>(MOCK_CUSTOMERS);
  const [history] = useState<CustomerOrderHistoryRecord[]>(MOCK_CUSTOMER_HISTORY);
  const [feedbackList] = useState<CustomerFeedbackRecord[]>(MOCK_FEEDBACK);

  const [activeTab, setActiveTab] = useState<'list' | 'history' | 'feedback'>('list');

  // Customer List filters
  const [customerSearch, setCustomerSearch] = useState<string>('');
  const [tierFilter, setTierFilter] = useState<'All' | CustomerProfile['tier'] | 'Has Due'>('All');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerProfile | null>(null);

  // Add / Edit Customer Modal
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState<boolean>(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerProfile | null>(null);
  const [formName, setFormName] = useState<string>('');
  const [formPhone, setFormPhone] = useState<string>('');
  const [formEmail, setFormEmail] = useState<string>('');
  const [formAddress, setFormAddress] = useState<string>('');
  const [formLocality, setFormLocality] = useState<string>('');
  const [formTier, setFormTier] = useState<CustomerProfile['tier']>('Regular');
  const [formFavDish, setFormFavDish] = useState<string>('');
  const [formBirthday, setFormBirthday] = useState<string>('');
  const [formGst, setFormGst] = useState<string>('');
  const [formNotes, setFormNotes] = useState<string>('');

  // History filters
  const [historySearch, setHistorySearch] = useState<string>('');
  const [historyChannel, setHistoryChannel] = useState<
    'All Orders' | CustomerOrderHistoryRecord['orderType']
  >('All Orders');
  const [viewingOrderDetail, setViewingOrderDetail] =
    useState<CustomerOrderHistoryRecord | null>(null);

  // Toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  // Customer Stats
  const customerStats = useMemo(() => {
    const total = customers.length;
    const vipCount = customers.filter((c) => c.tier === 'VIP' || c.tier === 'Corporate').length;
    const totalRevenue = customers.reduce((s, c) => s + c.totalSpend, 0);
    const totalDue = customers.reduce((s, c) => s + c.dueBalance, 0);
    return { total, vipCount, totalRevenue, totalDue };
  }, [customers]);

  // Filtered Customers
  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    return customers.filter((c) => {
      if (tierFilter === 'Has Due' && c.dueBalance <= 0) return false;
      if (tierFilter !== 'All' && tierFilter !== 'Has Due' && c.tier !== tierFilter) return false;
      if (q) {
        const match =
          c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          (c.email?.toLowerCase().includes(q) ?? false) ||
          c.locality.toLowerCase().includes(q) ||
          c.favoriteDish.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [customers, customerSearch, tierFilter]);

  // History channel counts
  const historyCounts = useMemo(() => {
    const map: Record<string, number> = { 'All Orders': history.length };
    HISTORY_CHANNELS.slice(1).forEach((ch) => {
      map[ch] = history.filter((h) => h.orderType === ch).length;
    });
    return map;
  }, [history]);

  // Filtered History
  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return history.filter((h) => {
      if (historyChannel !== 'All Orders' && h.orderType !== historyChannel) return false;
      if (q) {
        const itemsText = h.items.map((i) => i.name.toLowerCase()).join(' ');
        const match =
          h.billNo.toLowerCase().includes(q) ||
          h.kotNo.toLowerCase().includes(q) ||
          h.customerName.toLowerCase().includes(q) ||
          h.customerPhone.toLowerCase().includes(q) ||
          itemsText.includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [history, historyChannel, historySearch]);

  const openAddCustomer = () => {
    setEditingCustomer(null);
    setFormName('');
    setFormPhone('');
    setFormEmail('');
    setFormAddress('');
    setFormLocality('');
    setFormTier('Regular');
    setFormFavDish('');
    setFormBirthday('');
    setFormGst('');
    setFormNotes('');
    setIsCustomerModalOpen(true);
  };

  const openEditCustomer = (cust: CustomerProfile) => {
    setEditingCustomer(cust);
    setFormName(cust.name);
    setFormPhone(cust.phone);
    setFormEmail(cust.email || '');
    setFormAddress(cust.address);
    setFormLocality(cust.locality);
    setFormTier(cust.tier);
    setFormFavDish(cust.favoriteDish);
    setFormBirthday(cust.birthday || '');
    setFormGst(cust.gstNumber || '');
    setFormNotes(cust.notes || '');
    setIsCustomerModalOpen(true);
  };

  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPhone.trim()) {
      alert('Please enter customer name and mobile number.');
      return;
    }

    if (editingCustomer) {
      const updated = customers.map((c) =>
        c.id === editingCustomer.id
          ? {
              ...c,
              name: formName.trim(),
              phone: formPhone.trim(),
              email: formEmail.trim() || undefined,
              address: formAddress.trim() || c.address,
              locality: formLocality.trim() || c.locality,
              tier: formTier,
              favoriteDish: formFavDish.trim() || c.favoriteDish,
              birthday: formBirthday.trim() || undefined,
              gstNumber: formGst.trim() || undefined,
              notes: formNotes.trim() || undefined,
            }
          : c
      );
      setCustomers(updated);
      if (selectedCustomer?.id === editingCustomer.id) {
        setSelectedCustomer(updated.find((c) => c.id === editingCustomer.id) || null);
      }
      showToast(`Customer "${formName}" updated.`);
    } else {
      const newCust: CustomerProfile = {
        id: `cust-${Date.now()}`,
        name: formName.trim(),
        phone: formPhone.trim(),
        email: formEmail.trim() || undefined,
        address: formAddress.trim() || 'Pune, Maharashtra',
        locality: formLocality.trim() || 'Pune',
        tier: formTier,
        totalVisits: 1,
        totalSpend: 0,
        dueBalance: 0,
        loyaltyPoints: 50,
        favoriteDish: formFavDish.trim() || 'Chef Special',
        preferredChannel: 'Dine In',
        lastVisit: 'Just added',
        birthday: formBirthday.trim() || undefined,
        gstNumber: formGst.trim() || undefined,
        notes: formNotes.trim() || undefined,
      };
      setCustomers((prev) => [newCust, ...prev]);
      showToast(`Customer "${formName}" added to directory!`);
    }
    setIsCustomerModalOpen(false);
  };

  const getOrderTypeBadgeClass = (type: CustomerOrderHistoryRecord['orderType']) => {
    switch (type) {
      case 'Dine In':
        return 'bg-rose-50 text-maroon-900 border-rose-200';
      case 'Swiggy':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Zomato':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'Delivery':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'Takeaway':
        return 'bg-blue-50 text-blue-800 border-blue-200';
      default:
        return 'bg-stone-100 text-stone-700 border-stone-200';
    }
  };

  const getStatusBadgeClass = (status: CustomerOrderHistoryRecord['status']) => {
    switch (status) {
      case 'Completed':
      case 'Accepted':
        return 'bg-emerald-100 text-emerald-800';
      case 'Due':
        return 'bg-amber-100 text-amber-900';
      case 'Cancelled':
        return 'bg-rose-100 text-rose-800';
      default:
        return 'bg-stone-100 text-stone-700';
    }
  };

  // =========================================================================
  // ORDER / KOT DETAIL VIEW (Matching Screenshot 2)
  // =========================================================================
  if (viewingOrderDetail) {
    const totalUnits = viewingOrderDetail.items.reduce((s, i) => s + i.quantity, 0);
    return (
      <div className="flex-1 min-h-0 flex flex-col bg-[#f7f4ed] overflow-y-auto select-none text-stone-800 font-sans p-4 sm:p-6">
        {toastMsg && (
          <div className="fixed top-16 right-5 z-50 bg-stone-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 border border-stone-700 animate-slideIn">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>{toastMsg}</span>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-[#ded5c2] shadow-xs overflow-hidden">
          {/* Top Bar */}
          <div className="px-5 py-3.5 border-b border-[#ded5c2] flex flex-wrap items-center justify-between gap-3 bg-[#fdfaf6]">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setViewingOrderDetail(null)}
                className="w-8 h-8 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 flex items-center justify-center text-stone-700 cursor-pointer"
                aria-label="Back to order list"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-extrabold text-stone-900 font-mono">
                    {viewingOrderDetail.kotNo}
                  </h2>
                  <span className="px-2 py-0.5 rounded bg-maroon-50 text-maroon-900 border border-maroon-200 text-xs font-bold">
                    {viewingOrderDetail.tableOrChannel}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getStatusBadgeClass(
                      viewingOrderDetail.status
                    )}`}
                  >
                    {viewingOrderDetail.status}
                  </span>
                </div>
                <p className="text-xs text-stone-500 mt-0.5">
                  Bill No: <strong className="text-stone-700">{viewingOrderDetail.billNo}</strong> • Created at:{' '}
                  {viewingOrderDetail.orderTime} ({viewingOrderDetail.orderDate})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => showToast(`Printing Kitchen KOT Slip ${viewingOrderDetail.kotNo}...`)}
                className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print KOT Slip</span>
              </button>
              <button
                onClick={() => showToast(`Printing Bill Invoice ${viewingOrderDetail.billNo}...`)}
                className="btn-premium-maroon px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Receipt className="w-3.5 h-3.5" />
                <span>Print Bill Invoice</span>
              </button>
              <button
                onClick={() => setViewingOrderDetail(null)}
                className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 text-xs font-bold cursor-pointer"
              >
                Back
              </button>
            </div>
          </div>

          {/* 3 Info Cards */}
          <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Table & Floor */}
            <div className="bg-[#fdfaf6] rounded-xl border border-[#e5dccb] p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-[#ebe2d2] pb-2">
                <span className="font-extrabold uppercase tracking-wider text-maroon-900">
                  Table & Floor Information
                </span>
                <span className="font-bold text-maroon-800">{viewingOrderDetail.tableOrChannel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Table / Channel:</span>
                <span className="font-bold text-stone-900">{viewingOrderDetail.tableOrChannel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Order Type:</span>
                <span className="font-bold text-stone-900">{viewingOrderDetail.orderType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Order Time:</span>
                <span className="font-bold text-stone-900 font-mono">{viewingOrderDetail.orderTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Order Date:</span>
                <span className="font-bold text-stone-900">{viewingOrderDetail.orderDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Captain / Server:</span>
                <span className="font-bold text-stone-900">{viewingOrderDetail.serverName}</span>
              </div>
            </div>

            {/* Customer Details */}
            <div className="bg-[#fdfaf6] rounded-xl border border-[#e5dccb] p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-[#ebe2d2] pb-2">
                <span className="font-extrabold uppercase tracking-wider text-maroon-900">
                  Customer Details
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                  {viewingOrderDetail.isWalkIn ? 'Walk-in' : 'Registered'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Customer Name:</span>
                <span className="font-bold text-stone-900">{viewingOrderDetail.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Mobile No:</span>
                <span className="font-bold font-mono text-stone-900">{viewingOrderDetail.customerPhone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Location:</span>
                <span className="font-bold text-stone-900">{viewingOrderDetail.customerLocation}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Channel Ref:</span>
                <span className="font-bold text-stone-700">{viewingOrderDetail.channelSubLabel}</span>
              </div>
            </div>

            {/* Bill & Financials */}
            <div className="bg-[#fdfaf6] rounded-xl border border-[#e5dccb] p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-[#ebe2d2] pb-2">
                <span className="font-extrabold uppercase tracking-wider text-maroon-900">
                  Bill & Financials
                </span>
                <span className="font-mono font-bold text-stone-700">{viewingOrderDetail.billNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Items Subtotal:</span>
                <span className="font-mono font-bold text-stone-900">
                  ₹{viewingOrderDetail.subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">CGST (2.5%):</span>
                <span className="font-mono font-bold text-stone-900">
                  ₹{viewingOrderDetail.cgst.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">SGST (2.5%):</span>
                <span className="font-mono font-bold text-stone-900">
                  ₹{viewingOrderDetail.sgst.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-[#ebe2d2] text-sm font-extrabold text-maroon-900">
                <span>Grand Total:</span>
                <span className="font-mono">₹{viewingOrderDetail.amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Payment Mode:</span>
                <span className="font-bold text-stone-900">{viewingOrderDetail.paymentMode}</span>
              </div>
            </div>
          </div>

          {/* Ordered Dishes Table */}
          <div className="px-5 pb-5">
            <div className="rounded-xl border border-[#e5dccb] overflow-hidden bg-white">
              <div className="px-4 py-2.5 bg-[#fdfaf6] border-b border-[#e5dccb] flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-maroon-900">
                  Ordered Dishes in {viewingOrderDetail.kotNo}
                </span>
                <span className="px-2 py-0.5 rounded bg-maroon-50 text-maroon-900 border border-maroon-200 text-[10px] font-bold">
                  {viewingOrderDetail.items.length} ITEMS ({totalUnits} UNITS)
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
                    {viewingOrderDetail.items.map((item, idx) => (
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

              <div className="px-4 py-3 bg-[#fdfaf6] border-t border-[#e5dccb] flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-stone-500">
                  KOT Record ID: <strong className="text-stone-700 font-mono">{viewingOrderDetail.kotRecordId || viewingOrderDetail.id}</strong>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => showToast(`Printing Kitchen KOT Slip ${viewingOrderDetail.kotNo}...`)}
                    className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Kitchen KOT Slip</span>
                  </button>
                  <button
                    onClick={() => showToast(`Printing Customer Tax Invoice ${viewingOrderDetail.billNo}...`)}
                    className="btn-premium-maroon px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Receipt className="w-3.5 h-3.5" />
                    <span>Print Customer Bill (Tax Invoice)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // FULL CUSTOMER PROFILE DETAIL VIEW
  // =========================================================================
  if (selectedCustomer) {
    const custOrders = history.filter(
      (h) =>
        h.customerId === selectedCustomer.id ||
        h.customerPhone === selectedCustomer.phone ||
        h.customerName === selectedCustomer.name
    );

    return (
      <div className="flex-1 min-h-0 flex flex-col bg-[#f7f4ed] overflow-y-auto select-none text-stone-800 font-sans p-4 sm:p-6 space-y-4">
        {toastMsg && (
          <div className="fixed top-16 right-5 z-50 bg-stone-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 border border-stone-700">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Top Header */}
        <div className="bg-white rounded-xl border border-[#ded5c2] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-maroon-800 text-amber-200 font-bold text-base flex items-center justify-center shadow-xs">
              {selectedCustomer.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-roman font-bold text-lg text-maroon-950">
                  {selectedCustomer.name}
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                  {selectedCustomer.tier} Member
                </span>
              </div>
              <p className="text-xs text-stone-500 font-mono">
                {selectedCustomer.phone} • {selectedCustomer.locality}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => openEditCustomer(selectedCustomer)}
              className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>
            <button
              onClick={() => setSelectedCustomer(null)}
              className="px-3.5 py-1.5 rounded-lg border border-[#731b21] bg-white hover:bg-stone-50 text-[#731b21] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Customer List</span>
            </button>
          </div>
        </div>

        {/* Complete Customer Information Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-[#ded5c2] p-4 space-y-2.5 text-xs shadow-2xs">
            <div className="font-extrabold uppercase tracking-wider text-maroon-900 border-b border-stone-100 pb-2">
              Contact & Personal Info
            </div>
            <div className="flex items-center gap-2 text-stone-700">
              <Phone className="w-3.5 h-3.5 text-maroon-800" />
              <span className="font-mono font-bold">{selectedCustomer.phone}</span>
            </div>
            <div className="flex items-center gap-2 text-stone-700">
              <Mail className="w-3.5 h-3.5 text-maroon-800" />
              <span>{selectedCustomer.email || 'Not provided'}</span>
            </div>
            <div className="flex items-start gap-2 text-stone-700">
              <MapPin className="w-3.5 h-3.5 text-maroon-800 mt-0.5 flex-shrink-0" />
              <span>{selectedCustomer.address}, {selectedCustomer.locality}</span>
            </div>
            <div className="flex items-center gap-2 text-stone-700">
              <Calendar className="w-3.5 h-3.5 text-maroon-800" />
              <span>Birthday: <strong>{selectedCustomer.birthday || 'Not recorded'}</strong></span>
            </div>
            {selectedCustomer.gstNumber && (
              <div className="text-[11px] bg-stone-50 p-2 rounded border border-stone-200 font-mono">
                GSTIN: <strong>{selectedCustomer.gstNumber}</strong>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-[#ded5c2] p-4 space-y-2.5 text-xs shadow-2xs">
            <div className="font-extrabold uppercase tracking-wider text-maroon-900 border-b border-stone-100 pb-2">
              Dining Preferences & Loyalty
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Preferred Channel:</span>
              <span className="font-bold text-stone-900">{selectedCustomer.preferredChannel}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Favorite Dish:</span>
              <span className="font-bold text-maroon-900">{selectedCustomer.favoriteDish}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Loyalty Points:</span>
              <span className="font-mono font-bold text-amber-700">{selectedCustomer.loyaltyPoints} pts</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Last Visit:</span>
              <span className="font-bold text-stone-800">{selectedCustomer.lastVisit}</span>
            </div>
            {selectedCustomer.notes && (
              <div className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200 text-[11px] text-stone-700 italic">
                Note: "{selectedCustomer.notes}"
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-[#ded5c2] p-4 space-y-3 text-xs shadow-2xs">
            <div className="font-extrabold uppercase tracking-wider text-maroon-900 border-b border-stone-100 pb-2">
              Financial & Visit Summary
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded-lg bg-[#fdfaf6] border border-[#e5dccb]">
                <div className="text-[10px] font-bold text-stone-500 uppercase">Total Visits</div>
                <div className="text-lg font-bold font-mono text-stone-900">{selectedCustomer.totalVisits}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#fdfaf6] border border-[#e5dccb]">
                <div className="text-[10px] font-bold text-stone-500 uppercase">Avg Order</div>
                <div className="text-lg font-bold font-mono text-stone-900">
                  ₹{Math.round(selectedCustomer.totalSpend / Math.max(1, selectedCustomer.totalVisits)).toLocaleString('en-IN')}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
                <div className="text-[10px] font-bold text-emerald-800 uppercase">Lifetime Spend</div>
                <div className="text-lg font-bold font-mono text-emerald-900">
                  ₹{selectedCustomer.totalSpend.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200">
                <div className="text-[10px] font-bold text-rose-800 uppercase">Pending Due</div>
                <div className="text-lg font-bold font-mono text-rose-900">
                  ₹{selectedCustomer.dueBalance.toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Past Orders */}
        <div className="bg-white rounded-xl border border-[#ded5c2] overflow-hidden shadow-2xs">
          <div className="px-4 py-3 bg-[#ede8dd] border-b border-[#ded5c2] flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-maroon-950">
              Order History for {selectedCustomer.name} ({custOrders.length})
            </h3>
          </div>

          {custOrders.length === 0 ? (
            <div className="p-8 text-center text-xs text-stone-500">
              No itemized order records linked yet for this customer.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#fdfaf6] border-b border-[#ded5c2] text-[11px] font-bold uppercase text-stone-500">
                    <th className="py-2.5 px-4">Order / Bill No</th>
                    <th className="py-2.5 px-4">Order Type</th>
                    <th className="py-2.5 px-4">Items Ordered</th>
                    <th className="py-2.5 px-4">Payment & Status</th>
                    <th className="py-2.5 px-4 text-right">Amount</th>
                    <th className="py-2.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {custOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-[#fdfaf6]">
                      <td className="py-3 px-4">
                        <div className="font-bold text-maroon-900 font-mono">{ord.billNo}</div>
                        <div className="text-[11px] text-stone-500">{ord.orderDate}, {ord.orderTime}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${getOrderTypeBadgeClass(ord.orderType)}`}>
                          {ord.orderType}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-stone-900">{ord.items.length} item(s)</div>
                        <div className="text-[11px] text-stone-500">
                          {ord.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-stone-800">{ord.paymentMode}</div>
                        <span className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${getStatusBadgeClass(ord.status)}`}>
                          {ord.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-stone-900">
                        ₹{ord.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => setViewingOrderDetail(ord)}
                          className="px-3 py-1 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-bold text-stone-700 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#f7f4ed] overflow-hidden select-none text-stone-800 font-sans">
      {toastMsg && (
        <div className="fixed top-16 right-5 z-50 bg-stone-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 border border-stone-700 animate-slideIn">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Header matching Screenshot 1 */}
      <div className="bg-[#ede8dd] border-b border-[#ded5c2] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-maroon-800 text-white flex items-center justify-center shadow-2xs">
            <Award className="w-4 h-4 text-amber-300" />
          </div>
          <div>
            <h2 className="font-roman font-bold text-lg sm:text-xl text-maroon-950 tracking-normal leading-tight">
              Customer Management — जेवण फॅमिली रेस्टॉरंट
            </h2>
            <p className="text-[11px] text-stone-600 font-medium">
              Guest profiles, complete details, past orders by order type & dining feedback
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented Tabs matching Screenshot 1 */}
          <div className="inline-flex rounded-xl bg-white p-1 border border-[#ded5c2] shadow-2xs">
            {(
              [
                { id: 'list', label: 'Customer List' },
                { id: 'history', label: 'Customer History' },
                { id: 'feedback', label: 'Feedback' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-maroon-800 text-white shadow-2xs'
                    : 'text-stone-600 hover:text-maroon-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            onClick={openAddCustomer}
            className="btn-premium-maroon px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Customer</span>
          </button>

          <button
            onClick={onBack}
            className="px-3.5 py-1.5 rounded-lg border border-[#731b21] bg-white hover:bg-stone-50 text-[#731b21] text-xs font-bold transition-all shadow-2xs cursor-pointer flex items-center gap-1.5 active:scale-95"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#731b21]" />
            <span>Back</span>
          </button>
        </div>
      </div>

      {/* Main Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-4">
        {activeTab === 'list' && (
          <>
            {/* KPI Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-white rounded-xl border border-[#ded5c2] p-3.5 shadow-2xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  Total Customers
                </div>
                <div className="text-xl font-bold font-mono text-maroon-950 mt-0.5">
                  {customerStats.total}
                </div>
              </div>
              <div className="bg-white rounded-xl border border-amber-200 p-3.5 shadow-2xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                  VIP & Corporate
                </div>
                <div className="text-xl font-bold font-mono text-amber-700 mt-0.5">
                  {customerStats.vipCount}
                </div>
              </div>
              <div className="bg-white rounded-xl border border-emerald-200 p-3.5 shadow-2xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                  Lifetime Revenue
                </div>
                <div className="text-xl font-bold font-mono text-emerald-700 mt-0.5">
                  ₹{customerStats.totalRevenue.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="bg-white rounded-xl border border-rose-200 p-3.5 shadow-2xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-rose-800">
                  Outstanding Dues
                </div>
                <div className="text-xl font-bold font-mono text-rose-700 mt-0.5">
                  ₹{customerStats.totalDue.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* Search + Tier Filter */}
            <div className="bg-white rounded-xl border border-[#ded5c2] p-3.5 shadow-2xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative w-full sm:w-80">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" />
                  <input
                    type="text"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Search name, phone, email, locality, dish..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#fdfaf6] border border-[#ded5c2] rounded-lg focus:outline-none focus:border-maroon-800"
                  />
                </div>
                <span className="text-xs text-stone-500 font-medium">
                  Showing <strong>{filteredCustomers.length}</strong> registered guests
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(['All', 'VIP', 'Regular', 'Corporate', 'New', 'Has Due'] as const).map((tier) => (
                  <button
                    key={tier}
                    onClick={() => setTierFilter(tier)}
                    className={`px-3 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                      tierFilter === tier
                        ? 'bg-maroon-800 border-maroon-800 text-white'
                        : 'bg-[#fdfaf6] border-[#ded5c2] text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            {/* Detailed Customer Table */}
            <div className="bg-white rounded-xl border border-[#ded5c2] overflow-hidden shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#fdfaf6] border-b border-[#ded5c2] text-[11px] font-bold uppercase text-stone-500">
                      <th className="py-3 px-4">Customer & Contact</th>
                      <th className="py-3 px-4">Address / Locality</th>
                      <th className="py-3 px-4">Channel & Favorite</th>
                      <th className="py-3 px-4 text-center">Visits & Points</th>
                      <th className="py-3 px-4 text-right">Total Spend / Due</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredCustomers.map((cust) => (
                      <tr key={cust.id} className="hover:bg-[#fdfaf6] transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-full bg-amber-100 text-maroon-900 font-bold text-xs flex items-center justify-center flex-shrink-0">
                              {cust.name.charAt(0)}
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-stone-900 text-xs sm:text-sm">
                                  {cust.name}
                                </span>
                                <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-maroon-50 text-maroon-900 border border-maroon-200">
                                  {cust.tier}
                                </span>
                              </div>
                              <div className="text-[11px] text-stone-500 font-mono">{cust.phone}</div>
                              {cust.email && (
                                <div className="text-[10px] text-stone-400">{cust.email}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 max-w-[220px]">
                          <div className="font-semibold text-stone-800">{cust.locality}</div>
                          <div className="text-[11px] text-stone-500 truncate">{cust.address}</div>
                          {cust.birthday && (
                            <div className="text-[10px] text-amber-800 font-medium mt-0.5">
                              🎂 {cust.birthday}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-stone-800">{cust.preferredChannel}</div>
                          <div className="text-[11px] text-stone-500">Prefers: {cust.favoriteDish}</div>
                          <div className="text-[10px] text-stone-400">Last: {cust.lastVisit}</div>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="font-mono font-bold text-stone-900">{cust.totalVisits} visits</div>
                          <div className="text-[11px] font-mono text-amber-700 font-bold">
                            {cust.loyaltyPoints} pts
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono">
                          <div className="font-bold text-stone-900">
                            ₹{cust.totalSpend.toLocaleString('en-IN')}
                          </div>
                          {cust.dueBalance > 0 ? (
                            <div className="text-[11px] font-bold text-rose-700">
                              Due: ₹{cust.dueBalance.toLocaleString('en-IN')}
                            </div>
                          ) : (
                            <div className="text-[10px] text-emerald-700 font-semibold">No Dues</div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => setSelectedCustomer(cust)}
                            className="px-3 py-1.5 rounded-lg border border-[#ded5c2] bg-white hover:border-maroon-800 hover:text-maroon-950 text-xs font-bold text-stone-700 inline-flex items-center gap-1 cursor-pointer shadow-2xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Full Details</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {activeTab === 'history' && (
          <>
            {/* Search & Channel Pills matching Screenshot 1 */}
            <div className="bg-white rounded-2xl border border-[#ded5c2] p-4 shadow-2xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative w-full sm:w-80">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" />
                  <input
                    type="text"
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    placeholder="Search bill no, customer, phone or dish..."
                    className="w-full pl-8 pr-3 py-2 text-xs bg-[#fdfaf6] border border-[#ded5c2] rounded-xl focus:outline-none focus:border-maroon-800"
                  />
                </div>
                <span className="text-xs text-stone-500">
                  Showing <strong>{filteredHistory.length}</strong> past orders for{' '}
                  <strong>जेवण फॅमिली रेस्टॉरंट</strong>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {HISTORY_CHANNELS.map((ch) => {
                  const isActive = historyChannel === ch;
                  return (
                    <button
                      key={ch}
                      onClick={() => setHistoryChannel(ch)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-maroon-800 border-maroon-800 text-white shadow-2xs'
                          : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                      }`}
                    >
                      {ch === 'Dine In' && <UtensilsCrossed className="w-3 h-3" />}
                      {ch === 'Takeaway' && <ShoppingBag className="w-3 h-3" />}
                      {ch === 'Delivery' && <Bike className="w-3 h-3" />}
                      {(ch === 'Zomato' || ch === 'Swiggy' || ch === 'Direct Online') && (
                        <Globe className="w-3 h-3" />
                      )}
                      <span>
                        {ch} ({historyCounts[ch] ?? 0})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Past Orders Table matching Screenshot 1 */}
            <div className="bg-white rounded-2xl border border-[#ded5c2] overflow-hidden shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#faf7f0] border-b border-[#ded5c2] text-[11px] font-bold uppercase text-stone-500">
                      <th className="py-3 px-4">Order / Bill No</th>
                      <th className="py-3 px-4">Customer Details</th>
                      <th className="py-3 px-4">Order Type</th>
                      <th className="py-3 px-4">Items Ordered</th>
                      <th className="py-3 px-4">Payment & Status</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredHistory.map((ord) => (
                      <tr key={ord.id} className="hover:bg-[#fdfaf6] transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-maroon-900 font-mono">{ord.billNo}</div>
                          <div className="text-[11px] text-stone-500 flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3 text-stone-400" />
                            <span>
                              {ord.orderDate.replace('Today, ', '')}, {ord.orderTime}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-stone-900">{ord.customerName}</div>
                          <div className="text-[11px] text-stone-500 font-mono">
                            {ord.customerPhone}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getOrderTypeBadgeClass(
                              ord.orderType
                            )}`}
                          >
                            {ord.orderType}
                          </span>
                          <div className="text-[10px] text-stone-500 mt-1">{ord.channelSubLabel}</div>
                        </td>
                        <td className="py-3.5 px-4 max-w-[280px]">
                          <div className="font-bold text-stone-900">
                            {ord.items.reduce((s, i) => s + i.quantity, 0)} item(s)
                          </div>
                          <div className="text-[11px] text-stone-500 truncate">
                            {ord.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-stone-800">{ord.paymentMode}</div>
                          <span
                            className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${getStatusBadgeClass(
                              ord.status
                            )}`}
                          >
                            {ord.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-sm text-stone-900">
                          ₹{ord.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => setViewingOrderDetail(ord)}
                            className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-bold text-stone-800 inline-flex items-center gap-1 cursor-pointer shadow-2xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Details</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {activeTab === 'feedback' && (
          <div className="space-y-3">
            {feedbackList.map((fb) => (
              <div
                key={fb.id}
                className="bg-white rounded-2xl border border-[#ded5c2] p-4 sm:p-5 shadow-2xs flex items-start justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-maroon-800" />
                    <span className="font-bold text-sm text-stone-900">{fb.customerName}</span>
                    {fb.billNo && (
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-stone-100 text-stone-600">
                        Bill #{fb.billNo}
                      </span>
                    )}
                    <span className="text-[11px] text-stone-400">• {fb.date}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-stone-700 italic">"{fb.comment}"</p>
                  <div className="text-xs text-stone-500">
                    Favorite Dish: <strong className="text-stone-700">{fb.favoriteDish}</strong>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold font-mono inline-flex items-center gap-1 flex-shrink-0">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  <span>{fb.rating.toFixed(1)}</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Customer Modal */}
      {isCustomerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/70 backdrop-blur-xs">
          <div className="bg-[#f7f4ed] w-full max-w-lg rounded-2xl shadow-2xl border border-stone-300 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-gradient-to-r from-maroon-900 to-maroon-800 px-5 py-3.5 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-300" />
                <span>{editingCustomer ? 'Edit Customer Profile' : 'Add New Customer'}</span>
              </h3>
              <button
                onClick={() => setIsCustomerModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomer} className="p-5 overflow-y-auto space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Aditya Patil"
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-maroon-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Mobile Number *</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="+91 98220 11442"
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg font-mono focus:outline-none focus:border-maroon-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-maroon-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Customer Tier</label>
                  <select
                    value={formTier}
                    onChange={(e) => setFormTier(e.target.value as CustomerProfile['tier'])}
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-maroon-800 font-semibold"
                  >
                    <option value="VIP">VIP</option>
                    <option value="Regular">Regular</option>
                    <option value="Corporate">Corporate</option>
                    <option value="New">New</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Locality / Area</label>
                  <input
                    type="text"
                    value={formLocality}
                    onChange={(e) => setFormLocality(e.target.value)}
                    placeholder="e.g. Kothrud, Pune"
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-maroon-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Favorite Dish</label>
                  <input
                    type="text"
                    value={formFavDish}
                    onChange={(e) => setFormFavDish(e.target.value)}
                    placeholder="e.g. Paneer Tikka Masala"
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-maroon-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Birthday</label>
                  <input
                    type="text"
                    value={formBirthday}
                    onChange={(e) => setFormBirthday(e.target.value)}
                    placeholder="e.g. 14 Aug"
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-maroon-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">GSTIN (Optional)</label>
                  <input
                    type="text"
                    value={formGst}
                    onChange={(e) => setFormGst(e.target.value)}
                    placeholder="Corporate GST number"
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg font-mono focus:outline-none focus:border-maroon-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Full Address</label>
                <input
                  type="text"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  placeholder="Flat, building, street"
                  className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-maroon-800"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Preferences / Notes</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  rows={2}
                  placeholder="Seating preference, spice level, allergies..."
                  className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-maroon-800"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCustomerModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-stone-300 bg-white text-stone-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-premium-maroon px-4 py-2 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingCustomer ? 'Save Changes' : 'Add Customer'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
