import BrandLogo from './BrandLogo';

export default function LoadingScreen({ message = 'Connecting to PulseChat...' }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0b0d13] px-4">
      <div className="flex flex-col items-center gap-5 rounded-3xl border border-white/10 bg-[#141824]/90 px-10 py-8 shadow-2xl backdrop-blur-xl">
        <BrandLogo size="lg" />
        <div className="flex items-center gap-3 text-sm text-slate-300">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
          <span>{message}</span>
        </div>
      </div>
    </div>
  );
}
