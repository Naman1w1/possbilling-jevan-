export type TableStatus = 'blank' | 'running' | 'printed' | 'paid' | 'kot';

export type ZoneId = 'AC' | 'Garden' | 'Non-AC' | 'Smoking-Zone' | string;

export interface Floor {
  id: string;
  name: string;
  code?: string;
  type?: string;
  description?: string;
}

export interface DishVariation {
  id: string;
  name: string;
  price: number;
}

export interface DishAddon {
  id: string;
  name: string;
  price: number;
}

export interface OrderItem {
  id: string;
  name: string;
  marathiName?: string;
  price: number;
  quantity: number;
  category: string;
  notes?: string;
  timestamp?: string;
  image?: string;
  isVeg?: boolean;
  shortCode?: string;
  customization?: string;
  hasVariations?: boolean;
  variations?: DishVariation[];
  addonsList?: DishAddon[];
  selectedVariation?: string;
  selectedAddons?: string[];
  cancelReason?: string;
}

export interface Table {
  id: string;
  zone: ZoneId;
  status: TableStatus;
  durationMinutes: number;
  amount: number;
  guests: number;
  serverName: string;
  billNo?: string;
  kotNo?: string;
  seatedAt?: string;
  items: OrderItem[];
  customerName?: string;
  customerPhone?: string;
  customerLocation?: string;
  orderType?: 'Dine In' | 'Delivery' | 'Pick Up';
  paymentMode?: string;
  dueCustomer?: {
    name: string;
    phone: string;
    location: string;
    totalAmount?: number;
    paidAmount?: number;
    dueAmount?: number;
    paidMode?: string;
    notes?: string;
  };
}

export interface Reservation {
  id: string;
  guestName: string;
  guestPhone: string;
  guestEmail?: string;
  tableId: string;
  floorZone?: string;
  partySize: number;
  time: string;
  date?: string;
  occasion?: string;
  advanceAmount?: number;
  source?: string;
  notes?: string;
  status: 'Confirmed' | 'Pending' | 'Seated' | 'Cancelled';
}

export interface QuickOrder {
  id: string;
  orderNo?: string;
  type: 'Delivery' | 'Pick Up';
  platform?: 'Swiggy' | 'Zomato' | 'Direct' | 'Magicpin' | 'Dunzo' | 'Takeaway Counter' | 'Phone Order' | string;
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  pickupSlot?: string;
  amount: number;
  itemsCount: number;
  items?: Array<{ name: string; quantity: number; price: number; notes?: string }>;
  paymentType?: 'Paid Online' | 'Cash on Delivery' | 'UPI' | 'Paid' | 'Pending';
  riderName?: string;
  riderPhone?: string;
  status: 'Preparing' | 'Ready' | 'Out for Delivery' | 'Completed' | 'Cancelled';
  createdAt: string;
}

export interface TaxRule {
  id: string;
  name: string;
  code: string;
  rate: number;
  type: 'percentage' | 'fixed';
  applicability: 'All' | 'Food' | 'Beverages' | 'Alcohol' | 'Dine In' | 'Delivery' | 'Pick Up' | string;
  specificCategory?: string;
  taxNumber?: string;
  isActive: boolean;
  description?: string;
}

export interface DiscountRule {
  id: string;
  name: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderAmount: number;
  maxDiscountCap?: number;
  applicability: 'All' | 'Dine In' | 'Delivery' | 'Pick Up' | 'Food Only' | 'Beverages Only' | string;
  validityTime?: string;
  isActive: boolean;
  description?: string;
}

export interface SystemAlert {
  id: string;
  title: string;
  description: string;
  category: 'Table' | 'Inventory' | 'Online Order' | 'Kitchen' | 'System';
  severity: 'critical' | 'warning' | 'info';
  timestamp: string;
  sourceLabel?: string;
  tableId?: string;
  isRead: boolean;
  isResolved: boolean;
}

export interface HoldOrder {
  id: string;
  holdNo: string;
  orderType: 'Dine In' | 'Counter' | 'Delivery' | 'Pick Up';
  tableId?: string;
  tableLabel: string;
  customerName?: string;
  customerPhone?: string;
  serverName?: string;
  reason: string;
  heldAt: string;
  items: OrderItem[];
  amount: number;
  notes?: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  locality: string;
  tier: 'VIP' | 'Regular' | 'New' | 'Corporate';
  totalVisits: number;
  totalSpend: number;
  dueBalance: number;
  loyaltyPoints: number;
  favoriteDish: string;
  preferredChannel: 'Dine In' | 'Delivery' | 'Pick Up' | 'Swiggy' | 'Zomato';
  lastVisit: string;
  birthday?: string;
  gstNumber?: string;
  notes?: string;
}

export interface CustomerOrderHistoryRecord {
  id: string;
  billNo: string;
  kotNo: string;
  kotRecordId?: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerLocation: string;
  isWalkIn?: boolean;
  orderType: 'Dine In' | 'Takeaway' | 'Delivery' | 'Zomato' | 'Swiggy' | 'Direct Online';
  channelSubLabel: string;
  tableOrChannel: string;
  orderTime: string;
  orderDate: string;
  serverName: string;
  paymentMode: 'Card' | 'Cash' | 'Online Paid' | 'UPI' | 'Credit / Due' | 'COD';
  status: 'Completed' | 'Due' | 'Cancelled' | 'Accepted' | 'Saved';
  subtotal: number;
  cgst: number;
  sgst: number;
  amount: number;
  items: Array<{
    name: string;
    category: string;
    quantity: number;
    rate: number;
    notes?: string;
  }>;
}

export interface CustomerFeedbackRecord {
  id: string;
  customerName: string;
  customerPhone?: string;
  rating: number;
  comment: string;
  favoriteDish: string;
  orderType: 'Dine In' | 'Delivery' | 'Pick Up' | 'Swiggy' | 'Zomato';
  billNo?: string;
  date: string;
  status: 'Published' | 'Needs Follow-up' | 'Resolved';
  managerReply?: string;
}

export interface CashFlowEntry {
  id: string;
  voucherNo: string;
  date: string;
  time: string;
  category: 'Opening Float' | 'Dine In' | 'Pick Up' | 'Delivery' | 'Online Aggregator' | 'Manual Cash In' | 'Expense' | 'Withdrawal';
  flowDirection: 'in' | 'out';
  channel: 'Dine In' | 'Pick Up' | 'Delivery' | 'Counter' | 'Bank / Safe';
  paymentMode: 'Cash' | 'UPI' | 'Card' | 'COD Cash';
  referenceNo?: string;
  customerOrParty: string;
  note: string;
  handledBy: string;
  amount: number;
}

export interface WithdrawalEntry {
  id: string;
  voucherNo: string;
  date: string;
  time: string;
  type: 'Safe Drop' | 'Bank Deposit' | 'Vendor Payout' | 'Petty Cash' | 'Staff Advance';
  recipient: string;
  approvedBy: string;
  counterName: string;
  paymentSource: 'Main Cash Drawer' | 'Counter #2 Cash' | 'Petty Cash Box';
  amount: number;
  status: 'Completed' | 'Pending Verification';
  note: string;
}

export interface CustomerOrderStatusRecord {
  id: string;
  kotNo: string;
  billNo: string;
  status: 'New Order' | 'Preparing' | 'Ready';
  orderType: 'Dine In' | 'Pick Up' | 'Delivery' | 'Swiggy' | 'Zomato';
  tableOrChannel: string;
  floorZone: string;
  customerName: string;
  customerPhone: string;
  customerLocation: string;
  serverName: string;
  orderTime: string;
  orderDate: string;
  elapsedMinutes: number;
  estimatedReadyMinutes: number;
  paymentMode: string;
  subtotal: number;
  cgst: number;
  sgst: number;
  grandTotal: number;
  items: Array<{
    name: string;
    category: string;
    quantity: number;
    rate: number;
    notes?: string;
  }>;
}

export interface PosShortcutRule {
  id: string;
  operationId: string;
  operationName: string;
  operationCategory: 'Billing' | 'Orders & KOT' | 'Navigation' | 'Payments' | 'Operations';
  keyCode: string;
  shortCode?: string;
  description: string;
  isActive: boolean;
}

export interface BillingUserProfile {
  id: string;
  name: string;
  username: string;
  role: 'Owner / Admin' | 'Outlet Manager' | 'Senior Cashier' | 'Captain / Steward';
  phone: string;
  email: string;
  assignedCounter: string;
  pinCode: string;
  shiftTiming: string;
  status: 'Active' | 'Off Duty' | 'Suspended';
  lastLogin: string;
  permissions: string[];
}
