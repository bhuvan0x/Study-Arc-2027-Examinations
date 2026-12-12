import {
  DailyLogicExercise,
  ManipulationDefenseConcept,
  TrainingSession,
  Project,
  SkillMatrixItem,
  CareerItem,
  CreatorContentItem,
  KnowledgeEntry,
  UniversityGoalTrack,
} from '../types';
import { getTodayDateString } from '../utils/dateUtils';

export const INITIAL_LOGIC_EXERCISES: DailyLogicExercise[] = [
  {
    id: 'logic_01',
    title: 'Cognitive Assumption vs Empirical Observation',
    category: 'ASSUMPTION_DETECTION',
    prompt:
      'Statement: "A candidate with high test scores invariably outperforms their peers during multi-hour strategic simulations." Identify the unstated critical assumption.',
    options: [
      'High test scores reflect theoretical memory rather than stress-resilient execution.',
      'Strategic simulation demands high IQ more than physical stamina.',
      'Standardized examination performance directly maps to dynamic multi-variable decision velocity under pressure.',
      'The peers lack adequate preparation in standardized testing frameworks.',
    ],
    correctOptionIndex: 2,
    explanation:
      'The argument leaps from static test performance to dynamic simulation performance without substantiating transferability under acute cognitive load.',
  },
  {
    id: 'logic_02',
    title: 'Conditional False Urgency Trap',
    category: 'DEDUCTION',
    prompt:
      'Opponent claim: "If we do not deploy the machine learning pipeline before midnight, our competitive advantage drops to zero by morning." Evaluate the logical fallacy.',
    options: [
      'False Dilemma / Manufactured Urgency: Ignores intermediate resilience and exaggerates binary cliff failure.',
      'Ad Hominem: Attacks the credibility of the engineering lead.',
      'Straw Man: Replaces the architecture proposal with an inferior prototype.',
      'Circular Reasoning: Premise assumes the deployment deadline as its conclusion.',
    ],
    correctOptionIndex: 0,
    explanation:
      'The claim artificially contracts the decision window into an apocalyptic binary, a common negotiation tactic to force unvetted compromises.',
  },
  {
    id: 'logic_03',
    title: 'Syllogistic Contradiction Detection',
    category: 'CONTRADICTION',
    prompt:
      'Premise A: "All high-leverage algorithmic workflows require deterministic latency bounds." Premise B: "Distributed consensus across untrusted public networks contains stochastic propagation delays." Which deduction is valid?',
    options: [
      'Public distributed consensus networks cannot natively satisfy high-leverage deterministic latency requirements.',
      'Deterministic latency is unachievable in any distributed computing paradigm.',
      'Algorithmic workflows cannot run in cloud environments.',
      'Network propagation delays can be rendered completely deterministic with overclocking.',
    ],
    correctOptionIndex: 0,
    explanation:
      'Because deterministic latency is required by A, and public consensus is stochastic by B, public consensus cannot natively fulfill deterministic requirements.',
  },
  {
    id: 'logic_04',
    title: 'Bayesian Base Rate Fallacy',
    category: 'PROBABILITY',
    prompt:
      'A medical screen for a condition with 0.1% prevalence has a 99% accuracy rate (both sensitivity and specificity). A student tests positive. What is the approximate probability they actually have the condition?',
    options: [
      '99% — The test accuracy is extremely high.',
      '~9% — The massive base of healthy individuals generates more false positives than true positives.',
      '50% — It is either true or false.',
      '0.1% — Equal to the base rate.',
    ],
    correctOptionIndex: 1,
    explanation:
      'In a population of 1000, 1 has the disease (1 true positive). Out of 999 healthy, 1% test false positive (~10 false positives). Out of 11 positives, only 1 is real (~9%).',
  },
];

export const MANIPULATION_DEFENSE_CONCEPTS: ManipulationDefenseConcept[] = [
  {
    id: 'def_01',
    name: 'Manufactured Urgency (Artificial Time Compression)',
    category: 'PSYCHOLOGICAL PRESSURE',
    tacticExplanation:
      'The counterpart compresses decision time ("Act in the next 10 minutes or the opportunity expires permanently") to suppress prefrontal cortex analytical reasoning and induce amygdala panic.',
    recognitionClues: [
      'Arbitrary countdowns with non-verifiable consequences',
      'Refusal to allow 24-hour review buffers',
      'Tone shift from collaborative to ultimatum',
    ],
    analysisQuestions: [
      'Who benefits from immediate unconsidered action?',
      'What structural penalty truly exists if we wait 12 hours?',
      'Is the expiration grounded in physical reality or social theatre?',
    ],
    responseStrategy:
      'Institutional Slowdown: "Our policy requires a 24-hour review buffer on all binding commitments. If this window is non-negotiable, our answer is an immediate No."',
  },
  {
    id: 'def_02',
    name: 'Reciprocity Trapping (Unsolicited Concession)',
    category: 'SOCIAL DEBT',
    tacticExplanation:
      'Offering an unrequested small favor or compliment to trigger evolutionary social debt, making the recipient feel obligated to agree to a disproportionately large concession.',
    recognitionClues: [
      'Unsolicited gifts, excessive praise, or preemptive favors before a request',
      'Subtle referencing of "after everything I did for you"',
      'Disproportionate ask following a nominal offering',
    ],
    analysisQuestions: [
      'Did I solicit or agree to this concession beforehand?',
      'Is the proposed counter-action proportionate to what was given?',
      'Am I complying out of objective merit or guilt avoidance?',
    ],
    responseStrategy:
      'Separation of Gratitude and Action: "Thank you for the initial effort. However, evaluating this proposal must stand solely on its architectural merit."',
  },
  {
    id: 'def_03',
    name: 'False Consensus & Authority Framing',
    category: 'COGNITIVE BIAS',
    tacticExplanation:
      'Framing a controversial assertion as self-evident consensus ("Everyone knows that..." or "Top industry leaders all agree...") to silence dissent and avoid proving the premise.',
    recognitionClues: [
      'Vague unnamed authorities ("The consensus in Tokyo is clear")',
      'Belittling the questioner for asking for base empirical citations',
      'Conflating correlation with undeniable universal dogma',
    ],
    analysisQuestions: [
      'Where is the exact empirical dataset proving this claim?',
      'What specific counter-arguments do credible dissidents propose?',
      'Would I accept this logic if uttered by an unknown junior?',
    ],
    responseStrategy:
      'Precision Interrogation: "Setting consensus claims aside, walk me through the first-principles data that establishes this mechanism directly."',
  },
  {
    id: 'def_04',
    name: 'Baiting & Emotional Destabilization',
    category: 'EMOTIONAL HIJACKING',
    tacticExplanation:
      'Intentionally attacking ego, competence, or composure to provoke an emotional outburst or hasty defensive over-commitment.',
    recognitionClues: [
      'Subtle passive-aggressive digs disguised as feedback',
      'Targeting personal insecurities rather than objective deliverables',
      'Smirks, interruptions, or deliberate misinterpretations',
    ],
    analysisQuestions: [
      'Is this comment aimed at the objective problem or my emotional composure?',
      'What strategic ground do I forfeit if I show anger or defensiveness?',
      'How does stoic silence recalibrate the status hierarchy?',
    ],
    responseStrategy:
      'Cold Tactical Silence: Hold deadpan eye contact for 3 unbroken seconds. Respond exclusively with calm monotone: "Noted. Returning to the timeline..."',
  },
];

export const INITIAL_TRAINING_SESSIONS: TrainingSession[] = [
  {
    id: 'train_seed_01',
    date: getTodayDateString(),
    title: 'Martial Arts // Judo Footwork & Left/Right Hand Tsukuri',
    discipline: 'MARTIAL_ARTS',
    subDiscipline: 'JUDO',
    durationMinutes: 45,
    perceivedDifficulty: 'MODERATE',
    leftHandFocus: 'Sleeve grip (Hikite) control and horizontal rotational pull.',
    rightHandFocus: 'Lapel grip (Tsurite) upward lift to break balance (Kuzushi).',
    techniqueNotes:
      'Execute Osoto-Gari and Seoi-Nage entry drills. Emphasize low center of gravity and head alignment over pivot foot.',
    recoveryRating: 4,
    notes: 'Fluid hip rotation. Left Hand tension maintained throughout off-balancing phase.',
    completed: false,
    createdAt: new Date().toISOString(),
    exercises: [
      { id: 'ex_1', name: 'Tsugi-Ashi Forward/Backward Footwork Drills', sets: 4, reps: 25, completed: false },
      { id: 'ex_2', name: 'Uchi-Komi Entry Drills (Osoto-Gari)', sets: 5, reps: 20, completed: false },
      { id: 'ex_3', name: 'Left Hand Sleeve Pull Isolation with Band', sets: 4, reps: 15, completed: false },
      { id: 'ex_4', name: 'Right Hand Lapel Lift Kinetic Drive', sets: 4, reps: 15, completed: false },
    ],
  },
  {
    id: 'train_seed_02',
    date: getTodayDateString(),
    title: 'Conditioning // Calisthenics Core & Scapular Stability',
    discipline: 'STRENGTH',
    subDiscipline: 'CONDITIONING',
    durationMinutes: 35,
    perceivedDifficulty: 'HARD',
    notes: 'Controlled tempo. 3 seconds eccentric, 1 second pause at contraction.',
    recoveryRating: 4,
    completed: false,
    createdAt: new Date().toISOString(),
    exercises: [
      { id: 'ex_5', name: 'Strict Pull-Ups (Deadhang to Chest)', sets: 4, reps: 10, completed: false },
      { id: 'ex_6', name: 'Diamond Push-Ups', sets: 4, reps: 20, completed: false },
      { id: 'ex_7', name: 'Hollow Body Hold', sets: 3, durationSeconds: 60, completed: false },
      { id: 'ex_8', name: 'Single-Leg Bulgarian Split Squats', sets: 3, reps: 12, completed: false },
    ],
  },
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj_01',
    name: 'Winter Arc OS // Core Engine',
    problem:
      'Fragmented productivity applications disperse cognitive focus across cloud trackers, gamified badges, and noisy notifications without mathematical discipline metrics.',
    targetUsers: 'High-discipline academic students, engineers, martial artists, and strategic researchers.',
    oneLineDescription: 'Local-first offline personal operating system for uncompromising execution.',
    objectives: [
      'Zero external cloud database dependency (100% data sovereignty via IndexedDB)',
      'Sub-50ms render latency across all 14 core operational modules',
      'Unbroken cross-module intelligence linking academic syllabus, focus logs, and knowledge retention',
    ],
    mvpScope: 'Command center, Today timeline, CBSE/NCERT syllabus engine, Focus Pomodoro, and Knowledge graph.',
    features: [
      { id: 'f1', name: 'Local-First IndexedDB Engine with Zero Mandatory Cloud Auth', priority: 'MUST_HAVE', done: true },
      { id: 'f2', name: 'CBSE Class 9-12 5-Stage Mastery Heatmap & Exam Countdown', priority: 'MUST_HAVE', done: true },
      { id: 'f3', name: 'Reliable Background Pomodoro & Procedural Soundscape Engine', priority: 'MUST_HAVE', done: true },
      { id: 'f4', name: 'Martial Arts Training Log with Left Hand / Right Hand Mechanics', priority: 'MUST_HAVE', done: true },
      { id: 'f5', name: 'Strategy Lab: Daily Logic Exercises & 10-Step Strategic Review', priority: 'MUST_HAVE', done: true },
      { id: 'f6', name: 'Command Palette (Ctrl+K) & Universal Quick Capture (Ctrl+Shift+Space)', priority: 'MUST_HAVE', done: true },
      { id: 'f7', name: 'Local Vector Search Embedding Indexer', priority: 'SHOULD_HAVE', done: false },
      { id: 'f8', name: 'Peer-to-Peer Encrypted WebRTC Device Synchronization', priority: 'NICE_TO_HAVE', done: false },
    ],
    technology: ['React 19', 'TypeScript', 'Tailwind CSS', 'IndexedDB API', 'Web Audio API', 'Lucide Icons'],
    deadline: '2026-11-30',
    currentPhase: 5, // Application phase
    status: 'BUILDING',
    risks: ['Browser storage eviction during low-disk states — mitigated by Export JSON and persistent storage API.'],
    dependencies: ['Web Audio API synthesizer engine', 'CBSE official syllabus schema'],
    originalIdea: 'Build an OS that embodies the White Room + Sakuta Tokyo technology aesthetic for serious personal execution.',
    structuredPlan: '12-Phase ForgeAI pipeline from PRD to Production Deployment Checklist.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const INITIAL_SKILLS: SkillMatrixItem[] = [
  { id: 'sk_1', name: 'Algorithms & Computational Complexity', category: 'MATH', proficiency: 4, targetProficiency: 5 },
  { id: 'sk_2', name: 'Full-Stack TypeScript & Systems Architecture', category: 'LANGUAGES', proficiency: 5, targetProficiency: 5 },
  { id: 'sk_3', name: 'PyTorch / Neural Network Foundations', category: 'AI_ML', proficiency: 3, targetProficiency: 5 },
  { id: 'sk_4', name: 'Low-Latency Audio DSP & Web Audio', category: 'SYSTEMS', proficiency: 4, targetProficiency: 5 },
  { id: 'sk_5', name: 'Japanese Language (JLPT N2 Preparation)', category: 'LANGUAGES', proficiency: 3, targetProficiency: 4 },
  { id: 'sk_6', name: 'Competitive First-Principles Deduction', category: 'SOFT_SKILLS', proficiency: 4, targetProficiency: 5 },
];

export const INITIAL_UNIVERSITY_TRACK: UniversityGoalTrack = {
  id: 'uni_01',
  goalTitle: 'University Admission & Research Fellowship // Tokyo Tech / Kyoto University',
  field: 'Computer Science, Artificial Intelligence & Neurotechnology',
  targetYear: '2027',
  institution: 'Tokyo Institute of Technology / Kyoto University (MEXT Fellowship Track)',
  milestones: [
    {
      id: 'm1',
      milestone: 'Achieve 98th+ percentile in CBSE Class 12 Board & Entrance Foundations',
      relatedProject: 'Winter Arc OS',
      dailyAction: '3.5h deliberate revision of Physics & Mathematics chapters',
      completed: false,
    },
    {
      id: 'm2',
      milestone: 'JLPT N2 Certification with 90%+ reading comprehension',
      dailyAction: '45m Kanji and technical Japanese vocabulary drill',
      completed: false,
    },
    {
      id: 'm3',
      milestone: 'Deploy 2 peer-reviewed open-source AI systems with documented architecture',
      relatedProject: 'Winter Arc OS // Core Engine',
      dailyAction: '1 hour architectural implementation in Project Lab',
      completed: false,
    },
    {
      id: 'm4',
      milestone: 'Formulate formal Research Proposal on Neural Interfaces & Local-First Intelligence',
      dailyAction: 'Document technical synthesis in Knowledge Lab',
      completed: false,
    },
  ],
};

export const INITIAL_CREATOR_ITEMS: CreatorContentItem[] = [
  {
    id: 'cr_01',
    platform: 'YOUTUBE',
    format: 'LONG_VIDEO',
    title: 'The White Room Discipline Architecture: Why Motivation Fails',
    topic: 'Mathematical discipline scores vs dopamine-driven task planners',
    visualConcept: 'Monochrome dark UI b-roll with subtle violet audio frequency waveforms and cold analytical narration.',
    status: 'SCRIPT',
    publishDate: '2026-10-25',
    hashtags: ['WinterArc', 'Discipline', 'DeepWork', 'WhiteRoom', 'FocusLab'],
    description: 'Detailed analysis of local-first personal execution systems without cloud surveillance.',
    lessons: 'Keep intro hook under 8 seconds. Lead with the mathematical breakdown formula.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'cr_02',
    platform: 'INSTAGRAM',
    format: 'CAROUSEL',
    title: '10 Psychological Manipulation Defense Frameworks',
    topic: 'Critical thinking and psychological boundary defense',
    visualConcept: 'Clean typography slides with Tokyo night accents and concrete response scripts.',
    status: 'ASSET',
    publishDate: '2026-10-20',
    hashtags: ['CriticalThinking', 'Strategy', 'Psychology', 'Stoicism'],
    description: 'Frameworks to recognize manufactured urgency, guilt traps, and false reciprocity.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const INITIAL_KNOWLEDGE_ENTRIES: KnowledgeEntry[] = [
  {
    id: 'know_01',
    title: 'Separation of Decision Velocity and Urgency Pressure',
    category: 'STRATEGY',
    source: 'Strategy Lab // Manipulation Defense Framework',
    dateLearned: getTodayDateString(),
    whatILearned:
      'High decision velocity does not mean reacting impulsively. High decision velocity means having pre-computed analytical heuristics so that external pressure never induces panic.',
    whyItMatters:
      'Counterparts in negotiations leverage artificial time compression specifically to collapse your analytical deliberation.',
    example: 'When given a 30-minute ultimatum on project scope, institute an automatic 24-hour verification buffer.',
    mistakeToAvoid: 'Confusing immediate acquiescence with agility.',
    correctApproach: 'Decouple speed of acknowledgment from speed of commitment.',
    tags: ['Strategy', 'Negotiation', 'Cognition', 'Heuristics'],
    confidence: 4,
    nextReviewDate: getTodayDateString(),
    reviewIntervalDays: 1,
    reviewStage: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'know_02',
    title: 'IndexedDB Zero-Cloud Sovereignty Principle',
    category: 'CODING',
    source: 'Project Lab // Winter Arc OS Architecture',
    dateLearned: getTodayDateString(),
    whatILearned:
      'Local-first applications store all ground truth in local IndexedDB object stores first, guaranteeing offline execution and private autonomy.',
    whyItMatters:
      'Eliminates third-party telemetry, downtime risk, and unauthorized data harvesting of sensitive personal reflections.',
    example: 'Audio files stored as Blob objects locally in IDB rather than uploaded to remote CDNs.',
    mistakeToAvoid: 'Storing binary blobs directly in localStorage (which throws quota errors at 5MB).',
    correctApproach: 'Use IndexedDB with transaction boundaries and JSON export capabilities.',
    tags: ['IndexedDB', 'Architecture', 'LocalFirst', 'Privacy'],
    confidence: 5,
    nextReviewDate: getTodayDateString(),
    reviewIntervalDays: 3,
    reviewStage: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'know_03',
    title: 'Tsukuri Balance Disruption in Martial Arts',
    category: 'MARTIAL_ARTS',
    source: 'Training Lab // Judo Mechanics',
    dateLearned: getTodayDateString(),
    whatILearned:
      'Throw execution (Kake) is useless without first breaking balance (Kuzushi) and positioning your body (Tsukuri). Left Hand pull establishes rotational torque while Right Hand drives the upward vector.',
    whyItMatters:
      'Attempting a throw against a stable opponent wastes energy and exposes you to immediate counter-attacks.',
    example: 'In Osoto-Gari, step deep past their hip while lifting their lapel with the Right Hand.',
    mistakeToAvoid: 'Reaching with the legs before breaking the upper body balance.',
    correctApproach: 'Synchronize Left Hand sleeve pull with Right Hand lapel upward drive.',
    tags: ['MartialArts', 'Judo', 'Biomechanics', 'LeftHand', 'RightHand'],
    confidence: 4,
    nextReviewDate: getTodayDateString(),
    reviewIntervalDays: 7,
    reviewStage: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];
