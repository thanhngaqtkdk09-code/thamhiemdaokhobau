import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  LogOut,
  Map as MapIcon,
  RotateCcw,
  Star,
  Trophy,
  BookOpenCheck,
} from 'lucide-react';
import { GameProgress } from '../types/game';
import { computeStars, formatDuration, formatScore, STAGE_META } from '../data/questionBank';
import { GAME_ASSETS } from './Assets';
import { MapPieces } from './MapPieces';

interface VictoryScreenProps {
  progress: GameProgress;
  durationSeconds: number;
  onPlayAgain: () => void;
  onBackToMap: () => void;
  onOpenTeacher: () => void;
}

const SPARKLES = [
  { left: '8%', top: '16%', delay: '0s', size: 12 },
  { left: '18%', top: '34%', delay: '0.5s', size: 16 },
  { left: '28%', top: '12%', delay: '1.1s', size: 14 },
  { left: '72%', top: '14%', delay: '0.3s', size: 15 },
  { left: '84%', top: '28%', delay: '0.9s', size: 13 },
  { left: '91%', top: '18%', delay: '1.4s', size: 17 },
  { left: '12%', top: '64%', delay: '0.7s', size: 11 },
  { left: '88%', top: '60%', delay: '0.2s', size: 14 },
];

export function VictoryScreen({
  progress,
  durationSeconds,
  onPlayAgain,
  onBackToMap,
  onOpenTeacher,
}: VictoryScreenProps) {
  const [showReviews, setShowReviews] = useState(progress.reviewItems.length > 0);
  const { scores, profile, reviewItems } = progress;
  const totalScore = Math.round((scores.stage1 + scores.stage2 + scores.stage3 + scores.stage4) * 10) / 10;
  const stars = computeStars(totalScore);

  const praiseMessage =
    stars === 3
      ? 'Xuất sắc! Em là Nhà Thám Hiểm Siêu Hạng của Đảo Kho Báu Tin Học 5!'
      : stars === 2
        ? 'Rất giỏi! Em đã chinh phục kho báu với thành tích ấn tượng!'
        : stars === 1
          ? 'Làm tốt lắm! Ôn lại thêm vài câu để đạt trọn vẹn 3 sao nhé!'
          : 'Cố gắng lên nhà thám hiểm nhỏ! Em hãy xem lại các câu cần ôn rồi thử lại nhé!';

  const stageRows = [
    { id: 1 as const, score: scores.stage1, max: STAGE_META[1].maxScore },
    { id: 2 as const, score: scores.stage2, max: STAGE_META[2].maxScore },
    { id: 3 as const, score: scores.stage3, max: STAGE_META[3].maxScore },
    { id: 4 as const, score: scores.stage4, max: STAGE_META[4].maxScore },
  ];

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      {/* Radiant Treasure Celebration Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <img
          src={GAME_ASSETS.islandTreasure}
          alt=""
          className="h-full w-full object-cover scale-105 brightness-[0.88] saturate-[1.18]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-amber-900/50 via-amber-800/30 to-amber-950/82" />
        {/* Floating Fireworks / Golden Sparkles */}
        {SPARKLES.map((sp, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-yellow-200 anim-sparkle shadow-[0_0_16px_#fde047]"
            style={{
              left: sp.left,
              top: sp.top,
              width: sp.size,
              height: sp.size,
              animationDelay: sp.delay,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-5 px-3 sm:px-6 py-6">
        {/* Joyful Character + Title */}
        <div className="flex flex-col items-center text-center anim-pop-in">
          <div className="relative mb-3">
            <div className="h-24 w-24 sm:h-28 sm:w-28 overflow-hidden rounded-full ring-4 ring-yellow-300 shadow-[0_0_36px_rgba(253,224,71,0.85)] bg-sky-200 anim-jump-joy">
              <img
                src={GAME_ASSETS.explorerDuo}
                alt="Nhà thám hiểm và Robot ăn mừng chiến thắng"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <span className="absolute -right-2 -top-1 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-b from-yellow-300 to-amber-500 border-2 border-amber-900 shadow-lg">
              <Trophy className="h-5 w-5 text-amber-950" />
            </span>
          </div>

          <h2
            className="font-display text-stroke-title text-3xl sm:text-5xl font-extrabold text-yellow-200 leading-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            CHÚC MỪNG NHÀ THÁM HIỂM!
          </h2>
          <p className="mt-1.5 text-sm sm:text-base font-semibold text-white drop-shadow max-w-xl">
            {profile.name ? `${profile.name} (Lớp ${profile.className}) — ` : ''}
            {praiseMessage}
          </p>
        </div>

        {/* 3D Parchment Results Board */}
        <div className="parchment-panel w-full rounded-3xl p-5 sm:p-7 anim-pop-in space-y-5">
          {/* Top KPI Summary: Total Score, Stars, Time */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center border-b border-amber-800/20 pb-5">
            <div className="flex flex-col items-center text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                Tổng điểm kho báu
              </span>
              <p className="font-mono tabular-nums text-4xl sm:text-5xl font-extrabold text-amber-950 mt-1">
                {formatScore(totalScore)}
                <span className="text-xl text-amber-700">/100</span>
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800 mb-1.5">
                Danh hiệu sao
              </span>
              <div className="flex items-center gap-2">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`h-10 w-10 transition-transform ${
                      s <= stars
                        ? 'fill-yellow-400 text-amber-700 drop-shadow-[0_2px_6px_rgba(234,179,8,0.75)] scale-105'
                        : 'fill-amber-900/15 text-amber-900/35'
                    }`}
                  />
                ))}
              </div>
              <span className="mt-1 text-xs font-bold text-amber-900">
                {stars === 3
                  ? '3 sao (90–100 điểm)'
                  : stars === 2
                    ? '2 sao (70–89 điểm)'
                    : stars === 1
                      ? '1 sao (50–69 điểm)'
                      : 'Cố gắng hơn ở lượt sau nhé!'}
              </span>
            </div>

            <div className="flex flex-col items-center text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                Thời gian hoàn thành
              </span>
              <div className="mt-1 flex items-center gap-2 font-mono tabular-nums text-3xl font-extrabold text-amber-950">
                <Clock className="h-6 w-6 text-amber-700" />
                <span>{formatDuration(durationSeconds)}</span>
              </div>
              <span className="text-xs text-amber-800/85">Đã lưu vào bảng giáo viên</span>
            </div>
          </div>

          {/* 4-Stage Score Breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {stageRows.map((row) => {
              const meta = STAGE_META[row.id];
              const pct = Math.round((row.score / row.max) * 100);
              return (
                <div
                  key={row.id}
                  className="rounded-2xl bg-white/75 border border-amber-700/25 p-3 text-center shadow-sm"
                >
                  <p className="text-[11px] font-bold text-amber-900 truncate">
                    {meta.shortTitle}
                  </p>
                  <p className="font-mono tabular-nums text-xl font-extrabold text-amber-950 mt-1">
                    {formatScore(row.score)}
                    <span className="text-xs font-semibold text-amber-700">/{row.max}</span>
                  </p>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-amber-900/15">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-500"
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Complete Assembled Treasure Map */}
          <div className="flex flex-col items-center pt-1">
            <MapPieces completedStages={[1, 2, 3, 4]} compact />
          </div>

          {/* Expandable Review Questions Section */}
          <div className="rounded-2xl bg-amber-50/85 border border-amber-700/25 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowReviews((v) => !v)}
              className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-bold text-amber-950 hover:bg-amber-100/70 transition-colors"
            >
              <span className="flex items-center gap-2">
                <BookOpenCheck className="h-4.5 w-4.5 text-amber-700" />
                {reviewItems.length === 0
                  ? 'Tuyệt vời! Không có câu nào cần ôn tập!'
                  : `Các câu cần ôn tập (${reviewItems.length} câu)`}
              </span>
              {reviewItems.length > 0 &&
                (showReviews ? (
                  <ChevronUp className="h-4 w-4 text-amber-800" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-amber-800" />
                ))}
            </button>

            {showReviews && reviewItems.length > 0 && (
              <div className="max-h-60 overflow-y-auto border-t border-amber-700/20 divide-y divide-amber-700/15 px-4">
                {reviewItems.map((item, idx) => (
                  <div key={idx} className="py-3 text-xs sm:text-sm space-y-1">
                    <p className="font-bold text-amber-950">
                      <span className="text-amber-700">[{item.stageName}]</span> {item.prompt}
                    </p>
                    <p className="text-rose-700 font-medium">
                      Em chọn: <span className="font-bold">{item.yourAnswer}</span> · Đáp án đúng:{' '}
                      <span className="font-bold text-emerald-700">{item.correctAnswer}</span>
                    </p>
                    <p className="text-amber-900/85">{item.explanation}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="btn-gold-3d flex items-center gap-2 rounded-2xl px-6 py-3 text-sm sm:text-base font-extrabold"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <RotateCcw className="h-5 w-5" />
            <span>Chơi lượt mới</span>
          </button>

          <button
            type="button"
            onClick={onBackToMap}
            className="wood-plaque flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-amber-50 hover:scale-[1.02] transition-transform"
          >
            <MapIcon className="h-4.5 w-4.5" />
            <span>Xem lại bản đồ</span>
          </button>

          <button
            type="button"
            onClick={onOpenTeacher}
            className="btn-coral-3d flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold"
          >
            <LogOut className="h-4.5 w-4.5" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>
    </div>
  );
}
