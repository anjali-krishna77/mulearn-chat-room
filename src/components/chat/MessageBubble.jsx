import { Trash2 } from 'lucide-react';
import Avatar from '../common/Avatar';
import { formatMessageTime } from '../../utils/formatters';

export default function MessageBubble({
  message,
  isOwn,
  isGrouped,
  onDelete,
}) {
  const senderName = message.displayName || message.email?.split('@')[0] || 'Member';
  const timeLabel = formatMessageTime(message.createdAt);

  return (
    <div
      className={`group animate-fade-slide-up relative flex items-start gap-3.5 rounded-xl px-3 transition-colors hover:bg-white/[0.035] ${
        isGrouped ? 'py-0.5' : 'mt-3 pt-2 pb-1'
      }`}
    >
      {/* Left column: Avatar or hover timestamp for grouped messages */}
      <div className="w-10 shrink-0 pt-0.5">
        {isGrouped ? (
          <span className="hidden text-center text-[10px] font-medium text-slate-500 group-hover:block">
            {timeLabel}
          </span>
        ) : (
          <Avatar name={senderName} photoURL={message.photoURL} size="md" />
        )}
      </div>

      {/* Right column: Author header + message text */}
      <div className="min-w-0 flex-1">
        {!isGrouped && (
          <div className="mb-0.5 flex flex-wrap items-baseline gap-2">
            <span
              className={`text-sm font-semibold ${
                isOwn ? 'text-indigo-300' : 'text-white'
              }`}
            >
              {senderName}
            </span>
            {isOwn && (
              <span className="rounded-md bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-300">
                You
              </span>
            )}
            <span className="text-[11px] text-slate-500">{timeLabel}</span>
          </div>
        )}

        <p className="whitespace-pre-wrap break-words text-[14.5px] leading-relaxed text-slate-200">
          {message.text}
        </p>
      </div>

      {/* Hover action bar for own messages */}
      {isOwn && onDelete && (
        <button
          type="button"
          onClick={() => onDelete(message.id)}
          title="Delete message"
          aria-label="Delete message"
          className="invisible absolute -top-2 right-2 rounded-lg border border-white/10 bg-[#1a1f2e] p-1.5 text-slate-400 shadow-md transition group-hover:visible hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-300"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
