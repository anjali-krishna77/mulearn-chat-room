import { useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  AlertCircle,
  Hash,
  Menu,
  MessageSquarePlus,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import RoomCard from '../components/chat/RoomCard';
import { useAuth } from '../context/useAuth';
import { isRoomMember, joinRoom } from '../services/chatService';
import { ROOM_CATEGORIES } from '../utils/formatters';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    rooms,
    roomsLoading,
    roomsError,
    openCreateRoom,
    openMobileMenu,
  } = useOutletContext();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [joiningRoomId, setJoiningRoomId] = useState(null);
  const [joinError, setJoinError] = useState('');

  const displayName =
    user?.displayName || user?.email?.split('@')[0] || 'Builder';

  const filteredRooms = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return rooms.filter((room) => {
      const matchesCategory =
        selectedCategory === 'all' || room.category === selectedCategory;
      const matchesSearch =
        !query ||
        room.name?.toLowerCase().includes(query) ||
        room.description?.toLowerCase().includes(query) ||
        room.category?.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [rooms, searchQuery, selectedCategory]);

  const handleJoinRoom = async (roomId) => {
    setJoinError('');
    setJoiningRoomId(roomId);
    try {
      await joinRoom(roomId, user);
      navigate(`/room/${roomId}`);
    } catch (err) {
      setJoinError(err?.message || 'Could not join this room. Please try again.');
    } finally {
      setJoiningRoomId(null);
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Top Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/6 bg-[#111521]/90 px-4 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openMobileMenu}
            aria-label="Open navigation menu"
            className="rounded-xl p-2 text-slate-300 hover:bg-white/8 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <Hash className="h-5 w-5 text-indigo-400" />
            <h1 className="font-display text-base font-bold text-white">
              Community Dashboard
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateRoom}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5865f2] to-indigo-500 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:from-[#4e5be6] hover:to-indigo-400 sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span>New Channel</span>
        </button>
      </header>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Welcome Hero Banner */}
          <section className="relative overflow-hidden rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-[#192038] via-[#151a2b] to-[#1d1633] p-6 shadow-xl sm:p-8">
            <div className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-[#5865f2]/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 left-1/3 h-44 w-44 rounded-full bg-fuchsia-500/15 blur-3xl" />

            <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-center">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>MuLearn Real-Time Workspace</span>
                </div>
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Welcome back, {displayName}
                </h2>
                <p className="max-w-xl text-sm leading-relaxed text-slate-300">
                  Join a public channel below to collaborate in real time, or
                  create a dedicated room for your next sprint or study circle.
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-3 self-start md:self-center">
                <div className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-center backdrop-blur-sm">
                  <p className="font-display text-2xl font-extrabold text-white">
                    {rooms.length}
                  </p>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Active Rooms
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Search & Category Filters */}
          <div className="flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 md:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search channels by name or topic..."
                className="w-full rounded-xl border border-white/10 bg-[#141824] py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-500 transition outline-none focus:border-[#5865f2] focus:ring-2 focus:ring-[#5865f2]/25"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {ROOM_CATEGORIES.map((category) => {
                const active = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setSelectedCategory(category.id)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-[#5865f2] bg-[#5865f2]/20 text-indigo-200 ring-1 ring-[#5865f2]/35'
                        : 'border-white/8 bg-[#141824] text-slate-400 hover:border-white/20 hover:text-slate-200'
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Firestore / Join Error Notices */}
          {(roomsError || joinError) && (
            <div className="flex items-start gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              <div>
                <p className="font-semibold">
                  {joinError ? 'Could Not Join Room' : 'Firestore Connection Issue'}
                </p>
                <p className="mt-0.5 text-xs text-rose-200/80">
                  {joinError || roomsError}
                </p>
              </div>
            </div>
          )}

          {/* Rooms Grid / Loading / Empty State */}
          {roomsLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div
                  key={idx}
                  className="h-52 animate-pulse rounded-2xl border border-white/6 bg-[#141824]"
                />
              ))}
            </div>
          ) : filteredRooms.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/12 bg-[#141824]/60 px-6 py-16 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/30">
                <MessageSquarePlus className="h-7 w-7" />
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                {rooms.length === 0
                  ? 'No chat channels created yet'
                  : 'No channels match your filters'}
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-slate-400">
                {rooms.length === 0
                  ? 'Your Firestore database is ready. Create the first channel to start real-time messaging.'
                  : 'Try clearing your search query or selecting a different category.'}
              </p>
              <button
                type="button"
                onClick={openCreateRoom}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5865f2] to-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-[#4e5be6] hover:to-indigo-400"
              >
                <Plus className="h-4 w-4" />
                <span>Create Channel</span>
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredRooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  isMember={isRoomMember(room, user?.uid)}
                  joining={joiningRoomId === room.id}
                  onJoin={handleJoinRoom}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
