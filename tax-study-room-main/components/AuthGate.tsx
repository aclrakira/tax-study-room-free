'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

export const TAX_SUBJECTS = [
  '簿記論',
  '財務諸表論',
  '法人税法',
  '所得税法',
  '相続税法',
  '消費税法',
  '固定資産税',
  '国税徴収法',
  '住民税',
  '事業税',
  '酒税法',
];

interface Props {
  initialMode?: 'LOGIN' | 'SIGNUP';
  onBackToLp?: () => void;
  onAuthenticated: (user: { userId: string; email: string }) => void;
}

// ログインIDをSupabase認証用の内部アドレス形式へ変換
function toInternalEmail(rawId: string): string {
  const cleaned = rawId.trim().toLowerCase();
  return `${cleaned}@taxlab-free.app`;
}

export default function AuthGate({
  initialMode = 'LOGIN',
  onBackToLp,
  onAuthenticated,
}: Props) {
  const [mode, setMode] = useState<'LOGIN' | 'SIGNUP'>(initialMode);
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(['簿記論']);
  const [targetPassYear, setTargetPassYear] = useState(2027);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setErrorMsg('');
  }, [initialMode]);

  const toggleSubject = (subj: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subj) ? prev.filter((s) => s !== subj) : [...prev, subj]
    );
  };

  const validateLoginId = (id: string) => {
    return /^[a-zA-Z0-9_-]{3,30}$/.test(id.trim());
  };

  const createInitialProfile = async (userId: string, internalEmail: string, rawId: string) => {
    const subjectsToSave =
      selectedSubjects.length > 0 ? selectedSubjects.join(', ') : '簿記論';
    await supabase.from('user_profiles').upsert({
      id: userId,
      user_id: userId,
      email: internalEmail,
      display_name: displayName.trim() || rawId.trim(),
      study_subject: subjectsToSave,
      target_pass_year: targetPassYear,
      fiscal_year_minutes: 0,
      streak_days: 1,
      title_badge: '駆け出し受験生',
      plan_status: 'ACTIVE',
    });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateLoginId(loginId)) {
      setErrorMsg('ログインIDは半角英数字（ハイフン・アンダースコア可）3〜30文字で入力してください。');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    const internalEmail = toInternalEmail(loginId);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: internalEmail,
        password,
      });
      if (error) throw error;
      if (data.user) {
        onAuthenticated({ userId: data.user.id, email: internalEmail });
      }
    } catch (err: any) {
      setErrorMsg('ログインに失敗しました。ログインIDとパスワードを確認してください。');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateLoginId(loginId)) {
      setErrorMsg('ログインIDは半角英数字（ハイフン・アンダースコア可）3〜30文字で入力してください。');
      return;
    }
    if (!displayName.trim()) {
      setErrorMsg('ニックネーム（表示名）を入力してください。');
      return;
    }
    if (selectedSubjects.length === 0) {
      setErrorMsg('本年度の目標科目を1つ以上選択してください（複数選択可）。');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    const internalEmail = toInternalEmail(loginId);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: internalEmail,
        password,
      });
      if (error) throw error;

      if (data.user) {
        await createInitialProfile(data.user.id, internalEmail, loginId);
        if (data.session) {
          onAuthenticated({ userId: data.user.id, email: internalEmail });
        } else {
          const { data: loginData } = await supabase.auth.signInWithPassword({
            email: internalEmail,
            password,
          });
          if (loginData.user) {
            onAuthenticated({ userId: loginData.user.id, email: internalEmail });
          } else {
            setErrorMsg(
              '登録は完了しましたが自動ログインできませんでした。Supabaseの「Confirm email」をOFFにしてからログインしてください。'
            );
          }
        }
      }
    } catch (err: any) {
      if (err?.message?.includes('already registered')) {
        setErrorMsg('このログインIDはすでに使用されています。別のIDをお試しください。');
      } else {
        setErrorMsg(err.message || '新規登録に失敗しました（パスワードは8文字以上で入力してください）。');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto my-6 p-8 bg-white border-2 border-slate-200 rounded-2xl text-slate-900 shadow-lg space-y-6">
      {onBackToLp && (
        <div>
          <button
            type="button"
            onClick={onBackToLp}
            className="text-xs font-bold text-slate-500 hover:text-blue-600 flex items-center gap-1 transition"
          >
            ← トップページへ戻る
          </button>
        </div>
      )}

      <div className="text-center space-y-2">
        <span className="inline-block text-xs font-bold px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full">
          完全無料・メール登録不要
        </span>
        <h1 className="text-2xl font-extrabold text-slate-900">📚 税理士受験ラボ（無料版）</h1>
        <p className="text-xs text-slate-500">
          ログインIDとパスワードだけですぐに利用開始できます
        </p>
      </div>

      <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold border border-slate-200">
        <button
          type="button"
          onClick={() => {
            setMode('LOGIN');
            setErrorMsg('');
          }}
          className={`py-2 rounded-lg transition ${
            mode === 'LOGIN'
              ? 'bg-white text-blue-600 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          ログイン
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('SIGNUP');
            setErrorMsg('');
          }}
          className={`py-2 rounded-lg transition ${
            mode === 'SIGNUP'
              ? 'bg-white text-blue-600 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          新規登録（ID作成）
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium rounded-xl">
          {errorMsg}
        </div>
      )}

      {mode === 'LOGIN' && (
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              ログインID（半角英数字）
            </label>
            <input
              type="text"
              required
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-blue-600"
              placeholder="例：tanaka2027"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">パスワード</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-blue-600"
              placeholder="8文字以上"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-xl text-sm shadow-sm transition"
          >
            {loading ? 'ログイン中...' : 'ログインして自習室へ進む'}
          </button>
        </form>
      )}

      {mode === 'SIGNUP' && (
        <form onSubmit={handleSignUp} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              ログインID（半角英数字 3〜30文字）
            </label>
            <input
              type="text"
              required
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-blue-600"
              placeholder="例：tanaka2027"
            />
            <div className="mt-2 p-2.5 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-950 font-bold leading-relaxed">
              ⚠️ 次回以降もログインにこのIDを使用します（メールアドレス不要のため再発行できません）。必ずメモを取る・スクリーンショットを撮るなどして大切に控えておいてください。
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              ニックネーム（自習室・掲示板での表示名）
            </label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-blue-600"
              placeholder="例：たなか（簿財）"
            />
          </div>

          {/* 複数科目選択エリア */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700">
                本年度の目標科目（複数選択可・あとから変更できます）
              </label>
              <span className="text-[11px] font-extrabold text-blue-600">
                {selectedSubjects.length}科目選択中
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
              {TAX_SUBJECTS.map((subj) => {
                const checked = selectedSubjects.includes(subj);
                return (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => toggleSubject(subj)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-extrabold border text-left transition flex items-center justify-between ${
                      checked
                        ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-blue-50'
                    }`}
                  >
                    <span className="truncate">{subj}</span>
                    <span className="ml-1 text-[10px]">{checked ? '✓' : '＋'}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">合格目標年度</label>
            <select
              value={targetPassYear}
              onChange={(e) => setTargetPassYear(Number(e.target.value))}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-blue-600"
            >
              <option value={2027}>2027年度（令和9年）</option>
              <option value={2028}>2028年度（令和10年）</option>
              <option value={2029}>2029年度（令和11年）</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              パスワード（8文字以上）
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-blue-600"
              placeholder="8文字以上のパスワード"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold rounded-xl text-sm shadow-sm transition"
          >
            {loading ? '登録処理中...' : 'IDとパスワードを控えたので登録する'}
          </button>
        </form>
      )}
    </div>
  );
}
