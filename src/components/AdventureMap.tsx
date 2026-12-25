import { useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Flag,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { StageId, StageScoreMap } from '../types/game';
import { STAGE_META, formatScore } from '../data/questionBank';
import { GAME_ASSETS } from './Assets';
import { MapPieces } from './MapPieces';

interface AdventureMapProps {
  completedStages: StageId[];
  scores: StageScoreMap;
  onEnterStage: (stageId: StageId) => void;
  onStartPrimary: () => void;
  onOpenVictory: () => void;
  onResetAdventure: () => void;
  onLockedAttempt: (stageId: StageId) => void;
}

const ISLAND_IMAGE: Record<StageId, string> = {
  1: GAME_ASSETS.islandQuiz,
  2: GAME_ASSETS.islandBridge,
  3: GAME_ASSETS.islandCave,
  4: GAME_ASSETS.islandTreasure,
};

const STAGE_SCORE_KEY: Record<StageId, keyof StageScoreMap> = {
  1: 'stage1',
  2: 'stage2',
  3: 'stage3',
  4: 'stage4',
};

const DESKTOP_STAGGER: Record<StageId, string> = {
  1: 'lg:translate-y-7',
  2: 'lg:-translate-y-6',
  3: 'lg:translate-y-8',
  4: 'lg:-translate-y-7',
};

const FLOAT_DELAY: Record<StageId, string> = {
  1: '0s',
  2: '0.8s',
  3: '1.6s',
  4: '2.3s',
};

export function AdventureMap({
  completedStages,
  scores,
  onEnterStage,
  onStartPrimary,
  onOpenVictory,
  onResetAdventure,
  onLockedAttempt,
}: AdventureMapProps) {
  const [lockedToast, setLockedToast] = useState<string | null>(null);

  const isStageCompleted = (id: StageId) => completedStages.includes(id);
  const isStageUnlocked = (id: StageId) => id === 1 || completedStages.includes((id - 1) as StageId);
  const nextActiveStage: StageId | null =
    ([1, 2, 3, 4] as StageId[]).find((id) => !completedStages.includes(id)) ?? null;
  const allCompleted = completedStages.length === 4;

  const handleIslandClick = (id: StageId) => {
    if (!isStageUnlocked(id)) {
      onLockedAttempt(id);
      setLockedToast(`Hãy hoàn thành Đảo 0${id - 1} (${STAGE_META[(id - 1) as StageId].title}) để mở khóa nhé!`);
      window.setTimeout(() => setLockedToast(null), 2600);
      return;
    }
    onEnterStage(id);
  };

  const primaryLabel = allCompleted
    ? 'MỞ KHO BÁU NGAY'
    : completedStages.length === 0
      ? 'BẮT ĐẦU PHIÊU LƯU'
      : `TIẾP TỤC ĐẢO 0${nextActiveStage}`;

  return (
    <main className="relative z-10 flex flex-1 flex-col justify-between px-3 sm:px-5 lg:px-8 pb-3 pt-1">
      {lockedToast && (
        <div
          role="status"
          className="fixed left-1/2 top-20 z-50 -translate-x-1/2 parchment-panel rounded-2xl px-4 py-2 text-xs sm:text-sm font-bold text-amber-950 shadow-2xl anim-pop-in flex items-center gap-2 whitespace-nowrap"
        >
          <Lock className="h-4 w-4 text-amber-700 shrink-0" />
          {lockedToast}
        </div>
      )}

      <section
        aria-label="Bản đồ 4 hòn đảo phiêu lưu"
        className="relative mx-auto flex w-full max-w-[1440px] flex-1 items-center justify-center py-3 sm:py-4 lg:py-2"
      >
        <svg
          viewBox="0 0 1280 420"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 hidden h-[360px] w-full -translate-y-1/2 lg:block"
        >
          <defs>
            <linearGradient id="seaRouteGold" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
            <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path
            d="M 160 250 C 285 275, 345 145, 480 165 C 610 185, 660 278, 800 255 C 930 232, 990 135, 1125 160"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <path
            d="M 160 250 C 285 275, 345 145, 480 165 C 610 185, 660 278, 800 255 C 930 232, 990 135, 1125 160"
            fill="none"
            stroke="rgba(255,251,235,0.9)"
            strokeWidth="5"
            strokeDasharray="12 10"
            strokeLinecap="round"
          />

          {completedStages.includes(1) && (
            <path
              d="M 160 250 C 285 275, 345 145, 480 165"
              fill="none"
              stroke="url(#seaRouteGold)"
              strokeWidth="7"
              strokeDasharray="14 8"
              strokeLinecap="round"
              filter="url(#routeGlow)"
              className="anim-dash-flow"
            />
          )}
          {completedStages.includes(2) && (
            <path
              d="M 480 165 C 610 185, 660 278, 800 255"
              fill="none"
              stroke="url(#seaRouteGold)"
              strokeWidth="7"
              strokeDasharray="14 8"
              strokeLinecap="round"
              filter="url(#routeGlow)"
              className="anim-dash-flow"
            />
          )}
          {completedStages.includes(3) && (
            <path
              d="M 800 255 C 930 232, 990 135, 1125 160"
              fill="none"
              stroke="url(#seaRouteGold)"
              strokeWidth="7"
              strokeDasharray="14 8"
              strokeLinecap="round"
              filter="url(#routeGlow)"
              className="anim-dash-flow"
            />
          )}

          {[
            { cx: 320, cy: 206, done: completedStages.includes(1) },
            { cx: 640, cy: 215, done: completedStages.includes(2) },
            { cx: 960, cy: 205, done: completedStages.includes(3) },
          ].map((pt, idx) => (
            <g key={idx} transform={`translate(${pt.cx}, ${pt.cy})`}>
              <circle r="13" fill={pt.done ? '#fde047' : '#ffffff'} opacity="0.55" />
              <circle
                r="8"
                fill={pt.done ? '#f59e0b' : '#0284c7'}
                stroke="#ffffff"
                strokeWidth="2.5"
              />
              <path d="M -2.5 -3 L 3.5 0 L -2.5 3 Z" fill="#ffffff" />
            </g>
          ))}
        </svg>

        <div className="relative z-10 grid w-full grid-cols-1 gap-7 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4 lg:gap-5 xl:gap-7 items-center">
          {([1, 2, 3, 4] as StageId[]).map((id) => {
            const meta = STAGE_META[id];
            const completed = isStageCompleted(id);
            const unlocked = isStageUnlocked(id);
            const active = unlocked && !completed && nextActiveStage === id;
            const stageScore = scores[STAGE_SCORE_KEY[id]];

            return (
              <div
                key={id}
                className={`relative flex flex-col items-center transition-transform duration-300 ${DESKTOP_STAGGER[id]}`}
              >
                {id > 1 && (
                  <div
                    aria-hidden="true"
                    className="mb-3 h-7 w-1 rounded-full border-l-4 border-dashed border-amber-100/80 sm:hidden"
                  />
                )}

                <button
                  type="button"
                  onClick={() => handleIslandClick(id)}
                  className={`group relative flex flex-col items-center focus-visible:outline-2 focus-visible:outline-amber-300 rounded-3xl ${
                    unlocked ? 'cursor-pointer' : 'cursor-not-allowed'
                  }`}
                  aria-label={`${meta.shortTitle} - ${
                    completed
                      ? `Đã hoàn thành ${formatScore(stageScore)} điểm`
                      : unlocked
                        ? 'Sẵn sàng khám phá'
                        : 'Chưa mở khóa'
                  }`}
                >
                  <div
                    className="relative anim-float-bob"
                    style={{ animationDelay: FLOAT_DELAY[id] }}
                  >
                    {active && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-3.5 rounded-[46%_54%_50%_50%/48%_46%_54%_52%] border-4 border-yellow-300/90 anim-pulse-ring"
                      />
                    )}

                    {completed && (
                      <div className="absolute -top-3.5 left-1/2 z-20 -translate-x-1/2 flex items-center gap-1 rounded-full bg-emerald-600 border-2 border-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-lg whitespace-nowrap">
                        <Flag className="h-3.5 w-3.5 fill-yellow-300 text-yellow-300" />
                        <span>{formatScore(stageScore)}/{meta.maxScore}đ</span>
                      </div>
                    )}

                    {active && (
                      <div className="absolute -top-4 left-1/2 z-20 -translate-x-1/2 flex items-center gap-1 rounded-full bg-gradient-to-b from-yellow-300 to-amber-500 border-2 border-amber-900 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-950 shadow-lg whitespace-nowrap">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Đang mở</span>
                      </div>
                    )}

                    <div
                      className={`relative aspect-[4/3] w-[250px] sm:w-[270px] lg:w-[235px] xl:w-[285px] overflow-hidden transition-transform duration-300 ease-out island-diorama-mask ${
                        active
                          ? 'island-diorama-mask-active group-hover:scale-[1.05]'
                          : completed
                            ? 'island-diorama-mask-done group-hover:scale-[1.04]'
                            : 'group-hover:scale-[1.02]'
                      }`}
                    >
                      <img
                        src={ISLAND_IMAGE[id]}
                        alt={meta.title}
                        referrerPolicy="no-referrer"
                        className={`h-full w-full object-cover transition-transform duration-500 ${
                          unlocked ? 'group-hover:scale-105' : 'saturate-[0.72] brightness-[0.86]'
                        }`}
                      />

                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,transparent_58%,rgba(14,116,144,0.34)_100%)]"
                      />

                      {!unlocked && (
                        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/18">
                          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-900/72 border-3 border-amber-200/80 shadow-2xl backdrop-blur-[2px]">
                            <Lock className="h-7 w-7 text-amber-200" />
                          </div>
                        </div>
                      )}

                      {completed && (
                        <div className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 border-2 border-white shadow-lg">
                          <CheckCircle2 className="h-5 w-5 text-white stroke-[2.5]" />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="wood-panel relative -mt-4 z-20 flex flex-col items-center rounded-2xl px-4 py-2 text-center min-w-[218px] max-w-[258px]">
                    <h2
                      className="font-display text-stroke-dark text-base xl:text-[18px] font-extrabold text-amber-50 leading-tight whitespace-nowrap"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {meta.shortTitle}
                    </h2>
                    <p className="mt-0.5 text-[11px] font-medium text-amber-100/95 tabular-nums whitespace-nowrap">
                      {meta.subtitle}
                    </p>
                  </div>

                  {active && (
                    <span className="btn-gold-3d mt-2.5 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-extrabold tracking-wide whitespace-nowrap">
                      <Compass className="h-3.5 w-3.5" />
                      KHÁM PHÁ NGAY
                    </span>
                  )}

                  {completed && (
                    <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-950/65 border border-emerald-300/60 px-3 py-1 text-[11px] font-bold text-emerald-100 whitespace-nowrap">
                      Đã hoàn thành · Nhấn chơi lại
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section
        aria-label="Hành trình thu thập kho báu"
        className="mx-auto mt-2 flex w-full max-w-[1440px] flex-col items-center justify-between gap-3 rounded-3xl bg-sky-950/42 border-2 border-white/25 backdrop-blur-md px-4 py-3 sm:flex-row sm:px-5 shadow-[0_14px_30px_rgba(3,20,38,0.42)]"
      >
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="hidden sm:flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-amber-900 shadow shrink-0">
            <Trophy className="h-5 w-5 text-amber-950" />
          </div>
          <div>
            <h3
              className="font-display text-sm sm:text-base font-extrabold text-amber-200 tracking-wide uppercase leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Hành Trình Thu Thập Kho Báu
            </h3>
            <p className="text-xs text-sky-100/95 tabular-nums">
              {allCompleted
                ? 'Đủ 4 mảnh ghép! Bản đồ kho báu đã hiện rõ dấu X.'
                : `Đã thu thập ${completedStages.length}/4 mảnh bản đồ cổ`}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center">
          <MapPieces completedStages={completedStages} />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {completedStages.length > 0 && (
            <button
              type="button"
              onClick={onResetAdventure}
              title="Bắt đầu hành trình mới"
              aria-label="Chơi lại từ đầu"
              className="wood-plaque flex h-12 w-12 items-center justify-center rounded-2xl text-amber-100 transition-transform hover:scale-105 active:scale-95"
            >
              <RotateCcw className="h-5 w-5" />
            </button>
          )}
          <button
            type="button"
            onClick={allCompleted ? onOpenVictory : onStartPrimary}
            className="btn-gold-3d flex items-center gap-2 rounded-2xl px-6 py-3 text-sm sm:text-base font-extrabold tracking-wide whitespace-nowrap focus-visible:outline-2 focus-visible:outline-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {allCompleted ? (
              <Trophy className="h-5 w-5 text-amber-900 shrink-0" />
            ) : (
              <Play className="h-5 w-5 fill-amber-900 text-amber-900 shrink-0" />
            )}
            <span>{primaryLabel}</span>
          </button>
        </div>
      </section>
    </main>
  );
}
