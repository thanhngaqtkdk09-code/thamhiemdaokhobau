import { useState, FormEvent } from 'react';
import { Compass, KeyRound, CheckCircle2, X } from 'lucide-react';
import { StudentProfile } from '../types/game';
import { isValidRoomCode, normalizeRoomCode } from '../utils/cloudSync';
import { GAME_ASSETS } from './Assets';

interface StudentModalProps {
  initialProfile: StudentProfile;
  initialRoomCode: string;
  initialRoomLabel: string | null;
  onSave: (profile: StudentProfile, roomCode: string) => Promise<string | null>;
  onClose: () => void;
}

export function StudentModal({
  initialProfile,
  initialRoomCode,
  initialRoomLabel,
  onSave,
  onClose,
}: StudentModalProps) {
  const [name, setName] = useState(initialProfile.name);
  const [className, setClassName] = useState(initialProfile.className);
  const [roomCode, setRoomCode] = useState(initialRoomCode);
  const [editingRoom, setEditingRoom] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanedName = name.trim();
    const cleanedClass = className.trim();
    const cleanedRoom = normalizeRoomCode(roomCode);

    if (!cleanedName) {
      setError('Em hãy tự nhập họ và tên của mình nhé!');
      return;
    }
    if (!cleanedClass) {
      setError('Em hãy tự nhập tên lớp (ví dụ: 5A, 5B, 5/1) nhé!');
      return;
    }
    if (cleanedRoom && !isValidRoomCode(cleanedRoom)) {
      setError('Mã phòng gồm 4–12 chữ cái hoặc chữ số (ví dụ: TH8K2P).');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const errMsg = await onSave({ name: cleanedName, className: cleanedClass }, cleanedRoom);
      if (errMsg) {
        setError(errMsg);
        setEditingRoom(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
    >
      <div className="parchment-panel relative w-full max-w-md rounded-3xl p-6 anim-pop-in">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-amber-900/15 text-amber-950 hover:bg-amber-900/25"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3.5 mb-5">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full ring-4 ring-amber-400 shadow-lg bg-sky-200">
            <img
              src={GAME_ASSETS.explorerDuo}
              alt="Nhà thám hiểm và Robot"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <h2
              id="student-modal-title"
              className="font-display text-2xl font-extrabold text-amber-950 leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Đăng Nhập Học Sinh
            </h2>
            <p className="text-xs sm:text-sm text-amber-900/85">
              Em hãy tự nhập họ tên và lớp để bắt đầu nhé!
            </p>
          </div>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label htmlFor="student-name-input" className="block text-sm font-bold text-amber-950 mb-1.5">
              Họ và tên học sinh
            </label>
            <input
              id="student-name-input"
              type="text"
              autoFocus
              maxLength={60}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Nhập họ và tên của em..."
              className="w-full rounded-xl border-2 border-amber-700/45 bg-white/95 px-4 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-300"
            />
          </div>

          <div>
            <label htmlFor="student-class-input" className="block text-sm font-bold text-amber-950 mb-1.5">
              Lớp
            </label>
            <input
              id="student-class-input"
              type="text"
              maxLength={20}
              value={className}
              onChange={(e) => {
                setClassName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Ví dụ: 5A, 5B, 5/1..."
              className="w-full rounded-xl border-2 border-amber-700/45 bg-white/95 px-4 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-300"
            />
          </div>

          {/* Room connection: auto-connected badge when opened via link, optional collapsed toggle otherwise */}
          {!editingRoom && roomCode ? (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-emerald-50/90 px-3.5 py-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <p className="text-xs font-bold text-emerald-900 truncate">
                  {initialRoomLabel && normalizeRoomCode(roomCode) === initialRoomCode
                    ? `Tự động gửi điểm về: ${initialRoomLabel}`
                    : `Đã gắn mã phòng: ${roomCode}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingRoom(true)}
                className="shrink-0 text-[11px] font-bold text-emerald-700 underline hover:text-emerald-900"
              >
                Đổi
              </button>
            </div>
          ) : !editingRoom ? (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setEditingRoom(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-800 hover:text-sky-950 underline underline-offset-2"
              >
                <KeyRound className="h-3.5 w-3.5" />
                Có mã phòng của giáo viên? (Không bắt buộc)
              </button>
            </div>
          ) : (
            <div>
              <label
                htmlFor="student-room-input"
                className="flex items-center justify-between text-sm font-bold text-amber-950 mb-1.5"
              >
                <span className="flex items-center gap-1.5">
                  <KeyRound className="h-3.5 w-3.5 text-sky-700" />
                  Mã phòng giáo viên (không bắt buộc)
                </span>
                <button
                  type="button"
                  onClick={() => setEditingRoom(false)}
                  className="text-[11px] font-semibold text-sky-700 underline"
                >
                  Ẩn
                </button>
              </label>
              <input
                id="student-room-input"
                type="text"
                maxLength={12}
                value={roomCode}
                onChange={(e) => {
                  setRoomCode(normalizeRoomCode(e.target.value));
                  if (error) setError('');
                }}
                placeholder="Bỏ trống để chơi ngay không cần mã"
                className="w-full rounded-xl border-2 border-sky-600/40 bg-white/95 px-4 py-2 text-sm font-bold tracking-wider uppercase text-sky-900 placeholder:font-normal placeholder:tracking-normal placeholder:normal-case placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-200"
              />
            </div>
          )}

          {error && (
            <p className="rounded-xl bg-rose-100 border border-rose-300 px-3 py-2 text-xs font-semibold text-rose-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-gold-3d w-full flex items-center justify-center gap-2 rounded-2xl py-3 text-base font-extrabold disabled:opacity-60"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <Compass className="h-5 w-5" />
            <span>{submitting ? 'Đang kiểm tra phòng...' : 'Vào Bản Đồ Phiêu Lưu'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
