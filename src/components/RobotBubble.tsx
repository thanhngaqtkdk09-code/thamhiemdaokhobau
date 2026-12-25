import { GAME_ASSETS } from './Assets';
import { CharacterMood } from '../types/game';

interface RobotBubbleProps {
  mood: CharacterMood;
  message: string;
  compact?: boolean;
}

const MOOD_CLASS: Record<CharacterMood, string> = {
  idle: 'anim-float-slow',
  wave: 'anim-wave',
  point: 'anim-float-bob',
  happy: 'anim-jump-joy',
  sad: 'anim-shake',
  jump: 'anim-jump-joy',
  celebrate: 'anim-jump-joy',
};

const MOOD_RING: Record<CharacterMood, string> = {
  idle: 'ring-sky-300/80',
  wave: 'ring-cyan-300/90',
  point: 'ring-amber-300/90',
  happy: 'ring-emerald-400',
  sad: 'ring-rose-400',
  jump: 'ring-yellow-300',
  celebrate: 'ring-yellow-400',
};

export function RobotBubble({ mood, message, compact = false }: RobotBubbleProps) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`relative shrink-0 overflow-hidden rounded-full ring-4 shadow-lg bg-sky-200 ${MOOD_RING[mood]} ${MOOD_CLASS[mood]} ${
          compact ? 'h-12 w-12' : 'h-14 w-14 sm:h-16 sm:w-16'
        }`}
      >
        <img
          src={GAME_ASSETS.explorerDuo}
          alt="Nhà thám hiểm và Robot đồng hành"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="parchment-panel relative rounded-2xl px-3.5 py-2 text-xs sm:text-sm font-medium text-amber-950 leading-snug max-w-md">
        <span className="font-bold text-amber-900">Robot Tin học: </span>
        {message}
      </div>
    </div>
  );
}
