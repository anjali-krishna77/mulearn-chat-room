import { MessageSquareCode } from 'lucide-react';

export default function BrandLogo({ size = 'md', showTagline = false }) {
  const sizeClasses = {
    sm: 'h-8 w-8 rounded-xl',
    md: 'h-10 w-10 rounded-2xl',
    lg: 'h-12 w-12 rounded-2xl',
  };

  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  };

  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`${sizeClasses[size]} relative flex items-center justify-center bg-gradient-to-br from-[#5865f2] via-indigo-500 to-fuchsia-500 shadow-lg shadow-indigo-500/30 ring-1 ring-white/20`}
      >
        <MessageSquareCode className={`${iconSizes[size]} text-white`} strokeWidth={2.2} />
      </div>
      <div className="leading-tight">
        <div className="flex items-center gap-2">
          <span className="font-display text-lg font-bold tracking-tight text-white">
            PulseChat
          </span>
          <span className="rounded-full border border-indigo-400/30 bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
            MuLearn
          </span>
        </div>
        {showTagline && (
          <p className="text-xs text-slate-400">Real-time community spaces</p>
        )}
      </div>
    </div>
  );
}
