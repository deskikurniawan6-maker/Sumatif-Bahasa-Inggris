import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Hash,
  ShieldAlert,
  ShieldCheck,
  User,
} from 'lucide-react';
import { MONTHS, SCHOOL_CONFIG } from '../config/schoolConfig';
import { StudentIdentity } from '../types';
import { requestFullscreen } from '../utils/fullscreen';

interface IdentityFormProps {
  onStartExam: (identity: StudentIdentity) => void;
  initialIdentity?: StudentIdentity;
  strictSecurityMode?: boolean;
  totalQuestions: number;
}

export function IdentityForm({
  onStartExam,
  initialIdentity,
  strictSecurityMode = true,
  totalQuestions,
}: IdentityFormProps) {
  const [nama, setNama] = useState(initialIdentity?.nama || '');
  const [noAbsen, setNoAbsen] = useState(initialIdentity?.noAbsen || '');
  const [hari, setHari] = useState(initialIdentity?.tglLahir?.hari || '');
  const [bulan, setBulan] = useState(initialIdentity?.tglLahir?.bulan || '');
  const [tahun, setTahun] = useState(initialIdentity?.tglLahir?.tahun || '');
  const [error, setError] = useState('');

  const days = Array.from({ length: 31 }, (_, i) => String(i + 1));
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => String(currentYear - 16 + i));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) {
      setError('Silakan isi Nama Lengkap terlebih dahulu.');
      return;
    }
    if (!noAbsen.trim()) {
      setError('Silakan isi Nomor Absen.');
      return;
    }
    if (!hari || !bulan || !tahun) {
      setError('Silakan lengkapi data Tanggal Lahir (Hari, Bulan, dan Tahun).');
      return;
    }

    setError('');
    if (strictSecurityMode) {
      try {
        await requestFullscreen();
      } catch {
        // Fullscreen may be blocked depending on iframe permissions
      }
    }

    onStartExam({
      nama: nama.trim(),
      noAbsen: noAbsen.trim(),
      tglLahir: { hari, bulan, tahun },
    });
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6">
      <div className="text-center mb-8 space-y-2">
        <p className="text-xs font-semibold text-blue-700 tracking-wide">
          {SCHOOL_CONFIG.SEKOLAH} · Kelas {SCHOOL_CONFIG.KELAS} · KKTP {SCHOOL_CONFIG.KKTP}
        </p>
        <h1
          className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mx-auto max-w-2xl"
          style={{ textWrap: 'balance' }}
        >
          Tes Sumatif {SCHOOL_CONFIG.MATA_PELAJARAN} Kelas {SCHOOL_CONFIG.KELAS}
        </h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto">
          Materi Pokok:{' '}
          <span className="font-semibold text-slate-800">{SCHOOL_CONFIG.MATERI}</span>. Lengkapi
          identitas Anda dengan benar sebelum memulai pengerjaan soal.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                01. Formulir Identitas Siswa
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Seluruh kolom bertanda bintang (<span className="text-rose-600">*</span>) wajib diisi
              </p>
            </div>
            <span className="text-xs font-semibold text-emerald-700 whitespace-nowrap">
              Peserta Kelas {SCHOOL_CONFIG.KELAS}
            </span>
          </div>

          {error && (
            <div className="mb-6 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="input-nama-lengkap"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                Nama Lengkap Siswa <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="input-nama-lengkap"
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: I Putu Agus Wirawan"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all font-medium text-slate-800 placeholder:text-slate-400"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="input-no-absen"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                Nomor Absen Siswa <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Hash className="w-4 h-4" />
                </div>
                <input
                  id="input-no-absen"
                  type="number"
                  min={1}
                  max={60}
                  value={noAbsen}
                  onChange={(e) => setNoAbsen(e.target.value)}
                  placeholder="Contoh: 15"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all font-medium text-slate-800 placeholder:text-slate-400 tabular-nums"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Tanggal Lahir Siswa <span className="text-rose-600">*</span>
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                <select
                  id="select-tgl-hari"
                  aria-label="Hari lahir"
                  value={hari}
                  onChange={(e) => setHari(e.target.value)}
                  className="w-full px-2.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-800 font-medium tabular-nums"
                  required
                >
                  <option value="">Hari</option>
                  {days.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>

                <select
                  id="select-tgl-bulan"
                  aria-label="Bulan lahir"
                  value={bulan}
                  onChange={(e) => setBulan(e.target.value)}
                  className="w-full px-2.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-800 font-medium"
                  required
                >
                  <option value="">Bulan</option>
                  {MONTHS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>

                <select
                  id="select-tgl-tahun"
                  aria-label="Tahun lahir"
                  value={tahun}
                  onChange={(e) => setTahun(e.target.value)}
                  className="w-full px-2.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-800 font-medium tabular-nums"
                  required
                >
                  <option value="">Tahun</option>
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              id="btn-start-exam"
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm transition-colors cursor-pointer"
            >
              <span>Mulai Pengerjaan Tes</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <BookOpen className="w-5 h-5 text-blue-700 shrink-0" />
              <h2 className="text-sm font-bold text-slate-900">Informasi Pelaksanaan Tes</h2>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">Jumlah Soal</span>
                <span className="font-bold text-slate-900 text-sm tabular-nums mt-0.5 block">
                  {totalQuestions} Butir PG
                </span>
              </div>
              <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200">
                <span className="text-blue-700 font-medium flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>Alokasi Waktu</span>
                </span>
                <span className="font-bold text-blue-950 text-sm tabular-nums mt-0.5 block">
                  {SCHOOL_CONFIG.DURASI_MENIT} Menit
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">Standar KKTP</span>
                <span className="font-bold text-slate-900 text-sm tabular-nums mt-0.5 block">
                  {SCHOOL_CONFIG.KKTP} / 100
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">Acak Soal & Opsi</span>
                <span className="font-bold text-emerald-700 text-sm mt-0.5 block">Aktif Otomatis</span>
              </div>
              <div className="col-span-2 p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                <span className="text-slate-500">Guru Pengampu</span>
                <span className="font-bold text-slate-900 text-xs truncate">
                  {SCHOOL_CONFIG.GURU}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-600 leading-relaxed pt-1">
              <p className="font-bold text-slate-800 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-700" />
                <span>Petunjuk Pengerjaan:</span>
              </p>
              <ul className="space-y-1.5 list-disc pl-4">
                <li>Pastikan nama lengkap, nomor absen, dan tanggal lahir sudah sesuai.</li>
                <li>
                  Alokasi waktu pengerjaan tes adalah{' '}
                  <strong className="text-slate-800">{SCHOOL_CONFIG.DURASI_MENIT} menit</strong>;
                  jawaban otomatis dikunci dan dikirim saat waktu berakhir.
                </li>
                <li>Urutan soal dan pilihan jawaban diacak otomatis untuk setiap peserta.</li>
                <li>Seluruh soal wajib dijawab sebelum menekan tombol kirim jawaban manual.</li>
                <li>Setelah selesai, hasil nilai dapat langsung diunduh dalam format PDF.</li>
              </ul>
            </div>
          </div>

          <div
            className={`rounded-2xl p-5 border text-xs space-y-2 ${
              strictSecurityMode
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {strictSecurityMode ? (
                <>
                  <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>Mode Pengawasan Ujian Aktif</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-slate-600 shrink-0" />
                  <span>Mode Latihan Standar</span>
                </>
              )}
            </div>
            <p className="leading-relaxed">
              {strictSecurityMode
                ? 'Selama ujian berlangsung, sistem mengaktifkan mode layar penuh dan mencatat aktivitas berpindah tab atau jendela. Toleransi maksimal 2 kali peringatan; pada pelanggaran ke-3 ujian otomatis dikirim.'
                : 'Mode pengawasan ketat sedang dinonaktifkan oleh guru untuk sesi ini.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
