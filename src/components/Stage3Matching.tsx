import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Link2,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { CharacterMood, MatchPair, ReviewItem } from '../types/game';
import { formatScore, shuffleArray, STAGE_META } from '../data/questionBank';
import { GAME_ASSETS } from './Assets';
import { RobotBubble } from './RobotBubble';
import { soundFX } from '../utils/audio';

interface Stage3MatchingProps {
  pairs: MatchPair[];
  muted: boolean;
  onScoreChange: (score: number, reviews: ReviewItem[]) => void;
  onComplete: (score: number, reviews: ReviewItem[]) => void;
  onBack: () => void;
}

interface Connection {
  leftId: string;
  rightId: string;
}

const NEUTRAL_THEMES = [
  { line: '#0ea5e9', soft: '#e0f2fe', border: '#0284c7', badge: '#0284c7', text: '#0c4a6e' },
  { line: '#8b5cf6', soft: '#ede9fe', border: '#7c3aed', badge: '#7c3aed', text: '#4c1d95' },
  { line: '#f59e0b', soft: '#fef3c7', border: '#d97706', badge: '#d97706', text: '#78350f' },
  { line: '#06b6d4', soft: '#cffafe', border: '#0891b2', badge: '#0891b2', text: '#164e63' },
  { line: '#ec4899', soft: '#fce7f3', border: '#db2777', badge: '#db2777', text: '#831843' },
  { line: '#6366f1', soft: '#e0e7ff', border: '#4f46e5', badge: '#4f46e5', text: '#312e81' },
];

const CORRECT_THEME = {
  line: '#10b981',
  soft: '#d1fae5',
  border: '#059669',
  badge: '#059669',
  text: '#064e3b',
};

const WRONG_THEME = {
  line: '#e11d48',
  soft: '#ffe4e6',
  border: '#be123c',
  badge: '#be123c',
  text: '#881337',
};

interface LineSegment {
  key: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  isWrong: boolean;
  isCorrect: boolean;
}

export function Stage3Matching({
  pairs,
  muted,
  onScoreChange,
  onComplete,
  onBack,
}: Stage3MatchingProps) {
  const round1Pairs = useMemo(() => pairs.filter((p) => p.round === 1), [pairs]);
  const round2Pairs = useMemo(() => pairs.filter((p) => p.round === 2), [pairs]);
  const hasTwoRounds = round1Pairs.length > 0 && round2Pairs.length > 0;

  const [round, setRound] = useState<1 | 2>(round1Pairs.length > 0 ? 1 : 2);
  const currentLeft = useMemo(
    () => (round === 1 ? round1Pairs : round2Pairs),
    [round, round1Pairs, round2Pairs]
  );
  const currentRight = useMemo(() => shuffleArray(currentLeft), [currentLeft]);

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [roundChecked, setRoundChecked] = useState(false);
  const [roundCorrectCount, setRoundCorrectCount] = useState(0);
  const [totalGradedPairs, setTotalGradedPairs] = useState(0);
  const [score, setScore] = useState(0);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [mood, setMood] = useState<CharacterMood>('point');
  const [showPraiseBanner, setShowPraiseBanner] = useState(false);
  const [botText, setBotText] = useState(
    'Nối mỗi thẻ Cột A với một thẻ Cột B rồi nhấn "Chấm điểm" nhé! (Chạm lại thẻ đã nối để gỡ)'
  );

  const totalPairs = pairs.length;
  const ptsPerPair = totalPairs > 0 ? Math.round((20 / totalPairs) * 100) / 100 : 2.5;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const leftPinRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const rightPinRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const [lines, setLines] = useState<LineSegment[]>([]);

  const recomputeLines = () => {
    const root = containerRef.current;
    if (!root) return;
    const rootRect = root.getBoundingClientRect();
    const nextLines: LineSegment[] = [];

    connections.forEach((conn, idx) => {
      const lEl = leftPinRefs.current[conn.leftId];
      const rEl = rightPinRefs.current[conn.rightId];
      if (!lEl || !rEl) return;
      const lr = lEl.getBoundingClientRect();
      const rr = rEl.getBoundingClientRect();
      const isCorrect = roundChecked && conn.leftId === conn.rightId;
      const isWrong = roundChecked && conn.leftId !== conn.rightId;
      const color = isCorrect
        ? CORRECT_THEME.line
        : isWrong
          ? WRONG_THEME.line
          : NEUTRAL_THEMES[idx % NEUTRAL_THEMES.length].line;

      nextLines.push({
        key: `${conn.leftId}__${conn.rightId}`,
        x1: lr.left + lr.width / 2 - rootRect.left,
        y1: lr.top + lr.height / 2 - rootRect.top,
        x2: rr.left + rr.width / 2 - rootRect.left,
        y2: rr.top + rr.height / 2 - rootRect.top,
        color,
        isWrong,
        isCorrect,
      });
    });
    setLines(nextLines);
  };

  useLayoutEffect(() => {
    const raf = window.requestAnimationFrame(recomputeLines);
    return () => window.cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connections, round, roundChecked]);

  useEffect(() => {
    window.addEventListener('resize', recomputeLines);
    const timer = window.setTimeout(recomputeLines, 60);
    return () => {
      window.removeEventListener('resize', recomputeLines);
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connections, round, roundChecked]);

  const getConnByLeft = (leftId: string) => {
    const idx = connections.findIndex((c) => c.leftId === leftId);
    return idx === -1 ? null : { conn: connections[idx], idx };
  };

  const getConnByRight = (rightId: string) => {
    const idx = connections.findIndex((c) => c.rightId === rightId);
    return idx === -1 ? null : { conn: connections[idx], idx };
  };

  const handleSelectLeft = (id: string) => {
    if (roundChecked) return;
    soundFX.click(muted);

    // If this left card is already connected, disconnect it so the student can re-pair easily
    const existing = getConnByLeft(id);
    if (existing) {
      setConnections((prev) => prev.filter((c) => c.leftId !== id));
      setSelectedLeft(id);
      setBotText('Đã gỡ dây nối! Hãy chọn thẻ Cột B mới để nối lại.');
      return;
    }

    setSelectedLeft((prev) => (prev === id ? null : id));
  };

  const handleSelectRight = (rightId: string) => {
    if (roundChecked) return;

    const existingRight = getConnByRight(rightId);

    // If no left item is selected and right item is connected, allow disconnecting it
    if (!selectedLeft) {
      if (existingRight) {
        soundFX.click(muted);
        setConnections((prev) => prev.filter((c) => c.rightId !== rightId));
        setBotText('Đã gỡ dây nối! Hãy chọn thẻ Cột A rồi nối lại nhé.');
      } else {
        soundFX.click(muted);
        setBotText('Em hãy chọn một thẻ ở Cột A (bên trái) trước nhé!');
      }
      return;
    }

    // Connect selectedLeft -> rightId (allow any pairing, even wrong!)
    soundFX.link(muted);
    setConnections((prev) => {
      const cleaned = prev.filter((c) => c.leftId !== selectedLeft && c.rightId !== rightId);
      return [...cleaned, { leftId: selectedLeft, rightId }];
    });
    setSelectedLeft(null);

    const nextCount =
      connections.filter((c) => c.leftId !== selectedLeft && c.rightId !== rightId).length + 1;
    if (nextCount === currentLeft.length) {
      setMood('happy');
      setBotText('Đã nối xong các cặp! Em có thể kiểm tra lại hoặc nhấn "Chấm điểm" nhé!');
    } else {
      setMood('point');
      setBotText(`Đã nối ${nextCount}/${currentLeft.length} cặp. Tiếp tục nối các thẻ còn lại nhé!`);
    }
  };

  const handleGradeRound = () => {
    if (roundChecked || connections.length === 0) return;
    setSelectedLeft(null);

    let correctInRound = 0;
    const roundReviews: ReviewItem[] = [];

    currentLeft.forEach((leftItem) => {
      const found = connections.find((c) => c.leftId === leftItem.id);
      if (found && found.rightId === leftItem.id) {
        correctInRound += 1;
      } else {
        const chosenRight = found ? currentRight.find((p) => p.id === found.rightId) : null;
        roundReviews.push({
          stage: 3 as const,
          stageName: STAGE_META[3].title,
          prompt: `Lượt ${round} — Nối cặp: "${leftItem.left}"`,
          yourAnswer: chosenRight ? chosenRight.right : 'Chưa nối',
          correctAnswer: leftItem.right,
          explanation: `Kiến thức đúng: ${leftItem.left} = ${leftItem.right}.`,
        });
      }
    });

    const gained = Math.round(correctInRound * ptsPerPair * 10) / 10;
    const nextScore = Math.min(20, Math.round((score + gained) * 10) / 10);
    const nextReviews = [...reviews, ...roundReviews];

    setRoundChecked(true);
    setRoundCorrectCount(correctInRound);
    setTotalGradedPairs((n) => n + currentLeft.length);
    setScore(nextScore);
    setReviews(nextReviews);
    onScoreChange(nextScore, nextReviews);

    if (correctInRound === currentLeft.length) {
      soundFX.praiseBoardDone(muted);
      setShowPraiseBanner(true);
      setMood(hasTwoRounds && round === 1 ? 'jump' : 'celebrate');
      setBotText(
        hasTwoRounds && round === 1
          ? `Bạn làm đúng rồi, giỏi quá! Đúng ${correctInRound}/${currentLeft.length} cặp (+${formatScore(gained)} điểm). Sang Lượt 2 nhé!`
          : `Bạn làm đúng rồi, giỏi quá! Đúng ${correctInRound}/${currentLeft.length} cặp (+${formatScore(gained)} điểm)!`
      );
    } else if (correctInRound > 0) {
      soundFX.correct(muted);
      setMood('happy');
      setBotText(
        `Em nối đúng ${correctInRound}/${currentLeft.length} cặp (+${formatScore(gained)} điểm)! Các cặp màu đỏ là chưa đúng, cùng xem đáp án đúng nhé!`
      );
    } else {
      soundFX.wrong(muted);
      setMood('sad');
      setBotText(
        `Lượt này chưa có cặp nào đúng (0 điểm). Em xem đáp án đúng trên từng thẻ màu đỏ rồi tiếp tục nhé!`
      );
    }
  };

  const isFinalRoundDone = roundChecked && (!hasTwoRounds || round === 2);

  const handleAdvance = () => {
    soundFX.click(muted);
    setShowPraiseBanner(false);
    if (hasTwoRounds && round === 1) {
      setRound(2);
      setConnections([]);
      setSelectedLeft(null);
      setRoundChecked(false);
      setRoundCorrectCount(0);
      setLines([]);
      setMood('point');
      setBotText('Lượt 2 bắt đầu! Hãy nối thành phần website với đúng chức năng tương ứng nhé!');
      return;
    }
    onComplete(score, reviews);
  };

  const allConnected = connections.length === currentLeft.length && currentLeft.length > 0;

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      {/* Illuminated Crystal Cave Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <img
          src={GAME_ASSETS.islandCave}
          alt=""
          className="h-full w-full object-cover scale-105 brightness-[0.9] saturate-[1.18]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-950/55 via-teal-900/30 to-slate-950/70" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between gap-3.5 px-3 sm:px-6 py-4">
        {/* Top Stage Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="wood-plaque flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold text-amber-50 hover:scale-[1.02] transition-transform"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Về bản đồ</span>
          </button>

          <div className="wood-panel rounded-2xl px-5 py-1.5 text-center border-cyan-200/80 shadow-[0_6px_24px_rgba(34,211,238,0.35)]">
            <h2
              className="font-display text-stroke-dark text-base sm:text-xl font-extrabold text-cyan-100 leading-tight flex items-center justify-center gap-2"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <Link2 className="h-5 w-5 text-yellow-300" />
              03. Hang Nối Ghép
            </h2>
            <p className="text-[11px] font-semibold text-amber-100 tabular-nums">
              Đã chấm: {totalGradedPairs}/{totalPairs} cặp · Điểm chặng: {formatScore(score)}/20
            </p>
          </div>

          <div className="wood-plaque rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold text-yellow-200 flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-yellow-300" />
            <span>{formatScore(ptsPerPair)} điểm/cặp</span>
          </div>
        </div>

        {/* Round Stepper Tabs */}
        {hasTwoRounds && (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div
              className={`rounded-2xl px-4 py-1.5 text-xs sm:text-sm font-extrabold border-2 transition-all ${
                round === 1
                  ? 'bg-gradient-to-b from-yellow-200 to-amber-400 text-amber-950 border-amber-800 shadow-[0_4px_0_#78350f,0_0_20px_rgba(253,224,71,0.55)]'
                  : 'bg-emerald-500 text-white border-emerald-900 shadow'
              }`}
            >
              Lượt 1 · Kiểu hiển thị (
              {round > 1
                ? 'Đã chấm'
                : roundChecked
                  ? `Đúng ${roundCorrectCount}/${round1Pairs.length}`
                  : `${connections.length}/${round1Pairs.length}`}
              )
            </div>
            <div
              className={`rounded-2xl px-4 py-1.5 text-xs sm:text-sm font-extrabold border-2 transition-all ${
                round === 2
                  ? 'bg-gradient-to-b from-yellow-200 to-amber-400 text-amber-950 border-amber-800 shadow-[0_4px_0_#78350f,0_0_20px_rgba(253,224,71,0.55)]'
                  : 'bg-white/85 text-slate-700 border-slate-400'
              }`}
            >
              Lượt 2 · Thành phần website (
              {round === 2
                ? roundChecked
                  ? `Đúng ${roundCorrectCount}/${round2Pairs.length}`
                  : `${connections.length}/${round2Pairs.length}`
                : 'Chờ mở'}
              )
            </div>
          </div>
        )}

        {/* HERO BRIGHT ILLUMINATED MATCHING BOARD */}
        <div
          ref={containerRef}
          className="relative rounded-[28px] border-4 border-amber-600 bg-gradient-to-b from-[#fffbf0] via-[#eef9ff] to-[#dff5fa] p-4 sm:p-6 lg:p-7 shadow-[inset_0_3px_0_rgba(255,255,255,0.95),0_18px_42px_rgba(2,24,42,0.58),0_0_36px_rgba(34,211,238,0.42)]"
        >
          {/* Corner decorative brass rivets */}
          <span
            aria-hidden="true"
            className="absolute left-3.5 top-3.5 h-3 w-3 rounded-full bg-amber-400 border border-amber-900 shadow-inner"
          />
          <span
            aria-hidden="true"
            className="absolute right-3.5 top-3.5 h-3 w-3 rounded-full bg-amber-400 border border-amber-900 shadow-inner"
          />
          <span
            aria-hidden="true"
            className="absolute left-3.5 bottom-3.5 h-3 w-3 rounded-full bg-amber-400 border border-amber-900 shadow-inner"
          />
          <span
            aria-hidden="true"
            className="absolute right-3.5 bottom-3.5 h-3 w-3 rounded-full bg-amber-400 border border-amber-900 shadow-inner"
          />

          {/* Round Result Summary Banner */}
          {showPraiseBanner && (
            <div className="mb-4 flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500 border-2 border-yellow-200 px-5 py-3 text-white shadow-xl anim-pop-in">
              <Trophy className="h-6 w-6 text-yellow-200 shrink-0" />
              <span
                className="font-display text-lg sm:text-xl font-extrabold tracking-wide drop-shadow"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Bạn làm đúng rồi, giỏi quá!
              </span>
            </div>
          )}

          {roundChecked && !showPraiseBanner && (
            <div
              className={`mb-4 flex flex-wrap items-center justify-center gap-2.5 rounded-2xl border-2 px-5 py-2.5 text-sm sm:text-base font-extrabold shadow-md anim-pop-in ${
                roundCorrectCount > 0
                  ? 'bg-amber-100 border-amber-500 text-amber-950'
                  : 'bg-rose-100 border-rose-500 text-rose-900'
              }`}
            >
              <span>
                Kết quả Lượt {round}: Đúng {roundCorrectCount}/{currentLeft.length} cặp · +
                {formatScore(Math.round(roundCorrectCount * ptsPerPair * 10) / 10)} điểm
              </span>
            </div>
          )}

          {/* SVG Glowing Energy Connector Beams (md+) */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden h-full w-full md:block z-10"
          >
            <defs>
              <filter id="beamSoftGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {lines.map((seg) => {
              const midX = (seg.x1 + seg.x2) / 2;
              const d = `M ${seg.x1} ${seg.y1} C ${midX} ${seg.y1}, ${midX} ${seg.y2}, ${seg.x2} ${seg.y2}`;
              return (
                <g key={seg.key}>
                  <path
                    d={d}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="9"
                    opacity={seg.isWrong ? '0.18' : '0.28'}
                    strokeLinecap="round"
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="4.5"
                    strokeDasharray={seg.isWrong ? '8 6' : undefined}
                    strokeLinecap="round"
                    filter="url(#beamSoftGlow)"
                  />
                  {!seg.isWrong && (
                    <path
                      d={d}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="2"
                      strokeDasharray="6 8"
                      strokeLinecap="round"
                      className="anim-dash-flow"
                    />
                  )}
                </g>
              );
            })}
          </svg>

          <div className="relative z-20 grid grid-cols-1 md:grid-cols-[1fr_92px_1.45fr] gap-y-4 md:gap-x-0 items-stretch">
            {/* Column A: Crisp Sky-Crystal Cards */}
            <div className="flex flex-col gap-3.5 justify-center">
              <div className="mx-auto rounded-xl bg-sky-700 px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-white shadow">
                Cột A · Từ khóa
              </div>
              {currentLeft.map((item, idx) => {
                const entry = getConnByLeft(item.id);
                const isConnected = entry !== null;
                const isSelected = selectedLeft === item.id;
                const isCorrect = roundChecked && entry?.conn.rightId === item.id;
                const isWrong = roundChecked && (!entry || entry.conn.rightId !== item.id);
                const theme = roundChecked
                  ? isCorrect
                    ? CORRECT_THEME
                    : WRONG_THEME
                  : entry
                    ? NEUTRAL_THEMES[entry.idx % NEUTRAL_THEMES.length]
                    : null;

                return (
                  <div key={item.id} className="relative flex flex-col">
                    <div className="relative flex items-center">
                      <button
                        type="button"
                        disabled={roundChecked}
                        onClick={() => handleSelectLeft(item.id)}
                        style={
                          theme
                            ? {
                                backgroundColor: theme.soft,
                                borderColor: theme.border,
                                color: theme.text,
                                boxShadow: `0 4px 0 ${theme.border}`,
                              }
                            : undefined
                        }
                        className={`w-full flex flex-col gap-1 rounded-2xl border-2 px-4 py-3.5 pr-6 text-left transition-all duration-150 ${
                          roundChecked
                            ? 'cursor-default'
                            : isSelected
                              ? 'bg-gradient-to-b from-yellow-200 to-amber-300 border-amber-700 text-amber-950 shadow-[0_5px_0_#b45309,0_0_20px_rgba(245,158,11,0.55)] -translate-y-0.5 scale-[1.015]'
                              : isConnected
                                ? 'hover:-translate-y-0.5'
                                : 'bg-white border-sky-400 text-slate-900 shadow-[0_5px_0_#0284c7] hover:-translate-y-0.5 hover:bg-sky-50'
                        }`}
                      >
                        <div className="flex w-full items-center gap-3">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white shadow-sm tabular-nums"
                            style={{
                              backgroundColor: theme
                                ? theme.badge
                                : isSelected
                                  ? '#b45309'
                                  : '#0284c7',
                            }}
                          >
                            {entry ? entry.idx + 1 : `A${idx + 1}`}
                          </span>
                          <span className="flex-1 text-sm sm:text-base font-bold leading-snug">
                            {item.left}
                          </span>
                          {isCorrect && (
                            <span className="flex items-center gap-1 shrink-0 rounded-lg bg-emerald-600 px-2 py-0.5 text-[11px] font-extrabold text-white">
                              <CheckCircle2 className="h-3.5 w-3.5" />+{formatScore(ptsPerPair)}đ
                            </span>
                          )}
                          {isWrong && (
                            <span className="flex items-center gap-1 shrink-0 rounded-lg bg-rose-600 px-2 py-0.5 text-[11px] font-extrabold text-white">
                              <XCircle className="h-3.5 w-3.5" />0đ
                            </span>
                          )}
                        </div>
                        {isWrong && (
                          <p className="pl-11 text-[11px] sm:text-xs font-semibold text-rose-800">
                            Đáp án đúng: <span className="font-bold">{item.right}</span>
                          </p>
                        )}
                      </button>

                      {/* Physical Right Connector Pin */}
                      <span
                        ref={(el) => {
                          leftPinRefs.current[item.id] = el;
                        }}
                        aria-hidden="true"
                        style={{
                          backgroundColor: theme ? theme.line : isSelected ? '#f59e0b' : '#ffffff',
                          borderColor: theme ? theme.border : isSelected ? '#92400e' : '#0284c7',
                        }}
                        className="hidden md:flex absolute -right-2.5 h-5 w-5 rounded-full border-[3px] shadow-md items-center justify-center z-30 transition-transform duration-150"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Center Channel for Glowing Curves */}
            <div className="hidden md:flex flex-col items-center justify-center" aria-hidden="true">
              <div className="h-full w-px border-r-2 border-dashed border-cyan-300/60" />
            </div>

            {/* Column B: Warm Pearl-Amber Cards */}
            <div className="flex flex-col gap-3.5 justify-center">
              <div className="mx-auto rounded-xl bg-amber-600 px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-white shadow">
                Cột B · Ý nghĩa phù hợp
              </div>
              {currentRight.map((item, idx) => {
                const entry = getConnByRight(item.id);
                const isConnected = entry !== null;
                const isCorrect = roundChecked && entry?.conn.leftId === item.id;
                const isWrong = roundChecked && entry !== null && entry.conn.leftId !== item.id;
                const theme = roundChecked
                  ? isCorrect
                    ? CORRECT_THEME
                    : isWrong
                      ? WRONG_THEME
                      : null
                  : entry
                    ? NEUTRAL_THEMES[entry.idx % NEUTRAL_THEMES.length]
                    : null;

                return (
                  <div key={item.id} className="relative flex items-center">
                    {/* Physical Left Connector Pin */}
                    <span
                      ref={(el) => {
                        rightPinRefs.current[item.id] = el;
                      }}
                      aria-hidden="true"
                      style={{
                        backgroundColor: theme
                          ? theme.line
                          : selectedLeft
                            ? '#fef08a'
                            : '#ffffff',
                        borderColor: theme ? theme.border : '#d97706',
                      }}
                      className="hidden md:flex absolute -left-2.5 h-5 w-5 rounded-full border-[3px] shadow-md items-center justify-center z-30"
                    />

                    <button
                      type="button"
                      disabled={roundChecked}
                      onClick={() => handleSelectRight(item.id)}
                      style={
                        theme
                          ? {
                              backgroundColor: theme.soft,
                              borderColor: theme.border,
                              color: theme.text,
                              boxShadow: `0 4px 0 ${theme.border}`,
                            }
                          : undefined
                      }
                      className={`w-full flex items-center gap-3 rounded-2xl border-2 px-4 py-4 pl-6 text-left transition-all duration-150 ${
                        roundChecked
                          ? isConnected
                            ? 'cursor-default'
                            : 'cursor-default bg-slate-100 border-slate-300 text-slate-500'
                          : isConnected
                            ? 'hover:-translate-y-0.5'
                            : selectedLeft
                              ? 'bg-amber-50 border-amber-500 text-slate-900 shadow-[0_5px_0_#d97706] hover:-translate-y-0.5 hover:bg-amber-100'
                              : 'bg-white border-amber-400 text-slate-900 shadow-[0_5px_0_#d97706] hover:-translate-y-0.5 hover:bg-amber-50'
                      }`}
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white shadow-sm tabular-nums"
                        style={{
                          backgroundColor: theme
                            ? theme.badge
                            : roundChecked
                              ? '#94a3b8'
                              : '#d97706',
                        }}
                      >
                        {entry ? entry.idx + 1 : `B${idx + 1}`}
                      </span>
                      <span className="flex-1 text-sm sm:text-base font-semibold leading-snug">
                        {item.right}
                      </span>
                      {isCorrect && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      )}
                      {isWrong && <XCircle className="h-5 w-5 shrink-0 text-rose-600" />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Companion & Action Button */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <RobotBubble mood={mood} message={botText} />
          {!roundChecked ? (
            <button
              type="button"
              disabled={connections.length === 0}
              onClick={handleGradeRound}
              className={`flex items-center gap-2 rounded-2xl px-6 py-3 text-sm sm:text-base font-extrabold whitespace-nowrap shrink-0 transition-all ${
                allConnected
                  ? 'btn-gold-3d anim-pop-in'
                  : 'btn-gold-3d opacity-85 disabled:opacity-45 disabled:cursor-not-allowed'
              }`}
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <CheckCircle2 className="h-5 w-5" />
              <span>
                {allConnected
                  ? 'Chấm điểm'
                  : `Chấm điểm (${connections.length}/${currentLeft.length})`}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAdvance}
              className="btn-gold-3d flex items-center gap-2 rounded-2xl px-6 py-3 text-sm sm:text-base font-extrabold whitespace-nowrap shrink-0 anim-pop-in"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <span>{isFinalRoundDone ? 'Nhận mảnh bản đồ' : 'Sang Lượt 2'}</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
