import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import {
  Compass,
  Hash,
  LogOut,
  MessageSquareCode,
  Plus,
  Radio,
  X,
} from 'lucide-react';
import Avatar from '../common/Avatar';
import CreateRoomModal from '../chat/CreateRoomModal';
import { useAuth } from '../../context/useAuth';
import {
  createRoom,
  getRoomMemberCount,
  isRoomMember,
  subscribeToRooms,
} from '../../services/chatService';
import { getInitials } from '../../utils/formatters';

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { roomId } = useParams();

  const [rooms, setRooms] = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [roomsError, setRoomsError] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToRooms(
      (list) => {
        setRooms(list);
        setRoomsError('');
        setRoomsLoading(false);
      },
      (err) => {
        setRoomsError(
          err?.message || 'Unable to load chat rooms from Firestore.'
        );
        setRoomsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleCreateRoom = async ({ name, description, category }) => {
    const newId = await createRoom({ name, description, category, user });
    setMobileMenuOpen(false);
    navigate(`/room/${newId}`);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Member';

  const sidebarContent = (
    <div className="flex h-full">
      {/* Left Discord Server Rail */}
      <div className="flex w-[72px] shrink-0 flex-col items-center gap-2.5 border-r border-white/6 bg-[#10131c] py-3.5">
        <Link
          to="/dashboard"
          onClick={() => setMobileMenuOpen(false)}
          title="PulseChat Dashboard"
          className={`group relative flex h-12 w-12 items-center justify-center transition-all duration-200 ${
            !roomId
              ? 'rounded-2xl bg-gradient-to-br from-[#5865f2] to-fuchsia-500 text-white shadow-lg shadow-indigo-500/30'
              : 'rounded-[24px] bg-[#1a1f2e] text-indigo-300 hover:rounded-2xl hover:bg-[#5865f2] hover:text-white'
          }`}
        >
          <MessageSquareCode className="h-6 w-6" />
          {!roomId && (
            <span className="absolute -left-3 h-8 w-1 rounded-r-full bg-white" />
          )}
        </Link>

        <div className="my-0.5 h-[2px] w-8 rounded-full bg-white/10" />

        <div className="flex flex-1 flex-col items-center gap-2.5 overflow-y-auto px-2 py-1">
          {rooms.slice(0, 8).map((room) => {
            const active = room.id === roomId;
            return (
              <Link
                key={room.id}
                to={`/room/${room.id}`}
                onClick={() => setMobileMenuOpen(false)}
                title={`#${room.name}`}
                className={`relative flex h-11 w-11 shrink-0 items-center justify-center text-xs font-bold transition-all duration-200 ${
                  active
                    ? 'rounded-2xl bg-[#5865f2] text-white shadow-md shadow-indigo-500/30'
                    : 'rounded-[24px] bg-[#1a1f2e] text-slate-300 hover:rounded-2xl hover:bg-[#5865f2]/80 hover:text-white'
                }`}
              >
                {getInitials(room.name)}
                {active && (
                  <span className="absolute -left-3 h-7 w-1 rounded-r-full bg-white" />
                )}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            title="Create new channel"
            aria-label="Create new channel"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[24px] border border-dashed border-emerald-500/40 bg-emerald-500/10 text-emerald-400 transition-all duration-200 hover:rounded-2xl hover:border-emerald-400 hover:bg-emerald-500 hover:text-white"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Channel List Sidebar */}
      <aside className="flex w-64 shrink-0 flex-col border-r border-white/6 bg-[#141824]">
        <div className="flex h-14 items-center justify-between border-b border-white/6 px-4">
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-bold tracking-tight text-white">
              MuLearn Lounge
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
              <Radio className="h-2.5 w-2.5" />
              Live
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-2.5 py-3.5">
          <div>
            <NavLink
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-gradient-to-r from-[#5865f2]/25 to-indigo-500/10 text-white ring-1 ring-[#5865f2]/40'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`
              }
            >
              <Compass className="h-4 w-4 text-indigo-400" />
              <span>Explore Rooms</span>
            </NavLink>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between px-2.5 pb-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Text Channels ({rooms.length})
              </span>
              <button
                type="button"
                onClick={() => setCreateModalOpen(true)}
                title="Create channel"
                aria-label="Create channel"
                className="rounded-md p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            {roomsLoading ? (
              <div className="space-y-2 px-2 pt-1">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-8 animate-pulse rounded-lg bg-white/5"
                  />
                ))}
              </div>
            ) : rooms.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 bg-[#0d1018]/60 p-3 text-center">
                <p className="text-xs text-slate-400">No channels yet.</p>
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(true)}
                  className="mt-2 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                >
                  + Create first room
                </button>
              </div>
            ) : (
              rooms.map((room) => {
                const joined = isRoomMember(room, user?.uid);
                const count = getRoomMemberCount(room);
                return (
                  <NavLink
                    key={room.id}
                    to={`/room/${room.id}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `group flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-sm transition ${
                        isActive
                          ? 'bg-white/10 font-semibold text-white'
                          : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                      }`
                    }
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <Hash className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-indigo-300" />
                      <span className="truncate">{room.name}</span>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                        joined
                          ? 'bg-white/6 text-slate-400'
                          : 'bg-indigo-500/15 text-indigo-300'
                      }`}
                    >
                      {joined ? count : 'Join'}
                    </span>
                  </NavLink>
                );
              })
            )}
          </div>
        </div>

        {/* Bottom Current User Panel */}
        <div className="flex items-center justify-between gap-2 border-t border-white/6 bg-[#0f121b] px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar
              name={displayName}
              photoURL={user?.photoURL}
              size="sm"
              showStatus
              online
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">
                {displayName}
              </p>
              <p className="truncate text-[11px] text-emerald-400">Online</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </aside>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#0b0d13] text-slate-100">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex">{sidebarContent}</div>

      {/* Mobile slide-over sidebar */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-black/65 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="h-full"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main viewport */}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#0e111a]">
        <Outlet
          context={{
            rooms,
            roomsLoading,
            roomsError,
            openCreateRoom: () => setCreateModalOpen(true),
            openMobileMenu: () => setMobileMenuOpen(true),
          }}
        />
      </main>

      <CreateRoomModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreate={handleCreateRoom}
      />
    </div>
  );
}
