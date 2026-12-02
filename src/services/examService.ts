import { SCHOOL_CONFIG } from '../config/schoolConfig';
import { ExamResult, ItemResponse, ItemStat, Question } from '../types';

const LOCAL_RESULTS_KEY = 'sd3_exam_results_v2';
const GAS_URL_KEY = 'sd3_gas_url_v1';
const SYNC_CHANNEL_NAME = 'sd3_exam_sync_channel';

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getStudentResultKey(result: Pick<ExamResult, 'id' | 'nama' | 'noAbsen' | 'timestamp'>): string {
  return result.id || `${result.nama}-${result.noAbsen}-${result.timestamp}`;
}

export const examService = {
  getGasUrl(): string {
    try {
      const saved = localStorage.getItem(GAS_URL_KEY);
      if (saved && saved.trim().startsWith('http')) {
        return saved.trim();
      }
    } catch {
      // ignore storage errors
    }
    return SCHOOL_CONFIG.GOOGLE_APPS_SCRIPT_URL;
  },

  setGasUrl(url: string): void {
    try {
      const clean = url.trim();
      if (clean) {
        localStorage.setItem(GAS_URL_KEY, clean);
      } else {
        localStorage.removeItem(GAS_URL_KEY);
      }
    } catch {
      // ignore storage errors
    }
  },

  getLocalExamResults(): ExamResult[] {
    try {
      const raw = localStorage.getItem(LOCAL_RESULTS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveLocalExamResults(results: ExamResult[]): void {
    try {
      localStorage.setItem(LOCAL_RESULTS_KEY, JSON.stringify(results));
    } catch {
      // ignore storage quota errors
    }
  },

  broadcastSyncEvent(type: 'NEW_SUBMISSION' | 'DATA_CLEARED' | 'DATA_DELETED', studentName?: string): void {
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
        channel.postMessage({ type, studentName });
        channel.close();
      }
      if (type === 'NEW_SUBMISSION') {
        window.dispatchEvent(new CustomEvent('sd3_exam_submitted', { detail: { nama: studentName } }));
      }
    } catch {
      // ignore broadcast errors
    }
  },

  async submitExamResult(result: ExamResult): Promise<{ success: boolean; savedLocally: boolean; message: string }> {
    const existing = this.getLocalExamResults();
    const updated = [result, ...existing];
    this.saveLocalExamResults(updated);
    this.broadcastSyncEvent('NEW_SUBMISSION', result.nama);

    const gasUrl = this.getGasUrl();
    if (!gasUrl || !gasUrl.startsWith('http')) {
      return {
        success: true,
        savedLocally: true,
        message: 'Hasil tes berhasil disimpan di perangkat ini.',
      };
    }

    try {
      const payload = {
        timestamp: result.timestamp,
        studentName: result.nama,
        nama: result.nama,
        className: result.kelas,
        kelas: result.kelas,
        absenNumber: result.noAbsen,
        noAbsen: result.noAbsen,
        birthDate: result.tglLahir,
        tglLahir: result.tglLahir,
        correctCount: result.benar,
        benar: result.benar,
        incorrectCount: result.salah,
        salah: result.salah,
        finalScore: result.nilai,
        nilai: result.nilai,
        status: result.status,
        mataPelajaran: result.mataPelajaran || SCHOOL_CONFIG.MATA_PELAJARAN,
        subject: result.mataPelajaran || SCHOOL_CONFIG.MATA_PELAJARAN,
        sekolah: SCHOOL_CONFIG.SEKOLAH,
        violationsCount: result.violationsCount || 0,
        submissionReason: result.submissionReason || 'normal',
        terminationNote: result.terminationNote || '',
      };

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const response = await fetch(gasUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        redirect: 'follow',
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!response.ok) {
        return {
          success: true,
          savedLocally: true,
          message: `Hasil tes tersimpan di perangkat ini. (Cloud respons HTTP ${response.status})`,
        };
      }

      const rawText = await response.text();
      let parsed: { message?: string } = {};
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = {};
      }

      return {
        success: true,
        savedLocally: true,
        message:
          typeof parsed.message === 'string' && parsed.message
            ? parsed.message
            : 'Jawaban dan hasil tes berhasil disimpan ke Google Spreadsheet.',
      };
    } catch (err) {
      console.warn('Gagal sinkronisasi langsung ke Google Apps Script (tersimpan lokal):', err);
      return {
        success: true,
        savedLocally: true,
        message: 'Hasil tes tersimpan di perangkat ini. (Sinkronisasi cloud tertunda)',
      };
    }
  },

  async fetchExamResults(): Promise<ExamResult[]> {
    const localResults = this.getLocalExamResults();
    const gasUrl = this.getGasUrl();
    if (!gasUrl || !gasUrl.startsWith('http')) {
      return localResults;
    }

    try {
      const separator = gasUrl.includes('?') ? '&' : '?';
      const url = `${gasUrl}${separator}action=read&t=${Date.now()}`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const response = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!response.ok) {
        console.warn(`Google Apps Script merespons HTTP ${response.status}, menggunakan data lokal.`);
        return localResults;
      }

      const data = await response.json();
      let rows: Record<string, unknown>[] = [];
      if (Array.isArray(data)) {
        rows = data;
      } else if (data && Array.isArray(data.data)) {
        rows = data.data;
      } else if (data && data.status === 'success' && Array.isArray(data.rows)) {
        rows = data.rows;
      }

      const remoteResults: ExamResult[] = rows
        .filter((r) => {
          const name = r.Nama || r.nama || r.studentName || r['Nama Siswa'];
          return name && String(name).trim().length > 0;
        })
        .map((r, idx) => {
          const timestamp = String(r.Timestamp || r.timestamp || r.waktu || new Date().toLocaleString('id-ID'));
          const nama = String(r.studentName || r.Nama || r.nama || r['Nama Siswa'] || 'Siswa');
          const kelas = String(r.className || r.Kelas || r.kelas || SCHOOL_CONFIG.KELAS);
          const noAbsen = String(r.absenNumber || r['Nomor Absen'] || r.noAbsen || r.NoAbsen || '-');
          const benar = Number(r.correctCount ?? r.Benar ?? r.benar ?? 0);
          const salah = Number(r.incorrectCount ?? r.Salah ?? r.salah ?? 0);
          const nilai = Number(r.finalScore ?? r.Nilai ?? r.nilai ?? 0);
          const rawStatus = String(r.status || r.Status || (nilai >= SCHOOL_CONFIG.KKTP ? 'Lulus' : 'Belum Lulus'));
          const tglLahir = String(r.birthDate || r['Tanggal Lahir'] || r.tglLahir || '');
          const violationsCount = Number(r.violationsCount ?? r.pelanggaran ?? r.Pelanggaran ?? 0);
          const mataPelajaran = String(
            r['Mata Pelajaran'] || r.mataPelajaran || r.subject || r._sheetSource || SCHOOL_CONFIG.MATA_PELAJARAN
          );

          const localMatch =
            localResults.find(
              (loc) =>
                loc.nama.trim().toLowerCase() === nama.trim().toLowerCase() &&
                String(loc.noAbsen) === String(noAbsen) &&
                (loc.mataPelajaran || SCHOOL_CONFIG.MATA_PELAJARAN).toUpperCase() ===
                  mataPelajaran.toUpperCase() &&
                loc.timestamp === timestamp
            ) ||
            localResults.find(
              (loc) =>
                loc.nama.trim().toLowerCase() === nama.trim().toLowerCase() &&
                String(loc.noAbsen) === String(noAbsen) &&
                (loc.mataPelajaran || SCHOOL_CONFIG.MATA_PELAJARAN).toUpperCase() ===
                  mataPelajaran.toUpperCase()
            );

          return {
            id: localMatch?.id || String(r.id || `gas-${idx}-${timestamp}`),
            timestamp,
            nama,
            kelas,
            noAbsen,
            tglLahir,
            benar,
            salah,
            nilai,
            status: rawStatus === 'Lulus' ? 'Lulus' : 'Belum Lulus',
            mataPelajaran,
            durasiPengerjaan: localMatch?.durasiPengerjaan,
            detailJawaban: localMatch?.detailJawaban,
            itemResponses: localMatch?.itemResponses,
            violationsCount: Math.max(violationsCount, localMatch?.violationsCount || 0),
            violationLogs: Array.isArray(r.violationLogs)
              ? (r.violationLogs as ExamResult['violationLogs'])
              : localMatch?.violationLogs || [],
            submissionReason:
              r.submissionReason === 'violation_limit' ||
              violationsCount >= 3 ||
              localMatch?.submissionReason === 'violation_limit'
                ? 'violation_limit'
                : r.submissionReason === 'time_up' || localMatch?.submissionReason === 'time_up'
                  ? 'time_up'
                  : 'normal',
            terminationNote: String(
              r.terminationNote || r['Catatan Keamanan'] || r.catatan || localMatch?.terminationNote || ''
            ),
          };
        });

      const merged = [...remoteResults];
      localResults.forEach((loc) => {
        const exists = merged.some(
          (rem) =>
            rem.nama.trim().toLowerCase() === loc.nama.trim().toLowerCase() &&
            String(rem.noAbsen) === String(loc.noAbsen) &&
            (rem.mataPelajaran || SCHOOL_CONFIG.MATA_PELAJARAN).toUpperCase() ===
              (loc.mataPelajaran || SCHOOL_CONFIG.MATA_PELAJARAN).toUpperCase()
        );
        if (!exists) {
          merged.push(loc);
        }
      });

      return merged;
    } catch (err) {
      console.warn('Gagal mengambil data dari Google Apps Script, menggunakan data lokal:', err);
      return localResults;
    }
  },

  async deleteExamResult(timestamp: string, nama: string, mataPelajaran?: string): Promise<void> {
    const existing = this.getLocalExamResults();
    const filtered = existing.filter(
      (item) =>
        !(
          item.timestamp === timestamp &&
          item.nama.trim().toLowerCase() === nama.trim().toLowerCase()
        )
    );
    this.saveLocalExamResults(filtered);
    this.broadcastSyncEvent('DATA_DELETED');

    const gasUrl = this.getGasUrl();
    if (!gasUrl || !gasUrl.startsWith('http')) return;

    try {
      await fetch(gasUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'delete',
          timestamp,
          nama,
          studentName: nama,
          mataPelajaran: mataPelajaran || SCHOOL_CONFIG.MATA_PELAJARAN,
        }),
        redirect: 'follow',
      });
    } catch (err) {
      console.warn('Gagal menghapus data di Google Spreadsheet:', err);
    }
  },

  async clearAllExamResults(
    mataPelajaran?: string,
    allSheets = false
  ): Promise<{ success: boolean; message: string }> {
    const existing = this.getLocalExamResults();
    const remaining = allSheets
      ? []
      : existing.filter(
          (item) =>
            (item.mataPelajaran || SCHOOL_CONFIG.MATA_PELAJARAN).toUpperCase() !==
            (mataPelajaran || SCHOOL_CONFIG.MATA_PELAJARAN).toUpperCase()
        );
    this.saveLocalExamResults(remaining);
    this.broadcastSyncEvent('DATA_CLEARED');

    const gasUrl = this.getGasUrl();
    if (!gasUrl || !gasUrl.startsWith('http')) {
      return { success: true, message: 'Seluruh data lokal berhasil dihapus.' };
    }

    try {
      const response = await fetch(gasUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'clearAll',
          mataPelajaran: mataPelajaran || SCHOOL_CONFIG.MATA_PELAJARAN,
          allSheets,
        }),
        redirect: 'follow',
      });
      const text = await response.text();
      let parsed: { message?: string } = {};
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = {};
      }
      return {
        success: true,
        message: parsed.message || 'Data nilai siswa di Spreadsheet dan perangkat berhasil dibersihkan.',
      };
    } catch (err) {
      console.warn('Gagal mengosongkan Spreadsheet:', err);
      throw err;
    }
  },
};

export function computeItemAnalysis(results: ExamResult[], questions: Question[]) {
  const allResponses = new Map<string, Record<number, ItemResponse>>();

  results.forEach((res) => {
    const key = getStudentResultKey(res);
    if (res.itemResponses && Object.keys(res.itemResponses).length > 0) {
      allResponses.set(key, res.itemResponses);
    } else {
      // Fallback synthesis from summary counts when loaded purely from remote Sheet rows without item breakdown
      const map: Record<number, ItemResponse> = {};
      const targetCorrect = Math.round(res.benar || 0);
      questions.forEach((q, idx) => {
        const isCorrect = idx < targetCorrect;
        map[q.id] = {
          questionId: q.id,
          isCorrect,
          score: isCorrect ? 1 : 0,
          maxScore: 1,
          status: isCorrect ? 'benar' : 'salah',
          userAnswerText: isCorrect ? 'Benar' : '-',
        };
      });
      allResponses.set(key, map);
    }
  });

  const sortedStudents = [...results].sort((a, b) => (Number(b.nilai) || 0) - (Number(a.nilai) || 0));
  const groupSize = results.length >= 2 ? Math.max(1, Math.round(results.length * 0.27)) : 0;
  const upperGroup = sortedStudents.slice(0, groupSize);
  const lowerGroup = sortedStudents.slice(Math.max(0, sortedStudents.length - groupSize));

  const itemStats: ItemStat[] = questions.map((q, idx) => {
    let correctCount = 0;
    let partialCount = 0;
    let wrongCount = 0;
    let totalScore = 0;

    results.forEach((res) => {
      const resp = allResponses.get(getStudentResultKey(res))?.[q.id];
      if (resp?.status === 'benar') {
        correctCount++;
        totalScore += resp.score ?? 1;
      } else if (resp?.status === 'sebagian') {
        partialCount++;
        totalScore += resp.score ?? 0.5;
      } else {
        wrongCount++;
      }
    });

    const totalStudents = results.length;
    const p = totalStudents > 0 ? totalScore / totalStudents : 0;
    const persentaseKetercapaian = Math.round(p * 100);
    const tingkatKesukaran = Math.round(p * 100) / 100;
    const klasifikasiKesukaran: 'Mudah' | 'Sedang' | 'Sukar' =
      tingkatKesukaran > 0.7 ? 'Mudah' : tingkatKesukaran >= 0.3 ? 'Sedang' : 'Sukar';

    let dayaPembeda = 0;
    if (groupSize > 0) {
      const upperScore = upperGroup.reduce((sum, res) => {
        const r = allResponses.get(getStudentResultKey(res))?.[q.id];
        return sum + (r?.score ?? 0);
      }, 0);
      const lowerScore = lowerGroup.reduce((sum, res) => {
        const r = allResponses.get(getStudentResultKey(res))?.[q.id];
        return sum + (r?.score ?? 0);
      }, 0);
      dayaPembeda = Math.round(((upperScore - lowerScore) / groupSize) * 100) / 100;
    }

    let klasifikasiDayaPembeda = 'Belum Cukup Data';
    if (totalStudents >= 2) {
      if (dayaPembeda >= 0.4) klasifikasiDayaPembeda = 'Sangat Baik';
      else if (dayaPembeda >= 0.3) klasifikasiDayaPembeda = 'Baik';
      else if (dayaPembeda >= 0.2) klasifikasiDayaPembeda = 'Cukup';
      else klasifikasiDayaPembeda = 'Perlu Revisi';
    }

    return {
      questionId: q.id,
      noSoal: idx + 1,
      topic: q.topic,
      elemen: q.elemen,
      levelKognitif: q.levelKognitif,
      correctCount,
      partialCount,
      wrongCount,
      totalStudents,
      persentaseKetercapaian,
      tingkatKesukaran,
      klasifikasiKesukaran,
      dayaPembeda,
      klasifikasiDayaPembeda,
    };
  });

  return { itemStats, allResponses };
}
