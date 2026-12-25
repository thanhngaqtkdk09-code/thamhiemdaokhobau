import { useState } from 'react';
import { Pencil, Plus, RotateCcw, Save, Trash2, X } from 'lucide-react';
import {
  FillBlankQuestion,
  MatchPair,
  McqQuestion,
  QuestionBankData,
  StageId,
  TrueFalseQuestion,
} from '../types/game';

interface TeacherQuestionEditorProps {
  bank: QuestionBankData;
  onUpdateBank: (next: QuestionBankData) => void;
  onResetBank: () => void;
}

export function TeacherQuestionEditor({
  bank,
  onUpdateBank,
  onResetBank,
}: TeacherQuestionEditorProps) {
  const [stageTab, setStageTab] = useState<StageId>(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Stage 1 MCQ form state
  const [mcqQ, setMcqQ] = useState('');
  const [mcqOpts, setMcqOpts] = useState<[string, string, string, string]>(['', '', '', '']);
  const [mcqExp, setMcqExp] = useState('');

  // Stage 2 True/False form state
  const [tfStatement, setTfStatement] = useState('');
  const [tfAnswer, setTfAnswer] = useState<boolean>(true);
  const [tfExp, setTfExp] = useState('');

  // Stage 3 Matching form state
  const [mpRound, setMpRound] = useState<1 | 2>(1);
  const [mpLeft, setMpLeft] = useState('');
  const [mpRight, setMpRight] = useState('');

  // Stage 4 Fill-blank form state
  const [fbBefore, setFbBefore] = useState('');
  const [fbAfter, setFbAfter] = useState('.');
  const [fbAnswer, setFbAnswer] = useState('');
  const [fbHint, setFbHint] = useState('');
  const [fbExp, setFbExp] = useState('');
  const [wordCardsText, setWordCardsText] = useState(bank.fillBlankWords.join(', '));

  const resetForms = () => {
    setEditingId(null);
    setMcqQ('');
    setMcqOpts(['', '', '', '']);
    setMcqExp('');
    setTfStatement('');
    setTfAnswer(true);
    setTfExp('');
    setMpRound(1);
    setMpLeft('');
    setMpRight('');
    setFbBefore('');
    setFbAfter('.');
    setFbAnswer('');
    setFbHint('');
    setFbExp('');
  };

  /* ---- Stage 1 Handlers ---- */
  const saveMcq = () => {
    if (!mcqQ.trim() || mcqOpts.some((o) => !o.trim())) return;
    const cleanedOpts = mcqOpts.map((o) => o.trim()) as [string, string, string, string];
    const nextItem: McqQuestion = {
      id: editingId || `mcq-custom-${Date.now()}`,
      question: mcqQ.trim(),
      options: cleanedOpts,
      correctIndex: 0,
      explanation: mcqExp.trim() || `Đáp án đúng là: ${cleanedOpts[0]}.`,
    };
    const nextList = editingId
      ? bank.mcq.map((q) => (q.id === editingId ? nextItem : q))
      : [nextItem, ...bank.mcq];
    onUpdateBank({ ...bank, mcq: nextList });
    resetForms();
  };

  const editMcq = (q: McqQuestion) => {
    setEditingId(q.id);
    setMcqQ(q.question);
    // Always place correct answer at index 0 for easy editing
    const correct = q.options[q.correctIndex] ?? q.options[0];
    const others = q.options.filter((_, idx) => idx !== q.correctIndex);
    setMcqOpts([correct, others[0] ?? '', others[1] ?? '', others[2] ?? '']);
    setMcqExp(q.explanation);
  };

  /* ---- Stage 2 Handlers ---- */
  const saveTf = () => {
    if (!tfStatement.trim()) return;
    const nextItem: TrueFalseQuestion = {
      id: editingId || `tf-custom-${Date.now()}`,
      statement: tfStatement.trim(),
      answer: tfAnswer,
      explanation: tfExp.trim() || (tfAnswer ? 'Đây là phát biểu đúng.' : 'Đây là phát biểu sai.'),
    };
    const nextList = editingId
      ? bank.trueFalse.map((q) => (q.id === editingId ? nextItem : q))
      : [nextItem, ...bank.trueFalse];
    onUpdateBank({ ...bank, trueFalse: nextList });
    resetForms();
  };

  const editTf = (q: TrueFalseQuestion) => {
    setEditingId(q.id);
    setTfStatement(q.statement);
    setTfAnswer(q.answer);
    setTfExp(q.explanation);
  };

  /* ---- Stage 3 Handlers ---- */
  const saveMatch = () => {
    if (!mpLeft.trim() || !mpRight.trim()) return;
    const nextItem: MatchPair = {
      id: editingId || `mp-custom-${Date.now()}`,
      round: mpRound,
      left: mpLeft.trim(),
      right: mpRight.trim(),
    };
    const nextList = editingId
      ? bank.matchPairs.map((p) => (p.id === editingId ? nextItem : p))
      : [...bank.matchPairs, nextItem];
    onUpdateBank({ ...bank, matchPairs: nextList });
    resetForms();
  };

  const editMatch = (p: MatchPair) => {
    setEditingId(p.id);
    setMpRound(p.round);
    setMpLeft(p.left);
    setMpRight(p.right);
  };

  /* ---- Stage 4 Handlers ---- */
  const saveFb = () => {
    if (!fbBefore.trim() || !fbAnswer.trim()) return;
    const ans = fbAnswer.trim();
    const nextItem: FillBlankQuestion = {
      id: editingId || `fb-custom-${Date.now()}`,
      sentenceBefore: fbBefore.trim(),
      sentenceAfter: fbAfter.trim() || '.',
      answer: ans,
      hint: fbHint.trim() || 'Đọc kỹ câu và chọn thẻ từ phù hợp.',
      explanation: fbExp.trim() || `Từ cần điền là: ${ans}.`,
    };
    const nextList = editingId
      ? bank.fillBlank.map((q) => (q.id === editingId ? nextItem : q))
      : [...bank.fillBlank, nextItem];

    const mergedWords = Array.from(new Set([...bank.fillBlankWords, ans]));
    setWordCardsText(mergedWords.join(', '));
    onUpdateBank({ ...bank, fillBlank: nextList, fillBlankWords: mergedWords });
    resetForms();
  };

  const editFb = (q: FillBlankQuestion) => {
    setEditingId(q.id);
    setFbBefore(q.sentenceBefore);
    setFbAfter(q.sentenceAfter);
    setFbAnswer(q.answer);
    setFbHint(q.hint);
    setFbExp(q.explanation);
  };

  const saveWordTray = () => {
    const parsed = Array.from(
      new Set(
        wordCardsText
          .split(',')
          .map((w) => w.trim())
          .filter(Boolean)
      )
    );
    if (parsed.length === 0) return;
    onUpdateBank({ ...bank, fillBlankWords: parsed });
  };

  return (
    <div className="rounded-3xl bg-white/95 border border-sky-200/80 shadow-xl overflow-hidden">
      {/* Stage Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 sm:px-6 py-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 1 as const, label: `Chặng 1 (${bank.mcq.length})` },
            { id: 2 as const, label: `Chặng 2 (${bank.trueFalse.length})` },
            { id: 3 as const, label: `Chặng 3 (${bank.matchPairs.length})` },
            { id: 4 as const, label: `Chặng 4 (${bank.fillBlank.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setStageTab(tab.id);
                resetForms();
              }}
              className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                stageTab === tab.id
                  ? 'bg-sky-600 text-white shadow'
                  : 'bg-white border border-slate-300 text-slate-700 hover:bg-sky-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Khôi phục đề gốc</span>
        </button>
      </div>

      <div className="p-4 sm:p-6 space-y-6">
        {/* -------- STAGE 1 MCQ EDITOR -------- */}
        {stageTab === 1 && (
          <>
            <div className="rounded-2xl bg-sky-50/70 border border-sky-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-sky-950">
                  {editingId ? 'Sửa câu hỏi trắc nghiệm' : 'Thêm câu hỏi trắc nghiệm mới'}
                </h3>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForms}
                    className="flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900"
                  >
                    <X className="h-3.5 w-3.5" /> Hủy sửa
                  </button>
                )}
              </div>
              <input
                type="text"
                value={mcqQ}
                onChange={(e) => setMcqQ(e.target.value)}
                placeholder="Nhập nội dung câu hỏi..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {mcqOpts.map((opt, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...mcqOpts] as [string, string, string, string];
                      next[idx] = e.target.value;
                      setMcqOpts(next);
                    }}
                    placeholder={
                      idx === 0 ? 'Đáp án ĐÚNG (đáp án đầu tiên)...' : `Phương án nhiễu ${idx}...`
                    }
                    className={`rounded-xl border px-3 py-2 text-sm text-slate-900 bg-white ${
                      idx === 0 ? 'border-emerald-500 ring-1 ring-emerald-200' : 'border-slate-300'
                    }`}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-2.5">
                <input
                  type="text"
                  value={mcqExp}
                  onChange={(e) => setMcqExp(e.target.value)}
                  placeholder="Giải thích ngắn (không bắt buộc)..."
                  className="flex-1 min-w-[220px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
                />
                <button
                  type="button"
                  onClick={saveMcq}
                  className="btn-ocean-3d flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold"
                >
                  {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  <span>{editingId ? 'Lưu chỉnh sửa' : 'Thêm câu hỏi'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
              {bank.mcq.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-200 bg-white p-3.5 flex items-start justify-between gap-3 hover:border-sky-300"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-sm font-bold text-slate-900">
                      {idx + 1}. {q.question}
                    </p>
                    <p className="text-xs text-slate-600">
                      <span className="font-bold text-emerald-700">
                        Đúng: {q.options[q.correctIndex]}
                      </span>{' '}
                      · Khác:{' '}
                      {q.options.filter((_, i) => i !== q.correctIndex).join(' / ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => editMcq(q)}
                      className="rounded-lg p-1.5 text-sky-700 hover:bg-sky-100"
                      title="Sửa câu hỏi"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (bank.mcq.length <= 1) return;
                        onUpdateBank({ ...bank, mcq: bank.mcq.filter((x) => x.id !== q.id) });
                      }}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-100"
                      title="Xóa câu hỏi"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* -------- STAGE 2 TRUE/FALSE EDITOR -------- */}
        {stageTab === 2 && (
          <>
            <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-emerald-950">
                  {editingId ? 'Sửa phát biểu Đúng / Sai' : 'Thêm phát biểu Đúng / Sai'}
                </h3>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForms}
                    className="flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900"
                  >
                    <X className="h-3.5 w-3.5" /> Hủy sửa
                  </button>
                )}
              </div>
              <input
                type="text"
                value={tfStatement}
                onChange={(e) => setTfStatement(e.target.value)}
                placeholder="Nhập nội dung phát biểu..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
              />
              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={tfAnswer ? 'true' : 'false'}
                  onChange={(e) => setTfAnswer(e.target.value === 'true')}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800"
                >
                  <option value="true">Đáp án: ĐÚNG (Đ)</option>
                  <option value="false">Đáp án: SAI (S)</option>
                </select>
                <input
                  type="text"
                  value={tfExp}
                  onChange={(e) => setTfExp(e.target.value)}
                  placeholder="Giải thích ngắn..."
                  className="flex-1 min-w-[200px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
                />
                <button
                  type="button"
                  onClick={saveTf}
                  className="btn-emerald-3d flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold"
                >
                  {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  <span>{editingId ? 'Lưu' : 'Thêm phát biểu'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
              {bank.trueFalse.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-200 bg-white p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">
                      {idx + 1}. {q.statement}
                    </p>
                    <p
                      className={`text-xs font-bold mt-0.5 ${
                        q.answer ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      Đáp án: {q.answer ? 'ĐÚNG (Đ)' : 'SAI (S)'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => editTf(q)}
                      className="rounded-lg p-1.5 text-sky-700 hover:bg-sky-100"
                      title="Sửa"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (bank.trueFalse.length <= 1) return;
                        onUpdateBank({
                          ...bank,
                          trueFalse: bank.trueFalse.filter((x) => x.id !== q.id),
                        });
                      }}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-100"
                      title="Xóa"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* -------- STAGE 3 MATCHING EDITOR -------- */}
        {stageTab === 3 && (
          <>
            <div className="rounded-2xl bg-cyan-50/70 border border-cyan-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-cyan-950">
                  {editingId ? 'Sửa cặp nối ghép' : 'Thêm cặp nối ghép mới'}
                </h3>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForms}
                    className="flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900"
                  >
                    <X className="h-3.5 w-3.5" /> Hủy sửa
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-[120px_1fr_1.4fr_auto] gap-2.5">
                <select
                  value={mpRound}
                  onChange={(e) => setMpRound(Number(e.target.value) as 1 | 2)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800"
                >
                  <option value={1}>Lượt 1</option>
                  <option value={2}>Lượt 2</option>
                </select>
                <input
                  type="text"
                  value={mpLeft}
                  onChange={(e) => setMpLeft(e.target.value)}
                  placeholder="Cột A (từ khóa)..."
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
                <input
                  type="text"
                  value={mpRight}
                  onChange={(e) => setMpRight(e.target.value)}
                  placeholder="Cột B (ý nghĩa đúng)..."
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
                <button
                  type="button"
                  onClick={saveMatch}
                  className="btn-ocean-3d flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold"
                >
                  {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  <span>{editingId ? 'Lưu' : 'Thêm'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
              {bank.matchPairs.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl border border-slate-200 bg-white p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="text-sm">
                    <span className="font-bold text-cyan-700 mr-2">[Lượt {p.round}]</span>
                    <span className="font-bold text-slate-900">{p.left}</span>
                    <span className="mx-2 text-slate-400">=</span>
                    <span className="text-slate-700">{p.right}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => editMatch(p)}
                      className="rounded-lg p-1.5 text-sky-700 hover:bg-sky-100"
                      title="Sửa"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (bank.matchPairs.length <= 2) return;
                        onUpdateBank({
                          ...bank,
                          matchPairs: bank.matchPairs.filter((x) => x.id !== p.id),
                        });
                      }}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-100"
                      title="Xóa"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* -------- STAGE 4 FILL-BLANK EDITOR -------- */}
        {stageTab === 4 && (
          <>
            <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-4 space-y-2">
              <label className="block text-xs font-bold text-amber-950">
                Danh sách thẻ từ gợi ý (ngăn cách bằng dấu phẩy)
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={wordCardsText}
                  onChange={(e) => setWordCardsText(e.target.value)}
                  className="flex-1 min-w-[240px] rounded-xl border border-amber-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
                <button
                  type="button"
                  onClick={saveWordTray}
                  className="btn-gold-3d rounded-xl px-4 py-2 text-xs font-bold"
                >
                  Lưu thẻ từ
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  {editingId ? 'Sửa câu điền từ' : 'Thêm câu điền từ mới'}
                </h3>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForms}
                    className="flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900"
                  >
                    <X className="h-3.5 w-3.5" /> Hủy sửa
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={fbBefore}
                  onChange={(e) => setFbBefore(e.target.value)}
                  placeholder="Vế trước chỗ trống..."
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
                <input
                  type="text"
                  value={fbAnswer}
                  onChange={(e) => setFbAnswer(e.target.value)}
                  placeholder="Từ đúng cần điền..."
                  className="rounded-xl border border-emerald-500 bg-white px-3 py-2 text-sm text-slate-900 ring-1 ring-emerald-200"
                />
                <input
                  type="text"
                  value={fbAfter}
                  onChange={(e) => setFbAfter(e.target.value)}
                  placeholder="Vế sau (vd: .)"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div className="flex flex-wrap gap-2.5">
                <input
                  type="text"
                  value={fbHint}
                  onChange={(e) => setFbHint(e.target.value)}
                  placeholder="Gợi ý ngắn..."
                  className="flex-1 min-w-[180px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
                <button
                  type="button"
                  onClick={saveFb}
                  className="btn-gold-3d flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold"
                >
                  {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  <span>{editingId ? 'Lưu câu' : 'Thêm câu'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5 max-h-[400px] overflow-y-auto pr-1">
              {bank.fillBlank.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-200 bg-white p-3.5 flex items-center justify-between gap-3"
                >
                  <p className="text-sm text-slate-800">
                    <span className="font-bold text-slate-900">{idx + 1}. </span>
                    {q.sentenceBefore}{' '}
                    <span className="font-bold text-emerald-700 underline decoration-2">
                      {q.answer}
                    </span>{' '}
                    {q.sentenceAfter}
                  </p>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => editFb(q)}
                      className="rounded-lg p-1.5 text-sky-700 hover:bg-sky-100"
                      title="Sửa"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (bank.fillBlank.length <= 1) return;
                        onUpdateBank({
                          ...bank,
                          fillBlank: bank.fillBlank.filter((x) => x.id !== q.id),
                        });
                      }}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-100"
                      title="Xóa"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Confirm Reset Default Questions Modal */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl anim-pop-in text-center space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Khôi phục bộ câu hỏi gốc?</h3>
            <p className="text-sm text-slate-600">
              Các câu hỏi bạn đã thêm hoặc chỉnh sửa sẽ được đưa về đúng bộ đề Tin học 5 mặc định ban đầu.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetBank();
                  setConfirmReset(false);
                  resetForms();
                }}
                className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-bold text-white hover:bg-amber-700"
              >
                Khôi phục
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
