import { useEffect } from 'react';

interface Props {
  msg: string;
  onDone: () => void;
}

export default function Toast({ msg, onDone }: Props) {
  useEffect(() => {
    if (!msg) return;
    const id = setTimeout(onDone, 2600);
    return () => clearTimeout(id);
  }, [msg, onDone]);

  if (!msg) return null;
  return (
    <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 animate-[pop_.18s_ease-out]">
      <div className="flex items-center gap-2.5 rounded-xl bg-slate-900 px-4 py-3 text-[13px] font-semibold text-white shadow-2xl">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
          <path d="M5 13l4 4L19 7" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {msg}
      </div>
    </div>
  );
}
