import { StudentClass } from '../types/academic';

export type CBSEStream = 'MY_SUBJECTS' | 'SCIENCE_PCM' | 'SCIENCE_PCB' | 'COMMERCE' | 'HUMANITIES' | 'ALL';

export interface OfficialCBSEExamPaper {
  id: string;
  classLevel: '10' | '12';
  subject: string;
  code: string;
  date: string; // YYYY-MM-DD
  day: string;
  timing: string;
  streams: CBSEStream[];
  subjectId?: string; // matches AcademicSubject.id when available
  strategicNote: string;
}

export const CBSE_2027_DATESHEET_META = {
  releaseDate: '2026-11-06',
  releaseLabel: 'Official CBSE 2027 Date Sheet · Released Nov 6, 2026',
  class12Window: 'Feb 16 – Apr 9, 2027',
  class10Window: 'Feb 16 – Mar 9, 2027',
  shiftTiming: '10:30 AM – 1:30 PM IST',
};

/**
 * Verified Official CBSE 2027 Board Exam Date Sheet (released Nov 6, 2026)
 * All core theory exams start at 10:30 AM IST.
 */
export const OFFICIAL_CBSE_2027_CLASS_12: OfficialCBSEExamPaper[] = [
  {
    id: 'cbse27_12_phy',
    classLevel: '12',
    subject: 'Physics',
    code: '042',
    date: '2027-02-16',
    day: 'Tuesday',
    timing: '10:30 AM – 1:30 PM IST',
    streams: ['SCIENCE_PCM', 'SCIENCE_PCB', 'ALL'],
    subjectId: 'c12_physics',
    strategicNote: 'Opening Science paper. Lock derivations, Ray/Wave Optics, and Electrostatics mocks by Feb 10.',
  },
  {
    id: 'cbse27_12_pe',
    classLevel: '12',
    subject: 'Physical Education',
    code: '048',
    date: '2027-02-18',
    day: 'Thursday',
    timing: '10:30 AM – 1:30 PM IST',
    streams: ['SCIENCE_PCM', 'SCIENCE_PCB', 'COMMERCE', 'HUMANITIES', 'ALL'],
    subjectId: 'c12_pe',
    strategicNote: 'Only 1 full day after Physics. Finish Biomechanics, Yoga asanas, and Test & Measurement notes before Feb 16.',
  },
  {
    id: 'cbse27_12_acc',
    classLevel: '12',
    subject: 'Accountancy',
    code: '055',
    date: '2027-02-23',
    day: 'Tuesday',
    timing: '10:30 AM – 1:30 PM IST',
    streams: ['COMMERCE', 'ALL'],
    subjectId: 'c12_acc',
    strategicNote: 'First core Commerce paper. Drill balance sheets, cash flow statements, and timed numericals.',
  },
  {
    id: 'cbse27_12_chem',
    classLevel: '12',
    subject: 'Chemistry',
    code: '043',
    date: '2027-02-27',
    day: 'Saturday',
    timing: '10:30 AM – 1:30 PM IST',
    streams: ['SCIENCE_PCM', 'SCIENCE_PCB', 'ALL'],
    subjectId: 'c12_chemistry',
    strategicNote: '8-day window after Physical Education — ideal for full Organic named-reaction synthesis and NCERT in-text review.',
  },
  {
    id: 'cbse27_12_eng',
    classLevel: '12',
    subject: 'English Core / Elective',
    code: '301 / 001',
    date: '2027-03-05',
    day: 'Friday',
    timing: '10:30 AM – 1:30 PM IST',
    streams: ['SCIENCE_PCM', 'SCIENCE_PCB', 'COMMERCE', 'HUMANITIES', 'ALL'],
    subjectId: 'c12_english',
    strategicNote: '5-day window after Chemistry. Spend 2 days pre-revising Mathematics before switching to English.',
  },
  {
    id: 'cbse27_12_math',
    classLevel: '12',
    subject: 'Mathematics / Applied Math',
    code: '041 / 241',
    date: '2027-03-09',
    day: 'Tuesday',
    timing: '10:30 AM – 1:30 PM IST',
    streams: ['SCIENCE_PCM', 'COMMERCE', 'ALL'],
    subjectId: 'c12_maths',
    strategicNote: 'Tight 3-day prep gap after English. Calculus, 3D Geometry, and Vectors must be exam-ready before Feb 16.',
  },
  {
    id: 'cbse27_12_eco',
    classLevel: '12',
    subject: 'Economics',
    code: '030',
    date: '2027-03-16',
    day: 'Tuesday',
    timing: '10:30 AM – 1:30 PM IST',
    streams: ['COMMERCE', 'HUMANITIES', 'ALL'],
    subjectId: 'c12_eco',
    strategicNote: 'Strong 6-day buffer after Math for Macroeconomics numericals and Indian Economic Development.',
  },
  {
    id: 'cbse27_12_pol',
    classLevel: '12',
    subject: 'Political Science',
    code: '028',
    date: '2027-03-19',
    day: 'Friday',
    timing: '10:30 AM – 1:30 PM IST',
    streams: ['HUMANITIES', 'ALL'],
    strategicNote: 'Short 2-day gap after Economics — prepare structured map & cartoon answers in advance.',
  },
  {
    id: 'cbse27_12_bio',
    classLevel: '12',
    subject: 'Biology',
    code: '044',
    date: '2027-03-25',
    day: 'Thursday',
    timing: '10:30 AM – 1:30 PM IST',
    streams: ['SCIENCE_PCB', 'ALL'],
    subjectId: 'c12_bio',
    strategicNote: '19 full days after English for PCB students — prime window for NCERT line-by-line mastery and diagrams.',
  },
  {
    id: 'cbse27_12_hist',
    classLevel: '12',
    subject: 'History',
    code: '027',
    date: '2027-03-27',
    day: 'Saturday',
    timing: '10:30 AM – 1:30 PM IST',
    streams: ['HUMANITIES', 'ALL'],
    strategicNote: 'High-volume source-based questions and timeline chronology.',
  },
  {
    id: 'cbse27_12_cs',
    classLevel: '12',
    subject: 'Computer Science',
    code: '083',
    date: '2027-03-31',
    day: 'Wednesday',
    timing: '10:30 AM – 1:30 PM IST',
    streams: ['ALL'],
    subjectId: 'c12_cs',
    strategicNote: 'Massive 21-day gap after Mathematics — focus on Python file handling, SQL joins, and networking.',
  },
  {
    id: 'cbse27_12_bst',
    classLevel: '12',
    subject: 'Business Studies',
    code: '054',
    date: '2027-04-01',
    day: 'Thursday',
    timing: '10:30 AM – 1:30 PM IST',
    streams: ['COMMERCE', 'ALL'],
    subjectId: 'c12_bst',
    strategicNote: 'Final Commerce paper with 15 full days after Economics for case-study keyword precision.',
  },
];

export const OFFICIAL_CBSE_2027_CLASS_10: OfficialCBSEExamPaper[] = [
  {
    id: 'cbse27_10_math',
    classLevel: '10',
    subject: 'Mathematics (Standard / Basic)',
    code: '041 / 241',
    date: '2027-02-17',
    day: 'Wednesday',
    timing: '10:30 AM – 1:30 PM IST',
    streams: ['ALL'],
    subjectId: 'c10_maths',
    strategicNote: 'Opening major board paper. Finish NCERT + Exemplar timed mocks by Feb 12.',
  },
  {
    id: 'cbse27_10_sci',
    classLevel: '10',
    subject: 'Science',
    code: '086',
    date: '2027-02-22',
    day: 'Monday',
    timing: '10:30 AM – 1:30 PM IST',
    streams: ['ALL'],
    subjectId: 'c10_science',
    strategicNote: '4 full prep days after Math — split evenly across Chemistry equations, Physics numericals, and Bio diagrams.',
  },
  {
    id: 'cbse27_10_eng',
    classLevel: '10',
    subject: 'English (Lang & Lit / Comm)',
    code: '184 / 101',
    date: '2027-02-26',
    day: 'Friday',
    timing: '10:30 AM – 1:30 PM IST',
    streams: ['ALL'],
    subjectId: 'c10_english',
    strategicNote: 'Tightest Class 10 gap (3 full days after Science). Practice unseen passages and letter formats early.',
  },
  {
    id: 'cbse27_10_hin',
    classLevel: '10',
    subject: 'Hindi (Course A / B)',
    code: '002 / 085',
    date: '2027-03-03',
    day: 'Wednesday',
    timing: '10:30 AM – 1:30 PM IST',
    streams: ['ALL'],
    subjectId: 'c10_hindi',
    strategicNote: '4 full prep days after English — prioritize grammar accuracy and structured writing speed.',
  },
  {
    id: 'cbse27_10_sst',
    classLevel: '10',
    subject: 'Social Science',
    code: '087',
    date: '2027-03-08',
    day: 'Monday',
    timing: '10:30 AM – 1:30 PM IST',
    streams: ['ALL'],
    subjectId: 'c10_sst',
    strategicNote: 'Closing core exam with 4 full days — allocate 1 day each to History, Geography+Maps, Civics, and Economics.',
  },
];

export interface AnalyzedExamPaper extends OfficialCBSEExamPaper {
  daysLeft: number;
  isPast: boolean;
  isToday: boolean;
  fullPrepGapDays: number | null; // Full days strictly between previous paper and this paper
  gapPressure: 'FIRST' | 'CRUNCH' | 'BALANCED' | 'GENEROUS';
}

export function getOfficialDateSheetForClass(
  studentClass: StudentClass,
  stream: CBSEStream = 'MY_SUBJECTS',
  selectedSubjectIds?: string[]
): OfficialCBSEExamPaper[] {
  const pool =
    studentClass === '10' || studentClass === '9'
      ? OFFICIAL_CBSE_2027_CLASS_10
      : OFFICIAL_CBSE_2027_CLASS_12;

  if (stream === 'MY_SUBJECTS' && selectedSubjectIds && selectedSubjectIds.length > 0) {
    const matched = pool.filter((p) => p.subjectId && selectedSubjectIds.includes(p.subjectId));
    if (matched.length > 0) return matched;
  }

  if (studentClass === '10' || studentClass === '9') {
    return OFFICIAL_CBSE_2027_CLASS_10;
  }
  if (stream === 'ALL') {
    return OFFICIAL_CBSE_2027_CLASS_12;
  }
  if (stream === 'MY_SUBJECTS') {
    return OFFICIAL_CBSE_2027_CLASS_12.filter((p) => p.streams.includes('SCIENCE_PCM'));
  }
  return OFFICIAL_CBSE_2027_CLASS_12.filter((p) => p.streams.includes(stream));
}

export function getOfficialExamPaperForSubject(
  studentClass: StudentClass,
  subjectId: string
): OfficialCBSEExamPaper | undefined {
  const pool =
    studentClass === '10' || studentClass === '9'
      ? OFFICIAL_CBSE_2027_CLASS_10
      : OFFICIAL_CBSE_2027_CLASS_12;
  return pool.find((p) => p.subjectId === subjectId);
}

export function getEarliestExamDateForSubjects(
  studentClass: StudentClass,
  selectedSubjectIds?: string[]
): string | null {
  const papers = getOfficialDateSheetForClass(studentClass, 'MY_SUBJECTS', selectedSubjectIds)
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date));
  return papers[0]?.date || null;
}

function diffCalendarDays(fromDate: string, toDate: string): number {
  const [fy, fm, fd] = fromDate.split('-').map(Number);
  const [ty, tm, td] = toDate.split('-').map(Number);
  const a = new Date(fy, fm - 1, fd).getTime();
  const b = new Date(ty, tm - 1, td).getTime();
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function analyzeDateSheet2027(
  studentClass: StudentClass,
  stream: CBSEStream,
  effectiveToday: string,
  selectedSubjectIds?: string[]
): {
  papers: AnalyzedExamPaper[];
  nextPaper: AnalyzedExamPaper | null;
  crunchPapers: AnalyzedExamPaper[];
  examSpanDays: number;
} {
  const raw = getOfficialDateSheetForClass(studentClass, stream, selectedSubjectIds)
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date));

  const papers: AnalyzedExamPaper[] = raw.map((paper, idx) => {
    const rawDiff = diffCalendarDays(effectiveToday, paper.date);
    const isPast = rawDiff < 0;
    const isToday = rawDiff === 0;
    const daysLeft = Math.max(0, rawDiff);

    let fullPrepGapDays: number | null = null;
    let gapPressure: AnalyzedExamPaper['gapPressure'] = 'FIRST';

    if (idx > 0) {
      const prev = raw[idx - 1];
      fullPrepGapDays = Math.max(0, diffCalendarDays(prev.date, paper.date) - 1);
      if (fullPrepGapDays <= 3) gapPressure = 'CRUNCH';
      else if (fullPrepGapDays <= 6) gapPressure = 'BALANCED';
      else gapPressure = 'GENEROUS';
    }

    return {
      ...paper,
      daysLeft,
      isPast,
      isToday,
      fullPrepGapDays,
      gapPressure,
    };
  });

  const nextPaper = papers.find((p) => !p.isPast) || papers[papers.length - 1] || null;
  const crunchPapers = papers.filter((p) => p.gapPressure === 'CRUNCH');
  const examSpanDays =
    papers.length >= 2
      ? diffCalendarDays(papers[0].date, papers[papers.length - 1].date) + 1
      : 1;

  return { papers, nextPaper, crunchPapers, examSpanDays };
}
