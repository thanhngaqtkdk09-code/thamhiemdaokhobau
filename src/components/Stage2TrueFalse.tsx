import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { CharacterMood, ReviewItem, TrueFalseQuestion } from '../types/game';
import { buildTrueFalseRound, STAGE_META } from '../data/questionBank';
import { GAME_ASSETS } from './Assets';
import { RobotBubble } from './RobotBubble';
import { soundFX } from '../utils/audio';

interface Stage2TrueFalseProps {
  bank: TrueFalseQuestion[];
  muted: boolean;
  onScoreChange: (score: number, reviews: ReviewItem[]) => void;
  onComplete: (score: number, reviews: ReviewItem[]) => void;
  onBack: () => void;
}

export function Stage2TrueFalse({
  bank,
  muted,
  onScoreChange,
  onComplete,
  onBack,
}: Stage2TrueFalseProps) {
  const [questions] = useState<TrueFalseQuestion[]>(() => buildTrueFalseRound(bank, 10));
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [bridgeSteps, setBridgeSteps] = useState(0);
  const [bridgeShaking, setBridgeShaking] = useState(false);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [mood, setMood] = useState<CharacterMood>('point');
  const [botText, setBotText] = useState('Mỗi câu đúng sẽ giúp chúng ta bước thêm một thanh ván cầu gỗ!');

  const current = questions[index];
  const answered = choice !== null;
  const isCorrect = answered && choice === current.answer;

  const handleAnswer = (val: boolean) => {
    if (answered) return;
    setChoice(val);
    if (val === current.answer) {
      soundFX.correct(muted);
      const nextScore = score + 2;
      setScore(nextScore);
      setBridgeSteps((step) => Math.min(questions.length, step + 1));
      onScoreChange(nextScore, reviews);
      setMood('jump');
      setBotText('Tuyệt vời! Bạn đã bước qua thêm một ván cầu vững chắc (+2 điểm)!');
    } else {
      soundFX.wrong(muted);
      setBridgeShaking(true);
      window.setTimeout(() => setBridgeShaking(false), 500);
      setMood('sad');
      setBotText('Ôi, cây cầu rung nhẹ rồi! Hãy xem lời giải thích nhé.');
      const nextReviews = [
        ...reviews,
        {
          stage: 2 as const,
          stageName: STAGE_META[2].title,
          prompt: current.statement,
          yourAnswer: val ? 'ĐÚNG' : 'SAI',
          correctAnswer: current.answer ? 'ĐÚNG' : 'SAI',
          explanation: current.explanation,
        },
      ];
      setReviews(nextReviews);
      onScoreChange(score, nextReviews);
    }
  };

  const handleNext = () => {
    soundFX.click(muted);
    if (index + 1 >= questions.length) {
      onComplete(score, reviews);
      return;
    }
    setIndex((i) => i + 1);
    setChoice(null);
    setMood('point');
    setBotText('Đọc thật kỹ phát biểu tiếp theo rồi chọn ĐÚNG hoặc SAI nhé!');
  };

  const progressPct = (bridgeSteps / questions.length) * 100;

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <img
          src={GAME_ASSETS.islandBridge}
          alt=""
          className="h-full w-full object-cover scale-105 brightness-[0.84]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-950/60 via-sky-900/32 to-teal-950/76" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-between gap-4 px-3 sm:px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="wood-plaque flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-amber-50 hover:scale-[1.02] transition-transform"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Về bản đồ</span>
          </button>

          <div className="wood-panel rounded-2xl px-5 py-1.5 text-center">
            <h2
              className="font-display text-stroke-dark text-base sm:text-lg font-extrabold text-amber-100 leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              02. Cầu Đúng, Sai
            </h2>
            <p className="text-[11px] font-medium text-amber-200 tabular-nums">
              Phát biểu {index + 1}/{questions.length} · Điểm chặng: {score}/20
            </p>
          </div>

          <div className="wood-plaque rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold text-yellow-200 tabular-nums">
            Đã qua {bridgeSteps}/{questions.length} ván
          </div>
        </div>

        <div
          className={`relative mx-auto w-full rounded-2xl bg-sky-900/45 border-2 border-cyan-200/40 backdrop-blur-sm px-4 pt-9 pb-4 overflow-hidden ${
            bridgeShaking ? 'anim-shake' : ''
          }`}
        >
          <div className="absolute inset-x-0 bottom-0 h-5 bg-gradient-to-r from-cyan-400/50 via-sky-300/70 to-cyan-400/50" />

          <div
            className="absolute top-1.5 z-20 -translate-x-1/2 transition-all duration-500 ease-out"
            style={{ left: `calc(5% + ${progressPct * 0.9}%)` }}
          >
            <div className="h-10 w-10 overflow-hidden rounded-full ring-2 ring-yellow-300 shadow-lg bg-sky-200 anim-float-slow">
              <img
                src={GAME_ASSETS.explorerDuo}
                alt="Nhà thám hiểm qua cầu"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div
            className="relative z-10 grid gap-1.5 sm:gap-2"
            style={{ gridTemplateColumns: `repeat(${questions.length}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: questions.length }).map((_, idx) => {
              const crossed = idx < bridgeSteps;
              return (
                <div
                  key={idx}
                  className={`h-7 sm:h-8 rounded-md border-2 transition-all duration-300 flex items-center justify-center text-[10px] font-bold ${
                    crossed
                      ? 'bg-gradient-to-b from-amber-300 to-amber-600 border-amber-900 text-amber-950 shadow'
                      : 'bg-gradient-to-b from-amber-800/80 to-amber-950/90 border-amber-950 text-amber-200/70'
                  }`}
                >
                  {crossed ? '★' : idx + 1}
                </div>
              );
            })}
          </div>
        </div>

        <div
          className={`wood-panel rounded-3xl p-6 sm:p-8 text-center anim-pop-in ${
            answered && !isCorrect ? 'anim-shake' : ''
          }`}
          key={current.id}
        >
          <p className="text-xs font-bold uppercase tracking-wider text-amber-200 mb-2">
            Phát biểu trước cầu · +2 điểm
          </p>
          <h3 className="text-lg sm:text-2xl font-bold text-white leading-relaxed max-w-3xl mx-auto">
            “{current.statement}”
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-6 max-w-2xl mx-auto w-full">
          <button
            type="button"
            disabled={answered}
            onClick={() => handleAnswer(true)}
            className={`btn-emerald-3d flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 rounded-3xl py-5 sm:py-6 px-4 text-lg sm:text-2xl font-extrabold transition-all ${
              answered
                ? current.answer
                  ? 'ring-4 ring-yellow-300 scale-[1.03]'
                  : 'opacity-45'
                : ''
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/25">
              <Check className="h-7 w-7 stroke-[3.5]" />
            </span>
            <span>ĐÚNG</span>
          </button>

          <button
            type="button"
            disabled={answered}
            onClick={() => handleAnswer(false)}
            className={`btn-coral-3d flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 rounded-3xl py-5 sm:py-6 px-4 text-lg sm:text-2xl font-extrabold transition-all ${
              answered
                ? !current.answer
                  ? 'ring-4 ring-yellow-300 scale-[1.03]'
                  : 'opacity-45'
                : ''
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/25">
              <X className="h-7 w-7 stroke-[3.5]" />
            </span>
            <span>SAI</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          <RobotBubble
            mood={mood}
            message={answered ? `${botText} ${current.explanation}` : botText}
          />
          {answered && (
            <button
              type="button"
              onClick={handleNext}
              className="btn-gold-3d flex items-center gap-2 rounded-2xl px-6 py-3 text-sm sm:text-base font-extrabold whitespace-nowrap shrink-0 anim-pop-in"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <span>{index + 1 >= questions.length ? 'Nhận mảnh bản đồ' : 'Phát biểu tiếp'}</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
