import { jsPDF } from 'jspdf';
import { SCHOOL_CONFIG } from '../config/schoolConfig';
import { buildBlueprintSummary, getCorrectAnswerLabel } from '../data/questions';
import { computeItemAnalysis, getStudentResultKey } from '../services/examService';
import { ExamResult, Question } from '../types';

function formatIndonesianDate(date = new Date()): string {
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function drawOfficialHeader(doc: jsPDF, pageWidth: number, marginX: number): number {
  let y = 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('PEMERINTAH KABUPATEN JEMBRANA', pageWidth / 2, y, { align: 'center' });
  y += 4.5;
  doc.text('DINAS PENDIDIKAN KEPEMUDAAN DAN OLAHRAGA', pageWidth / 2, y, { align: 'center' });
  y += 5.5;
  doc.setFontSize(13);
  doc.text(SCHOOL_CONFIG.SEKOLAH, pageWidth / 2, y, { align: 'center' });
  y += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(SCHOOL_CONFIG.ALAMAT_SEKOLAH, pageWidth / 2, y, { align: 'center' });
  y += 2.5;
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.8);
  doc.line(marginX, y, pageWidth - marginX, y);
  doc.setLineWidth(0.2);
  doc.line(marginX, y + 0.8, pageWidth - marginX, y + 0.8);
  return y + 6;
}

async function svgStringToPngDataUrl(svgString: string, width = 540, height = 190): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = width * 2;
          canvas.height = height * 2;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(url);
            resolve(null);
            return;
          }
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const png = canvas.toDataURL('image/png');
          URL.revokeObjectURL(url);
          resolve(png);
        } catch {
          URL.revokeObjectURL(url);
          resolve(null);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    } catch {
      resolve(null);
    }
  });
}

async function imageUrlToDataUrl(
  imageUrl: string
): Promise<{ dataUrl: string; width: number; height: number } | null> {
  return new Promise((resolve) => {
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || img.width || 400;
          canvas.height = img.naturalHeight || img.height || 300;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(null);
            return;
          }
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve({
            dataUrl: canvas.toDataURL('image/jpeg', 0.92),
            width: canvas.width,
            height: canvas.height,
          });
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = imageUrl;
    } catch {
      resolve(null);
    }
  });
}

export function exportStudentResultPdf(result: ExamResult): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = drawOfficialHeader(doc, pageWidth, 15);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('LEMBAR LAPORAN HASIL TES SUMATIF', pageWidth / 2, y, { align: 'center' });
  y += 5;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Tahun Ajaran 2026/2027', pageWidth / 2, y, { align: 'center' });
  y += 9;

  doc.setDrawColor(200, 200, 200);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(15, y, pageWidth - 30, 36, 2, 2, 'FD');

  doc.setFontSize(10);
  y += 7;
  doc.setFont('helvetica', 'bold');
  doc.text('Nama Peserta', 20, y);
  doc.setFont('helvetica', 'normal');
  doc.text(`: ${result.nama}`, 58, y);
  doc.setFont('helvetica', 'bold');
  doc.text('Mata Pelajaran', 115, y);
  doc.setFont('helvetica', 'normal');
  doc.text(`: ${result.mataPelajaran || SCHOOL_CONFIG.MATA_PELAJARAN}`, 150, y);

  y += 7;
  doc.setFont('helvetica', 'bold');
  doc.text('Nomor Absen', 20, y);
  doc.setFont('helvetica', 'normal');
  doc.text(`: ${result.noAbsen}`, 58, y);
  doc.setFont('helvetica', 'bold');
  doc.text('Materi Pokok', 115, y);
  doc.setFont('helvetica', 'normal');
  doc.text(`: ${SCHOOL_CONFIG.MATERI}`, 150, y, { maxWidth: 45 });

  y += 7;
  doc.setFont('helvetica', 'bold');
  doc.text('Kelas', 20, y);
  doc.setFont('helvetica', 'normal');
  doc.text(`: ${result.kelas || SCHOOL_CONFIG.KELAS}`, 58, y);
  doc.setFont('helvetica', 'bold');
  doc.text('Standar KKTP', 115, y);
  doc.setFont('helvetica', 'normal');
  doc.text(`: ${SCHOOL_CONFIG.KKTP} (Skala 100)`, 150, y);

  y += 7;
  doc.setFont('helvetica', 'bold');
  doc.text('Waktu Submit', 20, y);
  doc.setFont('helvetica', 'normal');
  doc.text(`: ${result.timestamp}`, 58, y);
  y += 13;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('A. Hasil Perolehan Nilai Tes', 15, y);
  y += 5;

  doc.setFillColor(30, 58, 138);
  doc.rect(15, y, pageWidth - 30, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.text('Komponen Penilaian', 20, y + 5.5);
  doc.text('Jumlah / Nilai', pageWidth - 20, y + 5.5, { align: 'right' });
  doc.setTextColor(0, 0, 0);
  y += 8;

  const totalSoal = (result.benar || 0) + (result.salah || 0) > 0 ? Math.round((result.benar || 0) + (result.salah || 0)) : 30;
  const integrityText =
    result.submissionReason === 'violation_limit'
      ? 'Dihentikan Otomatis (3x Pelanggaran Pindah Tab)'
      : result.submissionReason === 'time_up'
        ? `Waktu Habis ${SCHOOL_CONFIG.DURASI_MENIT} Menit (Auto-Submit)`
        : result.violationsCount && result.violationsCount > 0
          ? `${result.violationsCount}x Peringatan Berpindah Tab`
          : 'Tertib (0 Pelanggaran)';
  const isPassed = result.status === 'Lulus' || result.nilai >= SCHOOL_CONFIG.KKTP;

  const rows = [
    { label: 'Jumlah Soal Keseluruhan', value: `${totalSoal} Butir Soal` },
    { label: 'Jumlah Jawaban Benar', value: `${result.benar} Soal` },
    { label: 'Jumlah Jawaban Salah / Tidak Tepat', value: `${result.salah} Soal` },
    { label: 'Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)', value: `${SCHOOL_CONFIG.KKTP}` },
    { label: 'Nilai Akhir Tes Sumatif', value: `${result.nilai}` },
    { label: 'Status Ketuntasan', value: isPassed ? 'LULUS (TUNTAS)' : 'BELUM LULUS (REMEDIAL)' },
    { label: 'Catatan Integritas Ujian', value: integrityText },
  ];

  rows.forEach((row, idx) => {
    doc.setFillColor(idx % 2 === 0 ? 255 : 248, idx % 2 === 0 ? 255 : 250, idx % 2 === 0 ? 255 : 252);
    doc.rect(15, y, pageWidth - 30, 8, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.rect(15, y, pageWidth - 30, 8, 'S');
    doc.setFont('helvetica', idx >= 4 ? 'bold' : 'normal');
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.text(row.label, 20, y + 5.5);
    if (idx === 5) {
      doc.setTextColor(isPassed ? 22 : 180, isPassed ? 101 : 83, isPassed ? 52 : 9);
    }
    doc.text(row.value, pageWidth - 20, y + 5.5, { align: 'right' });
    doc.setTextColor(0, 0, 0);
    y += 8;
  });

  y += 14;
  const today = formatIndonesianDate();
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('Mengetahui,', 20, y);
  doc.text('Orang Tua / Wali Murid,', 20, y + 5);
  doc.text(`Jembrana, ${today}`, pageWidth - 75, y);
  doc.text('Guru Kelas VI,', pageWidth - 75, y + 5);

  y += 24;
  doc.setFont('helvetica', 'bold');
  doc.text('( .............................. )', 20, y);
  doc.text(SCHOOL_CONFIG.GURU, pageWidth - 75, y);
  doc.line(pageWidth - 75, y + 1, pageWidth - 20, y + 1);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`NIPPPK. ${SCHOOL_CONFIG.NIP_GURU}`, pageWidth - 75, y + 5.5);

  y += 14;
  doc.text('Mengetahui,', pageWidth / 2, y, { align: 'center' });
  doc.text(`Kepala ${SCHOOL_CONFIG.SEKOLAH},`, pageWidth / 2, y + 5, { align: 'center' });
  y += 23;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(SCHOOL_CONFIG.KEPALA_SEKOLAH, pageWidth / 2, y, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`NIP. ${SCHOOL_CONFIG.NIP_KEPALA_SEKOLAH}`, pageWidth / 2, y + 5, { align: 'center' });

  const safeName = (result.nama || 'Siswa').replace(/[^a-zA-Z0-9_-]+/g, '_');
  doc.save(`Hasil_Tes_${safeName}_Kelas_${SCHOOL_CONFIG.KELAS}.pdf`);
}

export function exportRecapPdf(results: ExamResult[]): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - 24;

  const total = results.length;
  const passed = results.filter((r) => r.status === 'Lulus' || r.nilai >= SCHOOL_CONFIG.KKTP).length;
  const remedial = total - passed;
  const pct = total > 0 ? Math.round((passed / total) * 100) : 0;
  const avg = total > 0 ? (results.reduce((s, r) => s + (Number(r.nilai) || 0), 0) / total).toFixed(1) : '0';
  const maxScore = total > 0 ? Math.max(...results.map((r) => Number(r.nilai) || 0)) : 0;
  const minScore = total > 0 ? Math.min(...results.map((r) => Number(r.nilai) || 0)) : 0;

  let y = drawOfficialHeader(doc, pageWidth, 12);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('DAFTAR REKAPITULASI NILAI HASIL TES SUMATIF', pageWidth / 2, y, { align: 'center' });
  y += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    `Mata Pelajaran: ${SCHOOL_CONFIG.MATA_PELAJARAN} • Kelas ${SCHOOL_CONFIG.KELAS} • KKTP: ${SCHOOL_CONFIG.KKTP}`,
    pageWidth / 2,
    y,
    { align: 'center' }
  );
  y += 5;

  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(12, y, contentWidth, 10, 1.5, 1.5, 'FD');
  doc.setFontSize(7.8);
  doc.setTextColor(30, 41, 59);
  doc.text(
    `Total Peserta: ${total}  |  Tuntas: ${passed} (${pct}%)  |  Remedial: ${remedial}  |  Rata-rata: ${avg}  |  Tertinggi: ${maxScore}  |  Terendah: ${minScore}`,
    pageWidth / 2,
    y + 6.2,
    { align: 'center' }
  );
  y += 14;

  const cols = [
    { key: 'no', title: 'No', width: 9, align: 'center' as const },
    { key: 'noAbsen', title: 'Absen', width: 13, align: 'center' as const },
    { key: 'nama', title: 'Nama Siswa', width: 54, align: 'left' as const },
    { key: 'kelas', title: 'Kelas', width: 14, align: 'center' as const },
    { key: 'benar', title: 'Benar', width: 14, align: 'center' as const },
    { key: 'salah', title: 'Salah', width: 14, align: 'center' as const },
    { key: 'nilai', title: 'Nilai', width: 15, align: 'center' as const },
    { key: 'status', title: 'Status', width: 25, align: 'center' as const },
    { key: 'timestamp', title: 'Waktu Submit', width: 28, align: 'center' as const },
  ];

  const drawTableHeader = (topY: number) => {
    doc.setFillColor(30, 58, 138);
    doc.rect(12, topY, contentWidth, 7.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    let x = 12;
    cols.forEach((col) => {
      const textX = col.align === 'center' ? x + col.width / 2 : x + 2;
      doc.text(col.title, textX, topY + 5, { align: col.align });
      x += col.width;
    });
    doc.setTextColor(0, 0, 0);
  };

  drawTableHeader(y);
  y += 7.5;

  results.forEach((row, idx) => {
    if (y + 7 > pageHeight - 38) {
      doc.addPage();
      y = 16;
      drawTableHeader(y);
      y += 7.5;
    }

    const isEven = idx % 2 === 0;
    const isPassed = row.status === 'Lulus' || row.nilai >= SCHOOL_CONFIG.KKTP;
    doc.setFillColor(isEven ? 255 : 248, isEven ? 255 : 250, isEven ? 255 : 252);
    doc.rect(12, y, contentWidth, 6.5, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.rect(12, y, contentWidth, 6.5, 'S');

    let x = 12;
    cols.forEach((col) => {
      let val = '';
      if (col.key === 'no') val = String(idx + 1);
      else if (col.key === 'noAbsen') val = String(row.noAbsen || '-');
      else if (col.key === 'nama') val = doc.splitTextToSize(row.nama || 'Siswa', col.width - 3)[0] || row.nama;
      else if (col.key === 'kelas') val = String(row.kelas || SCHOOL_CONFIG.KELAS);
      else if (col.key === 'benar') val = String(row.benar ?? 0);
      else if (col.key === 'salah') val = String(row.salah ?? 0);
      else if (col.key === 'nilai') val = String(row.nilai ?? 0);
      else if (col.key === 'status') val = isPassed ? 'Lulus' : 'Remedial';
      else if (col.key === 'timestamp') val = String(row.timestamp || '-').slice(0, 19);

      doc.setFont('helvetica', col.key === 'nilai' || col.key === 'status' ? 'bold' : 'normal');
      doc.setFontSize(7.4);
      if (col.key === 'status' || col.key === 'nilai') {
        doc.setTextColor(isPassed ? 22 : 185, isPassed ? 101 : 28, isPassed ? 52 : 28);
      } else {
        doc.setTextColor(30, 41, 59);
      }

      const textX = col.align === 'center' ? x + col.width / 2 : x + 2;
      doc.text(val, textX, y + 4.4, { align: col.align });
      x += col.width;
    });
    y += 6.5;
  });

  if (y + 38 > pageHeight - 15) {
    doc.addPage();
    y = 18;
  } else {
    y += 10;
  }

  const today = formatIndonesianDate();
  const rightX = pageWidth - 14 - 55;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text('Mengetahui,', 20, y);
  doc.text('Kepala Sekolah,', 20, y + 4.5);
  doc.text(`Jembrana, ${today}`, rightX, y);
  doc.text('Guru Kelas VI,', rightX, y + 4.5);

  const signY = y + 21;
  doc.setFont('helvetica', 'bold');
  doc.text(SCHOOL_CONFIG.KEPALA_SEKOLAH, 20, signY);
  doc.line(20, signY + 1, 75, signY + 1);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`NIP. ${SCHOOL_CONFIG.NIP_KEPALA_SEKOLAH}`, 20, signY + 5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(SCHOOL_CONFIG.GURU, rightX, signY);
  doc.line(rightX, signY + 1, rightX + 55, signY + 1);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`NIPPPK. ${SCHOOL_CONFIG.NIP_GURU}`, rightX, signY + 5);

  doc.save(`Rekap_Nilai_${SCHOOL_CONFIG.MATA_PELAJARAN}_Kelas_${SCHOOL_CONFIG.KELAS}.pdf`);
}

export function exportBlueprintPdf(questions: Question[]): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - 28;
  const summary = buildBlueprintSummary(questions);

  let y = drawOfficialHeader(doc, pageWidth, 14);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('MATRIKS KISI-KISI PENULISAN SOAL TES SUMATIF', pageWidth / 2, y, { align: 'center' });
  y += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    `Kurikulum Merdeka • Mata Pelajaran: ${SCHOOL_CONFIG.MATA_PELAJARAN} • Fase C / Kelas ${SCHOOL_CONFIG.KELAS} • Tahun Ajaran 2026/2027`,
    pageWidth / 2,
    y,
    { align: 'center' }
  );
  y += 6;

  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, y, contentWidth, 10, 1.5, 1.5, 'FD');
  const l1 = summary.levelDistribution.find((d) => d.level === 'L1')?.count || 0;
  const l2 = summary.levelDistribution.find((d) => d.level === 'L2')?.count || 0;
  const l3 = summary.levelDistribution.find((d) => d.level === 'L3')?.count || 0;
  const pg = summary.typeDistribution.find((d) => d.type === 'pg')?.count || 0;
  const pgk = summary.typeDistribution.find((d) => d.type === 'pgk')?.count || 0;
  const pgkKat = summary.typeDistribution.find((d) => d.type === 'pgk_kategori')?.count || 0;
  doc.setFontSize(7.5);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `Total: ${summary.total} Butir Soal  |  Level Kognitif: L1 (Pemahaman)=${l1}, L2 (Aplikasi)=${l2}, L3 (Penalaran HOTS)=${l3}  |  Bentuk Soal: Pilihan Ganda (PG)=${pg}, PG Kompleks (PGK)=${pgk}, Benar/Salah (PGK Kategori)=${pgkKat}`,
    pageWidth / 2,
    y + 6.2,
    { align: 'center' }
  );
  y += 13;

  const cols = [
    { key: 'no', title: 'No', width: 9, align: 'center' as const },
    { key: 'elemen', title: 'Elemen / CP', width: 30, align: 'left' as const },
    { key: 'tp', title: 'Tujuan Pembelajaran (TP)', width: 62, align: 'left' as const },
    { key: 'materi', title: 'Materi Pokok', width: 33, align: 'left' as const },
    { key: 'indikator', title: 'Indikator Soal', width: 73, align: 'left' as const },
    { key: 'level', title: 'Level', width: 14, align: 'center' as const },
    { key: 'bentuk', title: 'Bentuk', width: 28, align: 'center' as const },
    { key: 'kunci', title: 'Kunci / Bobot', width: 20, align: 'center' as const },
  ];

  const drawHeader = (topY: number) => {
    doc.setFillColor(30, 58, 138);
    doc.rect(14, topY, contentWidth, 7, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    let x = 14;
    cols.forEach((col) => {
      const textX = col.align === 'center' ? x + col.width / 2 : x + 2;
      doc.text(col.title, textX, topY + 4.8, { align: col.align });
      x += col.width;
    });
    doc.setTextColor(0, 0, 0);
  };

  drawHeader(y);
  y += 7;

  summary.blueprints.forEach((item, idx) => {
    const tpLines = doc.splitTextToSize(item.tujuanPembelajaran, cols[2].width - 3);
    const indLines = doc.splitTextToSize(item.indikatorSoal, cols[4].width - 3);
    const matLines = doc.splitTextToSize(item.materiPokok, cols[3].width - 3);
    const maxLines = Math.max(tpLines.length, indLines.length, matLines.length, 1);
    const rowHeight = Math.max(7.5, maxLines * 3.4 + 2.5);

    if (y + rowHeight > pageHeight - 35) {
      doc.addPage();
      y = 14;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text('Lanjutan Matriks Kisi-Kisi Penulisan Soal:', 14, y - 2);
      drawHeader(y);
      y += 7;
    }

    const isEven = idx % 2 === 0;
    doc.setFillColor(isEven ? 255 : 248, isEven ? 255 : 250, isEven ? 255 : 252);
    doc.rect(14, y, contentWidth, rowHeight, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.rect(14, y, contentWidth, rowHeight, 'S');

    let x = 14;
    cols.forEach((col) => {
      doc.setDrawColor(226, 232, 240);
      doc.line(x, y, x, y + rowHeight);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      doc.setTextColor(30, 41, 59);

      if (col.key === 'no') {
        doc.setFont('helvetica', 'bold');
        doc.text(String(item.noSoal), x + col.width / 2, y + 4.5, { align: 'center' });
      } else if (col.key === 'elemen') {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(29, 78, 216);
        const elemLines = doc.splitTextToSize(item.elemen, col.width - 3);
        doc.text(elemLines, x + 2, y + 3.8);
      } else if (col.key === 'tp') {
        doc.text(tpLines, x + 2, y + 3.8);
      } else if (col.key === 'materi') {
        doc.text(matLines, x + 2, y + 3.8);
      } else if (col.key === 'indikator') {
        doc.text(indLines, x + 2, y + 3.8);
      } else if (col.key === 'level') {
        doc.setFont('helvetica', 'bold');
        if (item.levelKognitif === 'L1') doc.setTextColor(16, 185, 129);
        else if (item.levelKognitif === 'L2') doc.setTextColor(37, 99, 235);
        else doc.setTextColor(217, 119, 6);
        doc.text(item.levelKognitif, x + col.width / 2, y + 4.5, { align: 'center' });
      } else if (col.key === 'bentuk') {
        const label = item.bentukSoal.includes('Kategori')
          ? 'PGK Kategori (B/S)'
          : item.bentukSoal.includes('Kompleks')
            ? 'PGK (Kompleks)'
            : 'Pilihan Ganda';
        doc.text(label, x + col.width / 2, y + 4.5, { align: 'center' });
      } else if (col.key === 'kunci') {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(item.kunciJawaban, x + col.width / 2, y + 3.8, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.5);
        doc.setTextColor(100, 116, 139);
        doc.text(`Skor: ${item.bobotSkor}`, x + col.width / 2, y + 7, { align: 'center' });
      }
      x += col.width;
    });
    y += rowHeight;
  });

  if (y + 35 > pageHeight - 15) {
    doc.addPage();
    y = 18;
  } else {
    y += 8;
  }

  const today = formatIndonesianDate();
  const rightX = pageWidth - 14 - 65;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text('Mengetahui,', 28, y);
  doc.text('Kepala Sekolah,', 28, y + 4.5);
  doc.text(`Jembrana, ${today}`, rightX, y);
  doc.text('Guru Mata Pelajaran,', rightX, y + 4.5);

  const signY = y + 21;
  doc.setFont('helvetica', 'bold');
  doc.text(SCHOOL_CONFIG.KEPALA_SEKOLAH, 28, signY);
  doc.line(28, signY + 1, 83, signY + 1);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`NIP. ${SCHOOL_CONFIG.NIP_KEPALA_SEKOLAH}`, 28, signY + 5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(SCHOOL_CONFIG.GURU, rightX, signY);
  doc.line(rightX, signY + 1, rightX + 55, signY + 1);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`NIPPPK. ${SCHOOL_CONFIG.NIP_GURU}`, rightX, signY + 5);

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Dokumen Kisi-Kisi Soal Kurikulum Merdeka • ${SCHOOL_CONFIG.SEKOLAH} • Dicetak otomatis sistem`,
      14,
      pageHeight - 6
    );
    doc.text(`Halaman ${p} dari ${totalPages}`, pageWidth - 14, pageHeight - 6, { align: 'right' });
  }

  doc.save(`Kisi_Kisi_Soal_${SCHOOL_CONFIG.MATA_PELAJARAN.replace(/\s+/g, '_')}_Kelas_${SCHOOL_CONFIG.KELAS}.pdf`);
}

export function exportItemAnalysisPdf(results: ExamResult[], questions: Question[]): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - 20;
  const { itemStats, allResponses } = computeItemAnalysis(results, questions);

  let y = drawOfficialHeader(doc, pageWidth, 10);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('LAPORAN ANALISIS BUTIR SOAL DAN MATRIKS RESPON SISWA', pageWidth / 2, y, { align: 'center' });
  y += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(
    `Mata Pelajaran: ${SCHOOL_CONFIG.MATA_PELAJARAN} • Materi: ${SCHOOL_CONFIG.MATERI} • Kelas ${SCHOOL_CONFIG.KELAS} • KKTP: ${SCHOOL_CONFIG.KKTP} • Total Siswa: ${results.length}`,
    pageWidth / 2,
    y,
    { align: 'center' }
  );
  y += 6;

  const matrixSpace = contentWidth - 95;
  const cellWidth = Math.min(6.5, matrixSpace / Math.max(1, questions.length));

  const drawHeader = (topY: number) => {
    doc.setFillColor(30, 58, 138);
    doc.rect(10, topY, contentWidth, 7, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    let x = 10;
    doc.text('No', x + 3.5, topY + 4.8, { align: 'center' });
    x += 7;
    doc.text('Absen', x + 5, topY + 4.8, { align: 'center' });
    x += 10;
    doc.text('Nama Siswa', x + 2, topY + 4.8);
    x += 38;
    questions.forEach((_, idx) => {
      doc.text(`S${idx + 1}`, x + cellWidth / 2, topY + 4.8, { align: 'center' });
      x += cellWidth;
    });
    doc.text('Skor', x + 6, topY + 4.8, { align: 'center' });
    x += 12;
    doc.text('Nilai', x + 6, topY + 4.8, { align: 'center' });
    x += 12;
    doc.text('Status', x + 8, topY + 4.8, { align: 'center' });
    doc.setTextColor(0, 0, 0);
  };

  drawHeader(y);
  y += 7;

  results.forEach((res, idx) => {
    if (y + 6 > pageHeight - 45) {
      doc.addPage();
      y = 14;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text('Lanjutan Matriks Respon Butir Soal Siswa:', 10, y - 2);
      drawHeader(y);
      y += 7;
    }

    const respMap = allResponses.get(getStudentResultKey(res)) || {};
    const isPassed = res.status === 'Lulus' || res.nilai >= SCHOOL_CONFIG.KKTP;
    const isEven = idx % 2 === 0;
    doc.setFillColor(isEven ? 255 : 248, isEven ? 255 : 250, isEven ? 255 : 252);
    doc.rect(10, y, contentWidth, 5.8, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.rect(10, y, contentWidth, 5.8, 'S');

    let x = 10;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(30, 41, 59);
    doc.text(String(idx + 1), x + 3.5, y + 4.2, { align: 'center' });
    x += 7;
    doc.text(String(res.noAbsen || '-'), x + 5, y + 4.2, { align: 'center' });
    x += 10;
    const shortName = doc.splitTextToSize(res.nama || 'Siswa', 35)[0] || res.nama;
    doc.text(shortName, x + 2, y + 4.2);
    x += 38;

    questions.forEach((q) => {
      const resp = respMap[q.id];
      if (resp?.status === 'benar') {
        doc.setFillColor(220, 252, 231);
        doc.rect(x + 0.3, y + 0.5, cellWidth - 0.6, 4.8, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(22, 101, 52);
        doc.text('1', x + cellWidth / 2, y + 4.1, { align: 'center' });
      } else if (resp?.status === 'sebagian') {
        doc.setFillColor(254, 243, 199);
        doc.rect(x + 0.3, y + 0.5, cellWidth - 0.6, 4.8, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(180, 83, 9);
        doc.text('½', x + cellWidth / 2, y + 4.1, { align: 'center' });
      } else {
        doc.setFillColor(254, 226, 226);
        doc.rect(x + 0.3, y + 0.5, cellWidth - 0.6, 4.8, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(185, 28, 28);
        doc.text('0', x + cellWidth / 2, y + 4.1, { align: 'center' });
      }
      x += cellWidth;
    });

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text(String(res.benar ?? 0), x + 6, y + 4.2, { align: 'center' });
    x += 12;
    doc.setTextColor(isPassed ? 22 : 185, isPassed ? 101 : 28, isPassed ? 52 : 28);
    doc.text(String(res.nilai ?? 0), x + 6, y + 4.2, { align: 'center' });
    x += 12;
    doc.text(isPassed ? 'Tuntas' : 'Remedial', x + 8, y + 4.2, { align: 'center' });
    y += 5.8;
  });

  const summaryRows = [
    {
      label: 'Kunci Jawaban',
      valGetter: (i: number) => getCorrectAnswerLabel(questions[i]),
      bgColor: [241, 245, 249] as const,
      textColor: [30, 41, 59] as const,
    },
    {
      label: 'Σ Benar',
      valGetter: (i: number) => String(itemStats[i]?.correctCount ?? 0),
      bgColor: [236, 253, 245] as const,
      textColor: [6, 95, 70] as const,
    },
    {
      label: '% Ketercapaian',
      valGetter: (i: number) => `${itemStats[i]?.persentaseKetercapaian ?? 0}%`,
      bgColor: [239, 246, 255] as const,
      textColor: [29, 78, 216] as const,
    },
    {
      label: 'Tingkat Kesukaran',
      valGetter: (i: number) => {
        const k = itemStats[i]?.klasifikasiKesukaran || 'Sedang';
        return k === 'Mudah' ? 'M' : k === 'Sedang' ? 'Sd' : 'Sk';
      },
      bgColor: [254, 242, 242] as const,
      textColor: [153, 27, 27] as const,
    },
    {
      label: 'Daya Pembeda (D)',
      valGetter: (i: number) => String(itemStats[i]?.dayaPembeda ?? 0),
      bgColor: [250, 245, 255] as const,
      textColor: [107, 33, 168] as const,
    },
  ];

  summaryRows.forEach((sr) => {
    if (y + 5.5 > pageHeight - 35) {
      doc.addPage();
      y = 15;
    }
    doc.setFillColor(sr.bgColor[0], sr.bgColor[1], sr.bgColor[2]);
    doc.rect(10, y, contentWidth, 5.2, 'F');
    doc.setDrawColor(203, 213, 225);
    doc.rect(10, y, contentWidth, 5.2, 'S');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(sr.textColor[0], sr.textColor[1], sr.textColor[2]);
    doc.text(sr.label, 63, y + 3.8, { align: 'right' });
    let x = 65;
    questions.forEach((_, idx) => {
      doc.text(sr.valGetter(idx), x + cellWidth / 2, y + 3.8, { align: 'center' });
      x += cellWidth;
    });
    y += 5.2;
  });

  if (y + 35 > pageHeight - 15) {
    doc.addPage();
    y = 18;
  } else {
    y += 8;
  }

  const today = formatIndonesianDate();
  const rightX = pageWidth - 10 - 65;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text('Mengetahui,', 24, y);
  doc.text('Kepala Sekolah,', 24, y + 4.5);
  doc.text(`Jembrana, ${today}`, rightX, y);
  doc.text('Guru Mata Pelajaran,', rightX, y + 4.5);

  const signY = y + 21;
  doc.setFont('helvetica', 'bold');
  doc.text(SCHOOL_CONFIG.KEPALA_SEKOLAH, 24, signY);
  doc.line(24, signY + 1, 79, signY + 1);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`NIP. ${SCHOOL_CONFIG.NIP_KEPALA_SEKOLAH}`, 24, signY + 5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(SCHOOL_CONFIG.GURU, rightX, signY);
  doc.line(rightX, signY + 1, rightX + 55, signY + 1);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`NIPPPK. ${SCHOOL_CONFIG.NIP_GURU}`, rightX, signY + 5);

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Dokumen Analisis Butir Soal Empiris • ${SCHOOL_CONFIG.SEKOLAH} • Dicetak otomatis sistem`,
      10,
      pageHeight - 6
    );
    doc.text(`Halaman ${p} dari ${totalPages}`, pageWidth - 10, pageHeight - 6, { align: 'right' });
  }

  doc.save(`Analisis_Butir_Soal_${SCHOOL_CONFIG.MATA_PELAJARAN}_Kelas_${SCHOOL_CONFIG.KELAS}.pdf`);
}

export async function exportExamPaperPdf(questions: Question[]): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let y = drawOfficialHeader(doc, pageWidth, 14);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text(`NASKAH SOAL TES SUMATIF ${SCHOOL_CONFIG.MATA_PELAJARAN.toUpperCase()}`, pageWidth / 2, y, { align: 'center' });
  y += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(
    `Kelas ${SCHOOL_CONFIG.KELAS} • Materi Pokok: ${SCHOOL_CONFIG.MATERI} • Alokasi Waktu: ${SCHOOL_CONFIG.DURASI_MENIT} Menit • Tahun Ajaran 2026/2027`,
    pageWidth / 2,
    y,
    { align: 'center' }
  );
  y += 6;

  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, y, pageWidth - 28, 14, 1.5, 1.5, 'FD');
  doc.setFontSize(8.5);
  doc.text('Nama Siswa : ________________________________________', 18, y + 5.5);
  doc.text('No. Absen : ________', 135, y + 5.5);
  doc.text('Petunjuk   : Pilihlah satu jawaban yang paling tepat (A, B, C, atau D)!', 18, y + 11);
  y += 20;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 16) {
      doc.addPage();
      y = 16;
    }
  };

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const cleanText = `${i + 1}. ${q.text}`;
    const textLines = doc.splitTextToSize(cleanText, pageWidth - 30);
    const optionLines = (q.options || []).map((opt) =>
      doc.splitTextToSize(`${opt.id}. ${opt.text}`, pageWidth - 38)
    );
    const imgPng = q.imageSvg ? await svgStringToPngDataUrl(q.imageSvg) : null;
    const rasterImg = !imgPng && q.imageUrl ? await imageUrlToDataUrl(q.imageUrl) : null;

    let rasterW = 0;
    let rasterH = 0;
    if (rasterImg) {
      const maxW = 55;
      const maxH = 34;
      const ratio = rasterImg.width / Math.max(1, rasterImg.height);
      rasterW = maxW;
      rasterH = maxW / ratio;
      if (rasterH > maxH) {
        rasterH = maxH;
        rasterW = maxH * ratio;
      }
    }

    const estimatedHeight =
      textLines.length * 4.5 +
      (imgPng ? 45 : rasterImg ? rasterH + 4 : 0) +
      optionLines.reduce((sum, lines) => sum + lines.length * 4.2 + 1, 0) +
      8;
    ensureSpace(Math.min(estimatedHeight, 85));

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(textLines, 14, y);
    y += textLines.length * 4.5 + 2;

    if (imgPng) {
      ensureSpace(46);
      doc.addImage(imgPng, 'PNG', 18, y, 120, 42.22);
      y += 45;
    } else if (rasterImg) {
      ensureSpace(rasterH + 4);
      doc.addImage(rasterImg.dataUrl, 'JPEG', 18, y, rasterW, rasterH);
      y += rasterH + 3.5;
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    optionLines.forEach((lines) => {
      ensureSpace(lines.length * 4.2 + 2);
      doc.text(lines, 20, y);
      y += lines.length * 4.2 + 1;
    });
    y += 3.5;
  }

  // Kunci Jawaban & Pembahasan section on new page
  doc.addPage();
  y = 16;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('KUNCI JAWABAN DAN PEMBAHASAN', pageWidth / 2, y, { align: 'center' });
  y += 7;

  questions.forEach((q, idx) => {
    const expLines = doc.splitTextToSize(q.explanation.replace(/\n+/g, ' '), pageWidth - 36);
    ensureSpace(expLines.length * 4 + 10);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(29, 78, 216);
    doc.text(`${idx + 1}. Kunci: ${getCorrectAnswerLabel(q)}`, 14, y);
    y += 4.2;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(expLines, 18, y);
    y += expLines.length * 4 + 3;
  });

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(`Naskah Soal ${SCHOOL_CONFIG.MATA_PELAJARAN} Kelas ${SCHOOL_CONFIG.KELAS} • ${SCHOOL_CONFIG.SEKOLAH}`, 14, pageHeight - 7);
    doc.text(`Halaman ${p} dari ${totalPages}`, pageWidth - 14, pageHeight - 7, { align: 'right' });
  }

  doc.save(`Naskah_Soal_${SCHOOL_CONFIG.MATA_PELAJARAN.replace(/\s+/g, '_')}_Kelas_${SCHOOL_CONFIG.KELAS}.pdf`);
}
