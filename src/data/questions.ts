import { BlueprintItem, Question } from '../types';

export const DEFAULT_QUESTIONS: Question[] = [
  {
    id: 1,
    type: 'pg',
    topic: 'Vegetables Vocabulary',
    difficulty: 'Mudah',
    elemen: 'Vocabulary & Preferences',
    levelKognitif: 'L1',
    text: 'This vegetable name is ....',
    imageUrl: '/assets/questions/q01_corn.jpg',
    options: [
      { id: 'A', text: 'peas' },
      { id: 'B', text: 'corn' },
      { id: 'C', text: 'spinach' },
      { id: 'D', text: 'celery' },
    ],
    correctAnswer: 'B',
    explanation:
      'Gambar menunjukkan jagung, yang dalam bahasa Inggris disebut "corn". (peas = kacang polong, spinach = bayam, celery = seledri).',
  },
  {
    id: 2,
    type: 'pg',
    topic: 'Colors & Vegetables',
    difficulty: 'Mudah',
    elemen: 'Vocabulary & Preferences',
    levelKognitif: 'L1',
    text: 'The color of spinach are ....',
    imageUrl: '/assets/questions/q02_spinach.jpg',
    options: [
      { id: 'A', text: 'orange' },
      { id: 'B', text: 'red' },
      { id: 'C', text: 'white' },
      { id: 'D', text: 'green' },
    ],
    correctAnswer: 'D',
    explanation:
      'Sesuai gambar, bayam (spinach) berwarna hijau, yang dalam bahasa Inggris adalah "green".',
  },
  {
    id: 3,
    type: 'pg',
    topic: 'Vegetables Characteristics',
    difficulty: 'Mudah',
    elemen: 'Vocabulary & Preferences',
    levelKognitif: 'L1',
    text: 'The vegetable that looks like a small tree is ....',
    options: [
      { id: 'A', text: 'Broccoli' },
      { id: 'B', text: 'Corn' },
      { id: 'C', text: 'Tomato' },
      { id: 'D', text: 'Snake bean' },
    ],
    correctAnswer: 'A',
    explanation:
      'Sayuran yang bentuknya menyerupai pohon kecil (memiliki batang dan tajuk kuntum hijau di atasnya) adalah "Broccoli" (brokoli).',
  },
  {
    id: 4,
    type: 'pg',
    topic: 'Vegetables Characteristics',
    difficulty: 'Sedang',
    elemen: 'Vocabulary & Preferences',
    levelKognitif: 'L2',
    text: 'Alia likes vegetables that are red, round, and juicy. The vegetable is ....',
    options: [
      { id: 'A', text: 'Cabbage' },
      { id: 'B', text: 'Corn' },
      { id: 'C', text: 'Tomato' },
      { id: 'D', text: 'Peas' },
    ],
    correctAnswer: 'C',
    explanation:
      'Sayuran yang berwarna merah (red), berbentuk bulat (round), dan berair/segar (juicy) adalah "Tomato" (tomat).',
  },
  {
    id: 5,
    type: 'pg',
    topic: 'Likes & Dislikes',
    difficulty: 'Mudah',
    elemen: 'Vocabulary & Preferences',
    levelKognitif: 'L1',
    text: "Wawa doesn't like cabbage. She likes ....",
    imageUrl: '/assets/questions/q05_potato.jpg',
    options: [
      { id: 'A', text: 'Bean sprouts' },
      { id: 'B', text: 'snack bean' },
      { id: 'C', text: 'cucumber' },
      { id: 'D', text: 'potato' },
    ],
    correctAnswer: 'D',
    explanation:
      'Gambar menunjukkan buah kentang, yang dalam bahasa Inggris disebut "potato".',
  },
  {
    id: 6,
    type: 'pg',
    topic: 'Likes & Dislikes Grammar',
    difficulty: 'Sedang',
    elemen: 'Vocabulary & Preferences',
    levelKognitif: 'L2',
    text: 'I like bitter melon, but my sister .... it, because it is bitter.\nThe correct answer is ....',
    options: [
      { id: 'A', text: 'Like' },
      { id: 'B', text: 'Likes' },
      { id: 'C', text: 'Don’t like' },
      { id: 'D', text: 'Doesn’t like' },
    ],
    correctAnswer: 'D',
    explanation:
      'Kata "but" menunjukkan pertentangan dan subjeknya adalah "my sister" (orang ketiga tunggal/she), sehingga bentuk negatif yang tepat adalah "Doesn’t like".',
  },
  {
    id: 7,
    type: 'pg',
    topic: 'Shapes of Vegetables',
    difficulty: 'Mudah',
    elemen: 'Vocabulary & Preferences',
    levelKognitif: 'L1',
    text: 'The shape of snake beans is ....',
    options: [
      { id: 'A', text: 'Round' },
      { id: 'B', text: 'Long' },
      { id: 'C', text: 'Short' },
      { id: 'D', text: 'Big' },
    ],
    correctAnswer: 'B',
    explanation:
      'Kacang panjang (snake beans / yardlong beans) memiliki bentuk yang memanjang, yaitu "Long".',
  },
  {
    id: 8,
    type: 'pg',
    topic: 'Tastes of Vegetables',
    difficulty: 'Mudah',
    elemen: 'Vocabulary & Preferences',
    levelKognitif: 'L1',
    text: 'The corn tastes ....',
    options: [
      { id: 'A', text: 'Sour' },
      { id: 'B', text: 'Bitter' },
      { id: 'C', text: 'Soft' },
      { id: 'D', text: 'Sweet' },
    ],
    correctAnswer: 'D',
    explanation:
      'Jagung (corn) memiliki rasa yang manis alami, yaitu "Sweet" (sour = asam, bitter = pahit, soft = lembut/tekstur).',
  },
  {
    id: 9,
    type: 'pg',
    topic: 'Subject Pronouns',
    difficulty: 'Sedang',
    elemen: 'Vocabulary & Preferences',
    levelKognitif: 'L2',
    text: '.... likes celery. It is green and crunchy.\nThe correct subject is ....',
    options: [
      { id: 'A', text: 'I' },
      { id: 'B', text: 'You' },
      { id: 'C', text: 'We' },
      { id: 'D', text: 'She' },
    ],
    correctAnswer: 'D',
    explanation:
      'Kata kerja "likes" berakhiran -s yang digunakan untuk subjek orang ketiga tunggal (He/She/It). Dari pilihan yang ada, subjek yang tepat adalah "She".',
  },
  {
    id: 10,
    type: 'pg',
    topic: 'Shapes of Vegetables',
    difficulty: 'Mudah',
    elemen: 'Vocabulary & Preferences',
    levelKognitif: 'L1',
    text: 'The shape of cabbage is ....',
    options: [
      { id: 'A', text: 'Rectangle' },
      { id: 'B', text: 'Beam' },
      { id: 'C', text: 'Round' },
      { id: 'D', text: 'Circle' },
    ],
    correctAnswer: 'C',
    explanation:
      'Kubis/kol (cabbage) berbentuk bulat 3 dimensi menyerupai bola, yang dalam bahasa Inggris disebut "Round".',
  },
  {
    id: 11,
    type: 'pg',
    topic: 'Animal Classification',
    difficulty: 'Mudah',
    elemen: 'Animals & Past Tense',
    levelKognitif: 'L1',
    text: 'Kirana saw monkeys, giraffes, elephants and lions at the zoo. They are ....',
    options: [
      { id: 'A', text: 'Mammals' },
      { id: 'B', text: 'Birds' },
      { id: 'C', text: 'Reptiles' },
      { id: 'D', text: 'Fish' },
    ],
    correctAnswer: 'A',
    explanation:
      'Monyet, jerapah, gajah, dan singa merupakan hewan berdarah panas yang melahirkan dan menyusui anaknya, sehingga termasuk kelompok "Mammals" (mamalia).',
  },
  {
    id: 12,
    type: 'pg',
    topic: 'Animal Classification',
    difficulty: 'Mudah',
    elemen: 'Animals & Past Tense',
    levelKognitif: 'L1',
    text: 'This animal above belongs to the group of ....',
    imageUrl: '/assets/questions/q12_reptile.jpg',
    options: [
      { id: 'A', text: 'Mammals' },
      { id: 'B', text: 'Amphibians' },
      { id: 'C', text: 'Invertebrates' },
      { id: 'D', text: 'Reptiles' },
    ],
    correctAnswer: 'D',
    explanation:
      'Gambar menunjukkan kadal/bunglon hijau (lizard) yang bersisik dan melata, termasuk dalam kelompok "Reptiles" (reptil).',
  },
  {
    id: 13,
    type: 'pg',
    topic: 'Simple Past Tense',
    difficulty: 'Sedang',
    elemen: 'Animals & Past Tense',
    levelKognitif: 'L2',
    text: 'My father .... the deer at the zoo last Sunday.',
    imageUrl: '/assets/questions/q13_deer.jpg',
    options: [
      { id: 'A', text: 'Food' },
      { id: 'B', text: 'Feed' },
      { id: 'C', text: 'Feeds' },
      { id: 'D', text: 'Fed' },
    ],
    correctAnswer: 'D',
    explanation:
      'Keterangan waktu "last Sunday" menunjukkan Simple Past Tense sehingga memerlukan kata kerja bentuk lampau (Verb 2). Bentuk lampau dari "feed" adalah "Fed" (catatan: pada kunci lampiran PDF tercantum B, namun secara kaidah tata bahasa Simple Past Tense yang tepat adalah D).',
  },
  {
    id: 14,
    type: 'pg',
    topic: 'Simple Past Tense',
    difficulty: 'Sedang',
    elemen: 'Animals & Past Tense',
    levelKognitif: 'L2',
    text: 'Yesterday, Edha .... the zookeeper some questions about the tiger.',
    options: [
      { id: 'A', text: 'Ask' },
      { id: 'B', text: 'Asks' },
      { id: 'C', text: 'Asked' },
      { id: 'D', text: 'Asking' },
    ],
    correctAnswer: 'C',
    explanation:
      'Keterangan waktu "Yesterday" menandakan kejadian di masa lampau (Simple Past Tense). Bentuk Verb 2 dari "ask" adalah "Asked".',
  },
  {
    id: 15,
    type: 'pg',
    topic: 'Past Tense Dialogue',
    difficulty: 'Sedang',
    elemen: 'Animals & Past Tense',
    levelKognitif: 'L2',
    text: 'Emil : Did you see an owl on the tree?\nDimas : ..... I saw an eagle.',
    imageUrl: '/assets/questions/q15_eagle.jpg',
    options: [
      { id: 'A', text: 'Yes, I did' },
      { id: 'B', text: 'Yes, I do' },
      { id: 'C', text: 'No, I don’t' },
      { id: 'D', text: 'No, I didn’t' },
    ],
    correctAnswer: 'D',
    explanation:
      'Pertanyaan menggunakan "Did you ...?" dan gambar menunjukkan burung elang (eagle), bukan burung hantu (owl), maka jawaban menyangkal bentuk lampau yang tepat adalah "No, I didn’t".',
  },
  {
    id: 16,
    type: 'pg',
    topic: 'Vertebrates & Invertebrates',
    difficulty: 'Sedang',
    elemen: 'Animals & Past Tense',
    levelKognitif: 'L2',
    text: 'Which of the following is an invertebrate?',
    options: [
      { id: 'A', text: 'Spider' },
      { id: 'B', text: 'Duck' },
      { id: 'C', text: 'Fish' },
      { id: 'D', text: 'Frog' },
    ],
    correctAnswer: 'A',
    explanation:
      'Invertebrata adalah hewan yang tidak memiliki tulang belakang. Laba-laba (Spider) tidak memiliki tulang belakang, sedangkan bebek, ikan, dan katak adalah hewan bertulang belakang (vertebrata).',
  },
  {
    id: 17,
    type: 'pg',
    topic: 'Animal Classification',
    difficulty: 'Sedang',
    elemen: 'Animals & Past Tense',
    levelKognitif: 'L2',
    text: 'This animal feeds its baby with milk. They breathe air with lungs. This animal belongs to the group of ....',
    imageUrl: '/assets/questions/q17_sheep.jpg',
    options: [
      { id: 'A', text: 'Fish' },
      { id: 'B', text: 'Reptiles' },
      { id: 'C', text: 'Birds' },
      { id: 'D', text: 'Mammals' },
    ],
    correctAnswer: 'D',
    explanation:
      'Hewan pada gambar adalah domba (sheep) yang menyusui anaknya (feed their baby with milk) dan bernapas dengan paru-paru (lungs), sehingga termasuk kelompok "Mammals".',
  },
  {
    id: 18,
    type: 'pg',
    topic: 'Simple Past Tense',
    difficulty: 'Sedang',
    elemen: 'Animals & Past Tense',
    levelKognitif: 'L2',
    text: 'Last Sunday, Zahra and her friends .... a selfie with animals.',
    imageUrl: '/assets/questions/q18_zoo.png',
    options: [
      { id: 'A', text: 'Take' },
      { id: 'B', text: 'Took' },
      { id: 'C', text: 'Takes' },
      { id: 'D', text: 'Taking' },
    ],
    correctAnswer: 'B',
    explanation:
      'Adanya keterangan waktu lampau "Last Sunday" menuntut penggunaan Verb 2. Bentuk lampau tidak beraturan dari "take" adalah "Took".',
  },
  {
    id: 19,
    type: 'pg',
    topic: 'Animal Classification',
    difficulty: 'Mudah',
    elemen: 'Animals & Past Tense',
    levelKognitif: 'L1',
    text: 'I saw a frog on the leaf. It is an ....',
    imageUrl: '/assets/questions/q19_frog.jpg',
    options: [
      { id: 'A', text: 'Amphibian' },
      { id: 'B', text: 'Reptile' },
      { id: 'C', text: 'Fish' },
      { id: 'D', text: 'Mammals' },
    ],
    correctAnswer: 'A',
    explanation:
      'Katak (frog) dapat hidup di dua alam (darat dan air), sehingga termasuk dalam kelompok amfibi ("Amphibian").',
  },
  {
    id: 20,
    type: 'pg',
    topic: 'Animal Science Terms',
    difficulty: 'Mudah',
    elemen: 'Animals & Past Tense',
    levelKognitif: 'L1',
    text: 'Invertebrates are animals without ....',
    options: [
      { id: 'A', text: 'Nose' },
      { id: 'B', text: 'Backbone' },
      { id: 'C', text: 'Hand' },
      { id: 'D', text: 'Foot' },
    ],
    correctAnswer: 'B',
    explanation:
      'Pengertian hewan invertebrata (invertebrates) adalah hewan yang tidak memiliki tulang belakang ("Backbone").',
  },
  {
    id: 21,
    type: 'pg',
    topic: 'Hand Washing Hygiene',
    difficulty: 'Mudah',
    elemen: 'Personal Hygiene & Advice',
    levelKognitif: 'L1',
    text: 'We should use .... to wash our hands.',
    options: [
      { id: 'A', text: 'Only water' },
      { id: 'B', text: 'Towel water' },
      { id: 'C', text: 'Toothpaste' },
      { id: 'D', text: 'Soap and clean water' },
    ],
    correctAnswer: 'D',
    explanation:
      'Untuk mencuci tangan agar bersih dari kuman dan kotoran, kita sebaiknya menggunakan sabun dan air bersih ("Soap and clean water").',
  },
  {
    id: 22,
    type: 'pg',
    topic: 'Hand Washing Hygiene',
    difficulty: 'Mudah',
    elemen: 'Personal Hygiene & Advice',
    levelKognitif: 'L1',
    text: 'The next step after washing our hands is ....',
    options: [
      { id: 'A', text: 'Shake our hand' },
      { id: 'B', text: 'Dry our hand with a clean towel' },
      { id: 'C', text: 'Wipe hands on clothes' },
      { id: 'D', text: 'Let hands stay wet' },
    ],
    correctAnswer: 'B',
    explanation:
      'Langkah yang benar dan higienis setelah mencuci tangan adalah mengeringkan tangan menggunakan handuk bersih ("Dry our hand with a clean towel") (catatan: pada kunci lampiran PDF tercantum C, namun secara prosedur kebersihan yang tepat adalah B).',
  },
  {
    id: 23,
    type: 'pg',
    topic: 'Daily Hygiene Routine',
    difficulty: 'Mudah',
    elemen: 'Personal Hygiene & Advice',
    levelKognitif: 'L1',
    text: 'You should .... after waking up. It makes your body clean and fresh.',
    imageUrl: '/assets/questions/q23_wakeup.png',
    options: [
      { id: 'A', text: 'Go to school' },
      { id: 'B', text: 'Take a bath' },
      { id: 'C', text: 'Eat snack' },
      { id: 'D', text: 'Study math' },
    ],
    correctAnswer: 'B',
    explanation:
      'Agar tubuh bersih dan segar ("clean and fresh") setelah bangun tidur di pagi hari, kita sebaiknya mandi ("Take a bath").',
  },
  {
    id: 24,
    type: 'pg',
    topic: 'Hygiene Tools',
    difficulty: 'Mudah',
    elemen: 'Personal Hygiene & Advice',
    levelKognitif: 'L1',
    text: 'I need this to ....',
    imageUrl: '/assets/questions/q24_comb.jpg',
    options: [
      { id: 'A', text: 'wash the hair' },
      { id: 'B', text: 'clean the hands' },
      { id: 'C', text: 'clean the body' },
      { id: 'D', text: 'comb the hair' },
    ],
    correctAnswer: 'D',
    explanation:
      'Gambar menunjukkan sisir (comb) yang berfungsi untuk menyisir rambut ("comb the hair").',
  },
  {
    id: 25,
    type: 'pg',
    topic: 'Dental Hygiene',
    difficulty: 'Mudah',
    elemen: 'Personal Hygiene & Advice',
    levelKognitif: 'L1',
    text: 'You should brush your teeth .... a day.',
    options: [
      { id: 'A', text: 'never' },
      { id: 'B', text: 'one time' },
      { id: 'C', text: 'two times' },
      { id: 'D', text: 'three times' },
    ],
    correctAnswer: 'C',
    explanation:
      'Anjuran kesehatan gigi adalah menyikat gigi minimal dua kali sehari ("two times" — pagi setelah sarapan dan malam sebelum tidur).',
  },
  {
    id: 26,
    type: 'pg',
    topic: 'Giving Advice (Should)',
    difficulty: 'Sedang',
    elemen: 'Personal Hygiene & Advice',
    levelKognitif: 'L2',
    text: 'Based on the picture above, the correct advice is ....',
    imageUrl: '/assets/questions/q26_itchy_head.png',
    options: [
      { id: 'A', text: 'you should comb your hair' },
      { id: 'B', text: 'you should wash your hair' },
      { id: 'C', text: 'you should clip your nails' },
      { id: 'D', text: 'you should wash your face' },
    ],
    correctAnswer: 'B',
    explanation:
      'Gambar menunjukkan seorang anak menggaruk kepala yang gatal/kotor, sehingga saran yang tepat adalah mencuci rambut/keramas ("you should wash your hair").',
  },
  {
    id: 27,
    type: 'pg',
    topic: 'Hygiene Tools',
    difficulty: 'Mudah',
    elemen: 'Personal Hygiene & Advice',
    levelKognitif: 'L1',
    text: 'I need a .... to take a bath.',
    options: [
      { id: 'A', text: 'Soap' },
      { id: 'B', text: 'Comb' },
      { id: 'C', text: 'Shampoo' },
      { id: 'D', text: 'Towel' },
    ],
    correctAnswer: 'A',
    explanation:
      'Untuk mandi membersihkan tubuh ("take a bath"), kita membutuhkan sabun ("Soap").',
  },
  {
    id: 28,
    type: 'pg',
    topic: 'Hygiene Tools',
    difficulty: 'Mudah',
    elemen: 'Personal Hygiene & Advice',
    levelKognitif: 'L1',
    text: 'I wash my hair with ....',
    options: [
      { id: 'A', text: 'Towel' },
      { id: 'B', text: 'Shampoo' },
      { id: 'C', text: 'Soap' },
      { id: 'D', text: 'Face wash' },
    ],
    correctAnswer: 'B',
    explanation:
      'Untuk mencuci rambut (keramas / wash hair), produk kebersihan yang digunakan adalah sampo ("Shampoo").',
  },
  {
    id: 29,
    type: 'pg',
    topic: 'Hygiene Problem Solving',
    difficulty: 'Sukar',
    elemen: 'Personal Hygiene & Advice',
    levelKognitif: 'L3',
    text: 'Dimas plays outside and his hands get dirty. There is no water. What should he do before eating?',
    options: [
      { id: 'A', text: 'use hand sanitizer' },
      { id: 'B', text: 'wait until tomorrow' },
      { id: 'C', text: 'eat the food quickly' },
      { id: 'D', text: 'wipe his hands on his clothes' },
    ],
    correctAnswer: 'A',
    explanation:
      'Saat tangan kotor sebelum makan namun tidak tersedia air untuk mencuci tangan, solusi kebersihan yang tepat adalah menggunakan pembersih tangan berbasis alkohol ("use hand sanitizer").',
  },
  {
    id: 30,
    type: 'pg',
    topic: 'Hand Washing Hygiene',
    difficulty: 'Mudah',
    elemen: 'Personal Hygiene & Advice',
    levelKognitif: 'L1',
    text: 'We should scrub our hands for ....',
    imageUrl: '/assets/questions/q30_wash_hands.jpg',
    options: [
      { id: 'A', text: '1 minute' },
      { id: 'B', text: '10 seconds' },
      { id: 'C', text: '5 seconds' },
      { id: 'D', text: 'At least 20 seconds' },
    ],
    correctAnswer: 'D',
    explanation:
      'Sesuai standar kesehatan mencuci tangan pakai sabun, menggosok tangan dengan sabun dilakukan minimal selama 20 detik ("At least 20 seconds").',
  },
];

const BLUEPRINT_DETAILS: Record<
  number,
  {
    elemen: string;
    tujuanPembelajaran: string;
    indikatorSoal: string;
    levelKognitif: 'L1' | 'L2' | 'L3';
    bobotSkor: number;
  }
> = {
  1: {
    elemen: 'Vocabulary & Preferences',
    tujuanPembelajaran: 'Peserta didik dapat mengenali kosakata nama sayuran dalam bahasa Inggris.',
    indikatorSoal: 'Disajikan gambar jagung, peserta didik dapat menentukan nama sayuran dalam bahasa Inggris dengan tepat.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  2: {
    elemen: 'Vocabulary & Preferences',
    tujuanPembelajaran: 'Peserta didik dapat mengidentifikasi warna sayuran dalam bahasa Inggris.',
    indikatorSoal: 'Disajikan gambar tanaman bayam, peserta didik dapat menentukan warna sayuran tersebut dengan benar.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  3: {
    elemen: 'Vocabulary & Preferences',
    tujuanPembelajaran: 'Peserta didik dapat mendeskripsikan bentuk visual sayuran dalam bahasa Inggris.',
    indikatorSoal: 'Disajikan deskripsi sayuran yang menyerupai pohon kecil, peserta didik dapat menentukan nama sayurannya.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  4: {
    elemen: 'Vocabulary & Preferences',
    tujuanPembelajaran: 'Peserta didik dapat menyimpulkan nama sayuran berdasarkan ciri warna, bentuk, dan tekstur.',
    indikatorSoal: 'Disajikan ciri-ciri sayuran (red, round, juicy), peserta didik dapat menentukan jenis sayuran yang dimaksud.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  5: {
    elemen: 'Vocabulary & Preferences',
    tujuanPembelajaran: 'Peserta didik dapat menyatakan kesukaan terhadap sayuran berdasarkan stimulus gambar.',
    indikatorSoal: 'Disajikan kalimat rumpang dan gambar kentang, peserta didik dapat melengkapi kalimat dengan kosakata yang tepat.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  6: {
    elemen: 'Vocabulary & Preferences',
    tujuanPembelajaran: 'Peserta didik dapat menggunakan pola kalimat like/doesn’t like sesuai subjek kalimat.',
    indikatorSoal: 'Disajikan kalimat pertentangan dengan subjek orang ketiga tunggal, peserta didik dapat memilih bentuk negatif yang tepat.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  7: {
    elemen: 'Vocabulary & Preferences',
    tujuanPembelajaran: 'Peserta didik dapat mengidentifikasi bentuk sayuran kacang panjang.',
    indikatorSoal: 'Disajikan pertanyaan tentang bentuk snake beans, peserta didik dapat menentukan kata sifat bentuk yang sesuai.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  8: {
    elemen: 'Vocabulary & Preferences',
    tujuanPembelajaran: 'Peserta didik dapat mengenali kosakata rasa makanan/sayuran dalam bahasa Inggris.',
    indikatorSoal: 'Disajikan kalimat rumpang tentang rasa jagung, peserta didik dapat menentukan kata sifat rasa yang tepat.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  9: {
    elemen: 'Vocabulary & Preferences',
    tujuanPembelajaran: 'Peserta didik dapat menentukan kata ganti subjek (pronoun) sesuai kesesuaian kata kerja.',
    indikatorSoal: 'Disajikan kalimat dengan kata kerja "likes", peserta didik dapat memilih kata ganti subjek tunggal yang sesuai.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  10: {
    elemen: 'Vocabulary & Preferences',
    tujuanPembelajaran: 'Peserta didik dapat mengidentifikasi bentuk kubis dalam bahasa Inggris.',
    indikatorSoal: 'Disajikan pertanyaan mengenai bentuk cabbage, peserta didik dapat menentukan kosakata bentuk yang tepat.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  11: {
    elemen: 'Animals & Past Tense',
    tujuanPembelajaran: 'Peserta didik dapat mengelompokkan hewan berdasarkan ciri biologisnya (klasifikasi hewan).',
    indikatorSoal: 'Disajikan daftar nama hewan di kebun binatang, peserta didik dapat menentukan kelompok klasifikasinya (Mammals).',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  12: {
    elemen: 'Animals & Past Tense',
    tujuanPembelajaran: 'Peserta didik dapat mengidentifikasi kelompok hewan berdasarkan gambar.',
    indikatorSoal: 'Disajikan gambar reptil (kadal), peserta didik dapat menentukan kelompok hewannya dengan tepat.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  13: {
    elemen: 'Animals & Past Tense',
    tujuanPembelajaran: 'Peserta didik dapat menggunakan kata kerja lampau (Simple Past Tense) dalam kalimat.',
    indikatorSoal: 'Disajikan kalimat lampau (last Sunday) dan gambar memberi makan rusa, peserta didik dapat memilih Verb 2 yang tepat.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  14: {
    elemen: 'Animals & Past Tense',
    tujuanPembelajaran: 'Peserta didik dapat menggunakan kata kerja beraturan bentuk lampau (regular past verb).',
    indikatorSoal: 'Disajikan kalimat dengan keterangan waktu "Yesterday", peserta didik dapat menentukan bentuk Verb 2 dari "ask".',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  15: {
    elemen: 'Animals & Past Tense',
    tujuanPembelajaran: 'Peserta didik dapat merespons pertanyaan lampau (Did you...?) berdasarkan gambar.',
    indikatorSoal: 'Disajikan dialog singkat dan gambar burung elang, peserta didik dapat memilih jawaban menyangkal bentuk lampau yang benar.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  16: {
    elemen: 'Animals & Past Tense',
    tujuanPembelajaran: 'Peserta didik dapat membedakan hewan bertulang belakang dan tidak bertulang belakang.',
    indikatorSoal: 'Disajikan empat nama hewan, peserta didik dapat mengidentifikasi hewan yang termasuk invertebrata.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  17: {
    elemen: 'Animals & Past Tense',
    tujuanPembelajaran: 'Peserta didik dapat menentukan klasifikasi hewan berdasarkan ciri cara berkembang biak dan bernapas.',
    indikatorSoal: 'Disajikan deskripsi ciri hewan dan gambar domba, peserta didik dapat menentukan kelompok hewan mamalia.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  18: {
    elemen: 'Animals & Past Tense',
    tujuanPembelajaran: 'Peserta didik dapat menggunakan kata kerja tidak beraturan bentuk lampau (irregular past verb).',
    indikatorSoal: 'Disajikan kalimat berketerangan "Last Sunday" dan ilustrasi kebun binatang, peserta didik dapat memilih bentuk lampau "Took".',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  19: {
    elemen: 'Animals & Past Tense',
    tujuanPembelajaran: 'Peserta didik dapat mengklasifikasikan hewan amfibi dalam bahasa Inggris.',
    indikatorSoal: 'Disajikan kalimat tentang katak beserta gambarnya, peserta didik dapat menentukan kelompok hewannya (Amphibian).',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  20: {
    elemen: 'Animals & Past Tense',
    tujuanPembelajaran: 'Peserta didik dapat memahami definisi hewan invertebrata.',
    indikatorSoal: 'Disajikan kalimat rumpang tentang pengertian invertebrata, peserta didik dapat melengkapinya dengan istilah "Backbone".',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  21: {
    elemen: 'Personal Hygiene & Advice',
    tujuanPembelajaran: 'Peserta didik dapat mengidentifikasi bahan yang tepat untuk mencuci tangan.',
    indikatorSoal: 'Disajikan kalimat tentang kebiasaan mencuci tangan, peserta didik dapat memilih bahan pembersih yang tepat.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  22: {
    elemen: 'Personal Hygiene & Advice',
    tujuanPembelajaran: 'Peserta didik dapat mengurutkan langkah kebersihan setelah mencuci tangan.',
    indikatorSoal: 'Disajikan pertanyaan langkah setelah mencuci tangan, peserta didik dapat memilih tindakan mengeringkan tangan dengan handuk bersih.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  23: {
    elemen: 'Personal Hygiene & Advice',
    tujuanPembelajaran: 'Peserta didik dapat menentukan saran kebersihan diri setelah bangun tidur.',
    indikatorSoal: 'Disajikan ilustrasi anak bangun tidur dan kalimat rumpang, peserta didik dapat memilih aktivitas mandi (Take a bath).',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  24: {
    elemen: 'Personal Hygiene & Advice',
    tujuanPembelajaran: 'Peserta didik dapat menyebutkan fungsi alat kebersihan/kerapian diri.',
    indikatorSoal: 'Disajikan gambar sisir, peserta didik dapat menentukan frasa fungsi benda tersebut (comb the hair).',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  25: {
    elemen: 'Personal Hygiene & Advice',
    tujuanPembelajaran: 'Peserta didik dapat mengetahui frekuensi kebiasaan menjaga kebersihan gigi.',
    indikatorSoal: 'Disajikan kalimat anjuran menyikat gigi, peserta didik dapat menentukan frekuensi yang dianjurkan (two times a day).',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  26: {
    elemen: 'Personal Hygiene & Advice',
    tujuanPembelajaran: 'Peserta didik dapat memberikan saran kebersihan diri menggunakan modal "should" sesuai gambar.',
    indikatorSoal: 'Disajikan gambar anak menggaruk kepala, peserta didik dapat memilih kalimat saran yang paling tepat.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  27: {
    elemen: 'Personal Hygiene & Advice',
    tujuanPembelajaran: 'Peserta didik dapat mengidentifikasi perlengkapan mandi dalam bahasa Inggris.',
    indikatorSoal: 'Disajikan kalimat rumpang tentang kebutuhan mandi, peserta didik dapat menentukan kosakata "Soap".',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  28: {
    elemen: 'Personal Hygiene & Advice',
    tujuanPembelajaran: 'Peserta didik dapat mengidentifikasi produk kebersihan untuk mencuci rambut.',
    indikatorSoal: 'Disajikan kalimat tentang mencuci rambut, peserta didik dapat menentukan kata benda "Shampoo".',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  29: {
    elemen: 'Personal Hygiene & Advice',
    tujuanPembelajaran: 'Peserta didik dapat memecahkan masalah kebersihan tangan dalam situasi tanpa air.',
    indikatorSoal: 'Disajikan studi kasus anak dengan tangan kotor tanpa air sebelum makan, peserta didik dapat menentukan solusi kebersihan terbaik.',
    levelKognitif: 'L3',
    bobotSkor: 1,
  },
  30: {
    elemen: 'Personal Hygiene & Advice',
    tujuanPembelajaran: 'Peserta didik dapat menentukan durasi standar menggosok tangan saat mencuci tangan.',
    indikatorSoal: 'Disajikan gambar mencuci tangan dengan sabun, peserta didik dapat menentukan durasi minimal menggosok tangan.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
};

export function getCorrectAnswerLabel(q: Question): string {
  if (q.type === 'pg' || q.type === 'pgk') {
    return Array.isArray(q.correctAnswer)
      ? q.correctAnswer.join(', ')
      : String(q.correctAnswer || 'A');
  }
  if (q.type === 'pgk_kategori' && q.statements) {
    return q.statements.map((s, idx) => `${idx + 1}:${s.correctAnswer === 'Benar' ? 'B' : 'S'}`).join(' ');
  }
  return String(q.correctAnswer || '-');
}

export function buildBlueprintSummary(questions: Question[]) {
  const blueprints: BlueprintItem[] = questions.map((q, idx) => {
    const meta = BLUEPRINT_DETAILS[q.id];
    const bentukSoal =
      q.type === 'pgk_kategori'
        ? 'PGK Kategori (Benar/Salah)'
        : q.type === 'pgk'
          ? 'Pilihan Ganda Kompleks'
          : 'Pilihan Ganda';
    return {
      noSoal: idx + 1,
      elemen: meta?.elemen || q.elemen || 'English Language',
      tujuanPembelajaran:
        meta?.tujuanPembelajaran ||
        `Peserta didik dapat menyelesaikan persoalan ${q.topic.toLowerCase()}.`,
      materiPokok: q.topic,
      indikatorSoal:
        meta?.indikatorSoal ||
        `Disajikan soal ${q.topic.toLowerCase()}, peserta didik dapat menentukan jawaban yang tepat.`,
      levelKognitif: meta?.levelKognitif || q.levelKognitif || 'L1',
      bentukSoal,
      kunciJawaban: getCorrectAnswerLabel(q),
      bobotSkor: meta?.bobotSkor || 1,
    };
  });

  const levels = ['L1', 'L2', 'L3'] as const;
  const levelDistribution = levels.map((level) => {
    const count = blueprints.filter((b) => b.levelKognitif === level).length;
    return {
      level,
      count,
      percentage: blueprints.length > 0 ? Math.round((count / blueprints.length) * 100) : 0,
    };
  });

  const types = ['pg', 'pgk', 'pgk_kategori'] as const;
  const typeDistribution = types.map((type) => {
    const count = questions.filter((q) => q.type === type).length;
    return {
      type,
      count,
      percentage: questions.length > 0 ? Math.round((count / questions.length) * 100) : 0,
    };
  });

  return {
    total: blueprints.length,
    blueprints,
    levelDistribution,
    typeDistribution,
  };
}
