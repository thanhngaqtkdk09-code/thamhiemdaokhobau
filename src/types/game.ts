export type ViewMode =
  | 'HOME'
  | 'MAP'
  | 'STAGE_1'
  | 'STAGE_2'
  | 'STAGE_3'
  | 'STAGE_4'
  | 'VICTORY'
  | 'TEACHER';

export type UserRole = 'student' | 'teacher' | null;

export type StageId = 1 | 2 | 3 | 4;

export type CharacterMood =
  | 'idle'
  | 'wave'
  | 'point'
  | 'happy'
  | 'sad'
  | 'jump'
  | 'celebrate';

export interface McqQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface ShuffledMcqQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TrueFalseQuestion {
  id: string;
  statement: string;
  answer: boolean;
  explanation: string;
}

export interface MatchPair {
  id: string;
  round: 1 | 2;
  left: string;
  right: string;
}

export interface FillBlankQuestion {
  id: string;
  sentenceBefore: string;
  sentenceAfter: string;
  answer: string;
  hint: string;
  explanation: string;
}

export interface QuestionBankData {
  mcq: McqQuestion[];
  trueFalse: TrueFalseQuestion[];
  matchPairs: MatchPair[];
  fillBlank: FillBlankQuestion[];
  fillBlankWords: string[];
}

export interface ReviewItem {
  stage: StageId;
  stageName: string;
  prompt: string;
  yourAnswer: string;
  correctAnswer: string;
  explanation: string;
}

export interface StudentProfile {
  name: string;
  className: string;
}

export interface StageScoreMap {
  stage1: number;
  stage2: number;
  stage3: number;
  stage4: number;
}

export interface GameProgress {
  profile: StudentProfile;
  completedStages: StageId[];
  scores: StageScoreMap;
  reviewItems: ReviewItem[];
  startedAt: number | null;
  finishedAt: number | null;
}

export interface StudentRecord {
  id: string;
  key: string;
  name: string;
  className: string;
  scores: StageScoreMap;
  totalScore: number;
  completedStageCount: number;
  attempts: number;
  stars: number;
  durationSeconds: number;
  completedAt: string;
  reviewItems: ReviewItem[];
}
