import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';
import { useAuth } from '../context/useAuth';

export default function NotFoundPage() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0b0d13] px-4 text-center">
      <div className="animate-fade-slide-up max-w-md space-y-5 rounded-3xl border border-white/10 bg-[#141824] p-8 shadow-2xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/30">
          <Compass className="h-7 w-7" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-400">
            Error 404
          </p>
          <h1 className="font-display text-2xl font-bold text-white">
            Channel not found
          </h1>
          <p className="text-sm text-slate-400">
            The room or page you are looking for does not exist or may have moved.
          </p>
        </div>
        <Link
          to={user ? '/dashboard' : '/login'}
          className="inline-flex items-center gap-2 rounded-xl bg-[#5865f2] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4752c4]"
        >
          <Home className="h-4 w-4" />
          <span>{user ? 'Back to Dashboard' : 'Go to Login'}</span>
        </Link>
      </div>
    </div>
  );
}
