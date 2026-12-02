export type QuestionType = 'pg' | 'pgk' | 'pgk_kategori';

export interface QuestionOption {
  id: string;
  text: string;
}

export interface QuestionStatement {
  id: string;
  text: string;
  correctAnswer: 'Benar' | 'Salah';
}

export interface Question {
  id: number;
  type: QuestionType;
  topic: string;
  difficulty: 'Mudah' | 'Sedang' | 'Sukar';
  elemen: string;
  levelKognitif: 'L1' | 'L2' | 'L3';
  text: string;
  imageSvg?: string;
  imageUrl?: string;
  options?: QuestionOption[];
  shuffledOptions?: QuestionOption[];
  statements?: QuestionStatement[];
  correctAnswer: string | string[];
  explanation: string;
}

export interface BlueprintItem {
  noSoal: number;
  elemen: string;
  tujuanPembelajaran: string;
  materiPokok: string;
  indikatorSoal: string;
  levelKognitif: 'L1' | 'L2' | 'L3';
  bentukSoal: string;
  kunciJawaban: string;
  bobotSkor: number;
}

export interface StudentIdentity {
  nama: string;
  noAbsen: string;
  tglLahir: {
    hari: string;
    bulan: string;
    tahun: string;
  };
}

export interface ViolationLog {
  timestamp: string;
  reason: string;
}

export interface ItemResponse {
  questionId: number;
  isCorrect: boolean;
  score: number;
  maxScore: number;
  status: 'benar' | 'sebagian' | 'salah';
  userAnswerText: string;
}

export interface ExamResult {
  id: string;
  timestamp: string;
  nama: string;
  kelas: string;
  noAbsen: string;
  tglLahir: string;
  benar: number;
  salah: number;
  nilai: number;
  status: 'Lulus' | 'Belum Lulus';
  mataPelajaran: string;
  durasiPengerjaan?: string;
  detailJawaban?: Record<number, unknown>;
  itemResponses?: Record<number, ItemResponse>;
  violationsCount?: number;
  violationLogs?: ViolationLog[];
  submissionReason?: 'normal' | 'violation_limit' | 'time_up';
  terminationNote?: string;
}

export interface ItemStat {
  questionId: number;
  noSoal: number;
  topic: string;
  elemen: string;
  levelKognitif: 'L1' | 'L2' | 'L3';
  correctCount: number;
  partialCount: number;
  wrongCount: number;
  totalStudents: number;
  persentaseKetercapaian: number;
  tingkatKesukaran: number;
  klasifikasiKesukaran: 'Mudah' | 'Sedang' | 'Sukar';
  dayaPembeda: number;
  klasifikasiDayaPembeda: string;
}
