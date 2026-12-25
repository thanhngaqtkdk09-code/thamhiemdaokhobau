import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { QuestionBankData, ReviewItem, StageScoreMap, StudentRecord } from '../types/game';
import { computeStars, DEFAULT_QUESTION_BANK } from '../data/questionBank';
import { makeStudentKey } from './storage';

const ROOM_STORAGE_KEY = 'treasure_tin5_room_code_v1';

export interface TeacherRoomInfo {
  roomId: string;
  label: string;
}

/** Normalize user-entered room code (uppercase A-Z0-9, max 12 chars) */
export function normalizeRoomCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
}

export function isValidRoomCode(code: string): boolean {
  return /^[A-Z0-9]{4,12}$/.test(code);
}

export function getSavedRoomCode(): string {
  try {
    const raw = localStorage.getItem(ROOM_STORAGE_KEY) || '';
    const norm = normalizeRoomCode(raw);
    return isValidRoomCode(norm) ? norm : '';
  } catch {
    return '';
  }
}

export function saveRoomCode(code: string): void {
  try {
    const norm = normalizeRoomCode(code);
    if (norm) {
      localStorage.setItem(ROOM_STORAGE_KEY, norm);
    } else {
      localStorage.removeItem(ROOM_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

/** Read ?room=CODE from the browser URL if a student opened a teacher's shareable link */
export function readRoomCodeFromUrl(): string {
  if (typeof window === 'undefined') return '';
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('room') || '';
    const norm = normalizeRoomCode(raw);
    return isValidRoomCode(norm) ? norm : '';
  } catch {
    return '';
  }
}

/** Deterministic Firestore-safe student doc ID (matches ^[a-zA-Z0-9_]+$, length 36 <= 128) */
export function makeStudentDocId(key: string): string {
  const seeds = [0x811c9dc5, 0x9e3779b9, 0x85ebca6b, 0xc2b2ae35];
  const hexParts = seeds.map((seed) => {
    let h = seed >>> 0;
    for (let i = 0; i < key.length; i++) {
      h ^= key.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, '0');
  });
  return `stu_${hexParts.join('')}`;
}

function generateRoomCandidate(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `TH${suffix}`;
}

function clampScore(val: number, max: number): number {
  const safe = Number.isFinite(val) ? val : 0;
  return Math.max(0, Math.min(max, Math.round(safe * 10) / 10));
}

function sanitizeReviewItems(items: ReviewItem[]): ReviewItem[] {
  return items.slice(0, 60).map((item) => ({
    stage: item.stage,
    stageName: String(item.stageName || '').slice(0, 80),
    prompt: String(item.prompt || '').slice(0, 320),
    yourAnswer: String(item.yourAnswer || '').slice(0, 220),
    correctAnswer: String(item.correctAnswer || '').slice(0, 220),
    explanation: String(item.explanation || '').slice(0, 320),
  }));
}

/** Build the shareable student URL pointing directly to this teacher's private room */
export function buildTeacherShareUrl(roomId: string): string {
  if (typeof window === 'undefined') return `/?room=${roomId}`;
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('room', roomId);
  return url.toString();
}

/** Fetch or atomically create a signed-in teacher's personal classroom room */
export async function ensureTeacherRoom(
  uid: string,
  displayName?: string | null,
  email?: string | null
): Promise<TeacherRoomInfo> {
  const profilePath = `teacherProfiles/${uid}`;
  let profileSnap;
  try {
    profileSnap = await getDoc(doc(db, 'teacherProfiles', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }

  if (profileSnap.exists()) {
    const existingRoomId = String(profileSnap.data().roomId || '');
    if (isValidRoomCode(existingRoomId)) {
      const roomSnap = await getDoc(doc(db, 'rooms', existingRoomId));
      const label = roomSnap.exists()
        ? String(roomSnap.data().label || `Phòng ${existingRoomId}`)
        : `Phòng ${existingRoomId}`;
      return { roomId: existingRoomId, label };
    }
  }

  // Pick a fresh unused room code
  let roomId = '';
  for (let attempt = 0; attempt < 6; attempt++) {
    const candidate = generateRoomCandidate();
    const check = await getDoc(doc(db, 'rooms', candidate));
    if (!check.exists()) {
      roomId = candidate;
      break;
    }
  }
  if (!roomId) {
    roomId = `TH${uid.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6)}`;
  }

  const labelSource = displayName?.trim() || email?.split('@')[0] || 'Giáo viên';
  const label = `Lớp ${labelSource}`.slice(0, 80);

  // Atomically create room + teacherProfile so rules' existsAfter/getAfter invariant passes
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'rooms', roomId), {
      roomId,
      ownerId: uid,
      label,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'teacherProfiles', uid), {
      uid,
      roomId,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `rooms/${roomId}`);
  }

  return { roomId, label };
}

/** Verify if a teacher room exists (used when a student opens a link or types a room code) */
export async function fetchRoomInfo(roomId: string): Promise<TeacherRoomInfo | null> {
  const norm = normalizeRoomCode(roomId);
  if (!isValidRoomCode(norm)) return null;
  try {
    const snap = await getDoc(doc(db, 'rooms', norm));
    if (!snap.exists()) return null;
    return {
      roomId: norm,
      label: String(snap.data().label || `Phòng ${norm}`),
    };
  } catch {
    return null;
  }
}

/** Rename a teacher's room label */
export async function updateRoomLabel(roomId: string, label: string): Promise<void> {
  const cleanLabel = label.trim().slice(0, 80);
  if (!isValidRoomCode(roomId) || !cleanLabel) return;
  try {
    await updateDoc(doc(db, 'rooms', roomId), {
      label: cleanLabel,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

/**
 * Sync student's best score immediately to their teacher's room in Cloud Firestore.
 * Keeps ONLY the highest totalScore for each normalized (name + className).
 */
export async function syncStudentRecordToCloud(
  roomId: string,
  payload: {
    name: string;
    className: string;
    scores: StageScoreMap;
    completedStageCount: number;
    durationSeconds: number;
    reviewItems: ReviewItem[];
    isNewAttempt?: boolean;
  }
): Promise<void> {
  const normRoom = normalizeRoomCode(roomId);
  if (!isValidRoomCode(normRoom)) return;

  const cleanName = payload.name.trim().slice(0, 80);
  const cleanClass = payload.className.trim().slice(0, 40);
  if (!cleanName || !cleanClass) return;

  const key = makeStudentKey(cleanName, cleanClass).slice(0, 120);
  const docId = makeStudentDocId(key);
  const path = `rooms/${normRoom}/studentRecords/${docId}`;
  const ref = doc(db, 'rooms', normRoom, 'studentRecords', docId);

  const safeScores: StageScoreMap = {
    stage1: clampScore(payload.scores.stage1, 40),
    stage2: clampScore(payload.scores.stage2, 20),
    stage3: clampScore(payload.scores.stage3, 20),
    stage4: clampScore(payload.scores.stage4, 20),
  };
  const totalScore =
    Math.round((safeScores.stage1 + safeScores.stage2 + safeScores.stage3 + safeScores.stage4) * 10) /
    10;
  const completedStageCount = Math.max(0, Math.min(4, Math.trunc(payload.completedStageCount)));
  const durationSeconds = Math.max(0, Math.min(86400, Math.round(payload.durationSeconds)));
  const stars = computeStars(totalScore);
  const reviewItems = sanitizeReviewItems(payload.reviewItems);

  let existingSnap;
  try {
    existingSnap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (!existingSnap.exists()) {
    try {
      await setDoc(ref, {
        id: docId,
        key,
        name: cleanName,
        className: cleanClass,
        scores: safeScores,
        totalScore,
        completedStageCount,
        attempts: 1,
        stars,
        durationSeconds,
        completedAt: new Date().toISOString(),
        reviewItems,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
    return;
  }

  const prev = existingSnap.data() as Partial<StudentRecord>;
  const prevTotal = Number(prev.totalScore ?? 0);
  const prevCompleted = Number(prev.completedStageCount ?? 0);
  const prevAttempts = Math.max(1, Math.trunc(Number(prev.attempts ?? 1)));

  const shouldReplaceScore =
    totalScore > prevTotal || (totalScore === prevTotal && completedStageCount > prevCompleted);
  const nextAttempts = Math.min(999, prevAttempts + (payload.isNewAttempt ? 1 : 0));

  if (!shouldReplaceScore && !payload.isNewAttempt) {
    return;
  }

  try {
    if (shouldReplaceScore) {
      await updateDoc(ref, {
        name: cleanName,
        className: cleanClass,
        scores: safeScores,
        totalScore,
        completedStageCount,
        attempts: nextAttempts,
        stars,
        durationSeconds,
        completedAt: new Date().toISOString(),
        reviewItems,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        attempts: nextAttempts,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/** Real-time listener strictly scoped to the signed-in teacher's room */
export function subscribeCloudStudentRecords(
  roomId: string,
  onData: (records: StudentRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = `rooms/${roomId}/studentRecords`;
  const q = query(collection(db, 'rooms', roomId, 'studentRecords'), limit(500));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: StudentRecord[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        list.push({
          id: docSnap.id,
          key: String(d.key ?? docSnap.id),
          name: String(d.name ?? ''),
          className: String(d.className ?? ''),
          scores: {
            stage1: Number(d.scores?.stage1 ?? 0),
            stage2: Number(d.scores?.stage2 ?? 0),
            stage3: Number(d.scores?.stage3 ?? 0),
            stage4: Number(d.scores?.stage4 ?? 0),
          },
          totalScore: Number(d.totalScore ?? 0),
          completedStageCount: Number(d.completedStageCount ?? 0),
          attempts: Number(d.attempts ?? 1),
          stars: Number(d.stars ?? 0),
          durationSeconds: Number(d.durationSeconds ?? 0),
          completedAt: String(d.completedAt ?? new Date().toISOString()),
          reviewItems: Array.isArray(d.reviewItems) ? (d.reviewItems as ReviewItem[]) : [],
        });
      });
      list.sort(
        (a, b) => b.totalScore - a.totalScore || b.completedStageCount - a.completedStageCount
      );
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function deleteCloudStudentRecord(roomId: string, id: string): Promise<void> {
  const path = `rooms/${roomId}/studentRecords/${id}`;
  try {
    await deleteDoc(doc(db, 'rooms', roomId, 'studentRecords', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearAllCloudStudentRecords(roomId: string, ids: string[]): Promise<void> {
  const chunkSize = 400;
  for (let i = 0; i < ids.length; i += chunkSize) {
    const batch = writeBatch(db);
    ids.slice(i, i + chunkSize).forEach((id) => {
      batch.delete(doc(db, 'rooms', roomId, 'studentRecords', id));
    });
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `rooms/${roomId}/studentRecords`);
    }
  }
}

/** Load a specific teacher room's custom question bank (falls back to null -> Tin học 5 defaults) */
export async function loadCloudQuestionBank(roomId: string): Promise<QuestionBankData | null> {
  const norm = normalizeRoomCode(roomId);
  if (!isValidRoomCode(norm)) return null;
  try {
    const snap = await getDoc(doc(db, 'rooms', norm, 'config', 'questionBank'));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      mcq: Array.isArray(d.mcq) && d.mcq.length > 0 ? d.mcq : DEFAULT_QUESTION_BANK.mcq,
      trueFalse:
        Array.isArray(d.trueFalse) && d.trueFalse.length > 0
          ? d.trueFalse
          : DEFAULT_QUESTION_BANK.trueFalse,
      matchPairs:
        Array.isArray(d.matchPairs) && d.matchPairs.length > 0
          ? d.matchPairs
          : DEFAULT_QUESTION_BANK.matchPairs,
      fillBlank:
        Array.isArray(d.fillBlank) && d.fillBlank.length > 0
          ? d.fillBlank
          : DEFAULT_QUESTION_BANK.fillBlank,
      fillBlankWords:
        Array.isArray(d.fillBlankWords) && d.fillBlankWords.length > 0
          ? d.fillBlankWords
          : DEFAULT_QUESTION_BANK.fillBlankWords,
    };
  } catch (error) {
    console.error('Could not load room question bank:', error);
    return null;
  }
}

export async function saveCloudQuestionBank(roomId: string, bank: QuestionBankData): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Cần đăng nhập Giáo viên để lưu bộ câu hỏi.');
  }
  const path = `rooms/${roomId}/config/questionBank`;
  try {
    await setDoc(doc(db, 'rooms', roomId, 'config', 'questionBank'), {
      mcq: bank.mcq.slice(0, 100),
      trueFalse: bank.trueFalse.slice(0, 100),
      matchPairs: bank.matchPairs.slice(0, 40),
      fillBlank: bank.fillBlank.slice(0, 100),
      fillBlankWords: bank.fillBlankWords.slice(0, 100),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resetCloudQuestionBank(roomId: string): Promise<void> {
  const path = `rooms/${roomId}/config/questionBank`;
  try {
    await deleteDoc(doc(db, 'rooms', roomId, 'config', 'questionBank'));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
