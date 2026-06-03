import { useState } from 'react';
import * as api from '../lib/apiClient';
import { Icon } from './icons';

const ACCENT = '#2563eb';

interface Props {
  onAuthed: (username: string) => void;
}

export default function Login({ onAuthed }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError('');
    setBusy(true);
    try {
      if (mode === 'register') await api.register(username.trim(), password);
      else await api.login(username.trim(), password);
      onAuthed(username.trim());
    } catch {
      setError(mode === 'register' ? '註冊失敗（帳號可能已存在或密碼不足 6 碼）' : '帳號或密碼錯誤');
      setBusy(false);
    }
  };

  return (
    <div className="grid h-screen place-items-center bg-slate-100/70">
      <div className="w-[360px] rounded-2xl bg-white p-7 shadow-xl ring-1 ring-slate-200/70">
        <div className="mb-5 flex items-center gap-2.5">
          <div className="grid h-10 w-10 place-items-center rounded-xl text-white shadow-sm" style={{ background: ACCENT }}>
            <Icon.layers width="22" height="22" />
          </div>
          <div className="leading-tight">
            <div className="text-[15px] font-bold tracking-tight text-slate-800">採購助理</div>
            <div className="text-[11px] font-medium text-slate-400">Procurement Suite</div>
          </div>
        </div>

        <h1 className="text-[17px] font-bold text-slate-800">{mode === 'login' ? '登入' : '建立帳號'}</h1>
        <p className="mt-0.5 text-[12px] text-slate-400">團隊共用採購進度看板</p>

        <div className="mt-5 space-y-3">
          <label className="block">
            <span className="text-[12px] font-semibold text-slate-500">帳號</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[14px] text-slate-700 focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
            />
          </label>
          <label className="block">
            <span className="text-[12px] font-semibold text-slate-500">密碼</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void submit();
              }}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[14px] text-slate-700 focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
            />
          </label>
        </div>

        {error && <div className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-[12px] font-medium text-rose-600">{error}</div>}

        <button
          onClick={() => void submit()}
          disabled={busy}
          className="mt-5 w-full rounded-lg py-2.5 text-[14px] font-semibold text-white shadow-sm transition hover:brightness-105 disabled:opacity-60"
          style={{ background: ACCENT }}
        >
          {busy ? '處理中…' : mode === 'login' ? '登入' : '建立帳號'}
        </button>

        <button
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login');
            setError('');
          }}
          className="mt-3 w-full text-center text-[12.5px] font-medium text-slate-500 hover:text-slate-700"
        >
          {mode === 'login' ? '還沒有帳號？建立一個' : '已有帳號？前往登入'}
        </button>
      </div>
    </div>
  );
}
