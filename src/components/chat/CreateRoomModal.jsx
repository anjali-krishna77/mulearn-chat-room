import { useEffect, useState } from 'react';
import { Hash, Sparkles, X } from 'lucide-react';
import { ROOM_CATEGORIES } from '../../utils/formatters';

const SELECTABLE_CATEGORIES = ROOM_CATEGORIES.filter((cat) => cat.id !== 'all');

export default function CreateRoomModal({ isOpen, onClose, onCreate }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const previewSlug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Channel name must be at least 2 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await onCreate({ name, description, category });
      setName('');
      setDescription('');
      setCategory('General');
      onClose();
    } catch (err) {
      setError(err.message || 'Could not create room. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-fade-slide-up w-full max-w-lg rounded-3xl border border-white/10 bg-[#141824] p-6 shadow-2xl shadow-black/60"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-room-title"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#5865f2] to-fuchsia-500 text-white shadow-md shadow-indigo-500/25">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 id="create-room-title" className="font-display text-lg font-bold text-white">
                Create Chat Channel
              </h2>
              <p className="text-xs text-slate-400">
                Spin up a real-time Firestore room for your topic or squad.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-1.5 text-slate-400 transition hover:bg-white/8 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-200">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="room-name" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Channel Name
            </label>
            <div className="relative">
              <Hash className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="room-name"
                type="text"
                autoFocus
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. React Study Jam"
                className="w-full rounded-xl border border-white/10 bg-[#0d1018] py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-500 transition outline-none focus:border-[#5865f2] focus:ring-2 focus:ring-[#5865f2]/25"
              />
            </div>
            {previewSlug && (
              <p className="text-[11px] text-slate-500">
                Channel handle: <span className="text-indigo-300">#{previewSlug}</span>
              </p>
            )}
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Category
            </span>
            <div className="flex flex-wrap gap-2">
              {SELECTABLE_CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-[#5865f2] bg-[#5865f2]/20 text-indigo-200 ring-1 ring-[#5865f2]/40'
                        : 'border-white/10 bg-[#0d1018] text-slate-400 hover:border-white/20 hover:text-slate-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="room-desc" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Topic Description
            </label>
            <textarea
              id="room-desc"
              rows={3}
              maxLength={160}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What will people discuss in this room?"
              className="w-full resize-none rounded-xl border border-white/10 bg-[#0d1018] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition outline-none focus:border-[#5865f2] focus:ring-2 focus:ring-[#5865f2]/25"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5865f2] to-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-[#4e5be6] hover:to-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Creating...' : 'Create Channel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
