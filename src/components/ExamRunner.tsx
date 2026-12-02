import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  HelpCircle,
  Loader2,
  Maximize2,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { SCHOOL_CONFIG } from '../config/schoolConfig';
import { getCorrectAnswerLabel } from '../data/questions';
import { examService, shuffleArray } from '../services/examService';
import { ExamResult, ItemResponse, Question, StudentIdentity, ViolationLog } from '../types';
import { exitFullscreen, isFullscreen, requestFullscreen } from '../utils/fullscreen';

interface ExamRunnerProps {
  student: StudentIdentity;
  questions: Question[];
  onFinishExam: (result: ExamResult) => void;
  strictSecurityMode?: boolean;
}

type AnswerValue = string | string[] | Record<string, 'Benar' | 'Salah'>;

function formatRemainingTime(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  return [hours, minutes, seconds].map((val) => String(val).padStart(2, '0')).join(':');
}

export function ExamRunner({
  student,
  questions,
  onFinishExam,
  strictSecurityMode = true,
}: ExamRunnerProps) {
  const randomizedQuestions = useMemo(() => {
    const letters = ['A', 'B', 'C', 'D'];
    return shuffleArray(questions).map((q) => {
      if ((q.type === 'pg' || q.type === 'pgk') && q.options && q.options.length > 0) {
        const shuffled = shuffleArray(q.options).map((opt, idx) => ({
          id: letters[idx] || opt.id,
          text: opt.text,
        }));
        return { ...q, shuffledOptions: shuffled };
      }
      return { ...q };
    });
  }, [questions]);

  const totalQuestions = randomizedQuestions.length;
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, AnswerValue>>({});
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showFullscreenPrompt, setShowFullscreenPrompt] = useState(false);
  const [violationsCount, setViolationsCount] = useState(0);
  const [, setViolationLogs] = useState<ViolationLog[]>([]);
  const [activeWarning, setActiveWarning] = useState<{ level: number; reason: string } | null>(null);
  const [autoSubmitReason, setAutoSubmitReason] = useState<'violation_limit' | 'time_up' | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(() => SCHOOL_CONFIG.DURASI_MENIT * 60);
  const isAutoSubmitting = autoSubmitReason !== null;

  const startTimeRef = useRef(Date.now());
  const endTimeRef = useRef(startTimeRef.current + SCHOOL_CONFIG.DURASI_MENIT * 60 * 1000);
  const isFinishedRef = useRef(false);
  const strictRef = useRef(strictSecurityMode);
  const hadFullscreenRef = useRef(false);
  const violationsCountRef = useRef(0);
  const violationLogsRef = useRef<ViolationLog[]>([]);
  const lastViolationTimeRef = useRef(0);

  strictRef.current = strictSecurityMode;

  const isQuestionAnswered = useCallback(
    (index: number) => {
      const q = randomizedQuestions[index];
      const ans = answers[index];
      if (!q || ans == null) return false;
      if (q.type === 'pg') return typeof ans === 'string' && ans.length > 0;
      if (q.type === 'pgk') return Array.isArray(ans) && ans.length > 0;
      if (q.type === 'pgk_kategori') {
        const len = q.statements?.length || 0;
        return typeof ans === 'object' && !Array.isArray(ans) && Object.keys(ans).length === len;
      }
      return false;
    },
    [answers, randomizedQuestions]
  );

  const answeredCount = useMemo(() => {
    let count = 0;
    for (let i = 0; i < totalQuestions; i++) {
      if (isQuestionAnswered(i)) count++;
    }
    return count;
  }, [totalQuestions, isQuestionAnswered]);

  const progressPercent = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;
  const allAnswered = answeredCount === totalQuestions;
  const currentQuestion = randomizedQuestions[currentIdx];

  const buildExamResult = useCallback(
    (
      reason: 'normal' | 'violation_limit' | 'time_up' = 'normal',
      finalViolations = violationsCountRef.current,
      finalLogs = violationLogsRef.current
    ): ExamResult => {
      let earnedScore = 0;
      const detailJawaban: Record<number, unknown> = {};
      const itemResponses: Record<number, ItemResponse> = {};

      randomizedQuestions.forEach((q, idx) => {
        const ans = answers[idx];
        detailJawaban[q.id] = ans;

        if (q.type === 'pg') {
          const correctOpt = q.options?.find((opt) => opt.id === q.correctAnswer);
          const isCorrect =
            typeof ans === 'string' &&
            (ans === q.correctAnswer || (correctOpt !== undefined && ans === correctOpt.text));
          if (isCorrect) earnedScore += 1;
          itemResponses[q.id] = {
            questionId: q.id,
            isCorrect,
            score: isCorrect ? 1 : 0,
            maxScore: 1,
            status: isCorrect ? 'benar' : 'salah',
            userAnswerText: typeof ans === 'string' ? ans : '-',
          };
        } else if (q.type === 'pgk') {
          const correctIds = Array.isArray(q.correctAnswer) ? q.correctAnswer : [];
          const correctTexts = (q.options || [])
            .filter((o) => correctIds.includes(o.id))
            .map((o) => o.text);
          const userArr = Array.isArray(ans) ? ans : [];
          const exactMatch =
            (correctIds.length === userArr.length && correctIds.every((id) => userArr.includes(id))) ||
            (correctTexts.length === userArr.length && correctTexts.every((t) => userArr.includes(t)));
          const partialMatches = userArr.filter(
            (val) => correctIds.includes(val) || correctTexts.includes(val)
          ).length;

          if (exactMatch) {
            earnedScore += 1;
            itemResponses[q.id] = {
              questionId: q.id,
              isCorrect: true,
              score: 1,
              maxScore: 1,
              status: 'benar',
              userAnswerText: userArr.join(', '),
            };
          } else if (partialMatches > 0) {
            earnedScore += 0.5;
            itemResponses[q.id] = {
              questionId: q.id,
              isCorrect: false,
              score: 0.5,
              maxScore: 1,
              status: 'sebagian',
              userAnswerText: userArr.join(', '),
            };
          } else {
            itemResponses[q.id] = {
              questionId: q.id,
              isCorrect: false,
              score: 0,
              maxScore: 1,
              status: 'salah',
              userAnswerText: userArr.length > 0 ? userArr.join(', ') : 'Kosong',
            };
          }
        } else if (q.type === 'pgk_kategori') {
          const statements = q.statements || [];
          const userMap =
            typeof ans === 'object' && ans && !Array.isArray(ans)
              ? (ans as Record<string, string>)
              : {};
          let matched = 0;
          statements.forEach((st) => {
            if (userMap[st.id] === st.correctAnswer) matched += 1;
          });
          if (matched === statements.length && statements.length > 0) {
            earnedScore += 1;
            itemResponses[q.id] = {
              questionId: q.id,
              isCorrect: true,
              score: 1,
              maxScore: 1,
              status: 'benar',
              userAnswerText: 'Semua Benar',
            };
          } else if (matched > 0) {
            const partial = Math.round((matched / statements.length) * 100) / 100;
            earnedScore += partial;
            itemResponses[q.id] = {
              questionId: q.id,
              isCorrect: false,
              score: partial,
              maxScore: 1,
              status: 'sebagian',
              userAnswerText: `${matched}/${statements.length} Benar`,
            };
          } else {
            itemResponses[q.id] = {
              questionId: q.id,
              isCorrect: false,
              score: 0,
              maxScore: 1,
              status: 'salah',
              userAnswerText: 'Salah Semua',
            };
          }
        } else {
          itemResponses[q.id] = {
            questionId: q.id,
            isCorrect: false,
            score: 0,
            maxScore: 1,
            status: 'salah',
            userAnswerText: getCorrectAnswerLabel(q),
          };
        }
      });

      const benar = Math.round(earnedScore * 10) / 10;
      const salah = Math.max(0, Math.round((totalQuestions - earnedScore) * 10) / 10);
      const nilai = totalQuestions > 0 ? Math.round((earnedScore / totalQuestions) * 100) : 0;
      const status: 'Lulus' | 'Belum Lulus' = nilai >= SCHOOL_CONFIG.KKTP ? 'Lulus' : 'Belum Lulus';

      const durationSec = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      const durasiPengerjaan = `${Math.floor(durationSec / 60)} menit ${durationSec % 60} detik`;
      const tglLahir = `${student.tglLahir.hari} ${student.tglLahir.bulan} ${student.tglLahir.tahun}`;
      const timestamp = new Date().toLocaleString('id-ID');

      return {
        id: `res-${Date.now()}`,
        timestamp,
        nama: student.nama,
        kelas: SCHOOL_CONFIG.KELAS,
        noAbsen: student.noAbsen,
        tglLahir,
        benar,
        salah,
        nilai,
        status,
        mataPelajaran: SCHOOL_CONFIG.MATA_PELAJARAN,
        durasiPengerjaan,
        detailJawaban,
        itemResponses,
        violationsCount: finalViolations,
        violationLogs: finalLogs,
        submissionReason: reason,
        terminationNote:
          reason === 'violation_limit'
            ? `Ujian dihentikan otomatis oleh sistem setelah tercatat ${finalViolations}x pelanggaran keluar tab atau layar penuh.`
            : reason === 'time_up'
              ? `Waktu pengerjaan ${SCHOOL_CONFIG.DURASI_MENIT} menit telah habis. Jawaban yang telah terisi dikunci dan dikirim secara otomatis.`
              : '',
      };
    },
    [answers, randomizedQuestions, student, totalQuestions]
  );

  const buildExamResultRef = useRef(buildExamResult);
  buildExamResultRef.current = buildExamResult;
  const onFinishExamRef = useRef(onFinishExam);
  onFinishExamRef.current = onFinishExam;

  useEffect(() => {
    const handleTimeExpiration = async () => {
      if (isFinishedRef.current) return;
      isFinishedRef.current = true;
      setSecondsLeft(0);
      setActiveWarning(null);
      setShowFullscreenPrompt(false);
      setShowSubmitConfirm(false);
      setAutoSubmitReason('time_up');
      const result = buildExamResultRef.current('time_up');
      try {
        await examService.submitExamResult(result);
      } catch {
        // Local save already succeeded
      }
      await exitFullscreen();
      onFinishExamRef.current(result);
    };

    const timer = window.setInterval(() => {
      if (isFinishedRef.current) {
        window.clearInterval(timer);
        return;
      }
      const remaining = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(timer);
        void handleTimeExpiration();
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const registerViolation = useCallback(
    async (reason: string) => {
      if (!strictRef.current || isFinishedRef.current) return;
      const now = Date.now();
      if (now - lastViolationTimeRef.current < 1200) return;
      lastViolationTimeRef.current = now;

      const nextCount = violationsCountRef.current + 1;
      violationsCountRef.current = nextCount;
      setViolationsCount(nextCount);

      const newLog: ViolationLog = {
        timestamp: new Date().toLocaleTimeString('id-ID'),
        reason,
      };
      const nextLogs = [...violationLogsRef.current, newLog];
      violationLogsRef.current = nextLogs;
      setViolationLogs(nextLogs);

      if (nextCount >= 3) {
        isFinishedRef.current = true;
        setActiveWarning(null);
        setShowFullscreenPrompt(false);
        setShowSubmitConfirm(false);
        setAutoSubmitReason('violation_limit');
        const result = buildExamResult('violation_limit', nextCount, nextLogs);
        try {
          await examService.submitExamResult(result);
        } catch {
          // Local save already succeeded
        }
        await exitFullscreen();
        onFinishExam(result);
      } else {
        setActiveWarning({ level: nextCount, reason });
      }
    },
    [buildExamResult, onFinishExam]
  );

  useEffect(() => {
    if (!strictSecurityMode) return;
    if (isFullscreen()) {
      hadFullscreenRef.current = true;
      setShowFullscreenPrompt(false);
    } else {
      setShowFullscreenPrompt(true);
    }

    const onVisibilityChange = () => {
      if (document.hidden && !isFinishedRef.current) {
        registerViolation('Berpindah tab atau meminimalkan jendela browser');
      }
    };
    const onWindowBlur = () => {
      if (!isFinishedRef.current) {
        registerViolation('Jendela ujian kehilangan fokus / berpindah aplikasi');
      }
    };
    const onFullscreenChange = () => {
      if (!isFullscreen() && hadFullscreenRef.current && !isFinishedRef.current) {
        setShowFullscreenPrompt(true);
        registerViolation('Keluar dari mode layar penuh');
      } else if (isFullscreen()) {
        hadFullscreenRef.current = true;
        setShowFullscreenPrompt(false);
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onWindowBlur);
    document.addEventListener('fullscreenchange', onFullscreenChange);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onWindowBlur);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, [strictSecurityMode, registerViolation]);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isFinishedRef.current) {
        e.preventDefault();
        e.returnValue = 'Ujian sedang berlangsung. Jika Anda keluar atau memuat ulang, data Anda dapat terganggu.';
        return e.returnValue;
      }
      return undefined;
    };

    const onContextMenu = (e: MouseEvent) => {
      if (strictRef.current) {
        e.preventDefault();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!strictRef.current) return;
      const lower = e.key.toLowerCase();
      if ((e.key === 'Escape' || e.key === 'Esc' || e.code === 'Escape') && hadFullscreenRef.current) {
        registerViolation('Keluar dari mode layar penuh (Menekan tombol Esc)');
        setShowFullscreenPrompt(true);
      }
      if (
        ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 'u', 'p', 's', 'r'].includes(lower)) ||
        e.key === 'F12' ||
        e.key === 'F5' ||
        e.key === 'F11' ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c'].includes(lower))
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    window.addEventListener('beforeunload', onBeforeUnload);
    window.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [registerViolation]);

  const handleSelectSingle = (value: string) => {
    setValidationError(null);
    setAnswers((prev) => ({ ...prev, [currentIdx]: value }));
  };

  const handleToggleMulti = (value: string) => {
    setValidationError(null);
    setAnswers((prev) => {
      const prevArr = Array.isArray(prev[currentIdx]) ? (prev[currentIdx] as string[]) : [];
      const nextArr = prevArr.includes(value)
        ? prevArr.filter((item) => item !== value)
        : [...prevArr, value];
      return { ...prev, [currentIdx]: nextArr };
    });
  };

  const handleSelectStatement = (statementId: string, choice: 'Benar' | 'Salah') => {
    setValidationError(null);
    setAnswers((prev) => {
      const currentObj =
        typeof prev[currentIdx] === 'object' && prev[currentIdx] !== null && !Array.isArray(prev[currentIdx])
          ? (prev[currentIdx] as Record<string, 'Benar' | 'Salah'>)
          : {};
      return { ...prev, [currentIdx]: { ...currentObj, [statementId]: choice } };
    });
  };

  const handleConfirmSubmit = async () => {
    if (!allAnswered) {
      setValidationError(
        `Masih ada ${totalQuestions - answeredCount} butir soal yang belum dijawab. Harap jawab seluruh soal terlebih dahulu.`
      );
      setShowSubmitConfirm(false);
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    isFinishedRef.current = true;
    const result = buildExamResult('normal');

    try {
      await examService.submitExamResult(result);
      await exitFullscreen();
      setIsSubmitting(false);
      setShowSubmitConfirm(false);
      onFinishExam(result);
    } catch (err) {
      isFinishedRef.current = false;
      setIsSubmitting(false);
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Gagal mengirim data ke server. Periksa koneksi internet atau konfigurasi Google Apps Script.'
      );
    }
  };

  const displayOptions = currentQuestion?.shuffledOptions || currentQuestion?.options || [];

  return (
    <div
      className="max-w-6xl mx-auto py-6 px-4 sm:px-6 select-none"
      onContextMenu={(e) => {
        if (strictSecurityMode) e.preventDefault();
      }}
    >
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-700">
              {SCHOOL_CONFIG.MATA_PELAJARAN} · Kelas {SCHOOL_CONFIG.KELAS}
            </p>
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
              {student.nama}{' '}
              <span className="font-normal text-slate-500 text-xs sm:text-sm tabular-nums">
                (Absen {student.noAbsen})
              </span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-semibold ${
                secondsLeft <= 300
                  ? 'bg-rose-50 border-rose-300 text-rose-800'
                  : 'bg-blue-50/70 border-blue-200 text-blue-900'
              }`}
              title={`Alokasi waktu pengerjaan ${SCHOOL_CONFIG.DURASI_MENIT} menit`}
            >
              <Clock
                className={`w-4 h-4 shrink-0 ${secondsLeft <= 300 ? 'text-rose-600' : 'text-blue-700'}`}
              />
              <span>Sisa Waktu:</span>
              <span className="font-mono font-extrabold text-sm tabular-nums">
                {formatRemainingTime(secondsLeft)}
              </span>
              {secondsLeft <= 300 && (
                <span className="text-[11px] font-bold text-rose-700 ml-1 whitespace-nowrap">
                  (Waktu Hampir Habis)
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-500">Terjawab:</span>
              <span className="font-extrabold text-slate-900 tabular-nums">
                {answeredCount} / {totalQuestions}
              </span>
              <span className="font-bold text-blue-700 tabular-nums">({progressPercent}%)</span>
            </div>

            {strictSecurityMode && (
              <div className="flex items-center gap-1.5 font-semibold">
                <ShieldAlert
                  className={`w-4 h-4 ${violationsCount > 0 ? 'text-rose-600' : 'text-emerald-600'}`}
                />
                <span
                  className={`tabular-nums ${violationsCount > 0 ? 'text-rose-700' : 'text-emerald-700'}`}
                >
                  Peringatan: {violationsCount}/3
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-3.5">
          <div
            className="h-full bg-blue-700 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {secondsLeft <= 300 && secondsLeft > 0 && !isAutoSubmitting && (
        <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-rose-600 shrink-0" />
          <span>
            <strong>Waktu Hampir Habis:</strong> Sisa waktu pengerjaan kurang dari 5 menit. Jawaban
            yang telah terisi akan otomatis dikunci dan dikirim saat waktu habis.
          </span>
        </div>
      )}

      {strictSecurityMode && showFullscreenPrompt && !activeWarning && !isAutoSubmitting && (
        <div className="mb-5 p-4 rounded-2xl bg-amber-50 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950">
          <div className="flex items-start gap-2.5">
            <Maximize2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Mode Layar Penuh Dianjurkan</span>
              <span>Klik tombol di samping agar lembar ujian tampil penuh dan bebas gangguan.</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => requestFullscreen()}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            Aktifkan Layar Penuh
          </button>
        </div>
      )}

      {validationError && (
        <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span className="font-semibold">{validationError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-extrabold text-blue-700 tabular-nums">
                Soal No. {currentIdx + 1} dari {totalQuestions}
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="font-semibold text-slate-600">{currentQuestion?.topic}</span>
            </div>
            <span className="text-xs font-medium text-slate-500">
              {currentQuestion?.elemen} · {currentQuestion?.levelKognitif}
            </span>
          </div>

          {currentQuestion?.imageSvg && (
            <div
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-center overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: currentQuestion.imageSvg }}
            />
          )}

          {currentQuestion?.imageUrl && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-center">
              <img
                src={currentQuestion.imageUrl}
                alt={`Ilustrasi soal ${currentQuestion.id}`}
                className="max-h-56 w-auto rounded-lg object-contain"
              />
            </div>
          )}

          <div className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed whitespace-pre-line">
            {currentQuestion?.text}
          </div>

          {currentQuestion?.type === 'pg' && (
            <div className="space-y-3">
              {displayOptions.map((opt) => {
                const selected = answers[currentIdx] === opt.text;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectSingle(opt.text)}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-3.5 cursor-pointer ${
                      selected
                        ? 'bg-blue-50 border-blue-700 ring-1 ring-blue-700 text-blue-950'
                        : 'bg-white border-slate-200 hover:border-blue-300 hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 ${
                        selected
                          ? 'bg-blue-700 text-white'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {opt.id}
                    </span>
                    <span className="text-sm sm:text-base font-medium">{opt.text}</span>
                  </button>
                );
              })}
            </div>
          )}

          {currentQuestion?.type === 'pgk' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500 font-medium">
                Pilih lebih dari satu jawaban yang benar:
              </p>
              {displayOptions.map((opt) => {
                const selectedArr = Array.isArray(answers[currentIdx])
                  ? (answers[currentIdx] as string[])
                  : [];
                const selected = selectedArr.includes(opt.text);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleToggleMulti(opt.text)}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-3.5 cursor-pointer ${
                      selected
                        ? 'bg-blue-50 border-blue-700 ring-1 ring-blue-700 text-blue-950'
                        : 'bg-white border-slate-200 hover:border-blue-300 hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 ${
                        selected
                          ? 'bg-blue-700 text-white'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {opt.id}
                    </span>
                    <span className="text-sm sm:text-base font-medium">{opt.text}</span>
                  </button>
                );
              })}
            </div>
          )}

          {currentQuestion?.type === 'pgk_kategori' && currentQuestion.statements && (
            <div className="space-y-3">
              {currentQuestion.statements.map((st, idx) => {
                const currentMap =
                  typeof answers[currentIdx] === 'object' &&
                  answers[currentIdx] !== null &&
                  !Array.isArray(answers[currentIdx])
                    ? (answers[currentIdx] as Record<string, 'Benar' | 'Salah'>)
                    : {};
                const selected = currentMap[st.id];
                return (
                  <div
                    key={st.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <p className="text-sm font-medium text-slate-800">
                      {idx + 1}. {st.text}
                    </p>
                    <div className="flex items-center gap-2 shrink-0">
                      {(['Benar', 'Salah'] as const).map((choice) => (
                        <button
                          key={choice}
                          type="button"
                          onClick={() => handleSelectStatement(st.id, choice)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                            selected === choice
                              ? choice === 'Benar'
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'bg-rose-600 border-rose-600 text-white'
                              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {choice}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              id="btn-prev-question"
              type="button"
              onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
              disabled={currentIdx === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Sebelumnya</span>
            </button>

            {currentIdx < totalQuestions - 1 ? (
              <button
                id="btn-next-question"
                type="button"
                onClick={() => setCurrentIdx((prev) => Math.min(totalQuestions - 1, prev + 1))}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors"
              >
                <span>Selanjutnya</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                id="btn-open-submit-modal"
                type="button"
                onClick={() => setShowSubmitConfirm(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>Selesai & Kirim Jawaban</span>
              </button>
            )}
          </div>
        </div>

        <aside className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">Navigasi Nomor Soal</h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {answeredCount}/{totalQuestions}
            </span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-5 gap-2">
            {randomizedQuestions.map((q, idx) => {
              const answered = isQuestionAnswered(idx);
              const isCurrent = idx === currentIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-10 rounded-xl font-bold text-xs tabular-nums transition-all cursor-pointer border ${
                    isCurrent
                      ? 'bg-blue-700 text-white border-blue-700 ring-2 ring-blue-200'
                      : answered
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-2 text-xs text-slate-600">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-300 inline-block" />
                Sudah Dijawab
              </span>
              <span className="font-bold tabular-nums">{answeredCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-slate-100 border border-slate-300 inline-block" />
                Belum Dijawab
              </span>
              <span className="font-bold tabular-nums">{totalQuestions - answeredCount}</span>
            </div>
          </div>

          <button
            id="btn-sidebar-submit"
            type="button"
            onClick={() => setShowSubmitConfirm(true)}
            className={`w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              allAnswered
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Kirim Jawaban Sekarang</span>
          </button>
        </aside>
      </div>

      {showSubmitConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Konfirmasi Pengiriman Tes</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {allAnswered
                    ? `Anda telah menjawab seluruh ${totalQuestions} butir soal. Pastikan kembali sebelum mengirim jawaban.`
                    : `Anda baru menjawab ${answeredCount} dari ${totalQuestions} soal. Masih ada ${totalQuestions - answeredCount} soal yang belum terjawab.`}
                </p>
              </div>
            </div>

            {submitError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {submitError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitConfirm(false)}
                disabled={isSubmitting}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Periksa Lagi
              </button>
              <button
                id="btn-confirm-submit"
                type="button"
                onClick={handleConfirmSubmit}
                disabled={isSubmitting || !allAnswered}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Mengirim...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Ya, Kirim Jawaban</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeWarning && !isAutoSubmitting && (
        <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-rose-300 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-rose-900">
                  Peringatan Pengawasan ({activeWarning.level}/3)
                </h3>
                <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                  Sistem mendeteksi aktivitas: <strong>{activeWarning.reason}</strong>.
                </p>
                <p className="text-xs text-rose-700 font-semibold mt-2">
                  Jika tercatat 3 kali pelanggaran, ujian akan dihentikan dan dikumpulkan otomatis.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                setActiveWarning(null);
                if (strictSecurityMode && !isFullscreen()) {
                  await requestFullscreen();
                }
              }}
              className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer transition-colors"
            >
              Saya Mengerti, Lanjutkan Ujian
            </button>
          </div>
        </div>
      )}

      {isAutoSubmitting && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center space-y-3">
            <Loader2
              className={`w-8 h-8 animate-spin mx-auto ${
                autoSubmitReason === 'time_up' ? 'text-amber-600' : 'text-rose-600'
              }`}
            />
            <p className="text-sm font-bold text-slate-900">
              {autoSubmitReason === 'time_up'
                ? `Waktu Pengerjaan ${SCHOOL_CONFIG.DURASI_MENIT} Menit Habis`
                : 'Batas Pelanggaran Tercapai'}
            </p>
            <p className="text-xs text-slate-600">
              Sedang mengunci dan mengirim jawaban ujian secara otomatis...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
