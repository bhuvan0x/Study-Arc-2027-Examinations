import { StudentClass, ExamDateType } from './academic';
export * from './focus';
export * from './academic';

export type DayType = 'SCHOOL' | 'HOLIDAY' | 'CUSTOM';

export type TaskCategory =
  | 'ACADEMICS'
  | 'FITNESS'
  | 'CODING'
  | 'PROJECT'
  | 'READING'
  | 'PERSONAL'
  | 'RECOVERY'
  | 'OTHER';

export type PriorityLevel = 'CRITICAL' | 'HIGH' | 'NORMAL' | 'LOW';

export type DifficultyLevel = 'EASY' | 'MEDIUM' | 'MODERATE' | 'HARD' | 'EXTREME';

export type RecurringSchedule = 'NONE' | 'DAILY' | 'WEEKDAYS' | 'WEEKENDS';

export interface UserSettings {
  id: string; // 'current_settings'
  name: string;
  winterArcStartDate: string; // YYYY-MM-DD
  wakeTime: string; // e.g. "05:30"
  sleepTime: string; // e.g. "22:30"
  schoolDays: number[]; // 0=Sun, 1=Mon, ..., 6=Sat (Default: [1,2,3,4,5,6])
  schoolStartTime: string; // "06:00"
  schoolEndTime: string; // "15:00"
  coachingSchedule: string;
  academicGoals: string[];
  fitnessGoals: string[];
  personalGoals: string[];
  streakMinimumPercent: number; // default 75
  morningQuote: string;
  whiteRoomMode: boolean;
  soundEffects: boolean;
  theme: 'sakuta' | 'whiteroom';
  hasCompletedInit: boolean;
  // Academic Preparation Engine (CBSE / NCERT)
  studentClass: StudentClass;
  academicYear: string;
  board: string;
  simulatedTodayDate?: string;
  examDate: string;
  examDateType: ExamDateType;
  revisionBufferPercent: number;
  schoolDayStudyHours: number;
  holidayStudyHours: number;
  festivalStudyHours: number;
  lastSyllabusCheckAt: string;
  selectedSubjects?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface DayPlan {
  id: string; // day_YYYY-MM-DD
  date: string; // YYYY-MM-DD
  dayType: DayType;
  dayTypeOverridden: boolean;
  customDayTitle?: string;
  primaryObjective: string;
  primaryObjectiveCompleted: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  description?: string;
  category: TaskCategory;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  priority: PriorityLevel;
  difficulty: DifficultyLevel;
  estimatedDurationMinutes: number;
  actualDurationMinutes?: number;
  completed: boolean;
  completedAt?: string;
  recurring: RecurringSchedule;
  notes?: string;
  tags: string[];
  linkedGoalId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DailyObjective {
  id: string;
  date: string; // YYYY-MM-DD
  type: 'PRIMARY' | 'SECONDARY' | 'NON_NEGOTIABLE';
  text: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GoalMilestone {
  id: string;
  text: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  category: 'ACADEMICS' | 'FITNESS' | 'CODING' | 'PROJECT' | 'PERSONAL';
  deadline: string; // YYYY-MM-DD
  progress: number; // 0-100
  milestones: GoalMilestone[];
  status: 'ACTIVE' | 'COMPLETED' | 'PAUSED';
  createdAt: string;
  updatedAt: string;
}

export interface FocusSession {
  id: string;
  date: string; // YYYY-MM-DD
  taskId?: string;
  taskTitle?: string;
  durationMinutes: number;
  type: 'POMODORO_25' | 'POMODORO_50' | 'POMODORO_90' | 'CUSTOM';
  notes?: string;
  completedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface DailyReview {
  id: string; // review_YYYY-MM-DD
  date: string; // YYYY-MM-DD
  completed: string;
  missed: string;
  whyMissed: string;
  wastedTimeCause: string;
  tomorrowChanges: string;
  tomorrowPrimaryObjective: string;
  submitted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  endDate?: string;
  title: string;
  type: 'SCHOOL' | 'HOLIDAY' | 'EXAM' | 'DEADLINE' | 'EVENT' | 'CUSTOM';
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export type ActiveView =
  | 'dashboard'
  | 'planner'
  | 'academics'
  | 'focus'
  | 'training'
  | 'strategy'
  | 'projects'
  | 'career'
  | 'creator'
  | 'knowledge'
  | 'goals'
  | 'analytics'
  | 'review'
  | 'settings'
  | 'calendar';

export type AppTheme = 'sakuta' | 'whiteroom' | 'system';

/* ==================== TRAINING & MARTIAL ARTS ==================== */
export type TrainingDiscipline =
  | 'MARTIAL_ARTS'
  | 'STRENGTH'
  | 'MOBILITY'
  | 'CONDITIONING'
  | 'REACTION'
  | 'RECOVERY'
  | 'SHADOWBOXING';

export type MartialArtsStyle =
  | 'JUDO'
  | 'SHADOWBOXING'
  | 'FOOTWORK'
  | 'REACTION_DRILLS'
  | 'MOBILITY'
  | 'CONDITIONING'
  | 'CUSTOM';

export interface TrainingExercise {
  id: string;
  name: string;
  sets?: number;
  reps?: number;
  durationSeconds?: number;
  notes?: string;
  completed: boolean;
}

export interface TrainingSession {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  discipline: TrainingDiscipline;
  subDiscipline: MartialArtsStyle;
  durationMinutes: number;
  exercises: TrainingExercise[];
  perceivedDifficulty: 'EASY' | 'MODERATE' | 'HARD' | 'CHALLENGING';
  leftHandFocus?: string;
  rightHandFocus?: string;
  techniqueNotes?: string;
  recoveryRating?: number; // 1-5
  notes?: string;
  completed: boolean;
  createdAt: string;
}

/* ==================== STRATEGY LAB ==================== */
export type LogicCategory =
  | 'DEDUCTION'
  | 'PATTERN_RECOGNITION'
  | 'PROBABILITY'
  | 'ASSUMPTION_DETECTION'
  | 'CONTRADICTION'
  | 'DECISION_TREE';

export interface DailyLogicExercise {
  id: string;
  title: string;
  category: LogicCategory;
  prompt: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  solved?: boolean;
  userSelectedIndex?: number;
  solveTimeSeconds?: number;
}

export interface StrategicReviewCase {
  id: string;
  date: string; // YYYY-MM-DD
  situation: string;
  objective: string;
  information: string;
  unknowns: string;
  options: string;
  decision: string;
  result: string;
  errorWeakness: string;
  counterfactual: string;
  lessonLearned: string;
  createdAt: string;
}

export interface ManipulationDefenseConcept {
  id: string;
  name: string;
  category: string;
  tacticExplanation: string;
  recognitionClues: string[];
  analysisQuestions: string[];
  responseStrategy: string;
}

/* ==================== PROJECT LAB ==================== */
export type ProjectFeaturePriority = 'MUST_HAVE' | 'SHOULD_HAVE' | 'NICE_TO_HAVE' | 'FUTURE';

export interface ProjectFeature {
  id: string;
  name: string;
  priority: ProjectFeaturePriority;
  done: boolean;
}

export interface ProjectPhaseInfo {
  index: number;
  code: string;
  name: string;
  summary: string;
  completed: boolean;
}

export interface Project {
  id: string;
  name: string;
  problem: string;
  targetUsers: string;
  oneLineDescription: string;
  objectives: string[];
  mvpScope: string;
  features: ProjectFeature[];
  technology: string[];
  deadline: string; // YYYY-MM-DD
  currentPhase: number; // 1 to 12
  status: 'PLANNING' | 'BUILDING' | 'TESTING' | 'DEPLOYED' | 'MAINTENANCE';
  risks: string[];
  dependencies: string[];
  originalIdea?: string;
  structuredPlan?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectTask {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  priority: PriorityLevel;
  estimatedMinutes: number;
  phaseIndex: number;
  status: 'BACKLOG' | 'READY' | 'IN_PROGRESS' | 'BLOCKED' | 'REVIEW' | 'DONE';
  deadline?: string;
  difficulty?: DifficultyLevel;
  createdAt: string;
}

/* ==================== CAREER LAB ==================== */
export interface CareerProfile {
  portfolioUrl?: string;
  linkedInUrl?: string;
  githubUrl?: string;
  resumeHeadline: string;
  targetRole: string;
  universityTarget: string;
  mextTrackActive: boolean;
}

export interface CareerItem {
  id: string;
  type: 'INTERNSHIP' | 'COMPETITION' | 'CERTIFICATE' | 'HACKATHON' | 'PROJECT_SHOWCASE' | 'ACHIEVEMENT';
  title: string;
  organization: string;
  date: string;
  credentialUrl?: string;
  description: string;
  status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED';
}

export interface SkillMatrixItem {
  id: string;
  name: string;
  category: 'AI_ML' | 'LANGUAGES' | 'SYSTEMS' | 'MATH' | 'RESEARCH' | 'SOFT_SKILLS';
  proficiency: number; // 1-5
  targetProficiency: number; // 1-5
  lastPracticed?: string;
}

export interface UniversityGoalTrack {
  id: string;
  goalTitle: string;
  field: string;
  targetYear: string;
  institution: string;
  milestones: {
    id: string;
    milestone: string;
    relatedProject?: string;
    relatedTask?: string;
    dailyAction?: string;
    completed: boolean;
  }[];
}

/* ==================== CREATOR LAB ==================== */
export type ContentStatus =
  | 'IDEA'
  | 'SCRIPT'
  | 'ASSET'
  | 'EDIT'
  | 'THUMBNAIL'
  | 'CAPTION'
  | 'PUBLISH'
  | 'ANALYZE';

export interface CreatorContentItem {
  id: string;
  platform: 'YOUTUBE' | 'INSTAGRAM' | 'BLOG' | 'OTHER';
  format: 'SHORT' | 'LONG_VIDEO' | 'CAROUSEL' | 'REEL' | 'POST' | 'WALLPAPER';
  title: string;
  topic: string;
  songAudio?: string;
  visualConcept?: string;
  status: ContentStatus;
  publishDate?: string;
  hashtags?: string[];
  description?: string;
  performanceNotes?: string;
  lessons?: string;
  createdAt: string;
  updatedAt: string;
}

/* ==================== KNOWLEDGE LAB ==================== */
export type KnowledgeCategory =
  | 'ACADEMICS'
  | 'CODING'
  | 'AI'
  | 'PROJECTS'
  | 'STRATEGY'
  | 'MARTIAL_ARTS'
  | 'PRODUCTIVITY'
  | 'CAREER'
  | 'CREATOR'
  | 'COMMUNICATION'
  | 'DESIGN'
  | 'TECHNOLOGY'
  | 'PERSONAL_DEVELOPMENT';

export interface KnowledgeEntry {
  id: string;
  title: string;
  category: KnowledgeCategory;
  source: string;
  dateLearned: string;
  whatILearned: string;
  whyItMatters: string;
  example?: string;
  mistakeToAvoid?: string;
  correctApproach?: string;
  tags: string[];
  confidence: number; // 1-5
  nextReviewDate: string; // YYYY-MM-DD
  reviewIntervalDays: number;
  reviewStage: number; // 0=Day1, 1=Day3, 2=Day7, 3=Day14, 4=Day30, 5=Day90
  relatedProjectId?: string;
  relatedGoalId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DisciplineScoreBreakdown {
  score: number;
  taskCompletionPercent: number;
  scheduleAdherencePercent: number;
  priorityCompletionPercent: number;
  consistencyPercent: number;
  focusMinutes: number;
  totalTasks: number;
  completedTasks: number;
  nonNegotiablesCompleted: number;
  nonNegotiablesTotal: number;
}
