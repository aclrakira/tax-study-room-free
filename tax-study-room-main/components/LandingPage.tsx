'use client';

import React from 'react';

interface LandingPageProps {
  isLoggedIn: boolean;
  onOpenAuth: (mode: 'LOGIN' | 'SIGNUP') => void;
  onEnterApp: () => void;
}

export default function LandingPage({
  isLoggedIn,
  onOpenAuth,
  onEnterApp,
}: LandingPageProps) {
  const handleSignupClick = () => {
    if (isLoggedIn) {
      onEnterApp();
    } else {
      onOpenAuth('SIGNUP');
    }
  };

  const handleLoginClick = () => {
    if (isLoggedIn) {
      onEnterApp();
    } else {
      onOpenAuth('LOGIN');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 selection:bg-blue-600 selection:text-white">
      {/* ヘッダー */}
      <header className="border-b-2 border-slate-200 bg-white sticky top-0 z-20 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between gap-2">
          <div className="font-extrabold text-base sm:text-lg tracking-tight flex items-center gap-2 text-slate-900">
            <span>📚 税理士受験ラボ</span>
            <span className="hidden sm:inline-block text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-600 text-white">
              無料版・3人1組オンライン自習室
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {isLoggedIn && (
              <span className="hidden md:inline-block text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full font-bold mr-1">
                ● ログイン中
              </span>
            )}
            <button
              type="button"
              onClick={handleLoginClick}
              className="px-3.5 py-2 text-xs sm:text-sm font-bold rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 transition"
            >
              ログイン
            </button>
            <button
              type="button"
              onClick={handleSignupClick}
              className="px-4 py-2 text-xs sm:text-sm font-bold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition"
            >
              無料で始める
            </button>
          </div>
        </div>
      </header>

      {/* 導入（ファーストビュー）：白背景 */}
      <section className="pt-12 pb-16 px-4 bg-white border-b-2 border-slate-200">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 text-left">
            <span className="inline-block bg-blue-600 text-white text-xs sm:text-sm font-bold px-4 py-1.5 rounded-full mb-5 shadow-xs">
              働きながら・独学・通信講座で税理士試験に挑むあなたへ
            </span>
            <h1 className="text-2xl sm:text-4xl lg:text-[40px] font-extrabold tracking-tight leading-snug text-slate-900 mb-5">
              毎日テキストを開いているのに、
              <br />
              <span className="text-blue-600">なぜか勉強時間が積み上がらない</span>
              本当の理由をご存知ですか？
            </h1>
            <p className="text-slate-700 text-sm sm:text-base leading-relaxed mb-7">
              「仕事終わりに机に向かったのに、気づけばスマホを30分見ていた」「今のペースで来年の本試験に本当に間に合うのか分からない」——。
              その原因はあなたの意志力ではなく、<strong>1人きりで戦う環境設計</strong>にあります。
            </p>

            {/* 3つの要点バッジ */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4 mb-7">
              <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-3 text-center">
                <div className="text-lg sm:text-xl font-extrabold text-blue-700">3人1組</div>
                <div className="text-[11px] sm:text-xs text-slate-700 font-bold mt-0.5">
                  同科目マッチング自習室
                </div>
              </div>
              <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-3 text-center">
                <div className="text-lg sm:text-xl font-extrabold text-emerald-700">自動比較</div>
                <div className="text-[11px] sm:text-xs text-slate-700 font-bold mt-0.5">
                  科目別合格者平均ペース
                </div>
              </div>
              <div className="bg-indigo-50 border-2 border-indigo-200 rounded-xl p-3 text-center">
                <div className="text-lg sm:text-xl font-extrabold text-indigo-700">完全無料</div>
                <div className="text-[11px] sm:text-xs text-slate-700 font-bold mt-0.5">
                  IDとパスワードだけで利用可
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleSignupClick}
                className="px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm sm:text-base shadow-md transition"
              >
                {isLoggedIn ? '自習室ロビーへ入る →' : 'IDを作成して無料で始める →'}
              </button>
              <button
                type="button"
                onClick={handleLoginClick}
                className="px-5 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 font-bold text-xs sm:text-sm transition"
              >
                ログインはこちら
              </button>
            </div>
          </div>

          {/* 右側ビジュアル */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border-2 border-slate-300 shadow-lg bg-slate-900">
              <img
                src="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=900&q=80"
                alt="ノートと電卓を広げて資格試験の勉強をする様子"
                className="w-full h-72 sm:h-80 object-cover"
              />
              <div className="bg-slate-900 text-white p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-blue-300">税理士受験ラボ｜無料版</div>
                  <div className="text-sm font-extrabold">
                    意志力に頼らず机に向かう「強制環境」
                  </div>
                </div>
                <span className="shrink-0 text-xs font-bold px-3 py-1 rounded-full bg-emerald-500 text-slate-950">
                  メール登録不要
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 教育ステップ1：ライトグレー背景 */}
      <section className="py-16 px-4 bg-slate-100 border-b-2 border-slate-200">
        <div className="max-w-5xl mx-auto grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-5">
            <div className="inline-block text-xs font-extrabold tracking-wider text-white bg-blue-600 px-3 py-1 rounded-md">
              LESSON 01｜時間と機会損失の現実
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight text-slate-900">
              税理士試験で「もう1年」を失うコストは、教材費だけではありません
            </h2>
            <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
              税理士試験は、簿記論・財務諸表論で約700〜750時間、法人税法や所得税法では1,000時間以上の積み上げが求められる長期戦です。
            </p>
            <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
              働きながら挑む社会人にとって、平日夜の1時間・休日の3時間をスマホや迷いで溶かしてしまうことは、単に「その日の勉強が減る」だけでは終わりません。
              1年不合格になれば、<strong>予備校の再受講料だけでなく「税理士として働けたはずの1年分のキャリアと年収差」を丸ごと失う</strong>ことになります。
            </p>
            <div className="bg-amber-50 border-2 border-amber-300 rounded-xl p-4 text-sm text-amber-950 leading-relaxed shadow-xs">
              最も危険なのは、<strong>「毎日なんとなく机には向かっているが、合格者平均に対して何時間遅れているか把握していない状態」</strong>で本試験の直前期を迎えてしまうことです。
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="rounded-2xl overflow-hidden border-2 border-slate-300 shadow-md bg-white">
              <img
                src="https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=800&q=80"
                alt="電卓と書類で学習時間とコストを計算するイメージ"
                className="w-full h-52 object-cover"
              />
              <div className="p-5 bg-white border-t border-slate-200">
                <div className="text-xs font-extrabold text-slate-700 mb-3">科目別の合格目安時間（例）</div>
                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between font-bold text-slate-800 mb-1">
                      <span>法人税法</span>
                      <span className="text-blue-700">目安 1,250時間</span>
                    </div>
                    <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 w-[92%]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-bold text-slate-800 mb-1">
                      <span>財務諸表論</span>
                      <span className="text-emerald-700">目安 750時間</span>
                    </div>
                    <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-600 w-[68%]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-bold text-slate-800 mb-1">
                      <span>消費税法</span>
                      <span className="text-indigo-700">目安 650時間</span>
                    </div>
                    <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-600 w-[52%]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 教育ステップ2（ボディ・ダブリング効果）：白背景 */}
      <section className="py-16 px-4 bg-white border-b-2 border-slate-200">
        <div className="max-w-5xl mx-auto grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 order-2 md:order-1">
            <div className="rounded-2xl overflow-hidden border-2 border-emerald-300 shadow-md bg-emerald-50/40">
              <img
                src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80"
                alt="オンラインで仲間とつながり集中して作業するデスク環境"
                className="w-full h-56 object-cover"
              />
              <div className="p-5 space-y-2.5 text-xs text-slate-700 leading-relaxed">
                <div className="font-extrabold text-sm text-emerald-800">
                  🔬 心理学・行動科学が示す「社会的促進（Social Facilitation）」
                </div>
                <p>
                  心理学者のノーマン・トリプレット（1898年）やロバート・ザイアンス（1965年）の研究以来、<strong>「他者が同じ空間で作業している状態（共行為：Co-action）」では、人間の覚醒水準と集中力が有意に高まる</strong>ことが実証されています。
                </p>
                <p>
                  現代の行動科学ではこれを<strong>「ボディ・ダブリング（Body Doubling）」</strong>と呼び、特に在宅勤務や資格試験の独学において、先延ばし（スマホへの逃避）を抑えてタスク着手を促す最も実践的な環境手法として活用されています。
                </p>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 order-1 md:order-2 space-y-5">
            <div className="inline-block text-xs font-extrabold tracking-wider text-white bg-emerald-600 px-3 py-1 rounded-md">
              LESSON 02｜集中できない本当の原因と科学的解決策
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight text-slate-900">
              スマホに手が伸びるのは、あなたの「意志が弱いから」ではありません
            </h2>
            <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
              「明日こそは絶対にスマホを触らず2時間やる」と決意しても、翌日の夜にはまた同じことを繰り返してしまう——。
              これはあなたの根性が足りないからではなく、<strong>「誰も見ていない密室で、疲れた脳に自制心を強いる」という環境そのものが人間の脳の仕組みに反しているから</strong>です。
            </p>
            <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
              行動心理学の「社会的促進」および「実行意図（いつ・何をやるかを言語化して宣言する手法）」を組み合わせることで、気合いに頼らず自動的に机へ向かうスイッチが入ります。
            </p>

            <div className="grid sm:grid-cols-2 gap-4 pt-1">
              <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-5">
                <div className="text-rose-700 font-extrabold text-sm mb-2">✕ 1人きりの自宅学習</div>
                <ul className="text-xs sm:text-sm text-slate-700 space-y-2 leading-relaxed">
                  <li>・5分だけ休憩のつもりがSNSで1時間経過</li>
                  <li>・難しい論点に詰まるとすぐ手が止まる</li>
                  <li>・自分の進度が合っているか常に不安</li>
                </ul>
              </div>
              <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-5">
                <div className="text-emerald-800 font-extrabold text-sm mb-2">◎ 他人の目がある強制環境</div>
                <ul className="text-xs sm:text-sm text-slate-800 space-y-2 leading-relaxed">
                  <li>・見られている適度な緊張感でスマホを封印</li>
                  <li>・「今から50分これをやる」と宣言して即着手</li>
                  <li>・同じ科目の仲間と数字で現在地を確認</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3つの仕組み：淡いブルー背景 */}
      <section className="py-16 px-4 bg-blue-50/70 border-b-2 border-blue-200">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-block text-xs font-extrabold tracking-wider text-white bg-blue-600 px-3 py-1 rounded-md mb-3">
              SOLUTION｜自走できる環境を1つに集約
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight text-slate-900 mb-4">
              意志力に頼らず、毎日机に向かい続けるための「3つの仕組み」
            </h2>
            <p className="text-slate-700 text-sm sm:text-base">
              合格に必要な「強制力・客観データ・安全な仲間」を、税理士受験生専用のクローズド空間にすべて揃えました。
            </p>
          </div>

          <div className="space-y-8">
            <div className="bg-white border-2 border-blue-200 border-l-8 border-l-blue-600 rounded-2xl overflow-hidden shadow-md grid md:grid-cols-12 items-center">
              <div className="md:col-span-5 h-full">
                <img
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80"
                  alt="仲間と一緒に集中して学習を進めるイメージ"
                  className="w-full h-56 md:h-full object-cover"
                />
              </div>
              <div className="md:col-span-7 p-6 sm:p-8">
                <span className="inline-block text-xs font-extrabold px-2.5 py-0.5 rounded bg-blue-100 text-blue-800">
                  MECHANISM 01｜強制力
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-2 mb-3">
                  3人1組オンライン自習室（目標宣言 × 振り返り × 自動記録）
                </h3>
                <p className="text-slate-700 text-sm leading-relaxed">
                  同じ受験科目を優先して3人1組でマッチング。大人数ルームの「埋もれ感」や1対1の気まずさがなく、
                  <strong>「今から50分、法人税法の理論サブノートを2題暗記します」</strong>と宣言してスタートすることで、適度な緊張感のもと机に向かえます。完了時には学習時間が自動記録されます。
                </p>
              </div>
            </div>

            <div className="bg-white border-2 border-emerald-200 border-r-8 border-r-emerald-600 rounded-2xl overflow-hidden shadow-md grid md:grid-cols-12 items-center">
              <div className="md:col-span-7 p-6 sm:p-8 order-2 md:order-1">
                <span className="inline-block text-xs font-extrabold px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  MECHANISM 02｜客観データ
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-2 mb-3">
                  科目別「合格者平均ペース」リアルタイム比較
                </h3>
                <p className="text-slate-700 text-sm leading-relaxed">
                  簿記論・財務諸表論・法人税法・消費税法など、科目ごとの合格目安ペースとあなたの累計学習時間をグラフで自動比較。
                  「あと何時間積み上げれば合格圏に届くか」が数値で明確になるため、迷いなく日々の学習に集中できます。
                </p>
              </div>
              <div className="md:col-span-5 h-full order-1 md:order-2">
                <img
                  src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80"
                  alt="学習進捗データとグラフを分析する画面イメージ"
                  className="w-full h-56 md:h-full object-cover"
                />
              </div>
            </div>

            <div className="bg-white border-2 border-indigo-200 border-l-8 border-l-indigo-600 rounded-2xl overflow-hidden shadow-md grid md:grid-cols-12 items-center">
              <div className="md:col-span-5 h-full">
                <img
                  src="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=800&q=80"
                  alt="ノートに学習の振り返りを記録するイメージ"
                  className="w-full h-56 md:h-full object-cover"
                />
              </div>
              <div className="md:col-span-7 p-6 sm:p-8">
                <span className="inline-block text-xs font-extrabold px-2.5 py-0.5 rounded bg-indigo-100 text-indigo-800">
                  MECHANISM 03｜安全な仲間
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-2 mb-3">
                  ノイズを遮断した受験生専用掲示板 ＆ 学習ブログ
                </h3>
                <p className="text-slate-700 text-sm leading-relaxed">
                  本気で合格を目指す税理士受験生だけが集まる専用掲示板・ブログを完備。日々の積み上げ報告や模試・答練の振り返りを共有し、不快なユーザーへのブロック・通報機能も備えているため、試験直前期まで穏やかなメンタルを保てます。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 最終CTA：無料版 */}
      <section id="signup-section" className="py-16 px-4 bg-white">
        <div className="max-w-3xl mx-auto">
          <div className="bg-slate-50 border-2 border-blue-600 rounded-3xl overflow-hidden shadow-xl">
            <div className="bg-blue-600 text-white py-3 px-6 text-center text-xs sm:text-sm font-extrabold">
              🎁 メールアドレス不要・IDとパスワードだけですぐに利用開始
            </div>
            <div className="p-8 sm:p-10 text-center">
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-3">
                税理士受験ラボ（無料版）
              </h3>
              <p className="text-slate-600 text-xs sm:text-sm max-w-md mx-auto mb-6 leading-relaxed">
                好きなログインID（半角英数字）とパスワードを設定するだけで、すぐに3人1組オンライン自習室・学習記録・受験生掲示板をご利用いただけます。
              </p>

              <ul className="text-left text-xs sm:text-sm text-slate-800 space-y-2.5 max-w-md mx-auto bg-white border border-slate-300 rounded-2xl p-5 mb-8 shadow-2xs">
                <li>✅ 3人1組オンライン自習室（同科目マッチング・目標宣言・自動記録）</li>
                <li>✅ 科目別の合格者平均ペース比較グラフ ＆ リーダーボード</li>
                <li>✅ 受験生専用掲示板 ＆ 学習ブログ（画像添付・タグ検索・ブロック保護付き）</li>
              </ul>

              <button
                type="button"
                onClick={handleSignupClick}
                className="w-full sm:w-auto px-10 py-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-base sm:text-lg shadow-lg transition"
              >
                {isLoggedIn
                  ? '自習室ロビーへ入る →'
                  : '新規IDを作成して利用開始する →'}
              </button>

              <div className="mt-4">
                <button
                  type="button"
                  onClick={handleLoginClick}
                  className="text-xs font-bold text-slate-600 hover:text-blue-600 underline transition"
                >
                  すでにIDをお持ちの方はこちら（ログイン）
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="text-center text-xs text-slate-500 py-8 border-t border-slate-200 bg-white">
        &copy; 2026 税理士受験ラボ All Rights Reserved.
      </footer>
    </div>
  );
}
