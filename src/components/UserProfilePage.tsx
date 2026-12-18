import React, { useState } from 'react';
import {
  ArrowLeft,
  UserCheck,
  Shield,
  Plus,
  Edit2,
  CheckCircle2,
  Clock,
  Phone,
  Mail,
  KeyRound,
  X,
  Sparkles,
  Check,
} from 'lucide-react';
import { BillingUserProfile } from '../types/pos';
import { INITIAL_USER_PROFILES } from '../data/operationsMockData';

interface UserProfilePageProps {
  onBack: () => void;
}

const ALL_PERMISSIONS = [
  'Billing & Settlement',
  'Discounts & Tax Override',
  'Day End & Cash Flow',
  'Withdrawals',
  'Menu & Item On/Off',
  'Cancel KOT / Void Bill',
  'Table Ordering & KOT',
  'Move KOT',
  'Table Reservation',
  'Due Payment Collection',
  'Hold Orders',
  'Print Bill & KOT',
  'Outlet Settings',
];

export const UserProfilePage: React.FC<UserProfilePageProps> = ({ onBack }) => {
  const [users, setUsers] = useState<BillingUserProfile[]>(INITIAL_USER_PROFILES);
  const [activeUserId, setActiveUserId] = useState<string>(INITIAL_USER_PROFILES[0].id);

  // Add / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingUser, setEditingUser] = useState<BillingUserProfile | null>(null);
  const [formName, setFormName] = useState<string>('');
  const [formUsername, setFormUsername] = useState<string>('');
  const [formRole, setFormRole] = useState<BillingUserProfile['role']>('Senior Cashier');
  const [formPhone, setFormPhone] = useState<string>('');
  const [formEmail, setFormEmail] = useState<string>('');
  const [formCounter, setFormCounter] = useState<string>('Counter #1 (Main)');
  const [formShift, setFormShift] = useState<string>('10:00 AM - 08:00 PM');
  const [formPin, setFormPin] = useState<string>('1234');
  const [formStatus, setFormStatus] = useState<BillingUserProfile['status']>('Active');
  const [formPermissions, setFormPermissions] = useState<string[]>([
    'Billing & Settlement',
    'Print Bill & KOT',
  ]);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  const activeUser = users.find((u) => u.id === activeUserId) || users[0];

  const openAddModal = () => {
    setEditingUser(null);
    setFormName('');
    setFormUsername('');
    setFormRole('Senior Cashier');
    setFormPhone('');
    setFormEmail('');
    setFormCounter('Counter #1 (Main)');
    setFormShift('10:00 AM - 08:00 PM');
    setFormPin('1234');
    setFormStatus('Active');
    setFormPermissions(['Billing & Settlement', 'Hold Orders', 'Print Bill & KOT']);
    setIsModalOpen(true);
  };

  const openEditModal = (user: BillingUserProfile) => {
    setEditingUser(user);
    setFormName(user.name);
    setFormUsername(user.username);
    setFormRole(user.role);
    setFormPhone(user.phone);
    setFormEmail(user.email);
    setFormCounter(user.assignedCounter);
    setFormShift(user.shiftTiming);
    setFormPin(user.pinCode);
    setFormStatus(user.status);
    setFormPermissions(user.permissions);
    setIsModalOpen(true);
  };

  const togglePermission = (perm: string) => {
    setFormPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formUsername.trim()) {
      alert('Please enter full name and username.');
      return;
    }

    if (editingUser) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === editingUser.id
            ? {
                ...u,
                name: formName.trim(),
                username: formUsername.trim(),
                role: formRole,
                phone: formPhone.trim(),
                email: formEmail.trim(),
                assignedCounter: formCounter,
                shiftTiming: formShift,
                pinCode: formPin.trim() || u.pinCode,
                status: formStatus,
                permissions: formPermissions,
              }
            : u
        )
      );
      showToast(`Profile updated for ${formName}.`);
    } else {
      const newUser: BillingUserProfile = {
        id: `usr-${Date.now()}`,
        name: formName.trim(),
        username: formUsername.trim(),
        role: formRole,
        phone: formPhone.trim() || '+91 98000 00000',
        email: formEmail.trim() || `${formUsername.trim()}@jevandining.in`,
        assignedCounter: formCounter,
        pinCode: formPin.trim() || '1234',
        shiftTiming: formShift,
        status: formStatus,
        lastLogin: 'Never logged in',
        permissions: formPermissions,
      };
      setUsers((prev) => [...prev, newUser]);
      showToast(`Billing user "${newUser.name}" created.`);
    }
    setIsModalOpen(false);
  };

  const handleSwitchSession = (user: BillingUserProfile) => {
    setActiveUserId(user.id);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === user.id
          ? { ...u, status: 'Active', lastLogin: 'Active now' }
          : u
      )
    );
    showToast(`Switched active billing terminal session to ${user.name} (${user.role}).`);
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
            <UserCheck className="w-4 h-4 text-amber-300" />
          </div>
          <div>
            <h2 className="font-roman font-bold text-lg sm:text-xl text-maroon-950 leading-tight">
              Billing User Profiles & Access Control
            </h2>
            <p className="text-[11px] text-stone-600 font-medium">
              Manage cashiers, captains, managers, shift PINs, counters & role permissions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={openAddModal}
            className="btn-premium-maroon px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add User</span>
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
      <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5">
        {/* Current Active Session Card */}
        <div className="bg-white rounded-2xl border border-maroon-200 p-4 sm:p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-maroon-800 text-amber-200 font-bold text-lg flex items-center justify-center shadow-xs">
              {activeUser.name.charAt(0)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base font-extrabold text-maroon-950">{activeUser.name}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                  Logged In Session
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                  {activeUser.role}
                </span>
              </div>
              <div className="text-xs text-stone-600 mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                <span>Username: <strong className="font-mono">{activeUser.username}</strong></span>
                <span>Counter: <strong>{activeUser.assignedCounter}</strong></span>
                <span>Shift: <strong>{activeUser.shiftTiming}</strong></span>
              </div>
            </div>
          </div>

          <button
            onClick={() => openEditModal(activeUser)}
            className="px-3.5 py-2 rounded-lg border border-stone-300 bg-[#fdfaf6] hover:bg-stone-100 text-xs font-bold text-stone-800 flex items-center gap-1.5 cursor-pointer self-start md:self-center"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit Current Profile</span>
          </button>
        </div>

        {/* All Staff Profiles Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {users.map((u) => {
            const isCurrent = u.id === activeUserId;
            return (
              <div
                key={u.id}
                className={`bg-white rounded-2xl border p-4 shadow-2xs flex flex-col justify-between space-y-3 ${
                  isCurrent ? 'border-maroon-800 ring-1 ring-maroon-800/15' : 'border-[#ded5c2]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-amber-100 text-maroon-900 font-bold text-sm flex items-center justify-center">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-stone-900">{u.name}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-maroon-50 text-maroon-900 border border-maroon-200">
                            {u.role}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-stone-500">@{u.username}</div>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                        u.status === 'Active'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      {u.status === 'Active' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      <span>{u.status}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-[#fdfaf6] p-3 rounded-xl border border-[#ebe2d2]">
                    <div className="flex items-center gap-1.5 text-stone-700">
                      <Phone className="w-3.5 h-3.5 text-stone-400" />
                      <span className="font-mono">{u.phone}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-stone-700 truncate">
                      <Mail className="w-3.5 h-3.5 text-stone-400 flex-shrink-0" />
                      <span className="truncate">{u.email}</span>
                    </div>
                    <div className="text-stone-600">
                      Counter: <strong className="text-stone-800">{u.assignedCounter}</strong>
                    </div>
                    <div className="flex items-center gap-1.5 text-stone-600">
                      <KeyRound className="w-3.5 h-3.5 text-stone-400" />
                      <span>POS PIN: <strong className="font-mono">••••</strong></span>
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-stone-400 mb-1.5 flex items-center gap-1">
                      <Shield className="w-3 h-3" />
                      <span>Assigned Permissions</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {u.permissions.map((perm) => (
                        <span
                          key={perm}
                          className="px-2 py-0.5 rounded bg-stone-100 border border-stone-200 text-[11px] font-semibold text-stone-700"
                        >
                          {perm}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-stone-400">Last login: {u.lastLogin}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditModal(u)}
                      className="px-2.5 py-1 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 font-bold text-stone-700 cursor-pointer"
                    >
                      Edit
                    </button>
                    {!isCurrent && (
                      <button
                        onClick={() => handleSwitchSession(u)}
                        className="btn-premium-maroon px-3 py-1 rounded-lg font-bold cursor-pointer"
                      >
                        Switch User
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add / Edit User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/70 backdrop-blur-xs">
          <div className="bg-[#f7f4ed] w-full max-w-xl rounded-2xl shadow-2xl border border-stone-300 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-gradient-to-r from-maroon-900 to-maroon-800 px-5 py-3.5 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-amber-300" />
                <span>{editingUser ? 'Edit Billing User Profile' : 'Create Billing User'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="p-5 overflow-y-auto space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Username *</label>
                  <input
                    type="text"
                    value={formUsername}
                    onChange={(e) => setFormUsername(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Role</label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as BillingUserProfile['role'])}
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg font-semibold"
                  >
                    <option value="Owner / Admin">Owner / Admin</option>
                    <option value="Outlet Manager">Outlet Manager</option>
                    <option value="Senior Cashier">Senior Cashier</option>
                    <option value="Captain / Steward">Captain / Steward</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as BillingUserProfile['status'])}
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg font-semibold"
                  >
                    <option value="Active">Active</option>
                    <option value="Off Duty">Off Duty</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Mobile No</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Assigned Counter</label>
                  <input
                    type="text"
                    value={formCounter}
                    onChange={(e) => setFormCounter(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">4-Digit POS PIN</label>
                  <input
                    type="password"
                    maxLength={4}
                    value={formPin}
                    onChange={(e) => setFormPin(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Shift Timing</label>
                <input
                  type="text"
                  value={formShift}
                  onChange={(e) => setFormShift(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1.5">Permissions</label>
                <div className="grid grid-cols-2 gap-1.5 bg-white p-3 rounded-xl border border-stone-200 max-h-40 overflow-y-auto">
                  {ALL_PERMISSIONS.map((perm) => (
                    <label key={perm} className="flex items-center gap-2 cursor-pointer text-[11px]">
                      <input
                        type="checkbox"
                        checked={formPermissions.includes(perm)}
                        onChange={() => togglePermission(perm)}
                        className="accent-[#731b21] w-3.5 h-3.5"
                      />
                      <span className="font-medium text-stone-700">{perm}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-stone-300 bg-white text-stone-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-premium-maroon px-4 py-2 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingUser ? 'Save Profile' : 'Create User'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
