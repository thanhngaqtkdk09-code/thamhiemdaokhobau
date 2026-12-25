/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import {
  clearAllCloudStudentRecords,
  deleteCloudStudentRecord,
  ensureTeacherRoom,
  fetchRoomInfo,
  getSavedRoomCode,
  loadCloudQuestionBank,
  readRoomCodeFromUrl,
  resetCloudQuestionBank,
  saveCloudQuestionBank,
  saveRoomCode,
  subscribeCloudStudentRecords,
  syncStudentRecordToCloud,
  updateRoomLabel,
  type TeacherRoomInfo,
} from './utils/cloudSync';
import {
  GameProgress,
  QuestionBankData,
  ReviewItem,
  StageId,
  StageScoreMap,
  StudentProfile,
  StudentRecord,
  UserRole,
  ViewMode,
} from './types/game';
import { STAGE_META } from './data/questionBank';
import {
  clearAllRecords,
  clearProgress,
  DEFAULT_PROGRESS,
  deleteRecordById,
  loadMuted,
  loadProgress,
  loadQuestionBank,
  loadRecords,
  resetQuestionBank,
  saveMuted,
  saveProgress,
  saveQuestionBank,
  upsertBestStudentRecord,
} from './utils/storage';
import { soundFX } from './utils/audio';
import { GAME_ASSETS } from './components/Assets';
import { HomeScreen } from './components/HomeScreen';
import { HeaderBar } from './components/HeaderBar';
import { AdventureMap } from './components/AdventureMap';
import { Stage1Quiz } from './components/Stage1Quiz';
import { Stage2TrueFalse } from './components/Stage2TrueFalse';
import { Stage3Matching } from './components/Stage3Matching';
import { Stage4FillBlank } from './components/Stage4FillBlank';
import { VictoryScreen } from './components/VictoryScreen';
import { TeacherDashboard } from './components/TeacherDashboard';
import { StudentModal } from './components/StudentModal';

const STAGE_KEY: Record<StageId, keyof StageScoreMap> = {
  1: 'stage1',
  2: 'stage2',
  3: 'stage3',
  4: 'stage4',
};

export default function App() {
  const [role, setRole] = useState<UserRole>(null);
  const [view, setView] = useState<ViewMode>('HOME');
  const [progress, setProgress] = useState<GameProgress>(() => loadProgress());
  const [records, setRecords] = useState<StudentRecord[]>(() => loadRecords());
  const [questionBank, setQuestionBank] = useState<QuestionBankData>(() => loadQuestionBank());
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [rewardToast, setRewardToast] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [teacherRoom, setTeacherRoom] = useState<TeacherRoomInfo | null>(null);
  const [roomLoading, setRoomLoading] = useState(false);
  const [studentRoomCode, setStudentRoomCode] = useState<string>(
    () => readRoomCodeFromUrl() || getSavedRoomCode()
  );
  const [studentRoomLabel, setStudentRoomLabel] = useState<string | null>(null);
  const [cloudError, setCloudError] = useState<string | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    saveMuted(muted);
    if (muted) {
      soundFX.stopVoice();
    }
  }, [muted]);

  // Monitor Firebase Auth state and auto-create/load this teacher's personal room
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (user) {
        setRoomLoading(true);
        setCloudError(null);
        try {
          const room = await ensureTeacherRoom(user.uid, user.displayName, user.email);
          setTeacherRoom(room);
          const bank = await loadCloudQuestionBank(room.roomId);
          if (bank) {
            setQuestionBank(bank);
            saveQuestionBank(bank);
          }
        } catch (err) {
          console.error('Could not load teacher room:', err);
          setTeacherRoom(null);
          setCloudError('Chưa khởi tạo được phòng riêng. Vui lòng thử đăng nhập lại.');
        } finally {
          setRoomLoading(false);
        }
      } else {
        setTeacherRoom(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Verify URL ?room=CODE (or saved room code) and load that teacher's custom question bank for students
  useEffect(() => {
    if (!studentRoomCode) {
      setStudentRoomLabel(null);
      return;
    }
    let active = true;
    saveRoomCode(studentRoomCode);
    void fetchRoomInfo(studentRoomCode).then(async (info) => {
      if (!active) return;
      if (info) {
        setStudentRoomLabel(info.label);
        const cloudBank = await loadCloudQuestionBank(info.roomId);
        if (active && cloudBank) {
          setQuestionBank(cloudBank);
          saveQuestionBank(cloudBank);
        }
      } else {
        setStudentRoomLabel(null);
      }
    });
    return () => {
      active = false;
    };
  }, [studentRoomCode]);

  // Live real-time listener strictly on THIS teacher's private room
  useEffect(() => {
    if (view !== 'TEACHER' || !authReady || !teacherRoom) return;
    setCloudError(null);
    const unsubscribe = subscribeCloudStudentRecords(
      teacherRoom.roomId,
      (cloudRecords) => {
        setRecords(cloudRecords);
      },
      (err) => {
        setCloudError('Không thể tải dữ liệu đám mây lúc này. Vui lòng kiểm tra kết nối mạng.');
        console.error('Cloud records listener error:', err);
      }
    );
    return unsubscribe;
  }, [view, authReady, teacherRoom]);

  const totalScore =
    Math.round(
      (progress.scores.stage1 +
        progress.scores.stage2 +
        progress.scores.stage3 +
        progress.scores.stage4) *
        10
    ) / 10;

  const durationSeconds = (() => {
    if (!progress.startedAt) return 0;
    const end = progress.finishedAt ?? Date.now();
    return Math.max(1, Math.round((end - progress.startedAt) / 1000));
  })();

  const triggerToast = (msg: string) => {
    setRewardToast(msg);
    window.setTimeout(() => setRewardToast(null), 3200);
  };

  /* Sync student's current score immediately to local cache AND their teacher's cloud room (keeping highest score only) */
  const syncStudentToTeacher = (
    nextProfile: StudentProfile,
    nextScores: StageScoreMap,
    nextCompleted: StageId[],
    nextReviews: ReviewItem[],
    startedAt: number | null,
    isNewAttempt = false,
    roomOverride?: string
  ) => {
    if (!nextProfile.name.trim() || !nextProfile.className.trim()) return;
    const start = startedAt ?? Date.now();
    const elapsed = Math.max(1, Math.round((Date.now() - start) / 1000));
    const payload = {
      name: nextProfile.name,
      className: nextProfile.className,
      scores: nextScores,
      completedStageCount: nextCompleted.length,
      durationSeconds: elapsed,
      reviewItems: nextReviews,
      isNewAttempt,
    };
    const updated = upsertBestStudentRecord(payload);
    setRecords(updated);

    const targetRoom = roomOverride !== undefined ? roomOverride : studentRoomCode;
    if (targetRoom) {
      void syncStudentRecordToCloud(targetRoom, payload).catch((err) => {
        console.error('Could not sync score to teacher room:', err);
      });
    }
  };

  const handleSelectStudentRole = () => {
    soundFX.click(muted);
    setShowProfileModal(true);
  };

  const handleSelectTeacherRole = () => {
    soundFX.click(muted);
    setRole('teacher');
    setRecords(loadRecords());
    setView('TEACHER');
  };

  const handleLogout = () => {
    soundFX.click(muted);
    setRole(null);
    setShowProfileModal(false);
    setView('HOME');
  };

  const handleSaveProfile = async (
    profile: StudentProfile,
    roomCode: string
  ): Promise<string | null> => {
    let verifiedRoom = '';
    if (roomCode) {
      const info = await fetchRoomInfo(roomCode);
      if (!info) {
        return `Không tìm thấy phòng có mã "${roomCode}". Em hãy kiểm tra lại mã phòng của giáo viên nhé!`;
      }
      verifiedRoom = info.roomId;
      setStudentRoomCode(info.roomId);
      setStudentRoomLabel(info.label);
      saveRoomCode(info.roomId);
      const roomBank = await loadCloudQuestionBank(info.roomId);
      if (roomBank) {
        setQuestionBank(roomBank);
        saveQuestionBank(roomBank);
      }
    } else {
      setStudentRoomCode('');
      setStudentRoomLabel(null);
      saveRoomCode('');
    }

    soundFX.click(muted);
    const sameStudent =
      profile.name.trim().toLowerCase() === progress.profile.name.trim().toLowerCase() &&
      profile.className.trim().toLowerCase() === progress.profile.className.trim().toLowerCase();

    const nextProgress: GameProgress = sameStudent
      ? {
          ...progress,
          profile,
          startedAt: progress.startedAt ?? Date.now(),
        }
      : {
          ...DEFAULT_PROGRESS,
          profile,
          startedAt: Date.now(),
        };

    setProgress(nextProgress);
    setRole('student');
    setShowProfileModal(false);
    setView('MAP');

    syncStudentToTeacher(
      nextProgress.profile,
      nextProgress.scores,
      nextProgress.completedStages,
      nextProgress.reviewItems,
      nextProgress.startedAt,
      !sameStudent,
      verifiedRoom
    );
    return null;
  };

  const openStage = (stageId: StageId) => {
    soundFX.click(muted);
    setProgress((prev) => ({
      ...prev,
      startedAt: prev.startedAt ?? Date.now(),
    }));
    setView(`STAGE_${stageId}` as ViewMode);
  };

  const handleStartPrimary = () => {
    const nextStage: StageId =
      ([1, 2, 3, 4] as StageId[]).find((id) => !progress.completedStages.includes(id)) ?? 1;
    openStage(nextStage);
  };

  /* Live mid-stage score sync to Teacher Dashboard on every answered question! */
  const handleLiveScoreChange = (stageId: StageId, stageScore: number, stageReviews: ReviewItem[]) => {
    setProgress((prev) => {
      const scoreKey = STAGE_KEY[stageId];
      const bestStageScore = Math.max(prev.scores[scoreKey], stageScore);
      const nextScores: StageScoreMap = {
        ...prev.scores,
        [scoreKey]: stageScore,
      };
      const bestScoresForTeacher: StageScoreMap = {
        ...prev.scores,
        [scoreKey]: bestStageScore,
      };
      const filteredOld = prev.reviewItems.filter((item) => item.stage !== stageId);
      const nextReviews = [...filteredOld, ...stageReviews];

      syncStudentToTeacher(
        prev.profile,
        bestScoresForTeacher,
        prev.completedStages,
        nextReviews,
        prev.startedAt,
        false
      );

      return {
        ...prev,
        scores: nextScores,
        reviewItems: nextReviews,
      };
    });
  };

  const handleStageComplete = (stageId: StageId, stageScore: number, stageReviews: ReviewItem[]) => {
    const nextCompletedPreview: StageId[] = progress.completedStages.includes(stageId)
      ? progress.completedStages
      : ([...progress.completedStages, stageId].sort((a, b) => a - b) as StageId[]);
    const willCompleteAll = nextCompletedPreview.length === 4;

    setProgress((prev) => {
      const scoreKey = STAGE_KEY[stageId];
      const nextScores: StageScoreMap = {
        ...prev.scores,
        [scoreKey]: stageScore,
      };
      const nextCompleted: StageId[] = prev.completedStages.includes(stageId)
        ? prev.completedStages
        : ([...prev.completedStages, stageId].sort((a, b) => a - b) as StageId[]);
      const filteredOld = prev.reviewItems.filter((item) => item.stage !== stageId);
      const nextReviews = [...filteredOld, ...stageReviews];
      const allDone = nextCompleted.length === 4;
      const finishedAt = allDone ? Date.now() : prev.finishedAt;

      syncStudentToTeacher(
        prev.profile,
        nextScores,
        nextCompleted,
        nextReviews,
        prev.startedAt,
        false
      );

      return {
        ...prev,
        scores: nextScores,
        completedStages: nextCompleted,
        reviewItems: nextReviews,
        finishedAt,
      };
    });

    if (willCompleteAll) {
      soundFX.victory(muted);
      setView('VICTORY');
      triggerToast('Chúc mừng bạn đã chinh phục được đảo kho báu!');
    } else {
      soundFX.islandComplete(STAGE_META[stageId].title, muted);
      setView('MAP');
      triggerToast(
        `Chúc mừng bạn hoàn thành nhiệm vụ của đảo ${STAGE_META[stageId].title}! Mời bạn sang đảo tiếp theo!`
      );
    }
  };

  const handleResetAdventure = () => {
    soundFX.click(muted);
    const nextProgress: GameProgress = {
      ...DEFAULT_PROGRESS,
      profile: progress.profile,
      startedAt: Date.now(),
    };
    setProgress(nextProgress);
    clearProgress();
    // Increment attempt counter in Teacher Dashboard while keeping highest score!
    syncStudentToTeacher(
      nextProgress.profile,
      nextProgress.scores,
      nextProgress.completedStages,
      nextProgress.reviewItems,
      nextProgress.startedAt,
      true
    );
    setView('MAP');
  };

  const handleTeacherSignIn = async () => {
    soundFX.click(muted);
    setCloudError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (!msg.includes('popup-closed-by-user')) {
        setCloudError('Đăng nhập Google không thành công. Vui lòng thử lại.');
      }
    }
  };

  const handleTeacherSignOut = async () => {
    soundFX.click(muted);
    setCloudError(null);
    try {
      await signOut(auth);
      setTeacherRoom(null);
      setRecords(loadRecords());
    } catch {
      // Ignore sign out errors
    }
  };

  const handleRenameRoom = (label: string) => {
    if (!teacherRoom) return;
    setTeacherRoom({ ...teacherRoom, label });
    void updateRoomLabel(teacherRoom.roomId, label)
      .then(() => {
        triggerToast('Đã cập nhật tên phòng lớp học!');
      })
      .catch(() => {
        setCloudError('Chưa lưu được tên phòng. Vui lòng thử lại.');
      });
  };

  const handleUpdateBank = (next: QuestionBankData) => {
    setQuestionBank(next);
    saveQuestionBank(next);
    if (teacherRoom) {
      void saveCloudQuestionBank(teacherRoom.roomId, next)
        .then(() => {
          triggerToast('Đã lưu và đồng bộ bộ câu hỏi riêng cho lớp của bạn!');
        })
        .catch(() => {
          setCloudError('Chưa lưu được bộ câu hỏi lên đám mây. Vui lòng thử lại.');
        });
    } else {
      triggerToast('Đã lưu cập nhật ngân hàng câu hỏi!');
    }
  };

  const handleResetBank = () => {
    const def = resetQuestionBank();
    setQuestionBank(def);
    if (teacherRoom) {
      void resetCloudQuestionBank(teacherRoom.roomId)
        .then(() => {
          triggerToast('Đã khôi phục bộ câu hỏi Tin học 5 mặc định cho lớp bạn!');
        })
        .catch(() => {
          setCloudError('Chưa khôi phục được bộ câu hỏi trên đám mây.');
        });
    } else {
      triggerToast('Đã khôi phục bộ câu hỏi Tin học 5 mặc định!');
    }
  };

  const handleDeleteRecord = (id: string) => {
    soundFX.click(muted);
    if (teacherRoom) {
      void deleteCloudStudentRecord(teacherRoom.roomId, id).catch(() => {
        setCloudError('Không thể xóa bản ghi trên đám mây. Vui lòng thử lại.');
      });
    } else {
      setRecords(deleteRecordById(id));
    }
  };

  const handleClearAll = () => {
    soundFX.click(muted);
    if (teacherRoom) {
      const ids = records.map((r) => r.id);
      void clearAllCloudStudentRecords(teacherRoom.roomId, ids).catch(() => {
        setCloudError('Không thể xóa toàn bộ danh sách trên đám mây.');
      });
    } else {
      clearAllRecords();
      setRecords([]);
    }
  };

  const showOceanBackdrop = view === 'HOME' || view === 'MAP' || view === 'TEACHER';

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-[#0b567e]">
      {/* Panoramic 3D Cartoon Ocean World Backdrop */}
      {showOceanBackdrop && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <img
            src={GAME_ASSETS.oceanBackdrop}
            alt=""
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_58%,rgba(14,165,233,0.12)_0%,rgba(6,78,128,0.28)_72%,rgba(3,37,65,0.52)_100%)]" />
          <div className="absolute -top-10 -left-16 h-48 w-96 rounded-full bg-white/25 blur-3xl anim-cloud-drift" />
          <div
            className="absolute -top-8 -right-12 h-44 w-80 rounded-full bg-amber-50/25 blur-3xl anim-cloud-drift"
            style={{ animationDelay: '-9s' }}
          />
        </div>
      )}

      {/* HOME: Role Selection Gate (Học sinh / Giáo viên) */}
      {view === 'HOME' && (
        <HomeScreen
          muted={muted}
          roomLabel={studentRoomLabel}
          onToggleMute={() => setMuted((m) => !m)}
          onSelectStudent={handleSelectStudentRole}
          onSelectTeacher={handleSelectTeacherRole}
        />
      )}

      {/* Top Header with Logout when inside Student or Teacher workspace */}
      {view !== 'HOME' && (
        <HeaderBar
          role={role}
          profile={progress.profile}
          totalScore={totalScore}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
          onOpenProfile={() => {
            soundFX.click(muted);
            setShowProfileModal(true);
          }}
          onLogout={handleLogout}
          onGoHomeMap={() => {
            soundFX.click(muted);
            setView('MAP');
          }}
        />
      )}

      {rewardToast && (
        <div
          role="status"
          className="fixed left-1/2 top-20 z-50 -translate-x-1/2 btn-gold-3d rounded-2xl px-5 py-2.5 text-xs sm:text-sm font-extrabold shadow-2xl anim-pop-in flex items-center gap-2 whitespace-nowrap pointer-events-none"
        >
          <Sparkles className="h-4 w-4 text-amber-900 shrink-0" />
          <span>{rewardToast}</span>
        </div>
      )}

      {view === 'MAP' && (
        <AdventureMap
          completedStages={progress.completedStages}
          scores={progress.scores}
          onEnterStage={openStage}
          onStartPrimary={handleStartPrimary}
          onOpenVictory={() => {
            soundFX.victory(muted);
            setView('VICTORY');
          }}
          onResetAdventure={handleResetAdventure}
          onLockedAttempt={() => soundFX.locked(muted)}
        />
      )}

      {view === 'STAGE_1' && (
        <Stage1Quiz
          bank={questionBank.mcq}
          muted={muted}
          onScoreChange={(s, rev) => handleLiveScoreChange(1, s, rev)}
          onComplete={(s, rev) => handleStageComplete(1, s, rev)}
          onBack={() => {
            soundFX.click(muted);
            setView('MAP');
          }}
        />
      )}

      {view === 'STAGE_2' && (
        <Stage2TrueFalse
          bank={questionBank.trueFalse}
          muted={muted}
          onScoreChange={(s, rev) => handleLiveScoreChange(2, s, rev)}
          onComplete={(s, rev) => handleStageComplete(2, s, rev)}
          onBack={() => {
            soundFX.click(muted);
            setView('MAP');
          }}
        />
      )}

      {view === 'STAGE_3' && (
        <Stage3Matching
          pairs={questionBank.matchPairs}
          muted={muted}
          onScoreChange={(s, rev) => handleLiveScoreChange(3, s, rev)}
          onComplete={(s, rev) => handleStageComplete(3, s, rev)}
          onBack={() => {
            soundFX.click(muted);
            setView('MAP');
          }}
        />
      )}

      {view === 'STAGE_4' && (
        <Stage4FillBlank
          questions={questionBank.fillBlank}
          words={questionBank.fillBlankWords}
          muted={muted}
          onScoreChange={(s, rev) => handleLiveScoreChange(4, s, rev)}
          onComplete={(s, rev) => handleStageComplete(4, s, rev)}
          onBack={() => {
            soundFX.click(muted);
            setView('MAP');
          }}
        />
      )}

      {view === 'VICTORY' && (
        <VictoryScreen
          progress={progress}
          durationSeconds={durationSeconds}
          onPlayAgain={() => {
            handleResetAdventure();
            setView('STAGE_1');
          }}
          onBackToMap={() => {
            soundFX.click(muted);
            setView('MAP');
          }}
          onOpenTeacher={handleLogout}
        />
      )}

      {view === 'TEACHER' && (
        <TeacherDashboard
          records={records}
          questionBank={questionBank}
          authReady={authReady}
          authEmail={authUser?.email ?? null}
          teacherRoom={teacherRoom}
          roomLoading={roomLoading}
          cloudError={cloudError}
          onTeacherSignIn={() => void handleTeacherSignIn()}
          onTeacherSignOut={() => void handleTeacherSignOut()}
          onRenameRoom={handleRenameRoom}
          onUpdateBank={handleUpdateBank}
          onResetBank={handleResetBank}
          onDeleteRecord={handleDeleteRecord}
          onClearAll={handleClearAll}
        />
      )}

      {showProfileModal && (
        <StudentModal
          initialProfile={role === 'student' ? progress.profile : { name: '', className: '' }}
          initialRoomCode={studentRoomCode}
          initialRoomLabel={studentRoomLabel}
          onSave={handleSaveProfile}
          onClose={() => setShowProfileModal(false)}
        />
      )}
    </div>
  );
}
