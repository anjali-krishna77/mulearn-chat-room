import { Fragment, useEffect, useRef, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Hash,
  Lock,
  Menu,
  Radio,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';
import MessageBubble from '../components/chat/MessageBubble';
import MessageInput from '../components/chat/MessageInput';
import { useAuth } from '../context/useAuth';
import {
  deleteMessage,
  getRoomMemberCount,
  isRoomMember,
  joinRoom,
  sendMessage,
  subscribeToMessages,
  subscribeToRoom,
} from '../services/chatService';
import {
  formatDayLabel,
  getCategoryBadgeClass,
  toDate,
} from '../utils/formatters';

function shouldGroupMessage(prev, curr) {
  if (!prev || !curr) return false;
  if (prev.uid !== curr.uid) return false;

  const prevDate = toDate(prev.createdAt);
  const currDate = toDate(curr.createdAt);
  if (!prevDate || !currDate) return false;

  const sameDay = prevDate.toDateString() === currDate.toDateString();
  const withinFiveMins =
    Math.abs(currDate.getTime() - prevDate.getTime()) < 5 * 60 * 1000;

  return sameDay && withinFiveMins;
}

export default function ChatRoomPage() {
  const { roomId } = useParams();
  const { user } = useAuth();
  const { openMobileMenu } = useOutletContext();

  const [roomState, setRoomState] = useState({ id: null, data: null });
  const [messagesState, setMessagesState] = useState({ id: null, list: [] });
  const [error, setError] = useState('');
  const [joining, setJoining] = useState(false);

  const roomLoading = roomState.id !== roomId;
  const room = roomLoading ? null : roomState.data;
  const isMember = isRoomMember(room, user?.uid);
  const memberCount = getRoomMemberCount(room);

  const messagesLoading = isMember && messagesState.id !== roomId;
  const messages = isMember && !messagesLoading ? messagesState.list : [];

  const bottomRef = useRef(null);

  useEffect(() => {
    const unsubRoom = subscribeToRoom(
      roomId,
      (roomData) => {
        setRoomState({ id: roomId, data: roomData });
        setError('');
      },
      (err) => {
        setError(err?.message || 'Unable to load channel details.');
        setRoomState({ id: roomId, data: null });
      }
    );

    return () => unsubRoom();
  }, [roomId]);

  useEffect(() => {
    if (!isMember) return undefined;

    const unsubMessages = subscribeToMessages(
      roomId,
      (messageList) => {
        setMessagesState({ id: roomId, list: messageList });
      },
      (err) => {
        setError(err?.message || 'Unable to stream channel messages.');
        setMessagesState({ id: roomId, list: [] });
      }
    );

    return () => unsubMessages();
  }, [roomId, isMember]);

  useEffect(() => {
    if (isMember) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, roomId, isMember]);

  const handleJoin = async () => {
    setError('');
    setJoining(true);
    try {
      await joinRoom(roomId, user);
    } catch (err) {
      setError(err?.message || 'Failed to join room.');
    } finally {
      setJoining(false);
    }
  };

  const handleSend = async (text) => {
    setError('');
    try {
      await sendMessage(roomId, { text, user });
    } catch (err) {
      setError(err?.message || 'Failed to send message.');
    }
  };

  const handleDelete = async (messageId) => {
    setError('');
    try {
      await deleteMessage(roomId, messageId);
    } catch (err) {
      setError(err?.message || 'Failed to delete message.');
    }
  };

  if (!roomLoading && !room) {
    return (
      <div className="flex h-full flex-col items-center justify-center px-4 text-center">
        <div className="max-w-md space-y-4 rounded-3xl border border-white/10 bg-[#141824] p-8 shadow-xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="font-display text-xl font-bold text-white">
            Channel not found
          </h2>
          <p className="text-sm text-slate-400">
            This channel may have been removed or you do not have access to it.
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-[#5865f2] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4752c4]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Room Header */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/6 bg-[#111521]/95 px-4 backdrop-blur-md sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={openMobileMenu}
            aria-label="Open navigation menu"
            className="rounded-xl p-2 text-slate-300 hover:bg-white/8 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex min-w-0 items-center gap-2.5">
            <Hash className="h-5 w-5 shrink-0 text-indigo-400" />
            <h1 className="truncate font-display text-base font-bold text-white">
              {roomLoading ? 'Loading channel...' : room?.name}
            </h1>
            {room?.category && (
              <span
                className={`hidden rounded-full border px-2 py-0.5 text-[10px] font-semibold sm:inline-flex ${getCategoryBadgeClass(
                  room.category
                )}`}
              >
                {room.category}
              </span>
            )}
          </div>

          {room?.description && (
            <p className="hidden truncate border-l border-white/10 pl-3 text-xs text-slate-400 md:block">
              {room.description}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {room && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#1a1f2e] px-2.5 py-1 text-[11px] font-medium text-slate-300">
              <Users className="h-3 w-3 text-indigo-400" />
              <span>
                {memberCount} {memberCount === 1 ? 'member' : 'members'}
              </span>
            </span>
          )}
          {isMember && (
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 sm:inline-flex">
              <Radio className="h-3 w-3 animate-pulse" />
              Real-time
            </span>
          )}
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#1a1f2e] px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Rooms</span>
          </Link>
        </div>
      </header>

      {/* Error Bar */}
      {error && (
        <div className="flex items-center gap-2 border-b border-rose-500/20 bg-rose-500/10 px-6 py-2.5 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Non-member Join Gate */}
      {!roomLoading && room && !isMember ? (
        <div className="flex flex-1 items-center justify-center px-4 py-10">
          <div className="animate-fade-slide-up max-w-md space-y-5 rounded-3xl border border-white/10 bg-[#141824] p-7 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5865f2]/25 to-fuchsia-500/20 text-indigo-300 ring-1 ring-indigo-400/30">
              <Lock className="h-6 w-6" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-center gap-2">
                <h2 className="font-display text-xl font-bold text-white">
                  Join #{room.name}
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-slate-400">
                {room.description ||
                  'Join this channel to view message history and chat with members in real time.'}
              </p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0d1018] px-3.5 py-1.5 text-xs font-medium text-slate-300">
              <Users className="h-3.5 w-3.5 text-indigo-400" />
              <span>
                {memberCount} {memberCount === 1 ? 'member' : 'members'} in this room
              </span>
            </div>

            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={handleJoin}
                disabled={joining}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5865f2] to-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-[#4e5be6] hover:to-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {joining ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>Joining Room...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    <span>Join Room</span>
                  </>
                )}
              </button>
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#1a1f2e] px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-white/20 hover:text-white"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto px-3 py-5 sm:px-6">
            <div className="mx-auto max-w-4xl">
              {/* Channel Intro Banner */}
              {room && (
                <div className="mb-6 rounded-3xl border border-white/6 bg-gradient-to-br from-[#161b2a] to-[#121622] p-6">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5865f2] to-fuchsia-500 text-white shadow-lg shadow-indigo-500/25">
                    <Hash className="h-6 w-6" />
                  </div>
                  <h2 className="font-display text-2xl font-extrabold text-white">
                    Welcome to #{room.name}!
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    {room.description ||
                      'This is the beginning of the channel. Say hello to everyone!'}
                  </p>
                </div>
              )}

              {messagesLoading ? (
                <div className="space-y-4 py-4">
                  {[1, 2, 3, 4].map((idx) => (
                    <div key={idx} className="flex items-start gap-3.5">
                      <div className="h-10 w-10 animate-pulse rounded-full bg-white/8" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3.5 w-32 animate-pulse rounded bg-white/8" />
                        <div className="h-4 w-2/3 animate-pulse rounded bg-white/6" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-300">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-semibold text-slate-200">
                    No messages here yet
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Send the first message below to kick off the conversation.
                  </p>
                </div>
              ) : (
                messages.map((message, index) => {
                  const prevMessage = index > 0 ? messages[index - 1] : null;
                  const currDay = formatDayLabel(message.createdAt);
                  const prevDay = prevMessage
                    ? formatDayLabel(prevMessage.createdAt)
                    : null;
                  const showDayDivider = currDay !== prevDay;
                  const grouped =
                    !showDayDivider && shouldGroupMessage(prevMessage, message);

                  return (
                    <Fragment key={message.id}>
                      {showDayDivider && (
                        <div className="my-5 flex items-center gap-3">
                          <div className="h-px flex-1 bg-white/8" />
                          <span className="rounded-full border border-white/8 bg-[#141824] px-3 py-0.5 text-[11px] font-semibold text-slate-400">
                            {currDay}
                          </span>
                          <div className="h-px flex-1 bg-white/8" />
                        </div>
                      )}

                      <MessageBubble
                        message={message}
                        isOwn={message.uid === user?.uid}
                        isGrouped={grouped}
                        onDelete={handleDelete}
                      />
                    </Fragment>
                  );
                })
              )}

              <div ref={bottomRef} />
            </div>
          </div>

          {/* Composer */}
          <MessageInput
            roomName={room?.name}
            onSend={handleSend}
            disabled={roomLoading || !room || !isMember}
          />
        </>
      )}
    </div>
  );
}
