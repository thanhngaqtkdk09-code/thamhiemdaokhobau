import { useEffect, useState, useCallback, useRef } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { CharacterMood, McqQuestion, ReviewItem, ShuffledMcqQuestion } from '../types/game';
import { buildShuffledMcqRound, STAGE_META } from '../data/questionBank';
import { GAME_ASSETS } from './Assets';
import { RobotBubble } from './RobotBubble';
import { soundFX } from '../utils/audio';

interface Stage1QuizProps {
  bank: McqQuestion[];
  muted: boolean;
  onScoreChange: (score: number, reviews: ReviewItem[]) => void;
  onComplete: (score: number, reviews: ReviewItem[]) => void;
  onBack: () => void;
}

const QUESTION_SECONDS = 20;
const LETTERS = ['A', 'B', 'C', 'D'];

const OPTION_THEME = [
  {
    bg: 'from-rose-500 to-rose-700',
    border: 'border-rose-900',
    badge: 'bg-rose-800/80 text-rose-50',
    shadow: 'shadow-[0_5px_0_#881337,0_10px_18px_rgba(0,0,0,0.28)]',
  },
  {
    bg: 'from-sky-500 to-blue-700',
    border: 'border-blue-900',
    badge: 'bg-blue-900/80 text-sky-50',
    shadow: 'shadow-[0_5px_0_#1e3a8a,0_10px_18px_rgba(0,0,0,0.28)]',
  },
  {
    bg: 'from-emerald-500 to-emerald-700',
    border: 'border-emerald-900',
    badge: 'bg-emerald-900/80 text-emerald-50',
    shadow: 'shadow-[0_5px_0_#064e3b,0_10px_18px_rgba(0,0,0,0.28)]',
  },
  {
    bg: 'from-amber-400 to-orange-600',
    border: 'border-amber-900',
    badge: 'bg-amber-900/80 text-amber-50',
    shadow: 'shadow-[0_5px_0_#78350f,0_10px_18px_rgba(0,0,0,0.28)]',
  },
];

export function Stage1Quiz({ bank, muted, onScoreChange, onComplete, onBack }: Stage1QuizProps) {
  const [questions] = useState<ShuffledMcqQuestion[]>(() => buildShuffledMcqRound(bank, 10));
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_SECONDS);
  const [selected, setSelected] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [score, setScore] = useState(0);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [mood, setMood] = useState<CharacterMood>('point');
  const [botText, setBotText] = useState('Chọn viên đá đáp án đúng trước khi đồng hồ hết giờ nhé!');
  const [finished, setFinished] = useState(false);

  const current = questions[index];
  const answered = selected !== null || timedOut;
  const handledTimeoutRef = useRef(false);

  const recordWrong = useCallback(
    (q: ShuffledMcqQuestion, chosenText: string) => {
      const nextReviews = [
        ...reviews,
        {
          stage: 1 as const,
          stageName: STAGE_META[1].title,
          prompt: q.question,
          yourAnswer: chosenText,
          correctAnswer: q.options[q.correctIndex],
          explanation: q.explanation,
        },
      ];
      setReviews(nextReviews);
      onScoreChange(score, nextReviews);
    },
    [onScoreChange, reviews, score]
  );

  useEffect(() => {
    if (answered || finished) return;
    handledTimeoutRef.current = false;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          if (!handledTimeoutRef.current) {
            handledTimeoutRef.current = true;
            setTimedOut(true);
            soundFX.wrong(muted);
            setMood('sad');
            setBotText(`Hết giờ rồi! Đáp án đúng là ${LETTERS[current.correctIndex]}.`);
            recordWrong(current, 'Hết thời gian');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [answered, current, finished, muted, recordWrong]);

  const handleChoose = (optIdx: number) => {
    if (answered) return;
    setSelected(optIdx);
    const isCorrect = optIdx === current.correctIndex;
    if (isCorrect) {
      soundFX.correct(muted);
      const nextScore = score + 4;
      setScore(nextScore);
      onScoreChange(nextScore, reviews);
      setMood('happy');
      setBotText('Xuất sắc! +4 điểm cho nhà thám hiểm!');
    } else {
      soundFX.wrong(muted);
      setMood('sad');
      setBotText('Chưa đúng rồi! Xem lời giải bên dưới nhé.');
      recordWrong(current, current.options[optIdx]);
    }
  };

  const handleNext = () => {
    soundFX.click(muted);
    if (index + 1 >= questions.length) {
      setFinished(true);
      setMood('celebrate');
      onComplete(score, reviews);
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setTimedOut(false);
    setTimeLeft(QUESTION_SECONDS);
    setMood('point');
    setBotText('Câu tiếp theo! Đọc kỹ câu hỏi và chọn thật chuẩn nhé.');
  };

  const circumference = 2 * Math.PI * 24;
  const strokeOffset = circumference * (1 - timeLeft / QUESTION_SECONDS);
  const timerColor = timeLeft <= 5 ? '#f43f5e' : timeLeft <= 10 ? '#f59e0b' : '#22c55e';

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <img
          src={GAME_ASSETS.islandQuiz}
          alt=""
          className="h-full w-full object-cover scale-105 brightness-[0.82] saturate-[1.08]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/60 via-emerald-900/38 to-emerald-950/75" />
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

          <div className="wood-panel rounded-2xl px-4 py-1.5 text-center">
            <h2
              className="font-display text-stroke-dark text-base sm:text-lg font-extrabold text-amber-100 leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              01. Rừng Trắc Nghiệm
            </h2>
            <p className="text-[11px] font-medium text-amber-200 tabular-nums">
              Câu {index + 1}/{questions.length} · Điểm chặng: {score}/40
            </p>
          </div>

          <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-amber-950/85 border-3 border-amber-300 shadow-xl">
            <svg viewBox="0 0 60 60" className="h-14 w-14 -rotate-90">
              <circle cx="30" cy="30" r="24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="6" />
              <circle
                cx="30"
                cy="30"
                r="24"
                fill="none"
                stroke={timerColor}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
                style={{ transition: 'stroke-dashoffset 0.85s linear, stroke 200ms ease' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
              <Clock className="h-3 w-3 text-amber-200 mb-0.5" />
              <span
                className={`font-mono tabular-nums text-sm font-bold ${
                  timeLeft <= 5 ? 'text-rose-300' : 'text-amber-50'
                }`}
              >
                {timeLeft}s
              </span>
            </div>
          </div>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full bg-emerald-950/70 border border-emerald-200/40 shadow-inner">
          <div
            className="h-full rounded-full bg-gradient-to-r from-lime-300 via-yellow-300 to-amber-400 transition-all duration-300"
            style={{ width: `${((index + (answered ? 1 : 0)) / questions.length) * 100}%` }}
          />
        </div>

        <div className="wood-panel rounded-3xl p-5 sm:p-7 text-center anim-pop-in" key={current.id}>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-200 mb-1.5">
            Thử thách đá rừng · +4 điểm
          </p>
          <h3 className="text-lg sm:text-2xl font-bold text-white leading-snug drop-shadow max-w-3xl mx-auto">
            {current.question}
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {current.options.map((opt, optIdx) => {
            const theme = OPTION_THEME[optIdx];
            const isCorrect = optIdx === current.correctIndex;
            const isPicked = optIdx === selected;

            let stateClass = `bg-gradient-to-b ${theme.bg} ${theme.border} ${theme.shadow} text-white hover:-translate-y-0.5 active:translate-y-1`;
            if (answered) {
              if (isCorrect) {
                stateClass =
                  'bg-gradient-to-b from-emerald-400 to-emerald-600 border-emerald-950 ring-4 ring-yellow-300 text-white shadow-[0_5px_0_#064e3b] scale-[1.01]';
              } else if (isPicked) {
                stateClass =
                  'bg-gradient-to-b from-rose-600 to-rose-800 border-rose-950 text-white opacity-90 anim-shake';
              } else {
                stateClass = 'bg-slate-700/75 border-slate-900 text-slate-200 opacity-60';
              }
            }

            return (
              <button
                key={optIdx}
                type="button"
                disabled={answered}
                onClick={() => handleChoose(optIdx)}
                className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-yellow-300 ${stateClass}`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-lg font-extrabold shadow-inner ${theme.badge}`}
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {LETTERS[optIdx]}
                </span>
                <span className="flex-1 text-sm sm:text-base font-semibold leading-snug">
                  {opt}
                </span>
                {answered && isCorrect && (
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-yellow-200" />
                )}
                {answered && isPicked && !isCorrect && (
                  <XCircle className="h-6 w-6 shrink-0 text-rose-100" />
                )}
              </button>
            );
          })}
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
              <span>{index + 1 >= questions.length ? 'Nhận mảnh bản đồ' : 'Câu tiếp theo'}</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
