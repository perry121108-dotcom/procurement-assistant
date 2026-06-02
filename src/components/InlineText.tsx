import { useEffect, useRef, useState } from 'react';

interface Props {
  value: string;
  onCommit: (next: string) => void;
  className?: string;
  inputClassName?: string;
  placeholder?: string;
  title?: string;
}

/** Click-to-edit single-line text. Enter/blur commits (non-empty); Esc cancels. */
export default function InlineText({ value, onCommit, className, inputClassName, placeholder, title }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus();
      ref.current.select();
    }
  }, [editing]);

  const commit = () => {
    const v = draft.trim();
    if (v && v !== value) onCommit(v);
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        ref={ref}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
          if (e.key === 'Escape') {
            setDraft(value);
            setEditing(false);
          }
        }}
        className={inputClassName ?? 'w-full rounded border border-blue-400 px-1 py-0.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20'}
      />
    );
  }

  return (
    <span
      onClick={(e) => {
        e.stopPropagation();
        setEditing(true);
      }}
      title={title ?? '點擊編輯'}
      className={(className ?? '') + ' cursor-text'}
    >
      {value || <span className="text-slate-300 italic">{placeholder ?? '編輯…'}</span>}
    </span>
  );
}
