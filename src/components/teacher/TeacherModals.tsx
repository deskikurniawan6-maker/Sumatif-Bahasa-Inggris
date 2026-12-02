import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileCode2,
  Link,
  Loader2,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { GAS_TEMPLATE_CODE, SCHOOL_CONFIG } from '../../config/schoolConfig';
import { DEFAULT_QUESTIONS, getCorrectAnswerLabel } from '../../data/questions';
import { examService } from '../../services/examService';
import { ExamResult, Question } from '../../types';
import { exportStudentResultPdf } from '../../utils/pdfExport';

interface GasSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenGasGuide: () => void;
  onDataSynced: () => void;
}

export function GasSettingsModal({
  isOpen,
  onClose,
  onOpenGasGuide,
  onDataSynced,
}: GasSettingsModalProps) {
  const [url, setUrl] = useState(() => examService.getGasUrl());
  const [savedNotice, setSavedNotice] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    examService.setGasUrl(url);
    setSavedNotice(true);
    onDataSynced();
    setTimeout(() => {
      setSavedNotice(false);
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Link className="w-5 h-5 text-blue-700" />
            <h3 className="text-base font-bold text-slate-900">
              Pengaturan URL Google Spreadsheet
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Web App URL Google Apps Script (berakhiran /exec)
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="w-full px-3.5 py-2.5 text-xs font-mono rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <p className="mt-1.5 text-xs text-slate-500">
              Kosongkan untuk kembali ke URL bawaan sekolah.
            </p>
          </div>

          {savedNotice && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <Check className="w-4 h-4" />
              <span>URL berhasil disimpan & disinkronkan.</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenGasGuide();
              }}
              className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
            >
              Lihat Kode & Panduan GAS
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Simpan URL</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

interface GasGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GasGuideModal({ isOpen, onClose }: GasGuideModalProps) {
  const [copied, setCopied] = useState(false);
  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(GAS_TEMPLATE_CODE);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col border border-slate-200 shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <FileCode2 className="w-5 h-5 text-blue-700" />
            <h3 className="text-base font-bold text-slate-900">
              Panduan & Kode Google Apps Script (Multi-Mapel)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-950 space-y-1">
            <p className="font-bold">Langkah Singkat Pemasangan:</p>
            <ol className="list-decimal pl-4 space-y-1 text-blue-900">
              <li>Buat Google Spreadsheet baru lalu buka menu Ekstensi → Apps Script.</li>
              <li>Salin dan tempel seluruh kode di bawah ini ke editor Apps Script.</li>
              <li>Klik Terapkan → Penerapan Baru → Aplikasi Web.</li>
              <li>
                Pastikan akses diatur ke <strong>Siapa saja (Anyone)</strong>, lalu salin URL{' '}
                <code>/exec</code> ke Pengaturan URL Spreadsheet.
              </li>
            </ol>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Kode Disalin!' : 'Salin Seluruh Kode GAS'}</span>
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 font-mono text-[11px] overflow-x-auto leading-relaxed">
            {GAS_TEMPLATE_CODE}
          </pre>
        </div>
      </div>
    </div>
  );
}

interface StudentDetailModalProps {
  result: ExamResult | null;
  questions: Question[];
  isOpen: boolean;
  onClose: () => void;
}

export function StudentDetailModal({
  result,
  questions,
  isOpen,
  onClose,
}: StudentDetailModalProps) {
  if (!isOpen || !result) return null;
  const isPassed = result.status === 'Lulus' || result.nilai >= SCHOOL_CONFIG.KKTP;
  const hasItemResponses = Boolean(
    result.itemResponses && Object.keys(result.itemResponses).length > 0
  );
  const wrongQuestions = hasItemResponses
    ? questions
        .map((q, idx) => ({
          noSoal: idx + 1,
          question: q,
          response: result.itemResponses?.[q.id],
        }))
        .filter((item) => !item.response || item.response.status !== 'benar')
    : [];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col border border-slate-200 shadow-2xl">
        <div className="flex items-center justify-between p-6 pb-3 border-b border-slate-100 shrink-0">
          <div>
            <h3 className="text-base font-bold text-slate-900">Detail Hasil Tes Siswa</h3>
            <p className="text-xs text-slate-500">{result.timestamp}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 pt-4 overflow-y-auto space-y-4">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 block">Nama Siswa</span>
              <span className="font-bold text-slate-900">{result.nama}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 block">Absen / Kelas</span>
              <span className="font-bold text-slate-900 tabular-nums">
                {result.noAbsen} / Kelas {result.kelas || SCHOOL_CONFIG.KELAS}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 block">Benar / Salah</span>
              <span className="font-bold text-slate-900 tabular-nums">
                {result.benar} Benar · {result.salah} Salah
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 block">Nilai Akhir</span>
              <span
                className={`font-black text-base tabular-nums ${
                  isPassed ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {result.nilai} ({result.status})
              </span>
            </div>
          </div>

          {result.durasiPengerjaan && (
            <p className="text-xs text-slate-600">
              Durasi Pengerjaan: <strong>{result.durasiPengerjaan}</strong>
            </p>
          )}

          {(result.submissionReason === 'time_up' || result.terminationNote) && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
              {result.terminationNote ||
                `Dikirim otomatis oleh sistem saat alokasi waktu ${SCHOOL_CONFIG.DURASI_MENIT} menit berakhir.`}
            </p>
          )}

          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-slate-900">
                Rincian Nomor Soal yang Salah
              </h4>
              {hasItemResponses && (
                <span className="text-xs font-bold tabular-nums text-rose-700">
                  {wrongQuestions.length} Soal Salah
                </span>
              )}
            </div>

            {!hasItemResponses ? (
              result.salah === 0 ? (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                  Semua soal dijawab benar (0 kesalahan).
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
                  Nomor butir soal yang salah belum tersedia karena data hasil tes ini dimuat dari
                  Google Spreadsheet tanpa riwayat jawaban per butir dari perangkat ini.
                </div>
              )
            ) : wrongQuestions.length === 0 ? (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                Semua soal dijawab benar! Tidak ada jawaban yang salah.
              </div>
            ) : (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {wrongQuestions.map(({ noSoal }) => (
                    <span
                      key={noSoal}
                      className="inline-flex items-center px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-bold text-xs tabular-nums"
                    >
                      No. {noSoal}
                    </span>
                  ))}
                </div>

                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  {wrongQuestions.map(({ noSoal, question, response }) => {
                    const correctKey = getCorrectAnswerLabel(question);
                    const correctOptText = question.options?.find(
                      (opt) => opt.id === question.correctAnswer
                    )?.text;
                    const studentAnswer =
                      response?.userAnswerText && response.userAnswerText !== '-'
                        ? response.userAnswerText
                        : 'Tidak dijawab';

                    return (
                      <div
                        key={question.id}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-rose-700 tabular-nums">
                            Soal No. {noSoal} · {question.topic}
                          </span>
                          {response?.status === 'sebagian' && (
                            <span className="text-[11px] font-semibold text-amber-700">
                              Sebagian Benar
                            </span>
                          )}
                        </div>
                        {question.imageUrl && (
                          <div className="p-1.5 rounded-lg bg-white border border-slate-200 flex justify-center">
                            <img
                              src={question.imageUrl}
                              alt={`Ilustrasi soal ${question.id}`}
                              className="max-h-28 w-auto rounded object-contain"
                            />
                          </div>
                        )}
                        <p className="text-slate-800 font-medium leading-snug whitespace-pre-line">
                          {question.text}
                        </p>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 pt-1 text-[11px]">
                          <span className="text-rose-700">
                            Jawaban Siswa: <strong>{studentAnswer}</strong>
                          </span>
                          <span className="text-emerald-700">
                            Kunci:{' '}
                            <strong>
                              {correctKey}
                              {correctOptText ? ` (${correctOptText})` : ''}
                            </strong>
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 p-6 pt-3 border-t border-slate-100 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => exportStudentResultPdf(result)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface DeleteSingleModalProps {
  target: ExamResult | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteSingleModal({
  target,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteSingleModalProps) {
  if (!target) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
            <Trash2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Hapus Data Nilai Siswa?</h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Anda akan menghapus hasil tes milik <strong>{target.nama}</strong> (Absen{' '}
              {target.noAbsen}, Nilai {target.nilai}) dari perangkat dan Google Spreadsheet.
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            {isDeleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{isDeleting ? 'Menghapus...' : 'Ya, Hapus'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface ClearAllModalProps {
  isOpen: boolean;
  totalCount: number;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ClearAllModal({
  isOpen,
  totalCount,
  isDeleting,
  onClose,
  onConfirm,
}: ClearAllModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Bersihkan Semua Data Nilai?</h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Tindakan ini akan menghapus seluruh {totalCount} data siswa pada tampilan saat ini
              serta di Google Spreadsheet (baris header tetap aman).
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            {isDeleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{isDeleting ? 'Membersihkan...' : 'Ya, Bersihkan Semua'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface EditQuestionModalProps {
  question: Question | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (q: Question) => void;
}

export function EditQuestionModal({
  question,
  isOpen,
  onClose,
  onSave,
}: EditQuestionModalProps) {
  const [text, setText] = useState(question?.text || '');
  const [topic, setTopic] = useState(question?.topic || '');
  const [options, setOptions] = useState(question?.options || []);
  const [correctAnswer, setCorrectAnswer] = useState(
    typeof question?.correctAnswer === 'string' ? question.correctAnswer : 'A'
  );
  const [explanation, setExplanation] = useState(question?.explanation || '');

  if (!isOpen || !question) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...question,
      topic: topic.trim() || question.topic,
      text: text.trim() || question.text,
      options,
      correctAnswer,
      explanation: explanation.trim() || question.explanation,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col border border-slate-200 shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">Edit Soal #{question.id}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Topik / Materi</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Pertanyaan</label>
            <textarea
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>

          {options.length > 0 && (
            <div className="space-y-2">
              <label className="block font-bold text-slate-700">Pilihan Jawaban & Kunci</label>
              {options.map((opt, idx) => (
                <div key={opt.id} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCorrectAnswer(opt.id)}
                    className={`w-8 h-8 rounded-lg font-bold shrink-0 cursor-pointer border ${
                      correctAnswer === opt.id
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-100 text-slate-700 border-slate-300'
                    }`}
                    title="Jadikan kunci jawaban"
                  >
                    {opt.id}
                  </button>
                  <input
                    type="text"
                    value={opt.text}
                    onChange={(e) =>
                      setOptions((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, text: e.target.value } : item))
                      )
                    }
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              ))}
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">Pembahasan</label>
            <textarea
              rows={3}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ResetQuestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ResetQuestionsModal({
  isOpen,
  onClose,
  onConfirm,
}: ResetQuestionsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
        <h3 className="text-base font-bold text-slate-900">Kembalikan Bank Soal Standar?</h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          Seluruh perubahan soal yang pernah Anda edit akan dikembalikan ke {DEFAULT_QUESTIONS.length}{' '}
          butir soal standar {SCHOOL_CONFIG.MATA_PELAJARAN} Kelas {SCHOOL_CONFIG.KELAS}.
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold cursor-pointer"
          >
            Ya, Reset Soal
          </button>
        </div>
      </div>
    </div>
  );
}
