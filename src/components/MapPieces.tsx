import { Lock, Check } from 'lucide-react';
import { StageId } from '../types/game';
import { STAGE_META } from '../data/questionBank';

interface MapPiecesProps {
  completedStages: StageId[];
  compact?: boolean;
}

const PIECE_PATHS: Record<StageId, string> = {
  1: 'M 4 8 Q 4 4 8 4 L 78 4 C 84 18 68 24 78 36 L 78 68 Q 78 72 74 72 L 8 72 Q 4 72 4 68 Z',
  2: 'M 2 4 L 76 4 C 82 22 66 28 76 42 L 76 72 L 2 72 C 12 58 -4 52 2 36 C 12 24 -4 18 2 4 Z',
  3: 'M 2 4 L 76 4 C 82 22 66 32 76 46 L 76 72 L 2 72 C 12 54 -4 46 2 32 C 12 20 -4 12 2 4 Z',
  4: 'M 2 4 L 74 4 Q 78 4 78 8 L 78 68 Q 78 72 74 72 L 2 72 C 12 56 -4 46 2 34 C 12 20 -4 12 2 4 Z',
};

export function MapPieces({ completedStages, compact = false }: MapPiecesProps) {
  const allCollected = completedStages.length === 4;
  const ids: StageId[] = [1, 2, 3, 4];

  if (allCollected) {
    return (
      <div className="relative flex flex-col items-center">
        <div className="parchment-panel relative rounded-2xl px-3 py-2 border-amber-500 shadow-[0_0_26px_rgba(250,204,21,0.65)] anim-pop-in">
          <svg
            viewBox="0 0 320 76"
            className={compact ? 'w-[240px] h-[56px]' : 'w-[270px] sm:w-[320px] h-[64px] sm:h-[74px]'}
            aria-label="Bản đồ kho báu đã hoàn chỉnh"
          >
            <defs>
              <linearGradient id="goldMap" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fef3c7" />
                <stop offset="50%" stopColor="#f6d58a" />
                <stop offset="100%" stopColor="#eab308" />
              </linearGradient>
              <linearGradient id="waterTint" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#bae6fd" />
                <stop offset="100%" stopColor="#7dd3fc" />
              </linearGradient>
            </defs>
            <rect x="3" y="4" width="314" height="68" rx="10" fill="url(#goldMap)" stroke="#854d0e" strokeWidth="2.5" />
            <path d="M 10 18 Q 50 8 92 26 T 176 22 T 256 26 T 310 16 L 310 66 L 10 66 Z" fill="url(#waterTint)" opacity="0.4" />
            <ellipse cx="44" cy="40" rx="22" ry="13" fill="#22c55e" opacity="0.88" stroke="#14532d" strokeWidth="1.5" />
            <ellipse cx="118" cy="34" rx="22" ry="12" fill="#10b981" opacity="0.88" stroke="#065f46" strokeWidth="1.5" />
            <ellipse cx="196" cy="42" rx="24" ry="14" fill="#0d9488" opacity="0.88" stroke="#134e4a" strokeWidth="1.5" />
            <ellipse cx="272" cy="36" rx="24" ry="15" fill="#f59e0b" opacity="0.92" stroke="#78350f" strokeWidth="1.5" />
            <path
              d="M 44 40 C 72 22, 92 48, 118 34 S 164 26, 196 42 S 236 52, 272 36"
              fill="none"
              stroke="#78350f"
              strokeWidth="3"
              strokeDasharray="6 5"
              className="anim-dash-flow"
            />
            <g transform="translate(272, 36)">
              <circle r="14" fill="#fef08a" opacity="0.8" />
              <path d="M -8 -8 L 8 8 M 8 -8 L -8 8" stroke="#dc2626" strokeWidth="4.5" strokeLinecap="round" />
            </g>
            <text x="44" y="64" textAnchor="middle" fontSize="9" fontWeight="800" fill="#451a03">01</text>
            <text x="118" y="64" textAnchor="middle" fontSize="9" fontWeight="800" fill="#451a03">02</text>
            <text x="196" y="64" textAnchor="middle" fontSize="9" fontWeight="800" fill="#451a03">03</text>
            <text x="272" y="64" textAnchor="middle" fontSize="9" fontWeight="800" fill="#991b1b">KHO BÁU</text>
          </svg>
          <span className="absolute -top-2.5 right-2 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white shadow">
            Đã mở đủ 4/4 mảnh
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 sm:gap-2.5">
      {ids.map((id) => {
        const collected = completedStages.includes(id);
        const meta = STAGE_META[id];
        return (
          <div
            key={id}
            title={collected ? `Đã thu thập: ${meta.pieceName}` : `Chưa mở: ${meta.pieceName}`}
            className={`relative flex flex-col items-center transition-transform duration-300 ${
              collected ? 'scale-105 anim-pop-in' : 'opacity-80'
            }`}
          >
            <svg
              viewBox="0 0 80 76"
              className={compact ? 'w-[54px] h-[50px]' : 'w-[62px] sm:w-[74px] h-[58px] sm:h-[68px]'}
            >
              <defs>
                <linearGradient id={`pGrad-${id}`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor={collected ? '#fef08a' : '#e7dcc0'} />
                  <stop offset="100%" stopColor={collected ? '#eab308' : '#cab890'} />
                </linearGradient>
              </defs>
              <path
                d={PIECE_PATHS[id]}
                fill={`url(#pGrad-${id})`}
                stroke={collected ? '#92400e' : '#78716c'}
                strokeWidth="2.8"
                strokeDasharray={collected ? 'none' : '4 3'}
                style={{
                  filter: collected
                    ? 'drop-shadow(0 0 8px rgba(250, 204, 21, 0.72))'
                    : 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.25))',
                }}
              />
              {collected ? (
                <>
                  {id === 1 && (
                    <g>
                      <circle cx="30" cy="36" r="10" fill="#16a34a" />
                      <circle cx="46" cy="30" r="11" fill="#22c55e" />
                      <path d="M 14 54 Q 38 42 62 52" fill="none" stroke="#92400e" strokeWidth="2.5" strokeDasharray="4 3" />
                    </g>
                  )}
                  {id === 2 && (
                    <g>
                      <path d="M 18 18 Q 38 38 22 58" fill="none" stroke="#0284c7" strokeWidth="9" strokeLinecap="round" opacity="0.65" />
                      <rect x="20" y="30" width="38" height="10" rx="3" fill="#92400e" />
                      <path d="M 24 30 L 24 40 M 34 30 L 34 40 M 44 30 L 44 40 M 54 30 L 54 40" stroke="#fde68a" strokeWidth="1.5" />
                    </g>
                  )}
                  {id === 3 && (
                    <g>
                      <path d="M 16 54 L 38 18 L 62 54 Z" fill="#475569" />
                      <path d="M 28 54 Q 38 30 48 54 Z" fill="#22d3ee" />
                      <circle cx="38" cy="44" r="5" fill="#ecfeff" opacity="0.8" />
                    </g>
                  )}
                  {id === 4 && (
                    <g>
                      <rect x="22" y="28" width="34" height="24" rx="4" fill="#b45309" stroke="#451a03" strokeWidth="2" />
                      <rect x="22" y="36" width="34" height="4" fill="#fde047" />
                      <circle cx="39" cy="38" r="3.5" fill="#fef08a" stroke="#78350f" strokeWidth="1.5" />
                    </g>
                  )}
                </>
              ) : (
                <path
                  d="M 18 42 Q 38 24 58 42"
                  fill="none"
                  stroke="#9c8a66"
                  strokeWidth="2"
                  strokeDasharray="3 4"
                  opacity="0.65"
                />
              )}
              <text
                x="40"
                y="65"
                textAnchor="middle"
                fontSize="10"
                fontWeight="800"
                fill={collected ? '#451a03' : '#57534e'}
              >
                Mảnh {id}
              </text>
            </svg>
            <span
              className={`absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border text-white shadow ${
                collected
                  ? 'bg-emerald-600 border-emerald-200'
                  : 'bg-slate-600/90 border-slate-300/70'
              }`}
              aria-hidden="true"
            >
              {collected ? <Check className="h-3 w-3 stroke-[3]" /> : <Lock className="h-2.5 w-2.5" />}
            </span>
          </div>
        );
      })}
    </div>
  );
}
