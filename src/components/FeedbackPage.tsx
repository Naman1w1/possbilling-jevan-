import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  MessageSquare,
  Star,
  Search,
  Plus,
  CheckCircle2,
  Clock,
  Send,
  X,
  Sparkles,
} from 'lucide-react';
import { CustomerFeedbackRecord } from '../types/pos';
import { MOCK_FEEDBACK } from '../data/operationsMockData';

interface FeedbackPageProps {
  onBack: () => void;
}

export const FeedbackPage: React.FC<FeedbackPageProps> = ({ onBack }) => {
  const [feedbacks, setFeedbacks] = useState<CustomerFeedbackRecord[]>(MOCK_FEEDBACK);
  const [ratingFilter, setRatingFilter] = useState<'All' | 5 | 4 | 3 | 2 | 1>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | CustomerFeedbackRecord['status']>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<string>('');

  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [newName, setNewName] = useState<string>('');
  const [newPhone, setNewPhone] = useState<string>('');
  const [newRating, setNewRating] = useState<number>(5);
  const [newDish, setNewDish] = useState<string>('');
  const [newChannel, setNewChannel] = useState<CustomerFeedbackRecord['orderType']>('Dine In');
  const [newComment, setNewComment] = useState<string>('');

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  const stats = useMemo(() => {
    const count = feedbacks.length;
    const avg = count > 0 ? feedbacks.reduce((s, f) => s + f.rating, 0) / count : 0;
    const fiveStar = feedbacks.filter((f) => f.rating === 5).length;
    const followUp = feedbacks.filter((f) => f.status === 'Needs Follow-up').length;
    return { count, avg, fiveStar, followUp };
  }, [feedbacks]);

  const filteredFeedbacks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return feedbacks.filter((fb) => {
      if (ratingFilter !== 'All' && fb.rating !== ratingFilter) return false;
      if (statusFilter !== 'All' && fb.status !== statusFilter) return false;
      if (q) {
        const match =
          fb.customerName.toLowerCase().includes(q) ||
          fb.comment.toLowerCase().includes(q) ||
          fb.favoriteDish.toLowerCase().includes(q) ||
          (fb.billNo?.toLowerCase().includes(q) ?? false);
        if (!match) return false;
      }
      return true;
    });
  }, [feedbacks, ratingFilter, statusFilter, searchQuery]);

  const handleSaveReply = (id: string) => {
    if (!replyText.trim()) return;
    setFeedbacks((prev) =>
      prev.map((f) =>
        f.id === id
          ? { ...f, managerReply: replyText.trim(), status: 'Resolved' }
          : f
      )
    );
    setReplyingId(null);
    setReplyText('');
    showToast('Manager reply saved and feedback marked Resolved.');
  };

  const handleAddFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newComment.trim()) {
      alert('Please enter customer name and review comment.');
      return;
    }
    const created: CustomerFeedbackRecord = {
      id: `fb-${Date.now()}`,
      customerName: newName.trim(),
      customerPhone: newPhone.trim() || undefined,
      rating: newRating,
      comment: newComment.trim(),
      favoriteDish: newDish.trim() || 'Chef Special',
      orderType: newChannel,
      date: 'Just now',
      status: newRating <= 3 ? 'Needs Follow-up' : 'Published',
    };
    setFeedbacks((prev) => [created, ...prev]);
    setIsAddModalOpen(false);
    setNewName('');
    setNewPhone('');
    setNewRating(5);
    setNewDish('');
    setNewComment('');
    showToast(`Feedback recorded for ${created.customerName}.`);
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
            <MessageSquare className="w-4 h-4 text-amber-300" />
          </div>
          <div>
            <h2 className="font-roman font-bold text-lg sm:text-xl text-maroon-950 leading-tight">
              Guest Feedback & Reviews
            </h2>
            <p className="text-[11px] text-stone-600 font-medium">
              Average Dining Rating: <strong>{stats.avg.toFixed(1)} / 5.0 ★</strong> across {stats.count} reviews
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="btn-premium-maroon px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Record Feedback</span>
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
          <div className="bg-white rounded-xl border border-amber-200 p-3.5 shadow-2xs">
            <div className="text-[11px] font-bold uppercase text-amber-800">Average Rating</div>
            <div className="text-xl font-bold font-mono text-maroon-950 mt-0.5 flex items-center gap-1">
              <span>{stats.avg.toFixed(1)}</span>
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            </div>
          </div>
          <div className="bg-white rounded-xl border border-[#ded5c2] p-3.5 shadow-2xs">
            <div className="text-[11px] font-bold uppercase text-stone-500">Total Reviews</div>
            <div className="text-xl font-bold font-mono text-stone-900 mt-0.5">{stats.count}</div>
          </div>
          <div className="bg-white rounded-xl border border-emerald-200 p-3.5 shadow-2xs">
            <div className="text-[11px] font-bold uppercase text-emerald-800">5-Star Reviews</div>
            <div className="text-xl font-bold font-mono text-emerald-700 mt-0.5">{stats.fiveStar}</div>
          </div>
          <div className="bg-white rounded-xl border border-rose-200 p-3.5 shadow-2xs">
            <div className="text-[11px] font-bold uppercase text-rose-800">Needs Follow-up</div>
            <div className="text-xl font-bold font-mono text-rose-700 mt-0.5">{stats.followUp}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-[#ded5c2] p-3.5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(['All', 5, 4, 3, 2, 1] as const).map((r) => (
              <button
                key={String(r)}
                onClick={() => setRatingFilter(r)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  ratingFilter === r
                    ? 'bg-maroon-800 border-maroon-800 text-white'
                    : 'bg-[#fdfaf6] border-[#ded5c2] text-stone-700 hover:bg-stone-100'
                }`}
              >
                {r === 'All' ? 'All Ratings' : `${r} ★`}
              </button>
            ))}

            <div className="hidden sm:block h-5 w-px bg-stone-200 mx-1" />

            {(['All', 'Published', 'Needs Follow-up', 'Resolved'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  statusFilter === st
                    ? 'bg-amber-100 border-amber-400 text-maroon-950'
                    : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guest, dish, bill no..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#fdfaf6] border border-[#ded5c2] rounded-lg focus:outline-none focus:border-maroon-800"
            />
          </div>
        </div>

        {/* Feedback Cards */}
        <div className="space-y-3">
          {filteredFeedbacks.map((fb) => (
            <div
              key={fb.id}
              className="bg-white rounded-2xl border border-[#ded5c2] p-4 sm:p-5 shadow-2xs space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-maroon-800" />
                    <span className="font-bold text-sm text-stone-900">{fb.customerName}</span>
                    {fb.customerPhone && (
                      <span className="text-[11px] font-mono text-stone-500">{fb.customerPhone}</span>
                    )}
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#f7f4ed] border border-[#ded5c2] text-maroon-900">
                      {fb.orderType}
                    </span>
                    {fb.billNo && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-stone-100 text-stone-700">
                        Bill #{fb.billNo}
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                        fb.status === 'Needs Follow-up'
                          ? 'bg-rose-100 text-rose-800'
                          : fb.status === 'Resolved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {fb.status === 'Needs Follow-up' ? (
                        <Clock className="w-3 h-3" />
                      ) : (
                        <CheckCircle2 className="w-3 h-3" />
                      )}
                      <span>{fb.status}</span>
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-stone-700 italic leading-relaxed">
                    "{fb.comment}"
                  </p>

                  <div className="text-xs text-stone-500 flex flex-wrap items-center gap-3">
                    <span>
                      Favorite Dish: <strong className="text-stone-800">{fb.favoriteDish}</strong>
                    </span>
                    <span>•</span>
                    <span>{fb.date}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold font-mono inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    <span>{fb.rating.toFixed(1)}</span>
                  </span>
                </div>
              </div>

              {fb.managerReply && (
                <div className="p-3 rounded-xl bg-[#fdfaf6] border border-[#e5dccb] text-xs text-stone-700">
                  <span className="font-bold text-maroon-900">Manager Response: </span>
                  <span>{fb.managerReply}</span>
                </div>
              )}

              {replyingId === fb.id ? (
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write manager response to guest..."
                    className="flex-1 px-3 py-1.5 text-xs bg-[#fdfaf6] border border-stone-300 rounded-lg focus:outline-none focus:border-maroon-800"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleSaveReply(fb.id)}
                      className="btn-premium-maroon px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Reply</span>
                    </button>
                    <button
                      onClick={() => setReplyingId(null)}
                      className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-bold text-stone-600 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      setReplyingId(fb.id);
                      setReplyText(fb.managerReply || '');
                    }}
                    className="px-3 py-1 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-bold text-stone-700 cursor-pointer"
                  >
                    {fb.managerReply ? 'Edit Reply' : 'Reply & Resolve'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Add Feedback Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/70 backdrop-blur-xs">
          <div className="bg-[#f7f4ed] w-full max-w-md rounded-2xl shadow-2xl border border-stone-300 overflow-hidden">
            <div className="bg-gradient-to-r from-maroon-900 to-maroon-800 px-5 py-3.5 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-amber-300" />
                <span>Record Guest Feedback</span>
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddFeedback} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Guest Name *</label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Suresh More"
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Mobile No</label>
                  <input
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Rating</label>
                  <select
                    value={newRating}
                    onChange={(e) => setNewRating(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg font-bold"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Stars
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Order Channel</label>
                  <select
                    value={newChannel}
                    onChange={(e) =>
                      setNewChannel(e.target.value as CustomerFeedbackRecord['orderType'])
                    }
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg"
                  >
                    <option value="Dine In">Dine In</option>
                    <option value="Pick Up">Pick Up</option>
                    <option value="Delivery">Delivery</option>
                    <option value="Swiggy">Swiggy</option>
                    <option value="Zomato">Zomato</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Ordered / Favorite Dish</label>
                <input
                  type="text"
                  value={newDish}
                  onChange={(e) => setNewDish(e.target.value)}
                  placeholder="e.g. Special Maharashtrian Thali"
                  className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Review Comment *</label>
                <textarea
                  rows={3}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Enter guest feedback..."
                  className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-stone-300 bg-white text-stone-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-premium-maroon px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Save Feedback
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
