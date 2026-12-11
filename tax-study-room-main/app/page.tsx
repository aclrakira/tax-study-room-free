'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import LandingPage from '@/components/LandingPage';
import AuthGate from '@/components/AuthGate';
import SubscriptionGate from '@/components/SubscriptionGate';
import StudyLobby, { ActiveRoom } from '@/components/StudyLobby';
import StudyRoomSession from '@/components/StudyRoomSession';
import DashboardAndSns from '@/components/DashboardAndSns';

// ============================================================================
// 📢 運営からのお知らせ設定（ここを書き換えるだけでお知らせ内容を更新できます）
// ============================================================================
interface AnnouncementItem {
  id: string;
  date: string;
  tag: string;
  title: string;
  body: string;
}

const OPERATING_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'notice-1',
    date: '2026.12.11',
    tag: '重要',
    title: '「税理士受験ラボ（無料版）」をオープンしました！',
    body: 'メールアドレス不要・ログインIDとパスワードのみで、3人1組オンライン自習室・学習時間管理・受験生掲示板をご利用いただけます。ログインIDは再発行できないため必ずお控えください。',
  },
  {
    id: 'notice-2',
    date: '2026.12.11',
    tag: 'ご案内',
    title: '自習室の開催スケジュールについて',
    body: '自習室は毎日「毎時00分〜50分（50分間集中）＋50分〜00分（振り返り＆10分休憩）」のサイクルで24時間稼働しています。05分〜59分の間に次の回の事前予約が可能です。',
  },
];
// ============================================================================

function parseSubjects(raw: string | null | undefined): string[] {
  if (!raw) return ['簿記論'];
  const list = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return list.length > 0 ? list : ['簿記論'];
}

export default function HomePage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authUser, setAuthUser] = useState<{ userId: string; email: string } | null>(null);

  const [viewMode, setViewMode] = useState<'LP' | 'AUTH' | 'APP'>('LP');
  const [authInitialMode, setAuthInitialMode] = useState<'LOGIN' | 'SIGNUP'>('LOGIN');

  const [activeTab, setActiveTab] = useState<'LOBBY' | 'ROOM' | 'DASHBOARD'>('LOBBY');
  const [isNoticeMinimized, setIsNoticeMinimized] = useState(false);

  const [completedResult, setCompletedResult] = useState<{
    studiedMinutes: number;
    totalMinutesAfter: number;
    subject: string;
    reflectionSummary: string;
  } | null>(null);

  const [userProfile, setUserProfile] = useState({
    userId: '',
    email: '',
    displayName: '受験生',
    studySubjects: ['簿記論'] as string[],
    activeSubject: '簿記論',
    targetPassYear: 2027,
    totalMinutes: 0,
    streakDays: 1,
    titleBadge: '駆け出し受験生',
    planStatus: 'ACTIVE' as 'NONE' | 'TRIAL' | 'ACTIVE' | 'EXPIRED',
    trialEndsAt: null as string | null,
    stripeCustomerId: null as string | null,
  });

  const [blockedUserIds, setBlockedUserIds] = useState<string[]>([]);
  const [currentRoom, setCurrentRoom] = useState<ActiveRoom | null>(null);

  const loadProfileAndBlocks = async (userId: string, email: string) => {
    try {
      const { data: existing } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (existing) {
        const parsedSubjects = parseSubjects(existing.study_subject);
        setUserProfile({
          userId: existing.user_id || userId,
          email: existing.email || email,
          displayName: existing.display_name || '受験生',
          studySubjects: parsedSubjects,
          activeSubject: parsedSubjects[0] || '簿記論',
          targetPassYear: existing.target_pass_year || 2027,
          totalMinutes: existing.fiscal_year_minutes || 0,
          streakDays: existing.streak_days || 1,
          titleBadge: existing.title_badge || '駆け出し受験生',
          planStatus: 'ACTIVE',
          trialEndsAt: existing.trial_ends_at || null,
          stripeCustomerId: existing.stripe_customer_id || null,
        });
      } else {
        const defaultName = email.split('@')[0] || '受験生';
        const { data: created } = await supabase
          .from('user_profiles')
          .insert({
            id: userId,
            user_id: userId,
            email,
            display_name: defaultName,
            study_subject: '簿記論',
            target_pass_year: 2027,
            fiscal_year_minutes: 0,
            streak_days: 1,
            title_badge: '駆け出し受験生',
            plan_status: 'ACTIVE',
          })
          .select()
          .single();

        const parsedSubjects = parseSubjects(created?.study_subject);
        setUserProfile({
          userId,
          email,
          displayName: created?.display_name || defaultName,
          studySubjects: parsedSubjects,
          activeSubject: parsedSubjects[0] || '簿記論',
          targetPassYear: 2027,
          totalMinutes: 0,
          streakDays: 1,
          titleBadge: '駆け出し受験生',
          planStatus: 'ACTIVE',
          trialEndsAt: null,
          stripeCustomerId: null,
        });
      }

      const { data: blocks } = await supabase
        .from('user_blocks')
        .select('blocked_user_id')
        .eq('blocker_id', userId);

      setBlockedUserIds((blocks || []).map((b: any) => b.blocked_user_id));
    } catch {
      setUserProfile((prev) => ({ ...prev, userId, email }));
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session?.user) {
          const email = session.user.email || '';
          setAuthUser({ userId: session.user.id, email });
          await loadProfileAndBlocks(session.user.id, email);
        } else {
          setAuthUser(null);
        }
      } catch {
        setAuthUser(null);
      } finally {
        setAuthChecked(true);
      }
    })();
  }, []);

  const handleAuthenticated = async (user: { userId: string; email: string }) => {
    setAuthUser(user);
    await loadProfileAndBlocks(user.userId, user.email);
    setViewMode('APP');
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch {}
    setAuthUser(null);
    setCurrentRoom(null);
    setViewMode('LP');
  };

  const handleUpdateTargetSubjects = async (nextSubjects: string[]) => {
    const cleaned = nextSubjects.length > 0 ? nextSubjects : ['簿記論'];
    const joined = cleaned.join(', ');

    setUserProfile((prev) => ({
      ...prev,
      studySubjects: cleaned,
      activeSubject: cleaned.includes(prev.activeSubject) ? prev.activeSubject : cleaned[0],
    }));

    try {
      await supabase
        .from('user_profiles')
        .update({ study_subject: joined })
        .eq('id', userProfile.userId);
    } catch {}
  };

  const saveMinutesToDb = async (
    addedMinutes: number,
    source: 'ROOM_AUTO' | 'MANUAL',
    subjectOverride?: string
  ) => {
    const targetSubject = subjectOverride || userProfile.activeSubject;
    const nextTotal = userProfile.totalMinutes + addedMinutes;
    const nextTitle =
      nextTotal >= 18000
        ? '官報合格レベル継続者'
        : nextTotal >= 6000
        ? '100時間突破の鉄人'
        : nextTotal >= 600
        ? '10時間達成ルーキー'
        : '駆け出し受験生';

    setUserProfile((prev) => ({
      ...prev,
      totalMinutes: nextTotal,
      titleBadge: nextTitle,
    }));

    try {
      const today = new Date().toISOString().slice(0, 10);
      await supabase
        .from('user_profiles')
        .update({
          fiscal_year_minutes: nextTotal,
          title_badge: nextTitle,
          last_study_date: today,
        })
        .eq('id', userProfile.userId);

      await supabase.from('study_logs').insert({
        user_id: userProfile.userId,
        subject: targetSubject,
        minutes: addedMinutes,
        source,
        recorded_date: today,
      });
    } catch {}

    return nextTotal;
  };

  const handleCompleteAndRecord = async (
    studiedMinutes: number,
    isChatRoom = false,
    reflectionSummary = ''
  ) => {
    const roomSubject = currentRoom?.subject || userProfile.activeSubject;
    if (!isChatRoom) {
      const nextTotal = await saveMinutesToDb(studiedMinutes, 'ROOM_AUTO', roomSubject);
      setCompletedResult({
        studiedMinutes,
        totalMinutesAfter: nextTotal,
        subject: roomSubject,
        reflectionSummary,
      });
    }
    setCurrentRoom(null);
    setActiveTab(isChatRoom ? 'LOBBY' : 'DASHBOARD');
  };

  const handleShareResultOnTwitter = () => {
    if (!completedResult) return;
    const totalHours = (Math.round((completedResult.totalMinutesAfter / 60) * 10) / 10).toFixed(1);
    const siteUrl =
      typeof window !== 'undefined'
        ? window.location.origin
        : 'https://tax-study-room.vercel.app';

    const summaryLine = completedResult.reflectionSummary
      ? `\n振り返り：${completedResult.reflectionSummary}`
      : '';

    const tweetText =
      `【税理士受験ラボ】${completedResult.subject}\n` +
      `オンライン自習室で${completedResult.studiedMinutes}分の集中自習を完了しました！🔥` +
      summaryLine +
      `\n本年度累計：${totalHours}時間達成📈\n\n` +
      `${siteUrl}\n#税理士試験 #${completedResult.subject} #勉強記録`;

    const intentUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(tweetText)}`;
    window.open(intentUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCancelEntry = () => {
    setCurrentRoom(null);
    setActiveTab('LOBBY');
  };

  const handleAddManualMinutes = async (subject: string, minutes: number) => {
    await saveMinutesToDb(minutes, 'MANUAL', subject);
  };

  const handleBlockUser = async (targetUserId: string, isReport = false) => {
    if (!blockedUserIds.includes(targetUserId)) {
      setBlockedUserIds((prev) => [...prev, targetUserId]);
      try {
        await supabase.from('user_blocks').insert({
          blocker_id: userProfile.userId,
          blocked_user_id: targetUserId,
          reason: isReport ? 'REPORT_AND_BLOCK' : 'BLOCK',
        });
      } catch {}
    }
    alert(
      isReport
        ? '運営へ通報し、このユーザーをブロックしました（今後ルームでマッチせず、掲示板でも非表示になります）。'
        : 'このユーザーをブロックしました（今後ルームでマッチせず、掲示板でも非表示になります）。'
    );
  };

  if (viewMode === 'LP') {
    return (
      <LandingPage
        isLoggedIn={authChecked && Boolean(authUser)}
        onOpenAuth={(mode) => {
          setAuthInitialMode(mode);
          setViewMode('AUTH');
        }}
        onEnterApp={() => setViewMode('APP')}
      />
    );
  }

  if (viewMode === 'AUTH' || !authUser) {
    if (!authChecked) {
      return (
        <div className="min-h-screen bg-slate-100 text-slate-700 flex items-center justify-center text-sm">
          読み込み中...
        </div>
      );
    }
    return (
      <div className="min-h-screen bg-slate-100 text-slate-900 px-4 py-8">
        <AuthGate
          initialMode={authInitialMode}
          onBackToLp={() => setViewMode('LP')}
          onAuthenticated={handleAuthenticated}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b-2 border-slate-200 bg-white sticky top-0 z-10 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setViewMode('LP')}
            className="font-extrabold text-base tracking-tight text-slate-900 text-left hover:opacity-80 flex items-center gap-2"
            title="トップページへ戻る"
          >
            <span>📚 税理士受験ラボ</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-600 text-white">
              無料版
            </span>
          </button>
          <nav className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <button
              onClick={() => setActiveTab('LOBBY')}
              className={`px-3.5 py-2 rounded-lg transition ${
                activeTab === 'LOBBY'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 border border-slate-300 text-slate-700 hover:bg-slate-200'
              }`}
            >
              🚪 自習室ロビー
            </button>
            {currentRoom && (
              <button
                onClick={() => setActiveTab('ROOM')}
                className={`px-3.5 py-2 rounded-lg transition ${
                  activeTab === 'ROOM'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                }`}
              >
                🎥 入室中の部屋へ戻る
              </button>
            )}
            <button
              onClick={() => setActiveTab('DASHBOARD')}
              className={`px-3.5 py-2 rounded-lg transition ${
                activeTab === 'DASHBOARD'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 border border-slate-300 text-slate-700 hover:bg-slate-200'
              }`}
            >
              📊 学習時間比較 ＆ 掲示板
            </button>
            <button
              onClick={handleLogout}
              className="px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-600"
            >
              ログアウト
            </button>
          </nav>
        </div>
      </header>

      <main className="py-6 px-4 space-y-6">
        {/* 目立つ運営からのお知らせ欄（自習室入室中以外の全画面最上部に表示） */}
        {activeTab !== 'ROOM' && OPERATING_ANNOUNCEMENTS.length > 0 && (
          <section
            aria-label="運営からのお知らせ"
            className="max-w-5xl mx-auto bg-white border-2 border-amber-400 border-l-8 border-l-amber-500 rounded-2xl shadow-md overflow-hidden"
          >
            <div className="bg-amber-50 border-b border-amber-200 px-5 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="text-xs sm:text-sm font-extrabold px-3 py-0.5 rounded-md bg-amber-500 text-white shadow-2xs">
                  📢 運営からのお知らせ
                </span>
                <span className="text-xs font-bold text-amber-950">
                  最新情報・ルールのご案内（{OPERATING_ANNOUNCEMENTS.length}件）
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsNoticeMinimized(!isNoticeMinimized)}
                className="text-xs font-extrabold px-3 py-1 rounded-lg bg-white hover:bg-amber-100 border border-amber-300 text-amber-900 transition shrink-0"
              >
                {isNoticeMinimized ? '▼ 開く' : '▲ 折りたたむ'}
              </button>
            </div>

            {!isNoticeMinimized && (
              <div className="p-4 sm:p-5 divide-y divide-slate-200">
                {OPERATING_ANNOUNCEMENTS.map((item) => (
                  <div key={item.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[11px] font-extrabold px-2 py-0.5 rounded ${
                          item.tag === '重要'
                            ? 'bg-rose-600 text-white'
                            : 'bg-blue-600 text-white'
                        }`}
                      >
                        {item.tag}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-500">
                        {item.date}
                      </span>
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed pl-0 sm:pl-1">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <SubscriptionGate>
          {activeTab === 'LOBBY' && (
            <StudyLobby
              userId={userProfile.userId}
              userName={userProfile.displayName}
              userSubjects={userProfile.studySubjects}
              activeSubject={userProfile.activeSubject}
              onSelectActiveSubject={(subj) =>
                setUserProfile((prev) => ({ ...prev, activeSubject: subj }))
              }
              onUpdateTargetSubjects={handleUpdateTargetSubjects}
              blockedUserIds={blockedUserIds}
              onJoinRoom={(room) => {
                setCurrentRoom(room);
                setActiveTab('ROOM');
              }}
            />
          )}

          {activeTab === 'ROOM' && currentRoom && (
            <StudyRoomSession
              room={currentRoom}
              currentUser={{
                userId: userProfile.userId,
                displayName: userProfile.displayName,
                studySubject: currentRoom.subject || userProfile.activeSubject,
                targetPassYear: userProfile.targetPassYear,
                fiscalYearMinutes: userProfile.totalMinutes,
                streakDays: userProfile.streakDays,
                titleBadge: userProfile.titleBadge,
              }}
              blockedUserIds={blockedUserIds}
              onCompleteAndRecord={(mins, summary) =>
                handleCompleteAndRecord(mins, currentRoom.mode === 'CHAT', summary)
              }
              onCancelEntry={handleCancelEntry}
              onBlockUser={handleBlockUser}
            />
          )}

          {activeTab === 'DASHBOARD' && (
            <DashboardAndSns
              userId={userProfile.userId}
              userName={userProfile.displayName}
              userTitle={userProfile.titleBadge}
              userSubjects={userProfile.studySubjects}
              activeSubject={userProfile.activeSubject}
              onSelectActiveSubject={(subj) =>
                setUserProfile((prev) => ({ ...prev, activeSubject: subj }))
              }
              currentTotalMinutes={userProfile.totalMinutes}
              blockedUserIds={blockedUserIds}
              onAddManualMinutes={handleAddManualMinutes}
              onBlockUser={(id) => handleBlockUser(id, false)}
            />
          )}
        </SubscriptionGate>
      </main>

      {/* 自習終了直後に自動表示される結果＆X（Twitter）投稿モーダル */}
      {completedResult && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-40">
          <div className="bg-white border-2 border-blue-500 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl text-slate-900">
            <div className="bg-gradient-to-r from-blue-600 to-emerald-600 text-white px-6 py-5 text-center">
              <div className="text-xs font-extrabold tracking-wider opacity-90">
                SESSION COMPLETED
              </div>
              <h3 className="text-xl font-extrabold mt-1">
                🎉 お疲れさまでした！学習を記録しました
              </h3>
            </div>

            <div className="p-6 space-y-5">
              <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-4 text-center space-y-1">
                <div className="text-xs font-extrabold text-blue-600">
                  科目：{completedResult.subject}
                </div>
                <div className="text-3xl font-extrabold text-slate-900">
                  +{completedResult.studiedMinutes} 分 達成！
                </div>
                <div className="text-xs font-bold text-emerald-700">
                  本年度累計：{(Math.round((completedResult.totalMinutesAfter / 60) * 10) / 10).toFixed(1)} 時間
                </div>
                {completedResult.reflectionSummary && (
                  <div className="text-xs text-slate-600 pt-1">
                    {completedResult.reflectionSummary}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleShareResultOnTwitter}
                className="w-full py-4 rounded-xl bg-slate-900 hover:bg-black text-white font-extrabold text-sm shadow-md transition flex items-center justify-center gap-2"
              >
                <span className="text-base">𝕏</span>
                <span>結果とサイトリンクを X（Twitter）に投稿する</span>
              </button>

              <button
                type="button"
                onClick={() => setCompletedResult(null)}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
              >
                投稿せずに閉じる
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
