import { CheckCircle2, Compass, GraduationCap, UserRound, Volume2, VolumeX } from 'lucide-react';
import { GAME_ASSETS } from './Assets';

interface HomeScreenProps {
  muted: boolean;
  roomLabel?: string | null;
  onToggleMute: () => void;
  onSelectStudent: () => void;
  onSelectTeacher: () => void;
}

export function HomeScreen({
  muted,
  roomLabel,
  onToggleMute,
  onSelectStudent,
  onSelectTeacher,
}: HomeScreenProps) {
  return (
    <main className="relative z-10 flex min-h-screen w-full flex-col items-center justify-between px-4 py-5 sm:py-7">
      {/* Top right sound toggle */}
      <div className="flex w-full max-w-[1360px] justify-end">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          className="wood-plaque flex h-11 w-11 items-center justify-center rounded-2xl text-amber-100 transition-transform hover:scale-105 active:scale-95"
        >
          {muted ? (
            <VolumeX className="h-5 w-5 text-rose-200" />
          ) : (
            <Volume2 className="h-5 w-5 text-emerald-200" />
          )}
        </button>
      </div>

      {/* Hero Centerpiece */}
      <section className="flex w-full max-w-5xl flex-1 flex-col items-center justify-center text-center gap-6 py-4">
        {/* Mini island showcase floating gently */}
        <div className="relative flex flex-col items-center anim-pop-in">
          <div className="relative mb-3">
            <div className="h-28 w-28 sm:h-36 sm:w-36 overflow-hidden rounded-full ring-4 ring-yellow-300 shadow-[0_14px_40px_rgba(3,20,38,0.55),0_0_32px_rgba(253,224,71,0.55)] bg-sky-200 anim-float-slow">
              <img
                src={GAME_ASSETS.explorerDuo}
                alt="Nhà thám hiểm và Robot Tin học"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <span className="absolute -bottom-1 -right-1 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-amber-900 shadow-lg">
              <Compass className="h-6 w-6 text-amber-950" />
            </span>
          </div>

          <h1
            className="font-display text-stroke-title text-3xl sm:text-5xl lg:text-6xl font-extrabold text-amber-50 leading-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Thám Hiểm <span className="text-yellow-300">Đảo Kho Báu</span>{' '}
            <span className="text-sky-200">Tin Học 5</span>
          </h1>
          <p className="mt-2.5 text-sm sm:text-lg font-semibold text-white/95 drop-shadow-[0_2px_6px_rgba(3,20,38,0.85)] max-w-2xl">
            Bốn hòn đảo · Bốn thử thách · Một kho báu tri thức
          </p>
        </div>

        {/* 4 Preview Mini Island Thumbnails */}
        <div className="grid grid-cols-4 gap-2.5 sm:gap-5 max-w-2xl w-full px-2">
          {[
            { img: GAME_ASSETS.islandQuiz, label: '01. Trắc nghiệm' },
            { img: GAME_ASSETS.islandBridge, label: '02. Đúng, sai' },
            { img: GAME_ASSETS.islandCave, label: '03. Nối ghép' },
            { img: GAME_ASSETS.islandTreasure, label: '04. Điền từ' },
          ].map((item, idx) => (
            <div
              key={item.label}
              className="flex flex-col items-center gap-1.5 anim-float-bob"
              style={{ animationDelay: `${idx * 0.55}s` }}
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl ring-2 ring-white/70 shadow-xl">
                <img
                  src={item.img}
                  alt={item.label}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="text-[11px] sm:text-xs font-bold text-white drop-shadow whitespace-nowrap">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {roomLabel && (
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-950/60 px-4 py-1.5 text-xs sm:text-sm font-bold text-emerald-100 backdrop-blur-sm shadow-lg">
            <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
            <span>Đã kết nối: {roomLabel} · Nhấn Học sinh để chơi ngay!</span>
          </div>
        )}

        {/* TWO PRIMARY ROLE BUTTONS: HỌC SINH & GIÁO VIÊN */}
        <div className="grid w-full max-w-2xl grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 pt-1">
          <button
            type="button"
            onClick={onSelectStudent}
            className="btn-gold-3d group flex items-center justify-center gap-3.5 rounded-3xl px-7 py-5 sm:py-6 text-left focus-visible:outline-2 focus-visible:outline-white"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-950/15 border border-amber-900/25 transition-transform group-hover:scale-110">
              <UserRound className="h-8 w-8 text-amber-950" />
            </span>
            <div>
              <span
                className="font-display block text-2xl sm:text-[26px] font-extrabold leading-none text-amber-950"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                HỌC SINH
              </span>
              <span className="mt-1 block text-xs sm:text-sm font-semibold text-amber-900/90">
                Nhập tên & lớp để khám phá
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onSelectTeacher}
            className="btn-ocean-3d group flex items-center justify-center gap-3.5 rounded-3xl px-7 py-5 sm:py-6 text-left focus-visible:outline-2 focus-visible:outline-white"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 border border-white/30 transition-transform group-hover:scale-110">
              <GraduationCap className="h-8 w-8 text-white" />
            </span>
            <div>
              <span
                className="font-display block text-2xl sm:text-[26px] font-extrabold leading-none text-white"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                GIÁO VIÊN
              </span>
              <span className="mt-1 block text-xs sm:text-sm font-medium text-sky-100">
                Xem điểm & quản lý câu hỏi
              </span>
            </div>
          </button>
        </div>
      </section>

      <footer className="text-center text-xs font-medium text-sky-100/85 drop-shadow">
        Trò chơi học tập Tin học 5 · Chinh phục 100 điểm kho báu tri thức
      </footer>
    </main>
  );
}
