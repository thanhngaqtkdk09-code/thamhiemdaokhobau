import { Compass, GraduationCap, LogOut, Star, Volume2, VolumeX, Edit3 } from 'lucide-react';
import { GAME_ASSETS } from './Assets';
import { StudentProfile, UserRole } from '../types/game';
import { formatScore } from '../data/questionBank';

interface HeaderBarProps {
  role: UserRole;
  profile: StudentProfile;
  totalScore: number;
  muted: boolean;
  onToggleMute: () => void;
  onOpenProfile: () => void;
  onLogout: () => void;
  onGoHomeMap: () => void;
}

export function HeaderBar({
  role,
  profile,
  totalScore,
  muted,
  onToggleMute,
  onOpenProfile,
  onLogout,
  onGoHomeMap,
}: HeaderBarProps) {
  const isTeacher = role === 'teacher';
  const displayName = profile.name.trim() || 'Nhà thám hiểm';
  const displayClass = profile.className.trim();

  return (
    <header className="relative z-30 w-full px-3 sm:px-5 lg:px-7 pt-2.5 pb-1.5">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5 lg:flex-nowrap lg:gap-4">
        {/* LEFT: Role Identity */}
        {isTeacher ? (
          <div className="wood-plaque flex items-center gap-2.5 rounded-2xl px-3 py-1.5 shrink-0">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500 border-2 border-white text-white shadow">
              <GraduationCap className="h-5 w-5" />
            </span>
            <div className="leading-tight pr-1">
              <p className="text-xs sm:text-sm font-bold text-amber-50">Giáo viên</p>
              <p className="text-[11px] font-medium text-amber-200/95">Quản lý lớp & đề</p>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenProfile}
            className="wood-plaque group flex items-center gap-2.5 rounded-2xl px-2.5 py-1.5 text-left transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-amber-300 shrink-0"
            title="Sửa tên học sinh và lớp"
          >
            <div className="relative h-10 w-10 sm:h-11 sm:w-11 shrink-0 overflow-hidden rounded-full ring-2 ring-amber-300 bg-sky-200 shadow">
              <img
                src={GAME_ASSETS.explorerDuo}
                alt="Nhân vật thám hiểm và Robot"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 pr-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate max-w-[130px] sm:max-w-[165px] text-xs sm:text-sm font-bold text-amber-50 leading-tight">
                  {displayName}
                </span>
                <Edit3 className="h-3 w-3 text-amber-200/80 group-hover:text-amber-100 shrink-0" />
              </div>
              <p className="text-[11px] font-medium text-amber-200/95 leading-tight whitespace-nowrap">
                {displayClass ? `Lớp ${displayClass}` : 'Chưa nhập lớp'}
              </p>
            </div>
          </button>
        )}

        {/* CENTER: Logo + Title */}
        <button
          type="button"
          onClick={isTeacher ? onLogout : onGoHomeMap}
          className="order-3 w-full lg:order-2 lg:w-auto flex flex-col items-center text-center group focus-visible:outline-2 focus-visible:outline-amber-300 rounded-xl"
        >
          <div className="flex items-center justify-center gap-2">
            <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-amber-900 shadow-md shrink-0 transition-transform group-hover:rotate-12">
              <Compass className="h-4.5 w-4.5 sm:h-5 sm:w-5 text-amber-950" />
            </span>
            <h1
              className="font-display text-stroke-title text-lg sm:text-2xl lg:text-[26px] font-extrabold tracking-tight text-amber-100 leading-none whitespace-nowrap"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Thám Hiểm <span className="text-yellow-300">Đảo Kho Báu</span>{' '}
              <span className="text-sky-200">Tin Học 5</span>
            </h1>
          </div>
          <p className="mt-0.5 text-[11px] sm:text-xs font-medium text-white/95 drop-shadow-[0_1px_4px_rgba(3,20,38,0.85)]">
            Bốn hòn đảo · Bốn thử thách · Một kho báu tri thức
          </p>
        </button>

        {/* RIGHT: Score (student) + Sound + LOGOUT */}
        <div className="order-2 lg:order-3 flex items-center gap-2 shrink-0">
          {!isTeacher && (
            <div className="wood-plaque flex items-center gap-2 rounded-2xl px-3 py-1.5 min-w-[92px]">
              <Star className="h-5 w-5 fill-yellow-300 text-amber-900 drop-shadow shrink-0" />
              <div className="leading-none">
                <p className="text-[10px] font-medium text-amber-200 whitespace-nowrap">
                  Điểm
                </p>
                <p className="font-mono tabular-nums text-sm sm:text-base font-bold text-yellow-200">
                  {formatScore(totalScore)}
                  <span className="text-[11px] font-medium text-amber-200/80">/100</span>
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            className="wood-plaque flex h-10 w-10 items-center justify-center rounded-xl text-amber-100 transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            {muted ? <VolumeX className="h-5 w-5 text-rose-200" /> : <Volume2 className="h-5 w-5 text-emerald-200" />}
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="btn-coral-3d flex h-10 items-center gap-1.5 rounded-xl px-3 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white"
            title="Đăng xuất về trang chủ"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>
    </header>
  );
}
