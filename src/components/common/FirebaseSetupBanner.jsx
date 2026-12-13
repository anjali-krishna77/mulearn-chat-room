import { AlertTriangle, Terminal } from 'lucide-react';
import { useAuth } from '../../context/useAuth';

export default function FirebaseSetupBanner() {
  const { isFirebaseConfigured, missingFirebaseKeys } = useAuth();

  if (isFirebaseConfigured) return null;

  return (
    <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-left backdrop-blur-md">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-xl bg-amber-500/20 p-2 text-amber-300">
          <AlertTriangle className="h-4 w-4" />
        </div>
        <div className="space-y-1.5 text-xs leading-relaxed text-amber-100/90">
          <p className="font-semibold text-amber-200">
            Firebase Environment Setup Required
          </p>
          <p className="text-amber-100/80">
            Copy <code className="rounded bg-black/30 px-1.5 py-0.5 text-amber-200">.env.example</code>{' '}
            to <code className="rounded bg-black/30 px-1.5 py-0.5 text-amber-200">.env</code> and add
            your Firebase Web App keys to enable live authentication and Firestore messaging.
          </p>
          {missingFirebaseKeys.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <Terminal className="h-3.5 w-3.5 text-amber-300" />
              <span className="text-[11px] text-amber-200/80">Missing:</span>
              {missingFirebaseKeys.map((key) => (
                <code
                  key={key}
                  className="rounded-md bg-black/35 px-1.5 py-0.5 text-[10px] text-amber-200"
                >
                  {key}
                </code>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
