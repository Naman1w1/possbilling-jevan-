import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Bell,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Search,
  Check,
  Monitor,
  Boxes,
  UtensilsCrossed,
  Settings,
  ExternalLink,
  RotateCcw,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { SystemAlert } from '../types/pos';

interface AlertsPageProps {
  onBack: () => void;
  backLabel?: string;
  alerts: SystemAlert[];
  onUpdateAlerts: (alerts: SystemAlert[]) => void;
  onNavigateToTable?: (tableId: string) => void;
}

const CATEGORY_OPTIONS: Array<'All' | SystemAlert['category']> = [
  'All',
  'Table',
  'Inventory',
  'Online Order',
  'Kitchen',
  'System',
];

export const AlertsPage: React.FC<AlertsPageProps> = ({
  onBack,
  backLabel = 'Back',
  alerts,
  onUpdateAlerts,
  onNavigateToTable,
}) => {
  const [statusTab, setStatusTab] = useState<'active' | 'resolved' | 'all'>('active');
  const [selectedCategory, setSelectedCategory] = useState<'All' | SystemAlert['category']>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  const counts = useMemo(() => {
    let active = 0;
    let critical = 0;
    let warning = 0;
    let resolved = 0;
    let unread = 0;
    alerts.forEach((a) => {
      if (a.isResolved) {
        resolved += 1;
      } else {
        active += 1;
        if (a.severity === 'critical') critical += 1;
        if (a.severity === 'warning') warning += 1;
      }
      if (!a.isRead && !a.isResolved) unread += 1;
    });
    return { active, critical, warning, resolved, unread };
  }, [alerts]);

  const filteredAlerts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return alerts.filter((alert) => {
      if (statusTab === 'active' && alert.isResolved) return false;
      if (statusTab === 'resolved' && !alert.isResolved) return false;
      if (selectedCategory !== 'All' && alert.category !== selectedCategory) return false;
      if (q) {
        const matchTitle = alert.title.toLowerCase().includes(q);
        const matchDesc = alert.description.toLowerCase().includes(q);
        const matchSource = alert.sourceLabel?.toLowerCase().includes(q) || false;
        const matchCategory = alert.category.toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchSource && !matchCategory) return false;
      }
      return true;
    });
  }, [alerts, statusTab, selectedCategory, searchQuery]);

  const handleToggleResolve = (id: string) => {
    const target = alerts.find((a) => a.id === id);
    const updated = alerts.map((a) =>
      a.id === id ? { ...a, isResolved: !a.isResolved, isRead: true } : a
    );
    onUpdateAlerts(updated);
    if (target) {
      showToast(
        target.isResolved
          ? `Alert "${target.title}" reopened.`
          : `Alert "${target.title}" marked as resolved.`
      );
    }
  };

  const handleToggleRead = (id: string) => {
    const updated = alerts.map((a) =>
      a.id === id ? { ...a, isRead: !a.isRead } : a
    );
    onUpdateAlerts(updated);
  };

  const handleAcknowledgeAll = () => {
    if (counts.active === 0) return;
    const updated = alerts.map((a) => ({ ...a, isRead: true, isResolved: true }));
    onUpdateAlerts(updated);
    showToast('All active alerts acknowledged and resolved.');
  };

  const handleClearResolved = () => {
    if (counts.resolved === 0) return;
    const updated = alerts.filter((a) => !a.isResolved);
    onUpdateAlerts(updated);
    showToast('Cleared all resolved alerts from history.');
  };

  const getCategoryIcon = (category: SystemAlert['category']) => {
    switch (category) {
      case 'Table':
        return <UtensilsCrossed className="w-3.5 h-3.5" />;
      case 'Inventory':
        return <Boxes className="w-3.5 h-3.5" />;
      case 'Online Order':
        return <Monitor className="w-3.5 h-3.5" />;
      case 'Kitchen':
        return <Clock className="w-3.5 h-3.5" />;
      default:
        return <Settings className="w-3.5 h-3.5" />;
    }
  };

  const getSeverityStyles = (severity: SystemAlert['severity'], isResolved: boolean) => {
    if (isResolved) {
      return {
        card: 'bg-white/80 border-stone-200 opacity-85',
        iconWrap: 'bg-emerald-50 border-emerald-200 text-emerald-700',
        badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        icon: <CheckCircle2 className="w-4 h-4" />,
        label: 'Resolved',
      };
    }
    if (severity === 'critical') {
      return {
        card: 'bg-white border-rose-200 shadow-xs',
        iconWrap: 'bg-rose-50 border-rose-200 text-rose-700',
        badge: 'bg-rose-100 text-rose-800 border-rose-200',
        icon: <AlertTriangle className="w-4 h-4" />,
        label: 'Critical',
      };
    }
    if (severity === 'warning') {
      return {
        card: 'bg-white border-amber-200 shadow-xs',
        iconWrap: 'bg-amber-50 border-amber-200 text-amber-700',
        badge: 'bg-amber-100 text-amber-900 border-amber-200',
        icon: <Clock className="w-4 h-4" />,
        label: 'Warning',
      };
    }
    return {
      card: 'bg-white border-blue-200 shadow-xs',
      iconWrap: 'bg-blue-50 border-blue-200 text-blue-700',
      badge: 'bg-blue-100 text-blue-800 border-blue-200',
      icon: <Bell className="w-4 h-4" />,
      label: 'Info',
    };
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#f7f4ed] overflow-hidden select-none text-stone-800 font-sans">
      {/* Toast Notification Pill */}
      {toastMsg && (
        <div className="fixed top-16 right-5 z-50 bg-stone-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 border border-stone-700 animate-slideIn">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Sub-header Bar */}
      <div className="bg-[#ede8dd] border-b border-[#ded5c2] px-4 sm:px-6 py-2.5 flex items-center justify-between flex-shrink-0 flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-maroon-800 text-white flex items-center justify-center shadow-2xs">
            <Bell className="w-4 h-4 text-amber-300" />
          </div>
          <div>
            <h2 className="font-roman font-bold text-lg sm:text-xl text-maroon-950 tracking-normal leading-tight">
              System Alerts & Notifications
            </h2>
            <p className="text-[11px] text-stone-600 font-medium">
              {counts.active > 0
                ? `${counts.active} active alert${counts.active === 1 ? '' : 's'} requiring attention`
                : 'All alerts resolved — operations running smoothly'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {counts.active > 0 && (
            <button
              onClick={handleAcknowledgeAll}
              className="btn-premium-maroon px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Acknowledge All</span>
            </button>
          )}
          {statusTab === 'resolved' && counts.resolved > 0 && (
            <button
              onClick={handleClearResolved}
              className="px-3 py-1.5 rounded-md border border-stone-300 bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 text-stone-700 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Resolved</span>
            </button>
          )}
          <button
            onClick={onBack}
            className="px-3.5 py-1.5 rounded-md border border-[#731b21] bg-white hover:bg-stone-50 text-[#731b21] text-xs font-bold transition-all shadow-2xs cursor-pointer flex items-center gap-1.5 active:scale-95"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#731b21]" />
            <span>{backLabel}</span>
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-4">
        {/* KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl border border-[#e2dacf] p-3.5 shadow-2xs flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Active Alerts</div>
              <div className="text-xl font-bold font-mono text-maroon-950 mt-0.5">{counts.active}</div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-maroon-50 border border-maroon-200 flex items-center justify-center text-maroon-800">
              <Bell className="w-4 h-4" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-rose-200 p-3.5 shadow-2xs flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold text-rose-700 uppercase tracking-wider">Critical</div>
              <div className="text-xl font-bold font-mono text-rose-700 mt-0.5">{counts.critical}</div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-amber-200 p-3.5 shadow-2xs flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">Warnings</div>
              <div className="text-xl font-bold font-mono text-amber-700 mt-0.5">{counts.warning}</div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <Clock className="w-4 h-4" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-emerald-200 p-3.5 shadow-2xs flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">Resolved</div>
              <div className="text-xl font-bold font-mono text-emerald-700 mt-0.5">{counts.resolved}</div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white rounded-xl border border-[#ded5c2] p-3 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Status Tabs */}
            <div className="inline-flex rounded-lg bg-[#f7f4ed] p-1 border border-[#ded5c2]">
              {(
                [
                  { id: 'active', label: `Active (${counts.active})` },
                  { id: 'resolved', label: `Resolved (${counts.resolved})` },
                  { id: 'all', label: `All (${alerts.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusTab(tab.id)}
                  className={`px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                    statusTab === tab.id
                      ? 'bg-maroon-800 text-white shadow-2xs'
                      : 'text-stone-600 hover:text-maroon-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="hidden sm:block h-5 w-px bg-stone-200 mx-1" />

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_OPTIONS.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-amber-100 border-amber-400 text-maroon-950'
                      : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search alerts, table, item..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#fdfaf6] border border-[#ded5c2] rounded-lg focus:outline-none focus:border-maroon-800 text-stone-800 font-medium"
            />
          </div>
        </div>

        {/* Alerts List */}
        {filteredAlerts.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#ded5c2] p-12 text-center shadow-2xs">
            <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-stone-900">No alerts to display</h3>
            <p className="text-xs text-stone-500 mt-1">
              {searchQuery || selectedCategory !== 'All'
                ? 'Try clearing your search or switching category filters.'
                : statusTab === 'active'
                ? 'All active alerts have been acknowledged and resolved.'
                : 'No alerts recorded in this view.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredAlerts.map((alert) => {
              const sev = getSeverityStyles(alert.severity, alert.isResolved);
              return (
                <div
                  key={alert.id}
                  className={`rounded-xl border p-4 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${sev.card}`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0 ${sev.iconWrap}`}>
                      {sev.icon}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        {!alert.isRead && !alert.isResolved && (
                          <span className="w-2 h-2 rounded-full bg-rose-600 flex-shrink-0" title="Unread alert" />
                        )}
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${sev.badge}`}>
                          {sev.label}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200">
                          {getCategoryIcon(alert.category)}
                          <span>{alert.category}</span>
                        </span>
                        {alert.sourceLabel && (
                          <span className="text-[11px] font-mono font-bold text-maroon-900 bg-maroon-50 px-2 py-0.5 rounded border border-maroon-200">
                            {alert.sourceLabel}
                          </span>
                        )}
                        <span className="text-[11px] text-stone-400 font-medium">{alert.timestamp}</span>
                      </div>

                      <h3 className="text-sm font-bold text-stone-900 leading-snug">
                        {alert.title}
                      </h3>
                      <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                        {alert.description}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-center">
                    {alert.tableId && onNavigateToTable && !alert.isResolved && (
                      <button
                        onClick={() => onNavigateToTable(alert.tableId!)}
                        className="px-3 py-1.5 rounded-lg bg-[#f7f4ed] hover:bg-maroon-50 border border-[#ded5c2] hover:border-maroon-300 text-maroon-900 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open Table {alert.tableId}</span>
                      </button>
                    )}

                    {!alert.isResolved && (
                      <button
                        onClick={() => handleToggleRead(alert.id)}
                        className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-600 text-xs font-semibold transition-all cursor-pointer"
                      >
                        {alert.isRead ? 'Mark Unread' : 'Mark Read'}
                      </button>
                    )}

                    <button
                      onClick={() => handleToggleResolve(alert.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 ${
                        alert.isResolved
                          ? 'bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300'
                          : 'btn-premium-maroon text-white'
                      }`}
                    >
                      {alert.isResolved ? (
                        <>
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reopen</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Resolve</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
