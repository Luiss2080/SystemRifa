import { AlertCircle } from 'lucide-react';

export function AvisoError({ children }) {
  if (!children) return null;
  return (
    <p
      role="alert"
      className="flex animate-aparecer items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-semibold text-rose-700"
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {children}
    </p>
  );
}
