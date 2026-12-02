import * as XLSX from 'xlsx';
import { SCHOOL_CONFIG } from '../config/schoolConfig';
import { getCorrectAnswerLabel } from '../data/questions';
import { getStudentResultKey } from '../services/examService';
import { ExamResult, ItemResponse, ItemStat, Question } from '../types';

export function exportRecapExcel(results: ExamResult[], questions: Question[]): void {
  const rows = results.map((res, idx) => ({
    No: idx + 1,
    'Waktu Submit': res.timestamp,
    'Nama Lengkap Siswa': res.nama,
    'Nomor Absen': res.noAbsen,
    Kelas: res.kelas || SCHOOL_CONFIG.KELAS,
    'Tanggal Lahir': res.tglLahir || '-',
    'Mata Pelajaran': res.mataPelajaran || SCHOOL_CONFIG.MATA_PELAJARAN,
    'Jumlah Benar': res.benar,
    'Jumlah Salah': res.salah,
    'Nilai Akhir': res.nilai,
    Status: res.status === 'Lulus' || res.nilai >= SCHOOL_CONFIG.KKTP ? 'Lulus (Tuntas)' : 'Belum Lulus (Remedial)',
    Integritas:
      res.submissionReason === 'violation_limit'
        ? 'Auto-Submit (3x Pelanggaran)'
        : res.submissionReason === 'time_up'
          ? `Waktu Habis (${SCHOOL_CONFIG.DURASI_MENIT} Menit)`
          : res.violationsCount && res.violationsCount > 0
            ? `${res.violationsCount}x Peringatan`
            : 'Tertib',
  }));

  const total = results.length;
  const lulus = results.filter((r) => r.status === 'Lulus' || r.nilai >= SCHOOL_CONFIG.KKTP).length;
  const rataRata =
    total > 0 ? Math.round((results.reduce((s, r) => s + (Number(r.nilai) || 0), 0) / total) * 10) / 10 : 0;
  const tertinggi = total > 0 ? Math.max(...results.map((r) => Number(r.nilai) || 0)) : 0;
  const terendah = total > 0 ? Math.min(...results.map((r) => Number(r.nilai) || 0)) : 0;

  const summaryRows = [
    { Keterangan: 'Sekolah', Nilai: SCHOOL_CONFIG.SEKOLAH },
    { Keterangan: 'Mata Pelajaran', Nilai: SCHOOL_CONFIG.MATA_PELAJARAN },
    { Keterangan: 'Materi Pokok', Nilai: SCHOOL_CONFIG.MATERI },
    { Keterangan: 'Kelas', Nilai: SCHOOL_CONFIG.KELAS },
    { Keterangan: 'Alokasi Waktu', Nilai: `${SCHOOL_CONFIG.DURASI_MENIT} Menit` },
    { Keterangan: 'Jumlah Butir Soal', Nilai: questions.length },
    { Keterangan: 'Standar KKTP', Nilai: SCHOOL_CONFIG.KKTP },
    { Keterangan: 'Total Peserta', Nilai: total },
    { Keterangan: 'Peserta Lulus / Tuntas', Nilai: lulus },
    { Keterangan: 'Peserta Remedial', Nilai: total - lulus },
    { Keterangan: 'Rata-rata Kelas', Nilai: rataRata },
    { Keterangan: 'Nilai Tertinggi', Nilai: tertinggi },
    { Keterangan: 'Nilai Terendah', Nilai: terendah },
  ];

  const wb = XLSX.utils.book_new();
  const wsData = XLSX.utils.json_to_sheet(rows);
  const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
  XLSX.utils.book_append_sheet(wb, wsData, 'Rekap Nilai');
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Statistik Ringkas');
  XLSX.writeFile(wb, `Rekap_Nilai_${SCHOOL_CONFIG.MATA_PELAJARAN}_Kelas_${SCHOOL_CONFIG.KELAS}.xlsx`);
}

export function exportItemAnalysisExcel(
  results: ExamResult[],
  questions: Question[],
  itemStats: ItemStat[],
  allResponses: Map<string, Record<number, ItemResponse>>
): void {
  const matrixRows = results.map((res, idx) => {
    const respMap = allResponses.get(getStudentResultKey(res)) || {};
    const row: Record<string, string | number> = {
      No: idx + 1,
      Absen: res.noAbsen || '-',
      'Nama Siswa': res.nama,
    };
    questions.forEach((q, qIdx) => {
      const resp = respMap[q.id];
      row[`S${qIdx + 1}`] = resp?.status === 'benar' ? 1 : resp?.status === 'sebagian' ? 0.5 : 0;
    });
    row['Skor Benar'] = res.benar;
    row['Nilai Akhir'] = res.nilai;
    row['Status'] = res.status === 'Lulus' || res.nilai >= SCHOOL_CONFIG.KKTP ? 'Tuntas' : 'Remedial';
    return row;
  });

  const statRows = itemStats.map((stat, idx) => ({
    'No Soal': stat.noSoal,
    Elemen: stat.elemen,
    'Materi / Topik': stat.topic,
    'Level Kognitif': stat.levelKognitif,
    'Kunci Jawaban': getCorrectAnswerLabel(questions[idx]),
    'Jumlah Benar': stat.correctCount,
    'Jumlah Salah': stat.wrongCount,
    '% Ketercapaian': `${stat.persentaseKetercapaian}%`,
    'Indeks Kesukaran (P)': stat.tingkatKesukaran,
    'Klasifikasi Kesukaran': stat.klasifikasiKesukaran,
    'Daya Pembeda (D)': stat.dayaPembeda,
    'Klasifikasi Daya Pembeda': stat.klasifikasiDayaPembeda,
  }));

  const wb = XLSX.utils.book_new();
  const wsMatrix = XLSX.utils.json_to_sheet(matrixRows);
  const wsStats = XLSX.utils.json_to_sheet(statRows);
  XLSX.utils.book_append_sheet(wb, wsMatrix, 'Matriks Respon Siswa');
  XLSX.utils.book_append_sheet(wb, wsStats, 'Analisis Butir Soal');
  XLSX.writeFile(wb, `Analisis_Butir_Soal_${SCHOOL_CONFIG.MATA_PELAJARAN}_Kelas_${SCHOOL_CONFIG.KELAS}.xlsx`);
}
