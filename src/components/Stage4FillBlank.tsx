import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, HelpCircle, Package, RotateCcw } from 'lucide-react';
import { CharacterMood, FillBlankQuestion, ReviewItem } from '../types/game';
import { buildFillBlankRound, buildFillBlankWordBank, STAGE_META } from '../data/questionBank';
import { GAME_ASSETS } from './Assets';
import { RobotBubble } from './RobotBubble';
import { soundFX } from '../utils/audio';

interface Stage4FillBlankProps {
  questions: FillBlankQuestion[];
  words: string[];
  muted: boolean;
  onScoreChange: (score: number, reviews: ReviewItem[]) => void;
  onComplete: (score: number, reviews: ReviewItem[]) => void;
  onBack: () => void;
}

export function Stage4FillBlank({
  questions,
  muted,
  onScoreChange,
  onComplete,
  onBack,
}: Stage4FillBlankProps) {
  const [roundQuestions] = useState<FillBlankQuestion[]>(() =>
    buildFillBlankRound(questions, 10)
  );
  const [index, setIndex] = useState(0);
  const wordBank = useMemo(
    () => buildFillBlankWordBank([], roundQuestions),
    [roundQuestions]
  );
  const [pickedWord, setPickedWord] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [mood, setMood] = useState<CharacterMood>('point');
  const [botText, setBotText] = useState(
    'Chạm một thẻ từ trong khay vật phẩm bên dưới để điền vào chỗ trống! (Một số thẻ từ có thể dùng lại)'
  );

  const current = roundQuestions[index];
  const checked = status !== 'idle';

  const handlePickWord = (word: string) => {
    if (checked) return;
    soundFX.click(muted);
    setPickedWord(word);
  };

  const handleClearPicked = () => {
    if (checked || !pickedWord) return;
    soundFX.click(muted);
    setPickedWord(null);
  };

  const handleCheck = () => {
    if (!pickedWord || checked) return;
    const isCorrect = pickedWord.trim().toLowerCase() === current.answer.trim().toLowerCase();
    if (isCorrect) {
      soundFX.correct(muted);
      setStatus('correct');
      const nextScore = score + 2;
      setScore(nextScore);
      onScoreChange(nextScore, reviews);
      setMood('happy');
      setBotText('Chính xác tuyệt đối! Chữ đã phát sáng màu xanh lá (+2 điểm)!');
    } else {
      soundFX.wrong(muted);
      setStatus('wrong');
      setMood('sad');
      setBotText(`Từ đúng là “${current.answer}”. Cùng ghi nhớ để mở rương kho báu nhé!`);
      const nextReviews = [
        ...reviews,
        {
          stage: 4 as const,
          stageName: STAGE_META[4].title,
          prompt: `${current.sentenceBefore} ___ ${current.sentenceAfter}`,
          yourAnswer: pickedWord,
          correctAnswer: current.answer,
          explanation: current.explanation,
        },
      ];
      setReviews(nextReviews);
      onScoreChange(score, nextReviews);
    }
  };

  const handleNext = () => {
    soundFX.click(muted);
    if (index + 1 >= roundQuestions.length) {
      onComplete(score, reviews);
      return;
    }
    setIndex((i) => i + 1);
    setPickedWord(null);
    setStatus('idle');
    setShowHint(false);
    setMood('point');
    setBotText('Chọn thẻ từ phù hợp cho câu tiếp theo để tiến gần hơn tới Rương Kho Báu!');
  };

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <img
          src={GAME_ASSETS.islandTreasure}
          alt=""
          className="h-full w-full object-cover scale-105 brightness-[0.84] saturate-[1.1]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-amber-950/60 via-amber-900/35 to-amber-950/80" />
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

          <div className="wood-panel rounded-2xl px-5 py-1.5 text-center border-amber-300">
            <h2
              className="font-display text-stroke-dark text-base sm:text-lg font-extrabold text-yellow-200 leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              04. Kho Báu Điền Từ
            </h2>
            <p className="text-[11px] font-medium text-amber-100 tabular-nums">
              Câu {index + 1}/{roundQuestions.length} · Điểm chặng: {score}/20
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              soundFX.click(muted);
              setShowHint((h) => !h);
            }}
            className="wood-plaque flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-yellow-200 hover:scale-[1.02] transition-transform"
          >
            <HelpCircle className="h-4 w-4" />
            <span>Gợi ý</span>
          </button>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full bg-amber-950/75 border border-yellow-300/45 shadow-inner">
          <div
            className="h-full rounded-full bg-gradient-to-r from-yellow-200 via-amber-400 to-orange-400 transition-all duration-300"
            style={{ width: `${((index + (checked ? 1 : 0)) / roundQuestions.length) * 100}%` }}
          />
        </div>

        <div
          className={`parchment-panel rounded-3xl p-6 sm:p-8 text-center anim-pop-in ${
            status === 'wrong' ? 'anim-shake' : ''
          }`}
          key={current.id}
        >
          <p className="text-xs font-bold uppercase tracking-wider text-amber-800 mb-3">
            Bản đồ mật mã kho báu · +2 điểm
          </p>

          <p className="text-lg sm:text-2xl font-bold text-amber-950 leading-loose max-w-3xl mx-auto">
            {current.sentenceBefore}{' '}
            <button
              type="button"
              onClick={handleClearPicked}
              title={pickedWord && !checked ? 'Nhấn để bỏ chọn từ này' : 'Chỗ trống cần điền'}
              className={`inline-flex min-w-[144px] items-center justify-center rounded-xl border-2 px-4 py-1 mx-1 align-middle text-base sm:text-xl font-extrabold transition-all ${
                status === 'correct'
                  ? 'bg-emerald-100 border-emerald-600 text-emerald-700 shadow-[0_0_20px_rgba(34,197,94,0.65)]'
                  : status === 'wrong'
                    ? 'bg-rose-100 border-rose-600 text-rose-700'
                    : pickedWord
                      ? 'bg-amber-200 border-amber-700 text-amber-950 shadow-sm hover:bg-amber-300'
                      : 'border-dashed border-amber-700/70 bg-white/70 text-amber-700/70'
              }`}
            >
              {status === 'wrong' ? current.answer : pickedWord || '__________'}
              {status === 'correct' && <CheckCircle2 className="ml-1.5 h-5 w-5 text-emerald-600" />}
            </button>{' '}
            {current.sentenceAfter}
          </p>

          {showHint && (
            <p className="mt-3 text-xs sm:text-sm font-semibold text-amber-800 bg-amber-100/80 border border-amber-400/70 rounded-xl px-3.5 py-2 inline-block">
              Gợi ý: {current.hint}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {!checked ? (
              <>
                <button
                  type="button"
                  disabled={!pickedWord}
                  onClick={handleCheck}
                  className="btn-gold-3d rounded-2xl px-7 py-2.5 text-sm sm:text-base font-extrabold disabled:opacity-45 disabled:cursor-not-allowed"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Kiểm tra từ
                </button>
                {pickedWord && (
                  <button
                    type="button"
                    onClick={handleClearPicked}
                    className="flex items-center gap-1.5 rounded-xl border-2 border-amber-800/40 bg-white/75 px-4 py-2 text-xs sm:text-sm font-bold text-amber-950 hover:bg-white"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Chọn lại
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="btn-gold-3d flex items-center gap-2 rounded-2xl px-7 py-2.5 text-sm sm:text-base font-extrabold anim-pop-in"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                <span>
                  {index + 1 >= roundQuestions.length ? 'Mở Rương Kho Báu!' : 'Câu tiếp theo'}
                </span>
                <ArrowRight className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        {/* Reusable Word Cards Tray (Supports words used more than once like "tác giả") */}
        <div className="wood-panel rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-center gap-2 mb-3 text-amber-100">
            <Package className="h-4 w-4 text-yellow-300" />
            <span className="text-xs sm:text-sm font-bold tracking-wide uppercase">
              Khay thẻ từ ({wordBank.length} thẻ · có thể dùng lại thẻ từ)
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {wordBank.map((word) => {
              const selected = pickedWord === word;
              return (
                <button
                  key={word}
                  type="button"
                  disabled={checked}
                  onClick={() => handlePickWord(word)}
                  className={`rounded-xl border-2 px-4 py-2 text-sm sm:text-base font-bold transition-all ${
                    selected
                      ? 'bg-gradient-to-b from-yellow-200 to-amber-400 border-amber-900 text-amber-950 scale-105 shadow-[0_0_16px_rgba(253,224,71,0.75)]'
                      : 'bg-gradient-to-b from-amber-50 to-amber-200 border-amber-700 text-amber-950 shadow-[0_4px_0_#78350f] hover:-translate-y-0.5 active:translate-y-0.5 disabled:opacity-60'
                  }`}
                >
                  {word}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-center sm:justify-start">
          <RobotBubble
            mood={mood}
            message={checked ? `${botText} ${current.explanation}` : botText}
          />
        </div>
      </div>
    </div>
  );
}
