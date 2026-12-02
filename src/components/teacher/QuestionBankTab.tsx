import { useState } from 'react';
import { Download, PenLine, RotateCcw } from 'lucide-react';
import { SCHOOL_CONFIG } from '../../config/schoolConfig';
import { getCorrectAnswerLabel } from '../../data/questions';
import { Question } from '../../types';
import { exportExamPaperPdf } from '../../utils/pdfExport';

interface QuestionBankTabProps {
  questions: Question[];
  onEditQuestion: (q: Question) => void;
  onRequestResetQuestions: () => void;
}

export function QuestionBankTab({
  questions,
  onEditQuestion,
  onRequestResetQuestions,
}: QuestionBankTabProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleDownloadPaper = async () => {
    setIsExporting(true);
    try {
      await exportExamPaperPdf(questions);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 tabular-nums">
            Struktur & Bank Soal {SCHOOL_CONFIG.MATA_PELAJARAN} ({questions.length} Butir)
          </h3>
          <p className="text-xs text-slate-500">
            {questions.length} Soal Pilihan Ganda (Lingkup Materi: {SCHOOL_CONFIG.MATERI})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRequestResetQuestions}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl border border-slate-300 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Soal Standar</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPaper}
            disabled={isExporting}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExporting ? 'Menyiapkan PDF...' : 'Unduh Naskah Soal (PDF)'}</span>
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {questions.map((q, idx) => (
          <div
            key={q.id}
            className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-slate-700">
                <span className="font-extrabold text-blue-700 tabular-nums">Soal #{idx + 1}</span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="font-semibold">{q.topic}</span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-500">{q.difficulty}</span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono font-bold text-emerald-700">
                  Kunci: {getCorrectAnswerLabel(q)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onEditQuestion(q)}
                className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold text-blue-700 bg-white hover:bg-blue-50 border border-blue-200 rounded-lg transition-colors cursor-pointer"
              >
                <PenLine className="w-3.5 h-3.5" />
                <span>Edit Soal</span>
              </button>
            </div>

            {q.imageSvg && (
              <div
                className="p-2 rounded-lg bg-white border border-slate-200 flex justify-center overflow-x-auto"
                dangerouslySetInnerHTML={{ __html: q.imageSvg }}
              />
            )}

            {q.imageUrl && (
              <div className="p-2 rounded-lg bg-white border border-slate-200 flex justify-center">
                <img
                  src={q.imageUrl}
                  alt={`Ilustrasi soal ${q.id}`}
                  className="max-h-44 w-auto rounded-md object-contain"
                />
              </div>
            )}

            <p className="text-sm text-slate-900 font-medium whitespace-pre-line">{q.text}</p>

            {q.options && q.options.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-slate-700">
                {q.options.map((opt) => {
                  const isKey =
                    q.correctAnswer === opt.id ||
                    (Array.isArray(q.correctAnswer) && q.correctAnswer.includes(opt.id));
                  return (
                    <div
                      key={opt.id}
                      className={`px-3 py-1.5 rounded-lg border ${
                        isKey
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-semibold'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <span className="font-bold mr-1.5">{opt.id}.</span>
                      <span>{opt.text}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="p-3 rounded-lg bg-blue-50/70 border border-blue-100 text-slate-700">
              <span className="font-bold text-blue-900 block mb-0.5">Pembahasan:</span>
              <p className="whitespace-pre-line">{q.explanation}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
