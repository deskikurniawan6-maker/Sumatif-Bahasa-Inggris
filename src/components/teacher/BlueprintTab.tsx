import { Download } from 'lucide-react';
import { SCHOOL_CONFIG } from '../../config/schoolConfig';
import { buildBlueprintSummary } from '../../data/questions';
import { Question } from '../../types';
import { exportBlueprintPdf } from '../../utils/pdfExport';

interface BlueprintTabProps {
  questions: Question[];
}

export function BlueprintTab({ questions }: BlueprintTabProps) {
  const summary = buildBlueprintSummary(questions);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Kisi-Kisi Penulisan Soal Kurikulum Merdeka ({summary.total} Butir)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Fase C · Kelas {SCHOOL_CONFIG.KELAS} · Mata Pelajaran {SCHOOL_CONFIG.MATA_PELAJARAN} (
            {SCHOOL_CONFIG.MATERI})
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportBlueprintPdf(questions)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-indigo-700 hover:bg-indigo-800 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Unduh Kisi-Kisi Resmi (PDF)</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        {summary.levelDistribution.map((item) => (
          <div
            key={item.level}
            className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
          >
            <span className="font-semibold text-slate-700">
              Level {item.level}{' '}
              {item.level === 'L1'
                ? '(Pemahaman)'
                : item.level === 'L2'
                  ? '(Aplikasi)'
                  : '(Penalaran HOTS)'}
            </span>
            <span className="font-extrabold text-slate-900 tabular-nums">
              {item.count} soal ({item.percentage}%)
            </span>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto border border-slate-200 rounded-xl">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
              <th className="py-2.5 px-3 text-center font-bold">No</th>
              <th className="py-2.5 px-3 font-bold">Elemen</th>
              <th className="py-2.5 px-3 font-bold">Tujuan Pembelajaran</th>
              <th className="py-2.5 px-3 font-bold">Materi Pokok</th>
              <th className="py-2.5 px-3 font-bold">Indikator Soal</th>
              <th className="py-2.5 px-3 text-center font-bold">Level</th>
              <th className="py-2.5 px-3 text-center font-bold">Kunci</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {summary.blueprints.map((bp) => (
              <tr key={bp.noSoal} className="hover:bg-slate-50/70 align-top">
                <td className="py-2.5 px-3 text-center font-bold text-slate-700 tabular-nums">
                  {bp.noSoal}
                </td>
                <td className="py-2.5 px-3 font-semibold text-blue-700 whitespace-nowrap">
                  {bp.elemen}
                </td>
                <td className="py-2.5 px-3 text-slate-700 min-w-[200px]">
                  {bp.tujuanPembelajaran}
                </td>
                <td className="py-2.5 px-3 text-slate-800 font-medium whitespace-nowrap">
                  {bp.materiPokok}
                </td>
                <td className="py-2.5 px-3 text-slate-600 min-w-[220px]">{bp.indikatorSoal}</td>
                <td className="py-2.5 px-3 text-center font-bold text-slate-800">
                  {bp.levelKognitif}
                </td>
                <td className="py-2.5 px-3 text-center font-mono font-bold text-emerald-700">
                  {bp.kunciJawaban}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
