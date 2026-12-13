import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Hash,
  MessageSquare,
  UserPlus,
  Users,
} from 'lucide-react';
import { getRoomMemberCount } from '../../services/chatService';
import { formatRelativeTime, getCategoryBadgeClass } from '../../utils/formatters';

export default function RoomCard({
  room,
  isMember = false,
  joining = false,
  onJoin,
}) {
  const categoryClass = getCategoryBadgeClass(room.category);
  const memberCount = getRoomMemberCount(room);

  return (
    <div className="group animate-fade-slide-up flex flex-col justify-between rounded-2xl border border-white/8 bg-[#141824]/90 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-500/40 hover:bg-[#181d2c] hover:shadow-xl hover:shadow-indigo-950/30">
      <div className="space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5865f2]/25 to-fuchsia-500/20 text-indigo-300 ring-1 ring-indigo-400/20 transition group-hover:from-[#5865f2] group-hover:to-indigo-500 group-hover:text-white">
              <Hash className="h-5 w-5" />
            </div>
            <div>
              {isMember ? (
                <Link
                  to={`/room/${room.id}`}
                  className="font-display text-base font-bold text-white transition hover:text-indigo-200"
                >
                  {room.name}
                </Link>
              ) : (
                <h3 className="font-display text-base font-bold text-white">
                  {room.name}
                </h3>
              )}
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${categoryClass}`}
                >
                  {room.category || 'General'}
                </span>
                {isMember && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    <CheckCircle2 className="h-2.5 w-2.5" />
                    Member
                  </span>
                )}
              </div>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-slate-400">
            <Clock className="h-3 w-3" />
            {formatRelativeTime(room.lastMessageAt || room.createdAt)}
          </span>
        </div>

        <p className="line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-slate-400">
          {room.description || 'Open community channel for real-time discussions.'}
        </p>

        <div className="flex items-center gap-2 rounded-xl border border-white/5 bg-[#0d1018]/90 px-3 py-2 text-xs text-slate-400">
          <MessageSquare className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
          <p className="truncate">
            {room.lastMessageBy ? (
              <>
                <span className="font-medium text-slate-300">{room.lastMessageBy}: </span>
                <span>{room.lastMessageText || 'Joined the channel'}</span>
              </>
            ) : (
              <span>{room.lastMessageText || 'No messages yet — start the conversation'}</span>
            )}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/6 pt-3.5">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300">
            <Users className="h-3.5 w-3.5 text-indigo-400" />
            <span>
              {memberCount} {memberCount === 1 ? 'member' : 'members'}
            </span>
          </span>
          <span className="truncate text-[11px] text-slate-500">
            by {room.createdBy?.displayName || 'Community'}
          </span>
        </div>

        {isMember ? (
          <Link
            to={`/room/${room.id}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5865f2] to-indigo-500 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:from-[#4e5be6] hover:to-indigo-400"
          >
            <span>Enter Room</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <button
            type="button"
            disabled={joining}
            onClick={() => onJoin?.(room.id)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-indigo-400/35 bg-indigo-500/15 px-3.5 py-2 text-xs font-semibold text-indigo-200 transition hover:border-indigo-400 hover:bg-[#5865f2] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {joining ? (
              <>
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                <span>Joining...</span>
              </>
            ) : (
              <>
                <UserPlus className="h-3.5 w-3.5" />
                <span>Join Room</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
