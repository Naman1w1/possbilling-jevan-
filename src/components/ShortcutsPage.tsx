import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Keyboard,
  Plus,
  Search,
  Trash2,
  Edit2,
  ToggleLeft,
  ToggleRight,
  RotateCcw,
  X,
  Check,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import { PosShortcutRule } from '../types/pos';
import {
  AVAILABLE_SHORTCUT_OPERATIONS,
  INITIAL_SHORTCUT_RULES,
} from '../data/operationsMockData';

interface ShortcutsPageProps {
  onBack: () => void;
}

const PRESET_KEYS = [
  'F1',
  'F2',
  'F3',
  'F4',
  'F5',
  'F6',
  'F7',
  'F8',
  'F9',
  'F10',
  'F11',
  'F12',
  'Ctrl + S',
  'Ctrl + P',
  'Ctrl + K',
  'Ctrl + H',
  'Ctrl + D',
  'Ctrl + F',
  'Alt + 1',
  'Alt + 2',
  'Alt + 3',
  'Esc',
];

export const ShortcutsPage: React.FC<ShortcutsPageProps> = ({ onBack }) => {
  const [shortcuts, setShortcuts] = useState<PosShortcutRule[]>(INITIAL_SHORTCUT_RULES);
  const [categoryFilter, setCategoryFilter] = useState<'All' | PosShortcutRule['operationCategory']>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Create / Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingShortcut, setEditingShortcut] = useState<PosShortcutRule | null>(null);
  const [selectedOperationId, setSelectedOperationId] = useState<string>(
    AVAILABLE_SHORTCUT_OPERATIONS[0].operationId
  );
  const [selectedKeyCode, setSelectedKeyCode] = useState<string>('F5');
  const [shortCodeInput, setShortCodeInput] = useState<string>('');
  const [descriptionInput, setDescriptionInput] = useState<string>('');
  const [isCapturingKey, setIsCapturingKey] = useState<boolean>(false);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  const filteredShortcuts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return shortcuts.filter((sc) => {
      if (categoryFilter !== 'All' && sc.operationCategory !== categoryFilter) return false;
      if (q) {
        const match =
          sc.operationName.toLowerCase().includes(q) ||
          sc.keyCode.toLowerCase().includes(q) ||
          (sc.shortCode?.toLowerCase().includes(q) ?? false) ||
          sc.description.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [shortcuts, categoryFilter, searchQuery]);

  const conflictingRule = useMemo(() => {
    const normalized = selectedKeyCode.trim().toLowerCase();
    if (!normalized) return null;
    return shortcuts.find(
      (s) =>
        s.keyCode.toLowerCase() === normalized &&
        (!editingShortcut || s.id !== editingShortcut.id)
    );
  }, [shortcuts, selectedKeyCode, editingShortcut]);

  const openCreateModal = () => {
    setEditingShortcut(null);
    const firstUnusedOp =
      AVAILABLE_SHORTCUT_OPERATIONS.find(
        (op) => !shortcuts.some((s) => s.operationId === op.operationId)
      ) || AVAILABLE_SHORTCUT_OPERATIONS[0];
    setSelectedOperationId(firstUnusedOp.operationId);
    const firstUnusedKey =
      PRESET_KEYS.find(
        (k) => !shortcuts.some((s) => s.keyCode.toLowerCase() === k.toLowerCase())
      ) || 'F5';
    setSelectedKeyCode(firstUnusedKey);
    setShortCodeInput('');
    setDescriptionInput(firstUnusedOp.defaultDescription);
    setIsCapturingKey(false);
    setIsModalOpen(true);
  };

  const openEditModal = (rule: PosShortcutRule) => {
    setEditingShortcut(rule);
    setSelectedOperationId(rule.operationId);
    setSelectedKeyCode(rule.keyCode);
    setShortCodeInput(rule.shortCode || '');
    setDescriptionInput(rule.description);
    setIsCapturingKey(false);
    setIsModalOpen(true);
  };

  const handleOperationChange = (opId: string) => {
    setSelectedOperationId(opId);
    const op = AVAILABLE_SHORTCUT_OPERATIONS.find((o) => o.operationId === opId);
    if (op && !editingShortcut) {
      setDescriptionInput(op.defaultDescription);
    }
  };

  const handleKeyCapture = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isCapturingKey) return;
    e.preventDefault();
    e.stopPropagation();

    if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return;

    const parts: string[] = [];
    if (e.ctrlKey) parts.push('Ctrl');
    if (e.altKey) parts.push('Alt');
    if (e.shiftKey) parts.push('Shift');

    let mainKey = e.key;
    if (mainKey === ' ') mainKey = 'Space';
    else if (mainKey.length === 1) mainKey = mainKey.toUpperCase();
    else if (mainKey === 'Escape') mainKey = 'Esc';

    parts.push(mainKey);
    setSelectedKeyCode(parts.join(' + '));
    setIsCapturingKey(false);
  };

  const handleSaveShortcut = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedKeyCode.trim()) {
      alert('Please select or enter a shortcut key / code.');
      return;
    }

    const op =
      AVAILABLE_SHORTCUT_OPERATIONS.find((o) => o.operationId === selectedOperationId) ||
      AVAILABLE_SHORTCUT_OPERATIONS[0];

    if (editingShortcut) {
      setShortcuts((prev) =>
        prev.map((sc) =>
          sc.id === editingShortcut.id
            ? {
                ...sc,
                operationId: op.operationId,
                operationName: op.operationName,
                operationCategory: op.operationCategory,
                keyCode: selectedKeyCode.trim(),
                shortCode: shortCodeInput.trim().toUpperCase() || undefined,
                description: descriptionInput.trim() || op.defaultDescription,
              }
            : sc
        )
      );
      showToast(`Shortcut "${selectedKeyCode}" updated for ${op.operationName}.`);
    } else {
      const created: PosShortcutRule = {
        id: `sc-${Date.now()}`,
        operationId: op.operationId,
        operationName: op.operationName,
        operationCategory: op.operationCategory,
        keyCode: selectedKeyCode.trim(),
        shortCode: shortCodeInput.trim().toUpperCase() || undefined,
        description: descriptionInput.trim() || op.defaultDescription,
        isActive: true,
      };
      setShortcuts((prev) => [created, ...prev]);
      showToast(`Shortcut "${created.keyCode}" assigned to ${op.operationName}.`);
    }
    setIsModalOpen(false);
  };

  const handleToggleActive = (id: string) => {
    setShortcuts((prev) =>
      prev.map((sc) => (sc.id === id ? { ...sc, isActive: !sc.isActive } : sc))
    );
  };

  const handleDelete = (rule: PosShortcutRule) => {
    if (window.confirm(`Delete shortcut "${rule.keyCode}" for "${rule.operationName}"?`)) {
      setShortcuts((prev) => prev.filter((sc) => sc.id !== rule.id));
      showToast(`Removed shortcut "${rule.keyCode}".`);
    }
  };

  const handleResetDefaults = () => {
    if (window.confirm('Reset all keyboard shortcuts to POS defaults?')) {
      setShortcuts(INITIAL_SHORTCUT_RULES);
      showToast('Shortcuts restored to POS default bindings.');
    }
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
            <Keyboard className="w-4 h-4 text-amber-300" />
          </div>
          <div>
            <h2 className="font-roman font-bold text-lg sm:text-xl text-maroon-950 leading-tight">
              POS Keyboard Shortcuts
            </h2>
            <p className="text-[11px] text-stone-600 font-medium">
              Create custom shortcuts, choose which operation they trigger, and bind keys or short codes
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetDefaults}
            className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            onClick={openCreateModal}
            className="btn-premium-maroon px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Shortcut</span>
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
        {/* Filter & Search Bar */}
        <div className="bg-white rounded-xl border border-[#ded5c2] p-3.5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Billing', 'Orders & KOT', 'Payments', 'Navigation', 'Operations'] as const).map(
              (cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-maroon-800 border-maroon-800 text-white'
                      : 'bg-[#fdfaf6] border-[#ded5c2] text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search operation, key, short code..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#fdfaf6] border border-[#ded5c2] rounded-lg focus:outline-none focus:border-maroon-800"
            />
          </div>
        </div>

        {/* Shortcuts Table */}
        <div className="bg-white rounded-xl border border-[#ded5c2] overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#faf7f0] border-b border-[#ded5c2] text-[11px] font-bold uppercase text-stone-500">
                  <th className="py-3 px-4">Key / Code</th>
                  <th className="py-3 px-4">Short Code</th>
                  <th className="py-3 px-4">Applied Operation</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredShortcuts.map((sc) => (
                  <tr key={sc.id} className="hover:bg-[#fdfaf6]">
                    <td className="py-3 px-4">
                      <span className="inline-block font-mono font-extrabold px-2.5 py-1 rounded-lg bg-stone-100 border border-stone-300 text-maroon-950 shadow-2xs">
                        {sc.keyCode}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-stone-700">
                      {sc.shortCode || '—'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-stone-900">{sc.operationName}</div>
                      <div className="text-[11px] text-stone-500">{sc.description}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#f7f4ed] border border-[#ded5c2] text-maroon-900">
                        {sc.operationCategory}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleToggleActive(sc.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                          sc.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-stone-100 text-stone-500'
                        }`}
                      >
                        {sc.isActive ? (
                          <ToggleRight className="w-4 h-4 text-emerald-700" />
                        ) : (
                          <ToggleLeft className="w-4 h-4 text-stone-500" />
                        )}
                        <span>{sc.isActive ? 'Enabled' : 'Disabled'}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openEditModal(sc)}
                          className="p-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 cursor-pointer"
                          title="Edit Shortcut"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(sc)}
                          className="p-1.5 rounded-lg border border-stone-200 bg-white hover:bg-rose-50 hover:text-rose-700 text-stone-500 cursor-pointer"
                          title="Delete Shortcut"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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

      {/* Create / Edit Shortcut Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/70 backdrop-blur-xs">
          <div className="bg-[#f7f4ed] w-full max-w-lg rounded-2xl shadow-2xl border border-stone-300 overflow-hidden">
            <div className="bg-gradient-to-r from-maroon-900 to-maroon-800 px-5 py-3.5 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
                <Keyboard className="w-4 h-4 text-amber-300" />
                <span>{editingShortcut ? 'Edit Keyboard Shortcut' : 'Create Shortcut'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveShortcut} className="p-5 space-y-4 text-xs">
              {/* Step 1: Select Operation */}
              <div className="bg-white p-3.5 rounded-xl border border-[#ded5c2] space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-maroon-900">
                  Step 1 • Select Operation to Apply Shortcut
                </div>
                <select
                  value={selectedOperationId}
                  onChange={(e) => handleOperationChange(e.target.value)}
                  className="w-full px-3 py-2 bg-[#fdfaf6] border border-stone-300 rounded-lg font-bold text-stone-900 focus:outline-none focus:border-maroon-800"
                >
                  {AVAILABLE_SHORTCUT_OPERATIONS.map((op) => (
                    <option key={op.operationId} value={op.operationId}>
                      [{op.operationCategory}] {op.operationName}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={descriptionInput}
                  onChange={(e) => setDescriptionInput(e.target.value)}
                  placeholder="Shortcut description..."
                  className="w-full px-3 py-1.5 bg-[#fdfaf6] border border-stone-200 rounded-lg text-stone-600"
                />
              </div>

              {/* Step 2: Select Key or Short Code */}
              <div className="bg-white p-3.5 rounded-xl border border-[#ded5c2] space-y-3">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-maroon-900">
                  Step 2 • Select Shortcut Key or Code
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">
                      Shortcut Key / Combo *
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={isCapturingKey ? 'Press any key...' : selectedKeyCode}
                        onChange={(e) => setSelectedKeyCode(e.target.value)}
                        onKeyDown={handleKeyCapture}
                        onBlur={() => setIsCapturingKey(false)}
                        readOnly={isCapturingKey}
                        placeholder="e.g. F5 or Ctrl + H"
                        className={`flex-1 px-3 py-2 border rounded-lg font-mono font-bold focus:outline-none ${
                          isCapturingKey
                            ? 'bg-amber-50 border-amber-500 text-amber-900 ring-2 ring-amber-400/30'
                            : 'bg-[#fdfaf6] border-stone-300 text-maroon-950'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setIsCapturingKey(true)}
                        className="px-2.5 py-2 rounded-lg bg-stone-800 hover:bg-stone-900 text-white font-bold cursor-pointer whitespace-nowrap"
                      >
                        Capture
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-stone-700 mb-1">
                      Short Code (Optional)
                    </label>
                    <input
                      type="text"
                      value={shortCodeInput}
                      onChange={(e) => setShortCodeInput(e.target.value)}
                      placeholder="e.g. KOT, HOLD, PAY"
                      className="w-full px-3 py-2 bg-[#fdfaf6] border border-stone-300 rounded-lg font-mono font-bold uppercase focus:outline-none focus:border-maroon-800"
                    />
                  </div>
                </div>

                {/* Preset Quick Keys */}
                <div>
                  <div className="text-[11px] font-semibold text-stone-500 mb-1.5">
                    Quick Pick Key:
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                    {PRESET_KEYS.map((k) => {
                      const isPicked = selectedKeyCode.toLowerCase() === k.toLowerCase();
                      return (
                        <button
                          key={k}
                          type="button"
                          onClick={() => {
                            setIsCapturingKey(false);
                            setSelectedKeyCode(k);
                          }}
                          className={`px-2 py-1 rounded border font-mono text-[11px] font-bold cursor-pointer ${
                            isPicked
                              ? 'bg-maroon-800 border-maroon-800 text-white'
                              : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                          }`}
                        >
                          {k}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {conflictingRule && (
                  <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 flex items-center gap-2 text-[11px] font-semibold">
                    <AlertTriangle className="w-4 h-4 text-amber-700 flex-shrink-0" />
                    <span>
                      Key "{conflictingRule.keyCode}" is already used by{' '}
                      <strong>{conflictingRule.operationName}</strong>.
                    </span>
                  </div>
                )}
              </div>

              <div className="pt-1 flex justify-end gap-2">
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
                  <span>{editingShortcut ? 'Update Shortcut' : 'Save Shortcut'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
