import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Eye,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Layers,
  Loader2,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { SCHOOL_CONFIG } from '../config/schoolConfig';
import { examService } from '../services/examService';
import { ExamResult, Question } from '../types';
import { exportRecapExcel } from '../utils/excelExport';
import { exportBlueprintPdf, exportRecapPdf, exportStudentResultPdf } from '../utils/pdfExport';
import { BlueprintTab } from './teacher/BlueprintTab';
import { ItemAnalysisTab } from './teacher/ItemAnalysisTab';
import { QuestionBankTab } from './teacher/QuestionBankTab';
import {
  ClearAllModal,
  DeleteSingleModal,
  EditQuestionModal,
  GasGuideModal,
  GasSettingsModal,
  ResetQuestionsModal,
  StudentDetailModal,
} from './teacher/TeacherModals';

interface TeacherPanelProps {
  questions: Question[];
  onUpdateQuestion: (updated: Question) => void;
  onResetDefaultQuestions: () => void;
  allowReview: boolean;
  onToggleAllowReview: (val: boolean) => void;
  strictSecurityMode: boolean;
  onToggleStrictSecurityMode: (val: boolean) => void;
}

type TeacherTab = 'rekap' | 'analisis' | 'kisi-kisi' | 'soal';
type SortField = 'timestamp' | 'nama' | 'noAbsen' | 'nilai';

export function TeacherPanel({
  questions,
  onUpdateQuestion,
  onResetDefaultQuestions,
  allowReview,
  onToggleAllowReview,
  strictSecurityMode,
  onToggleStrictSecurityMode,
}: TeacherPanelProps) {
  const [activeTab, setActiveTab] = useState<TeacherTab>('rekap');
  const [results, setResults] = useState<ExamResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isBackgroundSyncing, setIsBackgroundSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('-');

  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('Semua');
  const [classFilter, setClassFilter] = useState('Semua');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [dateFilter, setDateFilter] = useState('');
  const [sortField, setSortField] = useState<SortField>('timestamp');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);

  const [liveSyncEnabled, setLiveSyncEnabled] = useState(() => {
    try {
      const val = localStorage.getItem('sd3_teacher_live_sync');
      return val === null ? true : val === 'true';
    } catch {
      return true;
    }
  });

  const [isGasSettingsOpen, setIsGasSettingsOpen] = useState(false);
  const [isGasGuideOpen, setIsGasGuideOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState<ExamResult | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ExamResult | null>(null);
  const [isDeletingSingle, setIsDeletingSingle] = useState(false);
  const [isClearAllOpen, setIsClearAllOpen] = useState(false);
  const [isClearingAll, setIsClearingAll] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [isResetQuestionsOpen, setIsResetQuestionsOpen] = useState(false);
  const [incomingToast, setIncomingToast] = useState<{ name: string; count: number } | null>(null);

  const isFetchingRef = useRef(false);
  const isClearingRef = useRef(false);
  const prevCountRef = useRef(0);

  isClearingRef.current = isClearingAll;

  const loadResults = useCallback(async (isSilent = false) => {
    if (isFetchingRef.current || isClearingRef.current) return;
    isFetchingRef.current = true;
    if (isSilent) setIsBackgroundSyncing(true);
    else setIsLoading(true);
    setSyncNotice(null);

    try {
      const data = await examService.fetchExamResults();
      if (prevCountRef.current > 0 && data.length > prevCountRef.current) {
        const diff = data.length - prevCountRef.current;
        setIncomingToast({ name: data[0]?.nama || 'Siswa', count: diff });
        setTimeout(() => setIncomingToast(null), 5000);
      }
      prevCountRef.current = data.length;
      setResults(data);
      setLastSyncedAt(new Date().toLocaleTimeString('id-ID'));
    } catch {
      if (!isSilent) {
        const local = examService.getLocalExamResults();
        setResults(local);
        prevCountRef.current = local.length;
        setSyncNotice(
          'Sinkronisasi Google Spreadsheet belum aktif. Data hasil tes dimuat dari memori lokal perangkat ini.'
        );
      }
    } finally {
      setIsLoading(false);
      setIsBackgroundSyncing(false);
      isFetchingRef.current = false;
    }
  }, []);

  const toggleLiveSync = () => {
    setLiveSyncEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sd3_teacher_live_sync', String(next));
      } catch {
        // ignore storage errors
      }
      if (next) loadResults(true);
      return next;
    });
  };

  useEffect(() => {
    loadResults(false);
    const interval = setInterval(() => {
      if (liveSyncEnabled && !document.hidden && !isClearingRef.current) {
        loadResults(true);
      }
    }, 10000);

    const onVisChange = () => {
      if (document.visibilityState === 'visible' && liveSyncEnabled) {
        loadResults(true);
      }
    };
    const onFocus = () => {
      if (liveSyncEnabled) loadResults(true);
    };

    let channel: BroadcastChannel | null = null;
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      channel = new BroadcastChannel('sd3_exam_sync_channel');
      channel.onmessage = (evt) => {
        if (evt.data?.type === 'NEW_SUBMISSION') {
          loadResults(true);
          if (evt.data.studentName) {
            setIncomingToast({ name: evt.data.studentName, count: 1 });
            setTimeout(() => setIncomingToast(null), 5000);
          }
        } else if (evt.data?.type === 'DATA_CLEARED' || evt.data?.type === 'DATA_DELETED') {
          loadResults(true);
        }
      };
    }

    const onCustomSubmit = (evt: Event) => {
      const customEvt = evt as CustomEvent<{ nama?: string }>;
      loadResults(true);
      if (customEvt.detail?.nama) {
        setIncomingToast({ name: customEvt.detail.nama, count: 1 });
        setTimeout(() => setIncomingToast(null), 5000);
      }
    };

    document.addEventListener('visibilitychange', onVisChange);
    window.addEventListener('focus', onFocus);
    window.addEventListener('sd3_exam_submitted', onCustomSubmit);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisChange);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('sd3_exam_submitted', onCustomSubmit);
      channel?.close();
    };
  }, [liveSyncEnabled, loadResults]);

  const handleConfirmDeleteSingle = async () => {
    if (!deleteTarget) return;
    setIsDeletingSingle(true);
    try {
      await examService.deleteExamResult(
        deleteTarget.timestamp,
        deleteTarget.nama,
        deleteTarget.mataPelajaran
      );
      setResults((prev) =>
        prev.filter(
          (item) =>
            item.id !== deleteTarget.id &&
            (item.timestamp !== deleteTarget.timestamp || item.nama !== deleteTarget.nama)
        )
      );
    } finally {
      setIsDeletingSingle(false);
      setDeleteTarget(null);
    }
  };

  const handleConfirmClearAll = async () => {
    setIsClearingAll(true);
    try {
      const targetSubject = subjectFilter === 'Semua' ? undefined : subjectFilter;
      const clearAllSheets = subjectFilter === 'Semua';
      const resp = await examService.clearAllExamResults(targetSubject, clearAllSheets);
      setResults((prev) =>
        clearAllSheets
          ? []
          : prev.filter(
              (item) =>
                (item.mataPelajaran || SCHOOL_CONFIG.MATA_PELAJARAN).toUpperCase() !==
                subjectFilter.toUpperCase()
            )
      );
      setBanner({
        type: 'success',
        message: resp.message || 'Data nilai siswa berhasil dibersihkan.',
      });
      setTimeout(() => setBanner(null), 6000);
    } catch {
      if (subjectFilter === 'Semua') setResults([]);
      setBanner({
        type: 'error',
        message:
          'Data lokal dikosongkan. Namun terjadi kendala pada sinkronisasi remote Spreadsheet.',
      });
      setTimeout(() => setBanner(null), 6000);
    } finally {
      setIsClearingAll(false);
      setIsClearAllOpen(false);
    }
  };

  const availableSubjects = useMemo(() => {
    const set = new Set<string>([SCHOOL_CONFIG.MATA_PELAJARAN]);
    results.forEach((r) => {
      if (r.mataPelajaran) set.add(r.mataPelajaran.toUpperCase());
    });
    return Array.from(set);
  }, [results]);

  const kpi = useMemo(() => {
    const total = results.length;
    if (total === 0) return { total: 0, lulus: 0, belumLulus: 0, rataRata: 0 };
    const lulus = results.filter(
      (r) => r.status === 'Lulus' || r.nilai >= SCHOOL_CONFIG.KKTP
    ).length;
    const belumLulus = total - lulus;
    const totalScore = results.reduce((s, r) => s + (Number(r.nilai) || 0), 0);
    return {
      total,
      lulus,
      belumLulus,
      rataRata: Math.round((totalScore / total) * 10) / 10,
    };
  }, [results]);

  const filteredResults = useMemo(() => {
    let list = [...results];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (r) =>
          r.nama.toLowerCase().includes(q) || String(r.noAbsen).toLowerCase().includes(q)
      );
    }
    if (subjectFilter !== 'Semua') {
      list = list.filter(
        (r) =>
          (r.mataPelajaran || SCHOOL_CONFIG.MATA_PELAJARAN).toUpperCase() ===
          subjectFilter.toUpperCase()
      );
    }
    if (classFilter !== 'Semua') {
      list = list.filter((r) => (r.kelas || SCHOOL_CONFIG.KELAS) === classFilter);
    }
    if (statusFilter !== 'Semua') {
      list = list.filter((r) => r.status === statusFilter);
    }
    if (dateFilter.trim()) {
      list = list.filter((r) => r.timestamp.includes(dateFilter.trim()));
    }

    list.sort((a, b) => {
      let va: string | number = a[sortField] ?? '';
      let vb: string | number = b[sortField] ?? '';
      if (sortField === 'nilai' || sortField === 'noAbsen') {
        va = Number(va) || 0;
        vb = Number(vb) || 0;
      } else {
        va = String(va).toLowerCase();
        vb = String(vb).toLowerCase();
      }
      if (va < vb) return sortOrder === 'asc' ? -1 : 1;
      if (va > vb) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return list;
  }, [
    results,
    searchQuery,
    subjectFilter,
    classFilter,
    statusFilter,
    dateFilter,
    sortField,
    sortOrder,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredResults.length / 15));
  const paginatedResults = useMemo(() => {
    const start = (currentPage - 1) * 15;
    return filteredResults.slice(start, start + 15);
  }, [filteredResults, currentPage]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-700 mb-1">
              Dashboard Panel Guru · Kelas {SCHOOL_CONFIG.KELAS} · {SCHOOL_CONFIG.MATA_PELAJARAN}
            </p>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Rekapitulasi & Pengelolaan Tes Sumatif
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              id="btn-open-gas-settings"
              type="button"
              onClick={() => setIsGasSettingsOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors border border-blue-200 cursor-pointer whitespace-nowrap"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Pengaturan URL Spreadsheet</span>
            </button>

            <button
              id="btn-open-gas-guide"
              type="button"
              onClick={() => setIsGasGuideOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors border border-slate-300 cursor-pointer whitespace-nowrap"
            >
              <FileCode2 className="w-3.5 h-3.5 text-blue-700" />
              <span>Panduan Skrip GAS</span>
            </button>

            <button
              id="btn-export-kisi-kisi-pdf"
              type="button"
              onClick={() => exportBlueprintPdf(questions)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors border border-indigo-200 cursor-pointer whitespace-nowrap"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Kisi-Kisi (PDF)</span>
            </button>

            <button
              id="btn-export-rekap-pdf"
              type="button"
              onClick={() => exportRecapPdf(filteredResults.length > 0 ? filteredResults : results)}
              disabled={results.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Download Rekap (PDF)</span>
            </button>

            <button
              id="btn-export-rekap-xlsx"
              type="button"
              onClick={() => exportRecapExcel(results, questions)}
              disabled={results.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-800 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors border border-emerald-300 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
              <span>Download Rekap (Excel .xlsx)</span>
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={toggleLiveSync}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl font-semibold border cursor-pointer transition-colors ${
                liveSyncEnabled
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-slate-100 border-slate-300 text-slate-600'
              }`}
            >
              <span>Sinkron Otomatis: {liveSyncEnabled ? 'Aktif' : 'Nonaktif'}</span>
            </button>

            <button
              type="button"
              onClick={() => loadResults(false)}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading || isBackgroundSyncing ? 'animate-spin' : ''}`} />
              <span>Muat Ulang</span>
            </button>

            <span className="text-slate-500 tabular-nums">
              Terakhir sinkron: <strong className="text-slate-700">{lastSyncedAt}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={strictSecurityMode}
                onChange={(e) => onToggleStrictSecurityMode(e.target.checked)}
                className="w-4 h-4 rounded accent-blue-700 cursor-pointer"
              />
              <span>Mode Pengawasan Ketat (Anti-Pindah Tab)</span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={allowReview}
                onChange={(e) => onToggleAllowReview(e.target.checked)}
                className="w-4 h-4 rounded accent-blue-700 cursor-pointer"
              />
              <span>Tampilkan Pembahasan ke Siswa</span>
            </label>
          </div>
        </div>
      </div>

      {banner && (
        <div
          className={`p-4 rounded-xl border text-xs font-semibold flex items-center justify-between ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <span>{banner.message}</span>
          <button type="button" onClick={() => setBanner(null)} className="font-bold cursor-pointer">
            ×
          </button>
        </div>
      )}

      {syncNotice && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
          <span>{syncNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-500 block">Total Peserta</span>
            <span className="text-2xl font-black text-slate-900 tabular-nums">{kpi.total}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-500 block">Lulus (≥ {SCHOOL_CONFIG.KKTP})</span>
            <span className="text-2xl font-black text-emerald-700 tabular-nums">{kpi.lulus}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-500 block">Belum Lulus</span>
            <span className="text-2xl font-black text-amber-700 tabular-nums">
              {kpi.belumLulus}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-500 block">Rata-rata Nilai</span>
            <span className="text-2xl font-black text-slate-900 tabular-nums">
              {kpi.rataRata}
            </span>
          </div>
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1.5 rounded-t-2xl border border-b-0 border-slate-200">
          {[
            { id: 'rekap' as const, label: 'Rekap Nilai Siswa', icon: Users },
            { id: 'analisis' as const, label: 'Analisis Butir Soal', icon: BarChart3 },
            { id: 'kisi-kisi' as const, label: 'Kisi-Kisi Soal', icon: Layers },
            { id: 'soal' as const, label: `Bank Soal (${questions.length})`, icon: BookOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === 'rekap' && (
          <div className="bg-white rounded-b-2xl p-6 border border-slate-200 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Cari nama atau no absen..."
                    className="pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <select
                  value={subjectFilter}
                  onChange={(e) => {
                    setSubjectFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white font-medium"
                >
                  <option value="Semua">Semua Mapel</option>
                  {availableSubjects.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>

                <select
                  value={classFilter}
                  onChange={(e) => {
                    setClassFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white font-medium"
                >
                  <option value="Semua">Semua Kelas</option>
                  <option value={SCHOOL_CONFIG.KELAS}>Kelas {SCHOOL_CONFIG.KELAS}</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white font-medium"
                >
                  <option value="Semua">Semua Status</option>
                  <option value="Lulus">Lulus</option>
                  <option value="Belum Lulus">Belum Lulus</option>
                </select>

                <input
                  type="text"
                  value={dateFilter}
                  onChange={(e) => {
                    setDateFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Filter tanggal..."
                  className="px-3 py-2 text-xs rounded-xl border border-slate-300 w-32"
                />
              </div>

              <button
                id="btn-clear-all-results"
                type="button"
                onClick={() => setIsClearAllOpen(true)}
                disabled={results.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors disabled:opacity-40 cursor-pointer whitespace-nowrap self-start"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Semua Data</span>
              </button>
            </div>

            {isLoading ? (
              <div className="py-12 text-center text-slate-500 text-xs space-y-2">
                <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-700" />
                <p>Memuat data nilai siswa...</p>
              </div>
            ) : paginatedResults.length === 0 ? (
              <div className="py-12 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-500 text-xs">
                Belum ada data nilai siswa yang sesuai filter.
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                      <th className="py-3 px-3 text-center font-bold">No</th>
                      <th className="py-3 px-3 font-bold">
                        <button
                          type="button"
                          onClick={() => handleSort('timestamp')}
                          className="inline-flex items-center gap-1 cursor-pointer hover:text-blue-700"
                        >
                          <span>Waktu</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-3 px-3 font-bold">
                        <button
                          type="button"
                          onClick={() => handleSort('nama')}
                          className="inline-flex items-center gap-1 cursor-pointer hover:text-blue-700"
                        >
                          <span>Nama Siswa</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-3 px-3 font-bold">Mapel</th>
                      <th className="py-3 px-3 font-bold">Kelas</th>
                      <th className="py-3 px-3 text-center font-bold">
                        <button
                          type="button"
                          onClick={() => handleSort('noAbsen')}
                          className="inline-flex items-center gap-1 cursor-pointer hover:text-blue-700"
                        >
                          <span>Absen</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-3 px-3 text-center font-bold">Benar</th>
                      <th className="py-3 px-3 text-center font-bold">Salah</th>
                      <th className="py-3 px-3 text-center font-bold">
                        <button
                          type="button"
                          onClick={() => handleSort('nilai')}
                          className="inline-flex items-center gap-1 cursor-pointer hover:text-blue-700"
                        >
                          <span>Nilai</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-3 px-3 text-center font-bold">Status</th>
                      <th className="py-3 px-3 text-center font-bold">Integritas</th>
                      <th className="py-3 px-3 text-center font-bold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedResults.map((res, idx) => {
                      const rowNum = (currentPage - 1) * 15 + idx + 1;
                      const isPassed =
                        res.status === 'Lulus' || res.nilai >= SCHOOL_CONFIG.KKTP;
                      return (
                        <tr
                          key={res.id || `${res.timestamp}-${res.nama}-${idx}`}
                          className="hover:bg-slate-50/70"
                        >
                          <td className="py-3 px-3 text-center font-mono text-slate-500 tabular-nums">
                            {rowNum}
                          </td>
                          <td className="py-3 px-3 text-slate-600 font-mono text-[11px] whitespace-nowrap tabular-nums">
                            {res.timestamp}
                          </td>
                          <td className="py-3 px-3 font-semibold text-slate-900">{res.nama}</td>
                          <td className="py-3 px-3 font-semibold text-blue-700">
                            {res.mataPelajaran || SCHOOL_CONFIG.MATA_PELAJARAN}
                          </td>
                          <td className="py-3 px-3 text-slate-700 font-medium">
                            {res.kelas || SCHOOL_CONFIG.KELAS}
                          </td>
                          <td className="py-3 px-3 text-center font-mono text-slate-700 font-semibold tabular-nums">
                            {res.noAbsen}
                          </td>
                          <td className="py-3 px-3 text-center font-bold text-emerald-700 tabular-nums">
                            {res.benar}
                          </td>
                          <td className="py-3 px-3 text-center font-bold text-rose-700 tabular-nums">
                            {res.salah}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span
                              className={`font-black text-sm tabular-nums ${
                                isPassed ? 'text-emerald-700' : 'text-amber-700'
                              }`}
                            >
                              {res.nilai}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center font-bold">
                            <span className={isPassed ? 'text-emerald-700' : 'text-amber-700'}>
                              {res.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            {res.submissionReason === 'violation_limit' ? (
                              <span className="inline-flex items-center gap-1 text-rose-700 font-bold">
                                <ShieldAlert className="w-3.5 h-3.5" />
                                <span>3x Auto-Submit</span>
                              </span>
                            ) : res.submissionReason === 'time_up' ? (
                              <span className="inline-flex items-center gap-1 text-amber-700 font-bold whitespace-nowrap">
                                <Clock className="w-3.5 h-3.5" />
                                <span>Waktu Habis (Auto)</span>
                              </span>
                            ) : res.violationsCount && res.violationsCount > 0 ? (
                              <span className="inline-flex items-center gap-1 text-amber-700 font-bold tabular-nums">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                <span>{res.violationsCount}x Peringatan</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                <span>Tertib</span>
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                id={`btn-detail-${idx}`}
                                type="button"
                                onClick={() => setDetailTarget(res)}
                                className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                                title="Lihat Detail Hasil"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                id={`btn-download-pdf-${idx}`}
                                type="button"
                                onClick={() => exportStudentResultPdf(res)}
                                className="p-1.5 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                                title="Download PDF Lembar Hasil"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                              <button
                                id={`btn-delete-${idx}`}
                                type="button"
                                onClick={() => setDeleteTarget(res)}
                                className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                title="Hapus Data Siswa"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-3 text-xs text-slate-600">
                <span className="tabular-nums">
                  Menampilkan {(currentPage - 1) * 15 + 1} -{' '}
                  {Math.min(currentPage * 15, filteredResults.length)} dari{' '}
                  {filteredResults.length} data
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="px-2 font-bold text-slate-800 tabular-nums">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'analisis' && (
          <div className="bg-white rounded-b-2xl p-6 border border-slate-200">
            <ItemAnalysisTab results={results} questions={questions} />
          </div>
        )}

        {activeTab === 'kisi-kisi' && (
          <div className="bg-white rounded-b-2xl p-6 border border-slate-200">
            <BlueprintTab questions={questions} />
          </div>
        )}

        {activeTab === 'soal' && (
          <div className="bg-white rounded-b-2xl p-6 border border-slate-200">
            <QuestionBankTab
              questions={questions}
              onEditQuestion={(q) => setEditingQuestion(q)}
              onRequestResetQuestions={() => setIsResetQuestionsOpen(true)}
            />
          </div>
        )}
      </div>

      <GasSettingsModal
        isOpen={isGasSettingsOpen}
        onClose={() => setIsGasSettingsOpen(false)}
        onOpenGasGuide={() => setIsGasGuideOpen(true)}
        onDataSynced={() => loadResults(false)}
      />

      <GasGuideModal isOpen={isGasGuideOpen} onClose={() => setIsGasGuideOpen(false)} />

      <StudentDetailModal
        result={detailTarget}
        questions={questions}
        isOpen={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
      />

      <DeleteSingleModal
        target={deleteTarget}
        isDeleting={isDeletingSingle}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDeleteSingle}
      />

      <ClearAllModal
        isOpen={isClearAllOpen}
        totalCount={results.length}
        isDeleting={isClearingAll}
        onClose={() => setIsClearAllOpen(false)}
        onConfirm={handleConfirmClearAll}
      />

      <EditQuestionModal
        key={editingQuestion?.id || 'edit-none'}
        question={editingQuestion}
        isOpen={Boolean(editingQuestion)}
        onClose={() => setEditingQuestion(null)}
        onSave={(updated) => {
          onUpdateQuestion(updated);
          setEditingQuestion(null);
        }}
      />

      <ResetQuestionsModal
        isOpen={isResetQuestionsOpen}
        onClose={() => setIsResetQuestionsOpen(false)}
        onConfirm={onResetDefaultQuestions}
      />

      {incomingToast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm">
          <div className="bg-emerald-600 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-emerald-400">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <div className="text-left flex-1 min-w-0">
              <p className="text-xs font-extrabold">
                Jawaban Siswa Masuk (+{incomingToast.count} Data Baru)
              </p>
              <p className="text-xs opacity-90 truncate">
                <span className="font-bold underline">{incomingToast.name}</span> baru saja
                menyelesaikan ujian. Rekap otomatis diperbarui.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIncomingToast(null)}
              className="text-white hover:text-emerald-100 font-bold cursor-pointer px-1"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
