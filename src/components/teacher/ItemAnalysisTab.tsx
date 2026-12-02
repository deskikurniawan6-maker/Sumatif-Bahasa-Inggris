import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Search,
} from 'lucide-react';
import { SCHOOL_CONFIG } from '../../config/schoolConfig';
import { getCorrectAnswerLabel } from '../../data/questions';
import { computeItemAnalysis, getStudentResultKey } from '../../services/examService';
import { ExamResult, Question } from '../../types';
import { exportItemAnalysisExcel } from '../../utils/excelExport';
import { exportItemAnalysisPdf } from '../../utils/pdfExport';

interface ItemAnalysisTabProps {
  results: ExamResult[];
  questions: Question[];
}

export function ItemAnalysisTab({ results, questions }: ItemAnalysisTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | 'Tuntas' | 'Remedial'>('Semua');
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const { itemStats, allResponses } = useMemo(
    () => computeItemAnalysis(results, questions),
    [results, questions]
  );

  const summary = useMemo(() => {
    const avgKetercapaian =
      itemStats.length > 0
        ? Math.round(itemStats.reduce((s, item) => s + item.persentaseKetercapaian, 0) / itemStats.length)
        : 0;
    const mudahCount = itemStats.filter((i) => i.klasifikasiKesukaran === 'Mudah').length;
    const sedangCount = itemStats.filter((i) => i.klasifikasiKesukaran === 'Sedang').length;
    const sukarCount = itemStats.filter((i) => i.klasifikasiKesukaran === 'Sukar').length;
    const sortedBySuccess = [...itemStats].sort(
      (a, b) => a.persentaseKetercapaian - b.persentaseKetercapaian
    );
    return {
      avgKetercapaian,
      mudahCount,
      sedangCount,
      sukarCount,
      hardest: sortedBySuccess[0] || null,
      easiest: sortedBySuccess[sortedBySuccess.length - 1] || null,
    };
  }, [itemStats]);

  const filteredStudents = useMemo(() => {
    return results.filter((res) => {
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        res.nama.toLowerCase().includes(q) ||
        String(res.noAbsen).toLowerCase().includes(q);
      const isPassed = res.status === 'Lulus' || res.nilai >= SCHOOL_CONFIG.KKTP;
      const matchStatus =
        statusFilter === 'Semua' ||
        (statusFilter === 'Tuntas' && isPassed) ||
        (statusFilter === 'Remedial' && !isPassed);
      return matchQuery && matchStatus;
    });
  }, [results, searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold tracking-tight">
            Matriks Analisis Butir Soal & Respon Siswa
          </h3>
          <p className="text-xs text-slate-300 mt-1">
            Evaluasi tingkat kesukaran empiris, daya pembeda (D), dan pemetaan remedial per siswa.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            id="btn-export-matriks-xlsx"
            type="button"
            onClick={() => exportItemAnalysisExcel(results, questions, itemStats, allResponses)}
            disabled={results.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Ekspor Matriks (Excel .xlsx)</span>
          </button>

          <button
            id="btn-download-analisis-pdf"
            type="button"
            onClick={() => {
              setIsExportingPdf(true);
              try {
                exportItemAnalysisPdf(results, questions);
              } finally {
                setIsExportingPdf(false);
              }
            }}
            disabled={results.length === 0 || isExportingPdf}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-blue-700" />
            <span>{isExportingPdf ? 'Menyiapkan PDF...' : 'Unduh Laporan (PDF)'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-500 block">Rata-rata Ketercapaian</span>
            <span className="text-2xl font-black text-slate-900 block tabular-nums">
              {summary.avgKetercapaian}%
            </span>
            <span className="text-xs text-blue-700 font-medium">Daya serap klasikal</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-500 block">Klasifikasi Butir Soal</span>
            <span className="text-xl font-black text-slate-900 block tabular-nums">
              {summary.mudahCount} <span className="text-xs font-normal text-slate-500">M</span> /{' '}
              {summary.sedangCount} <span className="text-xs font-normal text-slate-500">Sd</span> /{' '}
              {summary.sukarCount} <span className="text-xs font-normal text-slate-500">Sk</span>
            </span>
            <span className="text-xs text-slate-500">Mudah · Sedang · Sukar</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-bold text-slate-500 block">Soal Tersukar</span>
            <span className="text-xl font-black text-slate-900 block tabular-nums">
              {summary.hardest ? `Soal #${summary.hardest.noSoal}` : '-'}
            </span>
            <span className="text-xs text-amber-700 font-medium truncate block">
              {summary.hardest
                ? `${summary.hardest.persentaseKetercapaian}% (${summary.hardest.topic})`
                : 'Belum ada data'}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-bold text-slate-500 block">Soal Termudah</span>
            <span className="text-xl font-black text-slate-900 block tabular-nums">
              {summary.easiest ? `Soal #${summary.easiest.noSoal}` : '-'}
            </span>
            <span className="text-xs text-indigo-700 font-medium truncate block">
              {summary.easiest
                ? `${summary.easiest.persentaseKetercapaian}% (${summary.easiest.topic})`
                : 'Belum ada data'}
            </span>
          </div>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="p-10 text-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-slate-500 text-sm">
          Belum ada data hasil tes siswa untuk dianalisis. Data akan muncul otomatis setelah siswa
          menyelesaikan ujian.
        </div>
      ) : (
        <>
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h4 className="text-sm font-bold text-slate-900">
                1. Statistik Empiris Per Butir Soal ({itemStats.length} Soal)
              </h4>
              <span className="text-xs text-slate-500">
                Total Sampel: <strong className="text-slate-800 tabular-nums">{results.length} Siswa</strong>
              </span>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                    <th className="py-2.5 px-3 text-center font-bold">No</th>
                    <th className="py-2.5 px-3 font-bold">Topik / Elemen</th>
                    <th className="py-2.5 px-3 text-center font-bold">Kunci</th>
                    <th className="py-2.5 px-3 text-center font-bold">Benar</th>
                    <th className="py-2.5 px-3 text-center font-bold">Salah</th>
                    <th className="py-2.5 px-3 text-center font-bold">% Ketercapaian</th>
                    <th className="py-2.5 px-3 text-center font-bold">Kesukaran (P)</th>
                    <th className="py-2.5 px-3 text-center font-bold">Daya Pembeda (D)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {itemStats.map((stat, idx) => (
                    <tr key={stat.questionId} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 text-center font-bold text-slate-700 tabular-nums">
                        {stat.noSoal}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-semibold text-slate-900 block">{stat.topic}</span>
                        <span className="text-[11px] text-slate-500">
                          {stat.elemen} · {stat.levelKognitif}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold text-blue-700">
                        {getCorrectAnswerLabel(questions[idx])}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-emerald-700 tabular-nums">
                        {stat.correctCount}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-rose-700 tabular-nums">
                        {stat.wrongCount}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-slate-900 tabular-nums">
                        {stat.persentaseKetercapaian}%
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={`font-semibold ${
                            stat.klasifikasiKesukaran === 'Mudah'
                              ? 'text-emerald-700'
                              : stat.klasifikasiKesukaran === 'Sedang'
                                ? 'text-blue-700'
                                : 'text-rose-700'
                          }`}
                        >
                          {stat.tingkatKesukaran} ({stat.klasifikasiKesukaran})
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center tabular-nums font-medium text-slate-700">
                        {stat.dayaPembeda} · {stat.klasifikasiDayaPembeda}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h4 className="text-sm font-bold text-slate-900">
                2. Matriks Respon Siswa (1 = Benar, 0 = Salah)
              </h4>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama/absen..."
                    className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['Semua', 'Tuntas', 'Remedial'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStatusFilter(tab)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        statusFilter === tab
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-[11px] border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="py-2 px-2.5 text-left sticky left-0 bg-slate-900 z-10 min-w-[140px]">
                      Nama Siswa
                    </th>
                    {questions.map((q, i) => (
                      <th key={q.id} className="py-2 px-1.5 text-center font-mono">
                        {i + 1}
                      </th>
                    ))}
                    <th className="py-2 px-2.5 text-center">Nilai</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((res) => {
                    const respMap = allResponses.get(getStudentResultKey(res)) || {};
                    const isPassed = res.status === 'Lulus' || res.nilai >= SCHOOL_CONFIG.KKTP;
                    return (
                      <tr key={getStudentResultKey(res)} className="hover:bg-slate-50">
                        <td className="py-2 px-2.5 font-semibold text-slate-800 sticky left-0 bg-white border-r border-slate-100 truncate max-w-[160px]">
                          {res.noAbsen}. {res.nama}
                        </td>
                        {questions.map((q) => {
                          const resp = respMap[q.id];
                          const status = resp?.status || 'salah';
                          return (
                            <td
                              key={q.id}
                              className={`py-2 px-1 text-center font-bold tabular-nums ${
                                status === 'benar'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : status === 'sebagian'
                                    ? 'bg-amber-50 text-amber-700'
                                    : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {status === 'benar' ? '1' : status === 'sebagian' ? '½' : '0'}
                            </td>
                          );
                        })}
                        <td
                          className={`py-2 px-2.5 text-center font-black tabular-nums ${
                            isPassed ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {res.nilai}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
