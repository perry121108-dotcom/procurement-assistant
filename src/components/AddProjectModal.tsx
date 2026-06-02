import { useState } from 'react';
import type { NewProjectInput } from '../lib/projects';

interface Props {
  open: boolean;
  onClose: () => void;
  onCreate: (input: NewProjectInput) => void;
}

const FIELD =
  'mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[14px] text-slate-700 focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10';

export default function AddProjectModal({ open, onClose, onCreate }: Props) {
  const [name, setName] = useState('');
  const [tag, setTag] = useState('');
  const [code, setCode] = useState('');
  if (!open) return null;

  const submit = () => {
    if (!name.trim()) return;
    onCreate({ name: name.trim(), tag: tag.trim() || '新案', code: code.trim() || 'NEW-0000' });
    setName('');
    setTag('');
    setCode('');
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-[fade_.15s_ease-out]"
      onMouseDown={onClose}
    >
      <div
        className="w-[440px] rounded-2xl bg-white p-6 shadow-2xl animate-[pop_.16s_ease-out]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <h3 className="text-[17px] font-bold text-slate-800">新增採購專案</h3>
        <p className="mt-0.5 text-[12px] text-slate-400">建立後將套用標準階段流程範本。</p>
        <div className="mt-5 space-y-3.5">
          <label className="block">
            <span className="text-[12px] font-semibold text-slate-500">專案名稱</span>
            <input value={name} onChange={(e) => setName(e.target.value)} autoFocus placeholder="例：聲寶氣炸鍋 開發專案" className={FIELD} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[12px] font-semibold text-slate-500">品牌標籤</span>
              <input value={tag} onChange={(e) => setTag(e.target.value)} placeholder="趣氪" className={FIELD} />
            </label>
            <label className="block">
              <span className="text-[12px] font-semibold text-slate-500">專案編號</span>
              <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="KX-2408" className={FIELD} />
            </label>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2.5">
          <button onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-[13px] font-semibold text-slate-500 hover:bg-slate-50">
            取消
          </button>
          <button onClick={submit} className="rounded-lg bg-blue-600 px-5 py-2 text-[13px] font-semibold text-white shadow-sm hover:bg-blue-700">
            建立專案
          </button>
        </div>
      </div>
    </div>
  );
}
