const AVATAR_GRADIENTS = [
  'from-indigo-500 to-purple-600',
  'from-violet-500 to-fuchsia-600',
  'from-sky-500 to-indigo-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
  'from-cyan-500 to-blue-600',
];

export const ROOM_CATEGORIES = [
  { id: 'all', label: 'All Rooms' },
  { id: 'General', label: 'General', badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' },
  { id: 'Frontend', label: 'Frontend', badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
  { id: 'Backend', label: 'Backend', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  { id: 'UI/UX', label: 'UI/UX', badge: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30' },
  { id: 'Study Group', label: 'Study Group', badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
];

export function getCategoryBadgeClass(category) {
  const match = ROOM_CATEGORIES.find((item) => item.id === category);
  return match?.badge || 'bg-slate-500/15 text-slate-300 border-slate-500/30';
}

export function getInitials(name = '') {
  const cleaned = name.trim();
  if (!cleaned) return 'U';
  const parts = cleaned.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getAvatarGradient(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_GRADIENTS.length;
  return AVATAR_GRADIENTS[index];
}

export function toDate(timestamp) {
  if (!timestamp) return null;
  if (typeof timestamp.toDate === 'function') return timestamp.toDate();
  if (timestamp instanceof Date) return timestamp;
  return new Date(timestamp);
}

export function formatMessageTime(timestamp) {
  const date = toDate(timestamp);
  if (!date || Number.isNaN(date.getTime())) return 'Just now';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatDayLabel(timestamp) {
  const date = toDate(timestamp);
  if (!date || Number.isNaN(date.getTime())) return 'Today';

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const isSameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  if (isSameDay(date, today)) return 'Today';
  if (isSameDay(date, yesterday)) return 'Yesterday';

  return date.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
  });
}

export function formatRelativeTime(timestamp) {
  const date = toDate(timestamp);
  if (!date || Number.isNaN(date.getTime())) return 'Active now';

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 45) return 'Just now';
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  if (diffSeconds < 604800) return `${Math.floor(diffSeconds / 86400)}d ago`;
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}
