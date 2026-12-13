import { ShieldCheck, Sparkles, Users, Zap } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import FirebaseSetupBanner from '../common/FirebaseSetupBanner';

const HIGHLIGHTS = [
  {
    icon: Zap,
    title: 'Real-Time Sync',
    description: 'Instant message delivery powered by Cloud Firestore listeners.',
  },
  {
    icon: Users,
    title: 'Topic Channels',
    description: 'Create and join focused rooms for Frontend, Backend, UI/UX & more.',
  },
  {
    icon: ShieldCheck,
    title: 'Firebase Auth',
    description: 'Secure email/password and Google authentication with session persistence.',
  },
];

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0b0d13] px-4 py-10">
      {/* Ambient Discord-inspired gradient orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-float-slow absolute -top-32 -left-24 h-96 w-96 rounded-full bg-[#5865f2]/20 blur-[120px]" />
        <div className="animate-float-slow absolute -right-24 -bottom-32 h-96 w-96 rounded-full bg-fuchsia-600/15 blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/5 blur-[130px]" />
      </div>

      <div className="relative z-10 grid w-full max-w-5xl items-center gap-8 lg:grid-cols-12">
        {/* Left showcase panel */}
        <div className="hidden space-y-8 pr-4 lg:col-span-6 lg:block">
          <BrandLogo size="lg" showTagline />

          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-medium text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Built for MuLearn Web Development</span>
            </div>
            <h1 className="font-display text-4xl leading-tight font-extrabold tracking-tight text-white">
              Where builders hang out, ship faster, and learn together.
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-slate-400">
              Jump into live community channels, spin up dedicated study rooms, and
              collaborate seamlessly with dark-mode comfort.
            </p>
          </div>

          <div className="space-y-3">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-2xl border border-white/8 bg-[#141824]/70 p-4 backdrop-blur-md transition duration-200 hover:border-indigo-500/30 hover:bg-[#181d2c]"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5865f2]/25 to-fuchsia-500/20 text-indigo-300 ring-1 ring-indigo-400/20">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right auth card */}
        <div className="lg:col-span-6">
          <div className="mb-6 flex justify-center lg:hidden">
            <BrandLogo size="md" showTagline />
          </div>

          <div className="animate-fade-slide-up rounded-3xl border border-white/10 bg-[#141824]/90 p-6 shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-8">
            <div className="mb-6 space-y-1.5 text-center sm:text-left">
              <h2 className="font-display text-2xl font-bold tracking-tight text-white">
                {title}
              </h2>
              <p className="text-sm text-slate-400">{subtitle}</p>
            </div>

            <div className="mb-5">
              <FirebaseSetupBanner />
            </div>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
