import { useState } from 'react';
import { ExamResult } from './components/ExamResult';
import { ExamRunner } from './components/ExamRunner';
import { Header } from './components/Header';
import { IdentityForm } from './components/IdentityForm';
import { TeacherAuthModal } from './components/TeacherAuthModal';
import { TeacherPanel } from './components/TeacherPanel';
import { SCHOOL_CONFIG } from './config/schoolConfig';
import { DEFAULT_QUESTIONS } from './data/questions';
import { ExamResult as ExamResultType, Question, StudentIdentity } from './types';

const QUESTIONS_STORAGE_KEY = 'sd2_loloan_timur_questions_bahasa_inggris_v1';
const ALLOW_REVIEW_KEY = 'sd3_loloan_timur_allow_review';
const STRICT_MODE_KEY = 'sd3_strict_exam_mode';

export default function App() {
  const [stage, setStage] = useState<number>(1);
  const [prevStage, setPrevStage] = useState<number>(1);
  const [studentIdentity, setStudentIdentity] = useState<StudentIdentity | null>(null);
  const [examResult, setExamResult] = useState<ExamResultType | null>(null);

  const [questions, setQuestions] = useState<Question[]>(() => {
    try {
      const saved = localStorage.getItem(QUESTIONS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === DEFAULT_QUESTIONS.length) {
          return parsed;
        }
      }
    } catch {
      // fallback to defaults
    }
    return DEFAULT_QUESTIONS;
  });

  const [allowReview, setAllowReview] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ALLOW_REVIEW_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [strictSecurityMode, setStrictSecurityMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STRICT_MODE_KEY);
      if (saved !== null) return saved === 'true';
    } catch {
      // ignore
    }
    return true;
  });

  const [isTeacherAuthed, setIsTeacherAuthed] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  const handleOpenTeacherPanel = () => {
    if (isTeacherAuthed) {
      setPrevStage(stage);
      setStage(4);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setIsAuthModalOpen(true);
    }
  };

  const handleBackToStudentView = () => {
    setStage(prevStage === 4 ? 1 : prevStage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateQuestion = (updated: Question) => {
    setQuestions((prev) => {
      const next = prev.map((q) => (q.id === updated.id ? updated : q));
      try {
        localStorage.setItem(QUESTIONS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const handleResetDefaultQuestions = () => {
    setQuestions(DEFAULT_QUESTIONS);
    try {
      localStorage.setItem(QUESTIONS_STORAGE_KEY, JSON.stringify(DEFAULT_QUESTIONS));
    } catch {
      // ignore
    }
  };

  const handleToggleAllowReview = (val: boolean) => {
    setAllowReview(val);
    try {
      localStorage.setItem(ALLOW_REVIEW_KEY, String(val));
    } catch {
      // ignore
    }
  };

  const handleToggleStrictSecurityMode = (val: boolean) => {
    setStrictSecurityMode(val);
    try {
      localStorage.setItem(STRICT_MODE_KEY, String(val));
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-blue-700 selection:text-white">
      <Header
        currentStage={stage}
        onOpenTeacherPanel={handleOpenTeacherPanel}
        onBackToStudentView={handleBackToStudentView}
      />

      <main className="flex-1">
        {stage === 1 && (
          <IdentityForm
            totalQuestions={questions.length}
            initialIdentity={studentIdentity || undefined}
            strictSecurityMode={strictSecurityMode}
            onStartExam={(identity) => {
              setStudentIdentity(identity);
              setStage(2);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {stage === 2 && studentIdentity && (
          <ExamRunner
            student={studentIdentity}
            questions={questions}
            strictSecurityMode={strictSecurityMode}
            onFinishExam={(result) => {
              setExamResult(result);
              setStage(3);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {stage === 3 && examResult && (
          <ExamResult
            result={examResult}
            questions={questions}
            allowReview={allowReview}
            onRestart={() => {
              setExamResult(null);
              setStudentIdentity(null);
              setStage(1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {stage === 4 && (
          <TeacherPanel
            questions={questions}
            onUpdateQuestion={handleUpdateQuestion}
            onResetDefaultQuestions={handleResetDefaultQuestions}
            allowReview={allowReview}
            onToggleAllowReview={handleToggleAllowReview}
            strictSecurityMode={strictSecurityMode}
            onToggleStrictSecurityMode={handleToggleStrictSecurityMode}
          />
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 space-y-1">
          <p className="font-semibold text-slate-700">
            {SCHOOL_CONFIG.SEKOLAH} · Guru Kelas VI: {SCHOOL_CONFIG.GURU}
          </p>
          <p>
            Mata Pelajaran: {SCHOOL_CONFIG.MATA_PELAJARAN} ({SCHOOL_CONFIG.MATERI}) · Kelas{' '}
            {SCHOOL_CONFIG.KELAS} · KKTP: {SCHOOL_CONFIG.KKTP}
          </p>
        </div>
      </footer>

      <TeacherAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={() => {
          setIsTeacherAuthed(true);
          setIsAuthModalOpen(false);
          setPrevStage(stage);
          setStage(4);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
