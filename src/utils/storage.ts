import {
  GameProgress,
  QuestionBankData,
  ReviewItem,
  StageScoreMap,
  StudentRecord,
} from '../types/game';
import {
  computeStars,
  DEFAULT_QUESTION_BANK,
  formatDuration,
  formatScore,
} from '../data/questionBank';

const PROGRESS_KEY = 'treasure_tin5_progress_v1';
const RECORDS_KEY = 'treasure_tin5_records_v1';
const QUESTIONS_KEY = 'treasure_tin5_questions_v2';
const MUTED_KEY = 'treasure_tin4_muted_v2';

export const DEFAULT_PROGRESS: GameProgress = {
  profile: { name: '', className: '' },
  completedStages: [],
  scores: { stage1: 0, stage2: 0, stage3: 0, stage4: 0 },
  reviewItems: [],
  startedAt: null,
  finishedAt: null,
};

export function makeStudentKey(name: string, className: string): string {
  const n = name.trim().toLowerCase().replace(/\s+/g, ' ');
  const c = className.trim().toLowerCase().replace(/\s+/g, ' ');
  return `${n}::${c}`;
}

export function loadProgress(): GameProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<GameProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      profile: {
        name: parsed.profile?.name ?? '',
        className: parsed.profile?.className ?? '',
      },
      scores: {
        stage1: Number(parsed.scores?.stage1 ?? 0),
        stage2: Number(parsed.scores?.stage2 ?? 0),
        stage3: Number(parsed.scores?.stage3 ?? 0),
        stage4: Number(parsed.scores?.stage4 ?? 0),
      },
      completedStages: Array.isArray(parsed.completedStages) ? parsed.completedStages : [],
      reviewItems: Array.isArray(parsed.reviewItems) ? parsed.reviewItems : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: GameProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearProgress(): void {
  try {
    localStorage.removeItem(PROGRESS_KEY);
  } catch {
    // Ignore
  }
}

export function loadRecords(): StudentRecord[] {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeRecords(list: StudentRecord[]): void {
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(list));
  } catch {
    // Ignore
  }
}

/**
 * Cập nhật tức thì kết quả học sinh vào bảng giáo viên (không cần chờ hết cả 4 chặng).
 * Nếu học sinh đã có bản ghi (cùng Tên + Lớp), CHỈ giữ lượt có TỔNG ĐIỂM CAO NHẤT!
 */
export function upsertBestStudentRecord(payload: {
  name: string;
  className: string;
  scores: StageScoreMap;
  completedStageCount: number;
  durationSeconds: number;
  reviewItems: ReviewItem[];
  isNewAttempt?: boolean;
}): StudentRecord[] {
  const cleanName = payload.name.trim();
  const cleanClass = payload.className.trim();
  if (!cleanName) return loadRecords();

  const key = makeStudentKey(cleanName, cleanClass);
  const totalScore =
    Math.round(
      (payload.scores.stage1 +
        payload.scores.stage2 +
        payload.scores.stage3 +
        payload.scores.stage4) *
        10
    ) / 10;

  const existing = loadRecords();
  const foundIdx = existing.findIndex(
    (r) => (r.key || makeStudentKey(r.name, r.className)) === key
  );

  let next: StudentRecord[];
  if (foundIdx === -1) {
    const created: StudentRecord = {
      id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      key,
      name: cleanName,
      className: cleanClass,
      scores: { ...payload.scores },
      totalScore,
      completedStageCount: payload.completedStageCount,
      attempts: 1,
      stars: computeStars(totalScore),
      durationSeconds: payload.durationSeconds,
      completedAt: new Date().toISOString(),
      reviewItems: [...payload.reviewItems],
    };
    next = [created, ...existing].slice(0, 500);
  } else {
    const prev = existing[foundIdx];
    const shouldReplaceScore =
      totalScore > prev.totalScore ||
      (totalScore === prev.totalScore &&
        payload.completedStageCount >= prev.completedStageCount);

    const updated: StudentRecord = {
      ...prev,
      key,
      name: cleanName,
      className: cleanClass,
      attempts: (prev.attempts || 1) + (payload.isNewAttempt ? 1 : 0),
      ...(shouldReplaceScore
        ? {
            scores: { ...payload.scores },
            totalScore,
            completedStageCount: payload.completedStageCount,
            stars: computeStars(totalScore),
            durationSeconds: payload.durationSeconds,
            completedAt: new Date().toISOString(),
            reviewItems: [...payload.reviewItems],
          }
        : {}),
    };
    next = [...existing];
    next[foundIdx] = updated;
  }

  writeRecords(next);
  return next;
}

export function deleteRecordById(id: string): StudentRecord[] {
  const next = loadRecords().filter((r) => r.id !== id);
  writeRecords(next);
  return next;
}

export function clearAllRecords(): void {
  try {
    localStorage.removeItem(RECORDS_KEY);
  } catch {
    // Ignore
  }
}

/* ---------- Custom Question Bank Persistence (Teacher Edit/Add/Delete) ---------- */

export function loadQuestionBank(): QuestionBankData {
  try {
    const raw = localStorage.getItem(QUESTIONS_KEY);
    if (!raw) return DEFAULT_QUESTION_BANK;
    const parsed = JSON.parse(raw) as Partial<QuestionBankData>;
    return {
      mcq: Array.isArray(parsed.mcq) && parsed.mcq.length > 0 ? parsed.mcq : DEFAULT_QUESTION_BANK.mcq,
      trueFalse:
        Array.isArray(parsed.trueFalse) && parsed.trueFalse.length > 0
          ? parsed.trueFalse
          : DEFAULT_QUESTION_BANK.trueFalse,
      matchPairs:
        Array.isArray(parsed.matchPairs) && parsed.matchPairs.length > 0
          ? parsed.matchPairs
          : DEFAULT_QUESTION_BANK.matchPairs,
      fillBlank:
        Array.isArray(parsed.fillBlank) && parsed.fillBlank.length > 0
          ? parsed.fillBlank
          : DEFAULT_QUESTION_BANK.fillBlank,
      fillBlankWords:
        Array.isArray(parsed.fillBlankWords) && parsed.fillBlankWords.length > 0
          ? parsed.fillBlankWords
          : DEFAULT_QUESTION_BANK.fillBlankWords,
    };
  } catch {
    return DEFAULT_QUESTION_BANK;
  }
}

export function saveQuestionBank(bank: QuestionBankData): void {
  try {
    localStorage.setItem(QUESTIONS_KEY, JSON.stringify(bank));
  } catch {
    // Ignore
  }
}

export function resetQuestionBank(): QuestionBankData {
  try {
    localStorage.removeItem(QUESTIONS_KEY);
  } catch {
    // Ignore
  }
  return DEFAULT_QUESTION_BANK;
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTED_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTED_KEY, muted ? '1' : '0');
  } catch {
    // Ignore
  }
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportRecordsToCsv(records: StudentRecord[]): void {
  const headers = [
    'Họ và tên',
    'Lớp',
    'Tiến độ chặng',
    'Số lượt chơi',
    'Chặng 1 (40đ)',
    'Chặng 2 (20đ)',
    'Chặng 3 (20đ)',
    'Chặng 4 (20đ)',
    'Điểm cao nhất (100đ)',
    'Số sao',
    'Thời gian',
    'Số câu cần ôn',
    'Cập nhật lúc',
  ];

  const rows = records.map((r) => [
    r.name,
    r.className,
    `${r.completedStageCount}/4`,
    r.attempts || 1,
    formatScore(r.scores.stage1),
    formatScore(r.scores.stage2),
    formatScore(r.scores.stage3),
    formatScore(r.scores.stage4),
    formatScore(r.totalScore),
    r.stars,
    formatDuration(r.durationSeconds),
    r.reviewItems.length,
    new Date(r.completedAt).toLocaleString('vi-VN'),
  ]);

  const csvContent =
    '\uFEFF' +
    [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `ket-qua-dao-kho-bau-tin-hoc-5-${stamp}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
