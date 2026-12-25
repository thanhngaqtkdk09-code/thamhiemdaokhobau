import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Download,
  Eye,
  Search,
  Star,
  Trash2,
  Users,
  Award,
  TrendingUp,
  X,
  Info,
  BookOpen,
  BarChart3,
  CloudCheck,
  LogIn,
  AlertCircle,
  Loader2,
  Copy,
  Check,
  Link2,
  Pencil,
  QrCode,
  Sparkles,
} from 'lucide-react';
import { QuestionBankData, StudentRecord } from '../types/game';
import { exportRecordsToCsv } from '../utils/storage';
import { formatDuration, formatScore } from '../data/questionBank';
import { buildTeacherShareUrl, type TeacherRoomInfo } from '../utils/cloudSync';
import { TeacherQuestionEditor } from './TeacherQuestionEditor';

interface TeacherDashboardProps {
  records: StudentRecord[];
  questionBank: QuestionBankData;
  authReady: boolean;
  authEmail: string | null;
  teacherRoom: TeacherRoomInfo | null;
  roomLoading: boolean;
  cloudError: string | null;
  onTeacherSignIn: () => void;
  onTeacherSignOut: () => void;
  onRenameRoom: (label: string) => void;
  onUpdateBank: (next: QuestionBankData) => void;
  onResetBank: () => void;
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
}

export function TeacherDashboard({
  records,
  questionBank,
  authReady,
  authEmail,
  teacherRoom,
  roomLoading,
  cloudError,
  onTeacherSignIn,
  onTeacherSignOut,
  onRenameRoom,
  onUpdateBank,
  onResetBank,
  onDeleteRecord,
  onClearAll,
}: TeacherDashboardProps) {
  const [activeTab, setActiveTab] = useState<'scores' | 'questions'>('scores');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [shortUrl, setShortUrl] = useState<string | null>(null);
  const [shortening, setShortening] = useState(false);
  const [shortenError, setShortenError] = useState<string | null>(null);
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState(false);
  const [labelDraft, setLabelDraft] = useState('');
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'date' | 'score' | 'name'>('score');
  const [inspecting, setInspecting] = useState<StudentRecord | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const shareUrl = teacherRoom ? buildTeacherShareUrl(teacherRoom.roomId) : '';
  const activeShareUrl = shortUrl || shareUrl;

  // Load cached short link for this teacher room + full URL
  useEffect(() => {
    if (!shareUrl || !teacherRoom) {
      setShortUrl(null);
      setShortenError(null);
      return;
    }
    try {
      const cacheKey = `treasure_tin5_shorturl_${teacherRoom.roomId}`;
      const raw = localStorage.getItem(cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { longUrl?: string; shortUrl?: string };
        if (parsed.longUrl === shareUrl && parsed.shortUrl) {
          setShortUrl(parsed.shortUrl);
          return;
        }
      }
    } catch {
      // Ignore cache read error
    }
    setShortUrl(null);
    setShortenError(null);
  }, [shareUrl, teacherRoom]);

  // Generate crisp QR code data URL whenever QR modal is opened
  useEffect(() => {
    if (!showQrModal || !activeShareUrl) return;
    let active = true;
    void QRCode.toDataURL(activeShareUrl, {
      width: 512,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl(null);
      });
    return () => {
      active = false;
    };
  }, [showQrModal, activeShareUrl]);

  const classes = useMemo(() => {
    const set = new Set<string>();
    records.forEach((r) => set.add(r.className));
    return Array.from(set).sort();
  }, [records]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = records.filter((r) => {
      const matchClass = classFilter === 'ALL' || r.className === classFilter;
      const matchSearch =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.className.toLowerCase().includes(q);
      return matchClass && matchSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'score') return b.totalScore - a.totalScore;
      if (sortBy === 'name') return a.name.localeCompare(b.name, 'vi');
      return new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime();
    });
  }, [classFilter, records, search, sortBy]);

  const stats = useMemo(() => {
    if (filtered.length === 0) {
      return { count: 0, avg: 0, max: 0, threeStars: 0 };
    }
    const sum = filtered.reduce((acc, r) => acc + r.totalScore, 0);
    const max = Math.max(...filtered.map((r) => r.totalScore));
    const threeStars = filtered.filter((r) => r.stars === 3).length;
    return {
      count: filtered.length,
      avg: Math.round((sum / filtered.length) * 10) / 10,
      max,
      threeStars,
    };
  }, [filtered]);

  if (!authReady || (authEmail && roomLoading)) {
    return (
      <main className="relative z-10 mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-12">
        <div className="parchment-panel w-full rounded-3xl p-8 text-center shadow-2xl space-y-3">
          <Loader2 className="h-8 w-8 animate-spin text-amber-700 mx-auto" />
          <p className="text-sm font-bold text-amber-950">
            {roomLoading ? 'Đang khởi tạo phòng lớp học riêng...' : 'Đang kết nối dữ liệu đám mây...'}
          </p>
        </div>
      </main>
    );
  }

  if (!authEmail) {
    return (
      <main className="relative z-10 mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-10">
        <div className="parchment-panel w-full rounded-3xl p-7 sm:p-8 text-center shadow-2xl space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-b from-sky-400 to-sky-700 border-2 border-white shadow-lg">
            <CloudCheck className="h-7 w-7 text-white" />
          </div>
          <h2
            className="font-display text-xl sm:text-2xl font-extrabold text-amber-950"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Đăng nhập Giáo viên
          </h2>
          <p className="text-sm font-medium text-amber-900/90 leading-relaxed">
            Bất kỳ giáo viên nào đăng nhập Google đều nhận ngay <strong>một mã phòng và link riêng</strong>. Học sinh chơi qua link của bạn <strong>không cần đăng nhập</strong>, điểm chỉ tổng hợp riêng về bảng điểm lớp bạn!
          </p>
          {cloudError && (
            <div className="flex items-center justify-center gap-2 rounded-xl bg-rose-100 border border-rose-400 px-3.5 py-2 text-xs font-semibold text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{cloudError}</span>
            </div>
          )}
          <button
            type="button"
            onClick={onTeacherSignIn}
            className="btn-gold-3d mx-auto flex items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm sm:text-base font-extrabold"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <LogIn className="h-5 w-5" />
            <span>Đăng nhập bằng Google</span>
          </button>
        </div>
      </main>
    );
  }

  if (!teacherRoom) {
    return (
      <main className="relative z-10 mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-10">
        <div className="parchment-panel w-full rounded-3xl p-7 text-center shadow-2xl space-y-4">
          <AlertCircle className="h-10 w-10 text-rose-600 mx-auto" />
          <p className="text-sm font-semibold text-amber-950">
            {cloudError || 'Chưa tải được thông tin phòng lớp học. Vui lòng thử lại.'}
          </p>
          <button
            type="button"
            onClick={onTeacherSignOut}
            className="btn-gold-3d rounded-xl px-5 py-2.5 text-sm font-extrabold"
          >
            Đăng nhập lại
          </button>
        </div>
      </main>
    );
  }

  const handleCopyLink = () => {
    void navigator.clipboard?.writeText(activeShareUrl).catch(() => {});
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleShortenLink = async () => {
    if (!shareUrl || !teacherRoom || shortening) return;
    setShortening(true);
    setShortenError(null);
    try {
      const res = await fetch('/api/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: shareUrl }),
      });
      const data = (await res.json()) as { shortUrl?: string; error?: string };
      if (!res.ok || !data.shortUrl) {
        setShortenError(data.error || 'Chưa thể rút gọn link lúc này.');
        return;
      }
      setShortUrl(data.shortUrl);
      try {
        localStorage.setItem(
          `treasure_tin5_shorturl_${teacherRoom.roomId}`,
          JSON.stringify({ longUrl: shareUrl, shortUrl: data.shortUrl })
        );
      } catch {
        // Ignore storage error
      }
      void navigator.clipboard?.writeText(data.shortUrl).catch(() => {});
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setShortenError('Không kết nối được dịch vụ rút gọn. Bạn có thể dùng Mã QR!');
    } finally {
      setShortening(false);
    }
  };

  const handleCopyCode = () => {
    void navigator.clipboard?.writeText(teacherRoom.roomId).catch(() => {});
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleSaveLabel = () => {
    const trimmed = labelDraft.trim();
    if (trimmed) {
      onRenameRoom(trimmed);
    }
    setEditingLabel(false);
  };

  return (
    <main className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 flex-col gap-4 px-3 sm:px-6 lg:px-8 py-4 pb-8">
      {/* Private Room Share Card */}
      <section className="parchment-panel rounded-3xl p-4 sm:p-5 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-700">
              <CloudCheck className="h-4 w-4 shrink-0" />
              <span>Phòng riêng đã kết nối · {authEmail}</span>
              <button
                type="button"
                onClick={onTeacherSignOut}
                className="underline text-amber-800 hover:text-amber-950 ml-1"
              >
                Đổi tài khoản
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {editingLabel ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={80}
                    value={labelDraft}
                    onChange={(e) => setLabelDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveLabel();
                    }}
                    className="rounded-lg border-2 border-amber-600 bg-white px-2.5 py-1 text-sm font-bold text-amber-950 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSaveLabel}
                    className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    Lưu
                  </button>
                </div>
              ) : (
                <>
                  <h2
                    className="font-display text-lg sm:text-xl font-extrabold text-amber-950"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {teacherRoom.label}
                  </h2>
                  <button
                    type="button"
                    title="Đổi tên phòng"
                    onClick={() => {
                      setLabelDraft(teacherRoom.label);
                      setEditingLabel(true);
                    }}
                    className="rounded-lg bg-amber-900/10 p-1.5 text-amber-900 hover:bg-amber-900/20"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-sky-700 px-3 py-1 text-xs font-extrabold tracking-widest text-white shadow">
                MÃ: {teacherRoom.roomId}
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="flex items-center gap-1 rounded-lg border border-sky-700/35 bg-white px-2.5 py-1 text-xs font-bold text-sky-900 hover:bg-sky-50"
              >
                {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedCode ? 'Đã sao chép' : 'Chép mã'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 lg:max-w-2xl w-full lg:w-auto">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="flex items-center gap-2 flex-1 rounded-xl border-2 border-amber-700/35 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-800 overflow-hidden">
                <Link2 className="h-4 w-4 text-sky-700 shrink-0" />
                <span className="truncate select-all">{activeShareUrl}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!shortUrl && (
                  <button
                    type="button"
                    disabled={shortening}
                    onClick={() => void handleShortenLink()}
                    className="btn-ocean-3d flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold whitespace-nowrap disabled:opacity-60"
                  >
                    {shortening ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    <span>{shortening ? 'Đang rút...' : 'Rút gọn'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowQrModal(true)}
                  title="Hiện mã QR cho học sinh quét"
                  className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-sky-700/35 bg-white px-3 py-2 text-xs font-extrabold text-sky-900 hover:bg-sky-50 whitespace-nowrap"
                >
                  <QrCode className="h-4 w-4" />
                  <span>Mã QR</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="btn-gold-3d flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-extrabold whitespace-nowrap"
                >
                  {copiedLink ? <Check className="h-4 w-4 text-emerald-900" /> : <Copy className="h-4 w-4" />}
                  <span>{copiedLink ? 'Đã chép!' : 'Sao chép link'}</span>
                </button>
              </div>
            </div>
            {shortenError && (
              <p className="text-[11px] font-semibold text-rose-700">{shortenError}</p>
            )}
            {shortUrl && (
              <p className="text-[11px] font-bold text-emerald-700">
                Đã rút gọn thành công! Gửi link ngắn này qua Zalo/tin nhắn là học sinh mở chơi luôn.
              </p>
            )}
          </div>
        </div>
      </section>

      {cloudError && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-100 border border-rose-400 px-4 py-2.5 text-xs font-semibold text-rose-900 shadow">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{cloudError}</span>
        </div>
      )}

      {/* Top Tabs & Primary Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 rounded-2xl bg-sky-950/60 border border-white/25 p-1.5 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setActiveTab('scores')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
              activeTab === 'scores'
                ? 'bg-amber-400 text-amber-950 shadow'
                : 'text-sky-100 hover:bg-white/10'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            <span>Tổng hợp điểm ({records.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('questions')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
              activeTab === 'questions'
                ? 'bg-amber-400 text-amber-950 shadow'
                : 'text-sky-100 hover:bg-white/10'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Thêm / Sửa câu hỏi</span>
          </button>
        </div>

        {activeTab === 'scores' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={() => exportRecordsToCsv(filtered)}
              className="btn-gold-3d flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-extrabold disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Download className="h-4 w-4" />
              <span>Xuất CSV ({filtered.length})</span>
            </button>

            {records.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="btn-coral-3d flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap"
              >
                <Trash2 className="h-4 w-4" />
                <span className="hidden sm:inline">Xóa tất cả</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Info Banner */}
      <p className="text-xs font-medium text-sky-50/95 flex items-center gap-1.5 drop-shadow">
        <Info className="h-3.5 w-3.5 shrink-0 text-amber-200" />
        Điểm học sinh được cập nhật tức thì ngay khi làm từng câu (không cần chờ hết 4 màn). Nếu học sinh chơi nhiều lần, hệ thống chỉ giữ lượt điểm cao nhất.
      </p>

      {activeTab === 'questions' ? (
        <TeacherQuestionEditor
          bank={questionBank}
          onUpdateBank={onUpdateBank}
          onResetBank={onResetBank}
        />
      ) : (
        <>
          {/* KPI Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: 'Tổng học sinh đã làm', value: String(stats.count), icon: Users, accent: 'text-sky-700 bg-sky-100' },
              { label: 'Điểm trung bình', value: `${formatScore(stats.avg)}/100`, icon: TrendingUp, accent: 'text-emerald-700 bg-emerald-100' },
              { label: 'Điểm cao nhất', value: `${formatScore(stats.max)}/100`, icon: Award, accent: 'text-amber-700 bg-amber-100' },
              { label: 'Học sinh đạt 3 sao', value: String(stats.threeStars), icon: Star, accent: 'text-yellow-700 bg-yellow-100' },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="rounded-2xl bg-white/95 border border-sky-200/80 p-4 shadow-lg flex items-center gap-3.5"
                >
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${kpi.accent}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500 truncate">{kpi.label}</p>
                    <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-slate-900">
                      {kpi.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Scores Table Card */}
          <div className="rounded-3xl bg-white/95 border border-sky-200/80 shadow-xl overflow-hidden flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 sm:px-6 py-4 bg-slate-50/80">
              <div className="relative flex-1 min-w-[200px] max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm theo tên học sinh hoặc lớp..."
                  className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Lọc theo lớp"
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 focus:border-sky-500 focus:outline-none"
                >
                  <option value="ALL">Tất cả lớp</option>
                  {classes.map((cls) => (
                    <option key={cls} value={cls}>
                      Lớp {cls}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Sắp xếp kết quả"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'date' | 'score' | 'name')}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 focus:border-sky-500 focus:outline-none"
                >
                  <option value="score">Điểm cao nhất</option>
                  <option value="date">Mới cập nhật</option>
                  <option value="name">Tên A–Z</option>
                </select>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-14 px-4 text-center">
                <Award className="h-12 w-12 text-slate-300 mb-3" />
                <p className="text-base font-bold text-slate-700">Chưa có học sinh nào làm bài</p>
                <p className="mt-1 text-sm text-slate-500 max-w-md">
                  Ngay khi học sinh đăng nhập và trả lời câu hỏi, điểm số sẽ tự động tổng hợp tại đây theo lượt điểm cao nhất của mỗi học sinh.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead className="bg-slate-100/90 text-xs font-bold text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Học sinh</th>
                      <th className="px-3 py-3">Lớp</th>
                      <th className="px-3 py-3 text-center">Tiến độ</th>
                      <th className="px-3 py-3 text-center">Lượt chơi</th>
                      <th className="px-3 py-3 text-right">C1 (40)</th>
                      <th className="px-3 py-3 text-right">C2 (20)</th>
                      <th className="px-3 py-3 text-right">C3 (20)</th>
                      <th className="px-3 py-3 text-right">C4 (20)</th>
                      <th className="px-3 py-3 text-right">Cao nhất</th>
                      <th className="px-3 py-3 text-center">Sao</th>
                      <th className="px-3 py-3 text-right">Thời gian</th>
                      <th className="px-4 py-3 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-800">
                    {filtered.map((r) => (
                      <tr key={r.id} className="hover:bg-sky-50/70 transition-colors">
                        <td className="px-4 py-3 font-semibold text-slate-900">{r.name}</td>
                        <td className="px-3 py-3 text-slate-600">{r.className}</td>
                        <td className="px-3 py-3 text-center font-mono tabular-nums text-xs font-bold text-sky-700">
                          {r.completedStageCount}/4
                        </td>
                        <td className="px-3 py-3 text-center font-mono tabular-nums text-xs text-slate-600">
                          {r.attempts || 1}
                        </td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums">{formatScore(r.scores.stage1)}</td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums">{formatScore(r.scores.stage2)}</td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums">{formatScore(r.scores.stage3)}</td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums">{formatScore(r.scores.stage4)}</td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums font-bold text-slate-950">
                          {formatScore(r.totalScore)}
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span className="inline-flex items-center gap-0.5 text-amber-500 font-bold tabular-nums">
                            {r.stars}
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-600">
                          {formatDuration(r.durationSeconds)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setInspecting(r)}
                              title="Xem chi tiết bài làm"
                              className="rounded-lg p-1.5 text-sky-700 hover:bg-sky-100 transition-colors"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteRecord(r.id)}
                              title="Xóa bản ghi này"
                              className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-100 transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Inspect Student Details Modal */}
      {inspecting && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl anim-pop-in space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-xl font-bold text-slate-900">{inspecting.name}</h3>
                <p className="text-sm text-slate-500">
                  Lớp {inspecting.className} · Tiến độ {inspecting.completedStageCount}/4 màn · Điểm cao nhất{' '}
                  <strong className="text-slate-900">{formatScore(inspecting.totalScore)}/100</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspecting(null)}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <h4 className="text-sm font-bold text-slate-800 mb-2">
                Các câu cần ôn tập ({inspecting.reviewItems.length})
              </h4>
              {inspecting.reviewItems.length === 0 ? (
                <p className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-800">
                  Chưa ghi nhận câu trả lời sai nào.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {inspecting.reviewItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-sm space-y-1"
                    >
                      <p className="font-semibold text-slate-900">
                        <span className="text-sky-700">[{item.stageName}]</span> {item.prompt}
                      </p>
                      <p className="text-xs sm:text-sm text-rose-700">
                        Đã chọn: <strong>{item.yourAnswer}</strong> · Đáp án đúng:{' '}
                        <strong className="text-emerald-700">{item.correctAnswer}</strong>
                      </p>
                      <p className="text-xs text-slate-600">{item.explanation}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirm Clear All Modal */}
      {confirmClear && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl anim-pop-in text-center space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Xóa toàn bộ kết quả?</h3>
            <p className="text-sm text-slate-600">
              Thao tác này sẽ xóa {records.length} học sinh đã tổng hợp. Hãy xuất file CSV trước nếu cần lưu trữ.
            </p>
            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white hover:bg-rose-700"
              >
                Xác nhận xóa
              </button>
            </div>
          </div>
        </div>
      )}
      {/* QR Code Share Modal */}
      {showQrModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl anim-pop-in text-center space-y-4">
            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              aria-label="Đóng"
              className="absolute right-4 top-4 rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">{teacherRoom.label}</h3>
              <p className="text-xs font-semibold text-sky-700 mt-0.5">
                Học sinh quét mã để vào chơi ngay · MÃ: {teacherRoom.roomId}
              </p>
            </div>
            <div className="mx-auto flex h-60 w-60 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white p-2 shadow-inner">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`Mã QR phòng ${teacherRoom.roomId}`}
                  className="h-full w-full object-contain"
                />
              ) : (
                <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
              )}
            </div>
            <p className="break-all rounded-xl bg-slate-100 px-3 py-2 text-[11px] font-semibold text-slate-700 select-all">
              {activeShareUrl}
            </p>
            <div className="flex items-center justify-center gap-2.5">
              {qrDataUrl && (
                <a
                  href={qrDataUrl}
                  download={`ma-qr-lop-${teacherRoom.roomId}.png`}
                  className="btn-gold-3d flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold"
                >
                  <Download className="h-4 w-4" />
                  <span>Tải ảnh QR</span>
                </a>
              )}
              <button
                type="button"
                onClick={handleCopyLink}
                className="btn-ocean-3d flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold"
              >
                {copiedLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copiedLink ? 'Đã chép!' : 'Chép link'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
