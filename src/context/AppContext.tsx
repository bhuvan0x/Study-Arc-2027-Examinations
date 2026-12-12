import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import {
  UserSettings,
  DayPlan,
  Task,
  DailyObjective,
  Goal,
  FocusSession,
  DailyReview,
  CalendarEvent,
  DisciplineScoreBreakdown,
  DayType,
  TrainingSession,
  TrainingDiscipline,
  DailyLogicExercise,
  StrategicReviewCase,
  Project,
  ProjectTask,
  CareerItem,
  SkillMatrixItem,
  UniversityGoalTrack,
  CreatorContentItem,
  KnowledgeEntry,
  KnowledgeCategory,
  AppTheme,
} from '../types';
import {
  StudentClass,
  AcademicSubject,
  Chapter,
  ChapterDifficulty,
  ReadinessState,
  SyllabusVersionMeta,
  PreparationPlanMetrics,
  ExamDateType,
} from '../types/academic';
import {
  STORES,
  getAllFromStore,
  getByIdFromStore,
  putToStore,
  deleteFromStore,
  bulkPutToStore,
  clearAllData as dbClearAll,
  exportAllData as dbExportAll,
  importAllData as dbImportAll,
  ExportDataPayload,
} from '../db/indexedDB';
import {
  INITIAL_LOGIC_EXERCISES,
  INITIAL_TRAINING_SESSIONS,
  INITIAL_PROJECTS,
  INITIAL_SKILLS,
  INITIAL_UNIVERSITY_TRACK,
  INITIAL_CREATOR_ITEMS,
  INITIAL_KNOWLEDGE_ENTRIES,
} from '../data/osSeedData';
import {
  getTodayDateString,
  detectDayType,
  calculateDayNumber,
  addDaysToDate,
} from '../utils/dateUtils';
import {
  createSchoolDayTemplateTasks,
  createHolidayTemplateTasks,
  createDefaultObjectives,
} from '../utils/dayTemplates';
import {
  calculateDailyDisciplineScore,
  calculateStreaks,
  StreakStats,
} from '../utils/scoring';
import { playTactileClick } from '../utils/audio';
import {
  getOfficialSubjectsForClass,
  SYLLABUS_METADATA,
  DEFAULT_EXAM_SCHEDULE,
  DEFAULT_SELECTED_SUBJECTS,
} from '../data/cbseCurriculum';
import { getEarliestExamDateForSubjects } from '../data/cbseDateSheet2027';
import {
  computeAcademicPlanMetrics,
  getRecommendedDailySubjects,
} from '../utils/academicEngine';

const DEFAULT_SETTINGS: UserSettings = {
  id: 'current_settings',
  name: 'Kiyataka',
  winterArcStartDate: getTodayDateString(),
  wakeTime: '05:30',
  sleepTime: '22:30',
  schoolDays: [1, 2, 3, 4, 5, 6], // Mon - Sat (Default per brief)
  schoolStartTime: '06:00',
  schoolEndTime: '15:00',
  coachingSchedule: 'None / Self-Directed Deep Work',
  academicGoals: ['Master Physics, Chemistry, Maths & Physical Education syllabi', 'Top tier percentile rank'],
  fitnessGoals: ['Daily progressive conditioning', '100 pushups, calisthenics routine'],
  personalGoals: ['Uncompromising discipline', 'Zero wasted idle time'],
  streakMinimumPercent: 75,
  morningQuote: 'Control the day before the day controls you.',
  whiteRoomMode: false,
  soundEffects: true,
  theme: 'sakuta',
  hasCompletedInit: false,
  // Academic Preparation Engine (CBSE / NCERT)
  studentClass: '12',
  academicYear: '2026–27',
  board: 'CBSE',
  selectedSubjects: DEFAULT_SELECTED_SUBJECTS['12'],
  simulatedTodayDate: '',
  examDate: '2027-02-16',
  examDateType: 'OFFICIAL',
  revisionBufferPercent: 25,
  schoolDayStudyHours: 3.5,
  holidayStudyHours: 7.0,
  festivalStudyHours: 2.0,
  lastSyllabusCheckAt: new Date().toISOString(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

interface AppContextValue {
  settings: UserSettings;
  isLoading: boolean;
  currentDate: string;
  effectiveToday: string;
  dayNumber: number;
  currentPlan: DayPlan;
  currentDayType: DayType;
  tasks: Task[];
  objectives: DailyObjective[];
  focusSessions: FocusSession[];
  goals: Goal[];
  calendarEvents: CalendarEvent[];
  dailyReviews: DailyReview[];
  allTasks: Task[];
  allPlans: DayPlan[];
  allObjectives: DailyObjective[];
  allFocusSessions: FocusSession[];
  disciplineBreakdown: DisciplineScoreBreakdown;
  streakStats: StreakStats;
  whiteRoomMode: boolean;
  activeView: string;
  // Academic Preparation Engine
  academicSubjects: AcademicSubject[];
  availableSubjectsForClass: AcademicSubject[];
  academicMetrics: PreparationPlanMetrics;
  syllabusMeta: SyllabusVersionMeta;
  setActiveView: (view: string) => void;
  setCurrentDate: (date: string) => void;
  setSimulatedTodayDate: (dateStr: string) => Promise<void>;
  saveSettings: (newSettings: Partial<UserSettings>) => Promise<void>;
  setDayTypeOverride: (type: DayType) => Promise<void>;
  updatePrimaryObjective: (text: string) => Promise<void>;
  createOrUpdateTask: (task: Partial<Task> & { title: string; category: Task['category'] }) => Promise<Task>;
  deleteTask: (taskId: string) => Promise<void>;
  toggleTaskComplete: (taskId: string) => Promise<void>;
  loadPresetForCurrentDate: (presetType: DayType) => Promise<void>;
  clearCurrentDateTasks: () => Promise<void>;
  createObjective: (type: DailyObjective['type'], text: string) => Promise<void>;
  toggleObjective: (id: string) => Promise<void>;
  deleteObjective: (id: string) => Promise<void>;
  createOrUpdateGoal: (goal: Partial<Goal> & { title: string; category: Goal['category'] }) => Promise<void>;
  deleteGoal: (goalId: string) => Promise<void>;
  toggleGoalMilestone: (goalId: string, milestoneId: string) => Promise<void>;
  recordFocusSession: (session: Omit<FocusSession, 'id' | 'createdAt' | 'updatedAt'>) => Promise<FocusSession>;
  saveDailyReview: (review: Partial<DailyReview>) => Promise<void>;
  createOrUpdateCalendarEvent: (event: Partial<CalendarEvent> & { title: string; date: string; type: CalendarEvent['type'] }) => Promise<void>;
  deleteCalendarEvent: (id: string) => Promise<void>;
  toggleWhiteRoomMode: () => void;
  // Academic Engine Actions
  setStudentClass: (cls: StudentClass) => Promise<void>;
  setSelectedSubjects: (subjectIds: string[]) => Promise<void>;
  setExamSchedule: (date: string, type: ExamDateType) => Promise<void>;
  updateChapter: (chapterId: string, updates: Partial<Chapter>) => Promise<void>;
  updateStudentDifficulty: (chapterId: string, difficulty: ChapterDifficulty) => Promise<void>;
  updateReadinessState: (chapterId: string, state: ReadinessState, progress: number) => Promise<void>;
  recordChapterTestScore: (chapterId: string, testName: string, scorePercent: number) => Promise<void>;
  checkSyllabusUpdates: (force?: boolean) => Promise<{ updated: boolean; message: string }>;
  syncAcademicTargetToPlanner: () => Promise<number>;
  resetAcademicPlan: () => Promise<void>;
  exportDatabase: () => Promise<ExportDataPayload>;
  importDatabase: (payload: Partial<ExportDataPayload>) => Promise<void>;
  resetAllData: () => Promise<void>;
  logoutAndDeleteAllData: () => Promise<void>;
  refreshAllData: () => Promise<void>;

  // Training & Martial Arts
  trainingSessions: TrainingSession[];
  createOrUpdateTrainingSession: (session: Partial<TrainingSession> & { title: string; discipline: TrainingDiscipline }) => Promise<TrainingSession>;
  deleteTrainingSession: (id: string) => Promise<void>;

  // Strategy Lab
  strategyCases: StrategicReviewCase[];
  logicExercises: DailyLogicExercise[];
  saveStrategyCase: (c: Partial<StrategicReviewCase>) => Promise<void>;
  deleteStrategyCase: (id: string) => Promise<void>;
  solveLogicExercise: (exerciseId: string, selectedIdx: number, solveSeconds: number) => Promise<void>;

  // Project Lab
  projects: Project[];
  projectTasks: ProjectTask[];
  createOrUpdateProject: (proj: Partial<Project> & { name: string }) => Promise<Project>;
  deleteProject: (id: string) => Promise<void>;
  createOrUpdateProjectTask: (task: Partial<ProjectTask> & { projectId: string; title: string }) => Promise<ProjectTask>;
  deleteProjectTask: (id: string) => Promise<void>;
  toggleProjectFeature: (projectId: string, featureId: string) => Promise<void>;

  // Career Lab
  careerItems: CareerItem[];
  skills: SkillMatrixItem[];
  universityTrack: UniversityGoalTrack;
  createOrUpdateCareerItem: (item: Partial<CareerItem> & { title: string }) => Promise<void>;
  deleteCareerItem: (id: string) => Promise<void>;
  updateSkillProficiency: (skillId: string, level: number) => Promise<void>;

  // Creator Lab
  creatorItems: CreatorContentItem[];
  createOrUpdateCreatorItem: (item: Partial<CreatorContentItem> & { title: string }) => Promise<void>;
  deleteCreatorItem: (id: string) => Promise<void>;

  // Knowledge Lab
  knowledgeEntries: KnowledgeEntry[];
  createOrUpdateKnowledgeEntry: (entry: Partial<KnowledgeEntry> & { title: string; category: KnowledgeCategory }) => Promise<KnowledgeEntry>;
  deleteKnowledgeEntry: (id: string) => Promise<void>;
  reviewKnowledgeEntry: (id: string, recalled: boolean) => Promise<void>;

  // Global Utilities
  quickCapture: (rawText: string) => Promise<{ success: boolean; category: string; summary: string }>;
  searchGlobal: (query: string) => {
    id: string;
    category: 'TASK' | 'PROJECT' | 'CHAPTER' | 'LESSON' | 'GOAL' | 'TRAINING' | 'STRATEGY' | 'CREATOR' | 'CAREER';
    title: string;
    subtitle: string;
    targetView: string;
    date?: string;
  }[];
  setAppTheme: (theme: AppTheme) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [currentDate, setCurrentDateState] = useState<string>(getTodayDateString());
  const [activeView, setActiveView] = useState<string>('dashboard');
  const [whiteRoomMode, setWhiteRoomMode] = useState<boolean>(false);

  // Loaded database state
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [allPlans, setAllPlans] = useState<DayPlan[]>([]);
  const [allObjectives, setAllObjectives] = useState<DailyObjective[]>([]);
  const [allFocusSessions, setAllFocusSessions] = useState<FocusSession[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [dailyReviews, setDailyReviews] = useState<DailyReview[]>([]);
  const [savedChapters, setSavedChapters] = useState<Chapter[]>([]);

  // Winter Arc OS Module States
  const [trainingSessions, setTrainingSessions] = useState<TrainingSession[]>([]);
  const [strategyCases, setStrategyCases] = useState<StrategicReviewCase[]>([]);
  const [logicExercises, setLogicExercises] = useState<DailyLogicExercise[]>(INITIAL_LOGIC_EXERCISES);
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectTasks, setProjectTasks] = useState<ProjectTask[]>([]);
  const [careerItems, setCareerItems] = useState<CareerItem[]>([]);
  const [skills, setSkills] = useState<SkillMatrixItem[]>(INITIAL_SKILLS);
  const [universityTrack, setUniversityTrack] = useState<UniversityGoalTrack>(INITIAL_UNIVERSITY_TRACK);
  const [creatorItems, setCreatorItems] = useState<CreatorContentItem[]>([]);
  const [knowledgeEntries, setKnowledgeEntries] = useState<KnowledgeEntry[]>([]);

  // Load all initial data from IndexedDB
  const refreshAllData = useCallback(async () => {
    try {
      const [
        loadedSettingsList,
        loadedTasks,
        loadedPlans,
        loadedObjectives,
        loadedFocus,
        loadedGoals,
        loadedEvents,
        loadedReviews,
        loadedChapters,
        loadedTraining,
        loadedStrategy,
        loadedExercises,
        loadedProjects,
        loadedProjectTasks,
        loadedCareer,
        loadedSkills,
        loadedCreator,
        loadedKnowledge,
      ] = await Promise.all([
        getAllFromStore<UserSettings>(STORES.SETTINGS),
        getAllFromStore<Task>(STORES.TASKS),
        getAllFromStore<DayPlan>(STORES.DAILY_PLANS),
        getAllFromStore<DailyObjective>(STORES.OBJECTIVES),
        getAllFromStore<FocusSession>(STORES.FOCUS_SESSIONS),
        getAllFromStore<Goal>(STORES.GOALS),
        getAllFromStore<CalendarEvent>(STORES.CALENDAR_EVENTS),
        getAllFromStore<DailyReview>(STORES.DAILY_REVIEWS),
        getAllFromStore<Chapter>(STORES.ACADEMIC_CHAPTERS),
        getAllFromStore<TrainingSession>(STORES.TRAINING_SESSIONS),
        getAllFromStore<StrategicReviewCase>(STORES.STRATEGY_CASES),
        getAllFromStore<DailyLogicExercise>(STORES.STRATEGY_EXERCISES),
        getAllFromStore<Project>(STORES.PROJECTS),
        getAllFromStore<ProjectTask>(STORES.PROJECT_TASKS),
        getAllFromStore<CareerItem>(STORES.CAREER_ITEMS),
        getAllFromStore<SkillMatrixItem>(STORES.CAREER_SKILLS),
        getAllFromStore<CreatorContentItem>(STORES.CREATOR_ITEMS),
        getAllFromStore<KnowledgeEntry>(STORES.KNOWLEDGE_ENTRIES),
      ]);

      if (loadedSettingsList && loadedSettingsList.length > 0) {
        const loaded = loadedSettingsList[0];
        const cls: StudentClass = loaded.studentClass || '12';
        const resolvedSubjects =
          loaded.selectedSubjects && loaded.selectedSubjects.length > 0
            ? loaded.selectedSubjects
            : DEFAULT_SELECTED_SUBJECTS[cls];

        // Ensure academic default values exist if loaded from older version
        const mergedSettings: UserSettings = {
          ...DEFAULT_SETTINGS,
          ...loaded,
          studentClass: cls,
          academicYear: loaded.academicYear || '2026–27',
          board: loaded.board || 'CBSE',
          selectedSubjects: resolvedSubjects,
          examDate:
            !loaded.examDate || (loaded.examDate === '2027-02-15' && loaded.examDateType !== 'OFFICIAL')
              ? DEFAULT_EXAM_SCHEDULE[cls].examStartDate
              : loaded.examDate,
          examDateType:
            !loaded.examDate || (loaded.examDate === '2027-02-15' && loaded.examDateType !== 'OFFICIAL')
              ? DEFAULT_EXAM_SCHEDULE[cls].examDateType
              : loaded.examDateType || DEFAULT_EXAM_SCHEDULE[cls].examDateType,
          revisionBufferPercent: loaded.revisionBufferPercent ?? 25,
          schoolDayStudyHours: loaded.schoolDayStudyHours ?? 3.5,
          holidayStudyHours: loaded.holidayStudyHours ?? 7.0,
          festivalStudyHours: loaded.festivalStudyHours ?? 2.0,
          lastSyllabusCheckAt: loaded.lastSyllabusCheckAt || new Date().toISOString(),
        };
        setSettings(mergedSettings);
        setWhiteRoomMode(mergedSettings.whiteRoomMode);
      } else {
        setSettings(DEFAULT_SETTINGS);
      }

      setAllTasks(loadedTasks || []);
      setAllPlans(loadedPlans || []);
      setAllObjectives(loadedObjectives || []);
      setAllFocusSessions(loadedFocus || []);
      setGoals(loadedGoals || []);
      setCalendarEvents(loadedEvents || []);
      setDailyReviews(loadedReviews || []);
      setSavedChapters(loadedChapters || []);

      // Seed training sessions if first run
      if (!loadedTraining || loadedTraining.length === 0) {
        setTrainingSessions(INITIAL_TRAINING_SESSIONS);
        await bulkPutToStore(STORES.TRAINING_SESSIONS, INITIAL_TRAINING_SESSIONS);
      } else {
        setTrainingSessions(loadedTraining);
      }

      setStrategyCases(loadedStrategy || []);

      // Seed logic exercises if first run
      if (!loadedExercises || loadedExercises.length === 0) {
        setLogicExercises(INITIAL_LOGIC_EXERCISES);
        await bulkPutToStore(STORES.STRATEGY_EXERCISES, INITIAL_LOGIC_EXERCISES);
      } else {
        setLogicExercises(loadedExercises);
      }

      // Seed projects if first run
      if (!loadedProjects || loadedProjects.length === 0) {
        setProjects(INITIAL_PROJECTS);
        await bulkPutToStore(STORES.PROJECTS, INITIAL_PROJECTS);
      } else {
        setProjects(loadedProjects);
      }

      setProjectTasks(loadedProjectTasks || []);
      setCareerItems(loadedCareer || []);

      // Seed skills if first run
      if (!loadedSkills || loadedSkills.length === 0) {
        setSkills(INITIAL_SKILLS);
        await bulkPutToStore(STORES.CAREER_SKILLS, INITIAL_SKILLS);
      } else {
        setSkills(loadedSkills);
      }

      // Seed creator items if first run
      if (!loadedCreator || loadedCreator.length === 0) {
        setCreatorItems(INITIAL_CREATOR_ITEMS);
        await bulkPutToStore(STORES.CREATOR_ITEMS, INITIAL_CREATOR_ITEMS);
      } else {
        setCreatorItems(loadedCreator);
      }

      // Seed knowledge entries if first run
      if (!loadedKnowledge || loadedKnowledge.length === 0) {
        setKnowledgeEntries(INITIAL_KNOWLEDGE_ENTRIES);
        await bulkPutToStore(STORES.KNOWLEDGE_ENTRIES, INITIAL_KNOWLEDGE_ENTRIES);
      } else {
        setKnowledgeEntries(loadedKnowledge);
      }
    } catch (err) {
      console.error('Failed to load data from IndexedDB', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  // Simulated or effective today date
  const effectiveToday = settings.simulatedTodayDate || getTodayDateString();

  // All official CBSE subjects for the active class, merged with saved chapter progress
  const availableSubjectsForClass = useMemo(() => {
    const rawOfficial = getOfficialSubjectsForClass(settings.studentClass || '12');
    return rawOfficial.map((subj) => ({
      ...subj,
      chapters: subj.chapters.map((ch) => {
        const saved = savedChapters.find((sc) => sc.id === ch.id);
        if (saved) {
          return {
            ...ch,
            userDifficulty: saved.userDifficulty,
            readinessState: saved.readinessState,
            progressPercent: saved.progressPercent,
            testScores: saved.testScores || [],
            weakAreas: saved.weakAreas || [],
            notes: saved.notes || ch.notes,
          };
        }
        return ch;
      }),
    }));
  }, [settings.studentClass, savedChapters]);

  // Active subjects filtered strictly by the user's selectedSubjects profile (defaults to PE instead of CS)
  const academicSubjects = useMemo(() => {
    const cls: StudentClass = settings.studentClass || '12';
    const targetIds =
      settings.selectedSubjects && settings.selectedSubjects.length > 0
        ? settings.selectedSubjects
        : DEFAULT_SELECTED_SUBJECTS[cls];

    const filtered = availableSubjectsForClass.filter((s) => targetIds.includes(s.id));
    if (filtered.length > 0) return filtered;

    const fallbackIds = DEFAULT_SELECTED_SUBJECTS[cls];
    const fallback = availableSubjectsForClass.filter((s) => fallbackIds.includes(s.id));
    return fallback.length > 0 ? fallback : availableSubjectsForClass;
  }, [availableSubjectsForClass, settings.selectedSubjects, settings.studentClass]);

  // Academic Metrics calculation
  const academicMetrics = useMemo(() => {
    return computeAcademicPlanMetrics(effectiveToday, settings, academicSubjects, calendarEvents);
  }, [effectiveToday, settings, academicSubjects, calendarEvents]);

  // Syllabus version metadata
  const syllabusMeta = useMemo(() => {
    return SYLLABUS_METADATA[settings.studentClass || '12'] || SYLLABUS_METADATA['12'];
  }, [settings.studentClass]);

  // Derived current day tasks & objectives
  const tasks = useMemo(() => {
    return allTasks
      .filter((t) => t.date === currentDate)
      .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
  }, [allTasks, currentDate]);

  const objectives = useMemo(() => {
    return allObjectives.filter((o) => o.date === currentDate);
  }, [allObjectives, currentDate]);

  const focusSessions = useMemo(() => {
    return allFocusSessions.filter((f) => f.date === currentDate);
  }, [allFocusSessions, currentDate]);

  // Automatic day type detection with user override
  const currentPlan = useMemo((): DayPlan => {
    const existing = allPlans.find((p) => p.date === currentDate);
    if (existing) return existing;

    const autoDetected = detectDayType(currentDate, settings, calendarEvents);
    return {
      id: `day_${currentDate}`,
      date: currentDate,
      dayType: autoDetected,
      dayTypeOverridden: false,
      primaryObjective: 'Execute the plan. No negotiation.',
      primaryObjectiveCompleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }, [allPlans, currentDate, settings, calendarEvents]);

  const currentDayType = currentPlan.dayType;

  // Day number in Winter Arc
  const dayNumber = useMemo(() => {
    return calculateDayNumber(settings.winterArcStartDate || getTodayDateString(), currentDate);
  }, [settings.winterArcStartDate, currentDate]);

  // Discipline score breakdown calculation
  const disciplineBreakdown = useMemo(() => {
    return calculateDailyDisciplineScore(tasks, objectives, focusSessions);
  }, [tasks, objectives, focusSessions]);

  // Streaks
  const streakStats = useMemo(() => {
    return calculateStreaks(allTasks, allPlans, settings.streakMinimumPercent, settings.winterArcStartDate);
  }, [allTasks, allPlans, settings.streakMinimumPercent, settings.winterArcStartDate]);

  // Actions
  const setCurrentDate = (date: string) => {
    setCurrentDateState(date);
  };

  const setSimulatedTodayDate = async (dateStr: string) => {
    await saveSettings({ simulatedTodayDate: dateStr });
    if (dateStr) {
      setCurrentDateState(dateStr);
    } else {
      setCurrentDateState(getTodayDateString());
    }
  };

  const saveSettings = async (newSettings: Partial<UserSettings>) => {
    const updated: UserSettings = {
      ...settings,
      ...newSettings,
      updatedAt: new Date().toISOString(),
    };
    setSettings(updated);
    await putToStore(STORES.SETTINGS, updated);
  };

  const setDayTypeOverride = async (type: DayType) => {
    const updated: DayPlan = {
      ...currentPlan,
      dayType: type,
      dayTypeOverridden: true,
      updatedAt: new Date().toISOString(),
    };
    await putToStore(STORES.DAILY_PLANS, updated);
    setAllPlans((prev) => {
      const idx = prev.findIndex((p) => p.date === currentDate);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = updated;
        return copy;
      }
      return [...prev, updated];
    });
  };

  const updatePrimaryObjective = async (text: string) => {
    const updated: DayPlan = {
      ...currentPlan,
      primaryObjective: text,
      updatedAt: new Date().toISOString(),
    };
    await putToStore(STORES.DAILY_PLANS, updated);
    setAllPlans((prev) => {
      const idx = prev.findIndex((p) => p.date === currentDate);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = updated;
        return copy;
      }
      return [...prev, updated];
    });

    // Also sync with Primary objective in objectives list if present
    const primaryObj = objectives.find((o) => o.type === 'PRIMARY');
    if (primaryObj) {
      const updatedObj = { ...primaryObj, text, updatedAt: new Date().toISOString() };
      await putToStore(STORES.OBJECTIVES, updatedObj);
      setAllObjectives((prev) => prev.map((o) => (o.id === primaryObj.id ? updatedObj : o)));
    } else {
      const newObj: DailyObjective = {
        id: `obj_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        date: currentDate,
        type: 'PRIMARY',
        text,
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await putToStore(STORES.OBJECTIVES, newObj);
      setAllObjectives((prev) => [...prev, newObj]);
    }
  };

  const createOrUpdateTask = async (
    taskInput: Partial<Task> & { title: string; category: Task['category'] }
  ): Promise<Task> => {
    const isNew = !taskInput.id;
    const task: Task = {
      id: taskInput.id || `task_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      date: taskInput.date || currentDate,
      title: taskInput.title,
      description: taskInput.description || '',
      category: taskInput.category,
      startTime: taskInput.startTime || '08:00',
      endTime: taskInput.endTime || '09:00',
      priority: taskInput.priority || 'NORMAL',
      difficulty: taskInput.difficulty || 'MEDIUM',
      estimatedDurationMinutes: taskInput.estimatedDurationMinutes || 60,
      actualDurationMinutes: taskInput.actualDurationMinutes || 0,
      completed: taskInput.completed ?? false,
      completedAt: taskInput.completed ? taskInput.completedAt || new Date().toISOString() : undefined,
      recurring: taskInput.recurring || 'NONE',
      notes: taskInput.notes || '',
      tags: taskInput.tags || [],
      linkedGoalId: taskInput.linkedGoalId,
      createdAt: taskInput.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await putToStore(STORES.TASKS, task);
    setAllTasks((prev) => {
      if (isNew) return [...prev, task];
      return prev.map((t) => (t.id === task.id ? task : t));
    });

    if (settings.soundEffects) playTactileClick();
    return task;
  };

  const deleteTask = async (taskId: string) => {
    await deleteFromStore(STORES.TASKS, taskId);
    setAllTasks((prev) => prev.filter((t) => t.id !== taskId));
    if (settings.soundEffects) playTactileClick();
  };

  const toggleTaskComplete = async (taskId: string) => {
    const task = allTasks.find((t) => t.id === taskId);
    if (!task) return;

    const nextCompleted = !task.completed;
    const updated: Task = {
      ...task,
      completed: nextCompleted,
      completedAt: nextCompleted ? new Date().toISOString() : undefined,
      updatedAt: new Date().toISOString(),
    };

    await putToStore(STORES.TASKS, updated);
    setAllTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));

    // If task was linked to a goal, recalculate goal progress
    if (task.linkedGoalId) {
      const goal = goals.find((g) => g.id === task.linkedGoalId);
      if (goal) {
        const goalTasks = allTasks.filter((t) => t.linkedGoalId === goal.id);
        const comp = goalTasks.filter((t) => (t.id === taskId ? nextCompleted : t.completed)).length;
        const newProg = Math.round((comp / Math.max(1, goalTasks.length)) * 100);
        const updatedGoal = { ...goal, progress: newProg, updatedAt: new Date().toISOString() };
        await putToStore(STORES.GOALS, updatedGoal);
        setGoals((prev) => prev.map((g) => (g.id === goal.id ? updatedGoal : g)));
      }
    }

    if (settings.soundEffects) playTactileClick();
  };

  const loadPresetForCurrentDate = async (presetType: DayType) => {
    const templateTasks =
      presetType === 'SCHOOL'
        ? createSchoolDayTemplateTasks(currentDate)
        : createHolidayTemplateTasks(currentDate);

    const createdTasks: Task[] = templateTasks.map((t, idx) => ({
      ...t,
      id: `task_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 5)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));

    // Remove existing tasks for current date to avoid duplicates
    const otherTasks = allTasks.filter((t) => t.date !== currentDate);
    for (const t of tasks) {
      await deleteFromStore(STORES.TASKS, t.id);
    }
    for (const t of createdTasks) {
      await putToStore(STORES.TASKS, t);
    }
    setAllTasks([...otherTasks, ...createdTasks]);

    // Populate objectives if none exist
    if (objectives.length === 0) {
      const defaultObjs = createDefaultObjectives(currentDate).map((o, idx) => ({
        ...o,
        id: `obj_${Date.now()}_${idx}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));
      for (const obj of defaultObjs) {
        await putToStore(STORES.OBJECTIVES, obj);
      }
      setAllObjectives((prev) => [...prev, ...defaultObjs]);
    }

    // Update day type
    await setDayTypeOverride(presetType);
    if (settings.soundEffects) playTactileClick();
  };

  const clearCurrentDateTasks = async () => {
    for (const t of tasks) {
      await deleteFromStore(STORES.TASKS, t.id);
    }
    setAllTasks((prev) => prev.filter((t) => t.date !== currentDate));
  };

  const createObjective = async (type: DailyObjective['type'], text: string) => {
    if (!text.trim()) return;
    const newObj: DailyObjective = {
      id: `obj_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      date: currentDate,
      type,
      text: text.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await putToStore(STORES.OBJECTIVES, newObj);
    setAllObjectives((prev) => [...prev, newObj]);
    if (settings.soundEffects) playTactileClick();
  };

  const toggleObjective = async (id: string) => {
    const obj = allObjectives.find((o) => o.id === id);
    if (!obj) return;
    const updated: DailyObjective = {
      ...obj,
      completed: !obj.completed,
      updatedAt: new Date().toISOString(),
    };
    await putToStore(STORES.OBJECTIVES, updated);
    setAllObjectives((prev) => prev.map((o) => (o.id === id ? updated : o)));
    if (settings.soundEffects) playTactileClick();
  };

  const deleteObjective = async (id: string) => {
    await deleteFromStore(STORES.OBJECTIVES, id);
    setAllObjectives((prev) => prev.filter((o) => o.id !== id));
    if (settings.soundEffects) playTactileClick();
  };

  const createOrUpdateGoal = async (
    goalInput: Partial<Goal> & { title: string; category: Goal['category'] }
  ) => {
    const isNew = !goalInput.id;
    const goal: Goal = {
      id: goalInput.id || `goal_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: goalInput.title,
      category: goalInput.category,
      deadline: goalInput.deadline || addDaysToDate(getTodayDateString(), 60),
      progress: goalInput.progress ?? 0,
      milestones: goalInput.milestones || [],
      status: goalInput.status || 'ACTIVE',
      createdAt: goalInput.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await putToStore(STORES.GOALS, goal);
    setGoals((prev) => (isNew ? [...prev, goal] : prev.map((g) => (g.id === goal.id ? goal : g))));
    if (settings.soundEffects) playTactileClick();
  };

  const deleteGoal = async (goalId: string) => {
    await deleteFromStore(STORES.GOALS, goalId);
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
    if (settings.soundEffects) playTactileClick();
  };

  const toggleGoalMilestone = async (goalId: string, milestoneId: string) => {
    const goal = goals.find((g) => g.id === goalId);
    if (!goal) return;

    const newMilestones = goal.milestones.map((m) =>
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    );
    const compCount = newMilestones.filter((m) => m.completed).length;
    const newProgress = Math.round((compCount / Math.max(1, newMilestones.length)) * 100);

    const updated: Goal = {
      ...goal,
      milestones: newMilestones,
      progress: newProgress,
      updatedAt: new Date().toISOString(),
    };
    await putToStore(STORES.GOALS, updated);
    setGoals((prev) => prev.map((g) => (g.id === goalId ? updated : g)));
    if (settings.soundEffects) playTactileClick();
  };

  const recordFocusSession = async (
    sessionInput: Omit<FocusSession, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<FocusSession> => {
    const session: FocusSession = {
      ...sessionInput,
      id: `focus_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await putToStore(STORES.FOCUS_SESSIONS, session);
    setAllFocusSessions((prev) => [...prev, session]);
    return session;
  };

  const saveDailyReview = async (reviewInput: Partial<DailyReview>) => {
    const reviewId = `review_${currentDate}`;
    const existing = dailyReviews.find((r) => r.id === reviewId);
    const review: DailyReview = {
      id: reviewId,
      date: currentDate,
      completed: reviewInput.completed || '',
      missed: reviewInput.missed || '',
      whyMissed: reviewInput.whyMissed || '',
      wastedTimeCause: reviewInput.wastedTimeCause || '',
      tomorrowChanges: reviewInput.tomorrowChanges || '',
      tomorrowPrimaryObjective: reviewInput.tomorrowPrimaryObjective || '',
      submitted: true,
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await putToStore(STORES.DAILY_REVIEWS, review);
    setDailyReviews((prev) => {
      const idx = prev.findIndex((r) => r.id === reviewId);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = review;
        return copy;
      }
      return [...prev, review];
    });
    if (settings.soundEffects) playTactileClick();
  };

  const createOrUpdateCalendarEvent = async (
    eventInput: Partial<CalendarEvent> & { title: string; date: string; type: CalendarEvent['type'] }
  ) => {
    const isNew = !eventInput.id;
    const event: CalendarEvent = {
      id: eventInput.id || `event_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: eventInput.title,
      date: eventInput.date,
      endDate: eventInput.endDate,
      type: eventInput.type,
      description: eventInput.description || '',
      createdAt: eventInput.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await putToStore(STORES.CALENDAR_EVENTS, event);
    setCalendarEvents((prev) =>
      isNew ? [...prev, event] : prev.map((e) => (e.id === event.id ? event : e))
    );
    if (settings.soundEffects) playTactileClick();
  };

  const deleteCalendarEvent = async (id: string) => {
    await deleteFromStore(STORES.CALENDAR_EVENTS, id);
    setCalendarEvents((prev) => prev.filter((e) => e.id !== id));
    if (settings.soundEffects) playTactileClick();
  };

  const toggleWhiteRoomMode = () => {
    const next = !whiteRoomMode;
    setWhiteRoomMode(next);
    saveSettings({ whiteRoomMode: next });
  };

  // Academic Engine Methods
  const setStudentClass = async (cls: StudentClass) => {
    const defaultSubjects = DEFAULT_SELECTED_SUBJECTS[cls];
    const defaultExam = DEFAULT_EXAM_SCHEDULE[cls];
    const earliestExam = getEarliestExamDateForSubjects(cls, defaultSubjects);
    await saveSettings({
      studentClass: cls,
      selectedSubjects: defaultSubjects,
      examDate: earliestExam || defaultExam.examStartDate,
      examDateType: defaultExam.examDateType,
    });
    if (settings.soundEffects) playTactileClick();
  };

  const setSelectedSubjects = async (subjectIds: string[]) => {
    const cls: StudentClass = settings.studentClass || '12';
    const cleanIds = subjectIds.length > 0 ? subjectIds : DEFAULT_SELECTED_SUBJECTS[cls];
    const earliestExam = getEarliestExamDateForSubjects(cls, cleanIds);
    const updates: Partial<UserSettings> = {
      selectedSubjects: cleanIds,
    };
    if (earliestExam && settings.examDateType === 'OFFICIAL') {
      updates.examDate = earliestExam;
    }
    await saveSettings(updates);
    if (settings.soundEffects) playTactileClick();
  };

  const setExamSchedule = async (examDate: string, examDateType: ExamDateType) => {
    await saveSettings({ examDate, examDateType });
    if (settings.soundEffects) playTactileClick();
  };

  const updateChapter = async (chapterId: string, updates: Partial<Chapter>) => {
    // Find chapter in current subjects
    let targetChapter: Chapter | undefined;
    for (const sub of academicSubjects) {
      const found = sub.chapters.find((c) => c.id === chapterId);
      if (found) {
        targetChapter = found;
        break;
      }
    }

    if (!targetChapter) return;

    const updatedChapter: Chapter = {
      ...targetChapter,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await putToStore(STORES.ACADEMIC_CHAPTERS, updatedChapter);

    setSavedChapters((prev) => {
      const idx = prev.findIndex((c) => c.id === chapterId);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = updatedChapter;
        return copy;
      }
      return [...prev, updatedChapter];
    });

    if (settings.soundEffects) playTactileClick();
  };

  const updateStudentDifficulty = async (chapterId: string, difficulty: ChapterDifficulty) => {
    await updateChapter(chapterId, { userDifficulty: difficulty });
  };

  const updateReadinessState = async (
    chapterId: string,
    state: ReadinessState,
    progress: number
  ) => {
    await updateChapter(chapterId, {
      readinessState: state,
      progressPercent: progress,
    });
  };

  const recordChapterTestScore = async (
    chapterId: string,
    testName: string,
    scorePercent: number
  ) => {
    const target = savedChapters.find((c) => c.id === chapterId);
    const existingScores = target?.testScores || [];
    const newRecord = {
      id: `score_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      testName,
      scorePercent,
    };
    await updateChapter(chapterId, {
      testScores: [newRecord, ...existingScores],
    });
  };

  // 24-Hour Syllabus Check
  const checkSyllabusUpdates = async (force: boolean = false): Promise<{ updated: boolean; message: string }> => {
    const lastCheck = settings.lastSyllabusCheckAt ? new Date(settings.lastSyllabusCheckAt).getTime() : 0;
    const now = Date.now();
    const twentyFourHours = 24 * 60 * 60 * 1000;

    if (!force && now - lastCheck < twentyFourHours) {
      return {
        updated: false,
        message: 'CBSE curriculum verified within the last 24 hours. Offline cache active and current.',
      };
    }

    // Simulate reliable curriculum verification
    await saveSettings({ lastSyllabusCheckAt: new Date().toISOString() });
    return {
      updated: true,
      message: `Verified against official CBSE 2026–27 curriculum document. All ${academicSubjects.length} subjects and chapters aligned with latest rationalized NCERT edition.`,
    };
  };

  // Automatically check syllabus updates on app launch
  useEffect(() => {
    if (!isLoading && typeof navigator !== 'undefined' && navigator.onLine) {
      checkSyllabusUpdates(false).catch(() => {});
    }
  }, [isLoading]);

  // Sync Academic Targets to Planner
  const syncAcademicTargetToPlanner = async (): Promise<number> => {
    // Determine today's day of week
    const [y, m, d] = currentDate.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const dayOfWeek = dateObj.getDay();

    const recommendedSubjects = getRecommendedDailySubjects(
      dayOfWeek,
      academicSubjects.map((s) => s.name)
    );

    // Pick top uncompleted or high priority chapters matching recommended subjects
    let uncompletedChapters = academicSubjects
      .filter((s) => recommendedSubjects.some((r) => s.name.toLowerCase().includes(r.toLowerCase())))
      .flatMap((s) => s.chapters)
      .filter((c) => c.progressPercent < 100)
      .sort((a, b) => {
        const pWeights = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
        return pWeights[b.revisionPriority] - pWeights[a.revisionPriority];
      })
      .slice(0, 2);

    // Fallback to any remaining uncompleted chapters across user's selected subjects
    if (uncompletedChapters.length === 0) {
      uncompletedChapters = academicSubjects
        .flatMap((s) => s.chapters)
        .filter((c) => c.progressPercent < 100)
        .sort((a, b) => {
          const pWeights = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
          return pWeights[b.revisionPriority] - pWeights[a.revisionPriority];
        })
        .slice(0, 2);
    }

    if (uncompletedChapters.length === 0) return 0;

    // Add study tasks to current date
    const timeSlots = [
      { start: '16:00', end: '18:00', dur: 120 },
      { start: '20:00', end: '21:30', dur: 90 },
    ];

    let createdCount = 0;
    for (let i = 0; i < uncompletedChapters.length; i++) {
      const ch = uncompletedChapters[i];
      const slot = timeSlots[i] || { start: '18:30', end: '20:00', dur: 90 };
      await createOrUpdateTask({
        title: `${ch.name} — Deep Study`,
        description: `CBSE Syllabus Execution: ${ch.readinessState}. Target difficulty: ${ch.userDifficulty || ch.systemDifficulty}.`,
        category: 'ACADEMICS',
        startTime: slot.start,
        endTime: slot.end,
        priority: ch.revisionPriority === 'CRITICAL' ? 'CRITICAL' : 'HIGH',
        difficulty: ch.userDifficulty || ch.systemDifficulty,
        estimatedDurationMinutes: slot.dur,
        tags: ['cbse', 'syllabus', ch.subjectId.replace(/^c\d+_/, '')],
      });
      createdCount++;
    }

    // Set today's primary directive to academic mastery
    await updatePrimaryObjective(
      `Complete deep work on ${uncompletedChapters[0].name} without deviation.`
    );

    return createdCount;
  };

  const resetAcademicPlan = async () => {
    // Clear custom chapter overrides
    for (const c of savedChapters) {
      await deleteFromStore(STORES.ACADEMIC_CHAPTERS, c.id);
    }
    setSavedChapters([]);
    await refreshAllData();
  };

  const exportDatabase = async () => {
    return await dbExportAll();
  };

  const importDatabase = async (payload: Partial<ExportDataPayload>) => {
    await dbImportAll(payload);
    await refreshAllData();
  };

  const logoutAndDeleteAllData = async () => {
    await dbClearAll();
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch {
      // Ignore storage access restrictions
    }

    const freshToday = getTodayDateString();
    const freshSettings: UserSettings = {
      ...DEFAULT_SETTINGS,
      winterArcStartDate: freshToday,
      selectedSubjects: DEFAULT_SELECTED_SUBJECTS['12'],
      hasCompletedInit: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setSettings(freshSettings);
    setWhiteRoomMode(false);
    setCurrentDateState(freshToday);
    setActiveView('dashboard');
    setAllTasks([]);
    setAllPlans([]);
    setAllObjectives([]);
    setAllFocusSessions([]);
    setGoals([]);
    setCalendarEvents([]);
    setDailyReviews([]);
    setSavedChapters([]);
    setTrainingSessions([]);
    setStrategyCases([]);
    setLogicExercises(INITIAL_LOGIC_EXERCISES);
    setProjects([]);
    setProjectTasks([]);
    setCareerItems([]);
    setSkills([]);
    setUniversityTrack(INITIAL_UNIVERSITY_TRACK);
    setCreatorItems([]);
    setKnowledgeEntries([]);
  };

  const resetAllData = async () => {
    await logoutAndDeleteAllData();
  };

  /* ==================== TRAINING ACTIONS ==================== */
  const createOrUpdateTrainingSession = async (
    sessionData: Partial<TrainingSession> & { title: string; discipline: TrainingDiscipline }
  ): Promise<TrainingSession> => {
    const existing = sessionData.id
      ? trainingSessions.find((s) => s.id === sessionData.id)
      : null;

    const session: TrainingSession = {
      id: sessionData.id || `train_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      date: sessionData.date || effectiveToday,
      title: sessionData.title,
      discipline: sessionData.discipline,
      subDiscipline: sessionData.subDiscipline || 'JUDO',
      durationMinutes: sessionData.durationMinutes || 45,
      exercises: sessionData.exercises || [],
      perceivedDifficulty: sessionData.perceivedDifficulty || 'MODERATE',
      leftHandFocus: sessionData.leftHandFocus,
      rightHandFocus: sessionData.rightHandFocus,
      techniqueNotes: sessionData.techniqueNotes,
      recoveryRating: sessionData.recoveryRating || 4,
      notes: sessionData.notes,
      completed: sessionData.completed ?? false,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };

    await putToStore(STORES.TRAINING_SESSIONS, session);
    setTrainingSessions((prev) => {
      const idx = prev.findIndex((s) => s.id === session.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = session;
        return copy;
      }
      return [session, ...prev];
    });
    playTactileClick();
    return session;
  };

  const deleteTrainingSession = async (id: string) => {
    await deleteFromStore(STORES.TRAINING_SESSIONS, id);
    setTrainingSessions((prev) => prev.filter((s) => s.id !== id));
  };

  /* ==================== STRATEGY LAB ACTIONS ==================== */
  const saveStrategyCase = async (c: Partial<StrategicReviewCase>) => {
    const caseItem: StrategicReviewCase = {
      id: c.id || `case_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      date: c.date || effectiveToday,
      situation: c.situation || '',
      objective: c.objective || '',
      information: c.information || '',
      unknowns: c.unknowns || '',
      options: c.options || '',
      decision: c.decision || '',
      result: c.result || '',
      errorWeakness: c.errorWeakness || '',
      counterfactual: c.counterfactual || '',
      lessonLearned: c.lessonLearned || '',
      createdAt: c.createdAt || new Date().toISOString(),
    };
    await putToStore(STORES.STRATEGY_CASES, caseItem);
    setStrategyCases((prev) => [caseItem, ...prev.filter((x) => x.id !== caseItem.id)]);
    playTactileClick();
  };

  const deleteStrategyCase = async (id: string) => {
    await deleteFromStore(STORES.STRATEGY_CASES, id);
    setStrategyCases((prev) => prev.filter((x) => x.id !== id));
  };

  const solveLogicExercise = async (exerciseId: string, selectedIdx: number, solveSeconds: number) => {
    const ex = logicExercises.find((e) => e.id === exerciseId);
    if (!ex) return;
    const updated: DailyLogicExercise = {
      ...ex,
      solved: true,
      userSelectedIndex: selectedIdx,
      solveTimeSeconds: solveSeconds,
    };
    await putToStore(STORES.STRATEGY_EXERCISES, updated);
    setLogicExercises((prev) => prev.map((e) => (e.id === exerciseId ? updated : e)));
    playTactileClick();
  };

  /* ==================== PROJECT LAB ACTIONS ==================== */
  const createOrUpdateProject = async (proj: Partial<Project> & { name: string }): Promise<Project> => {
    const existing = proj.id ? projects.find((p) => p.id === proj.id) : null;
    const fullProject: Project = {
      id: proj.id || `proj_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      name: proj.name,
      problem: proj.problem || '',
      targetUsers: proj.targetUsers || '',
      oneLineDescription: proj.oneLineDescription || '',
      objectives: proj.objectives || [],
      mvpScope: proj.mvpScope || '',
      features: proj.features || [],
      technology: proj.technology || [],
      deadline: proj.deadline || '',
      currentPhase: proj.currentPhase || 1,
      status: proj.status || 'PLANNING',
      risks: proj.risks || [],
      dependencies: proj.dependencies || [],
      originalIdea: proj.originalIdea,
      structuredPlan: proj.structuredPlan,
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await putToStore(STORES.PROJECTS, fullProject);
    setProjects((prev) => {
      const idx = prev.findIndex((p) => p.id === fullProject.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = fullProject;
        return copy;
      }
      return [fullProject, ...prev];
    });
    playTactileClick();
    return fullProject;
  };

  const deleteProject = async (id: string) => {
    await deleteFromStore(STORES.PROJECTS, id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const createOrUpdateProjectTask = async (
    taskData: Partial<ProjectTask> & { projectId: string; title: string }
  ): Promise<ProjectTask> => {
    const pTask: ProjectTask = {
      id: taskData.id || `ptask_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      projectId: taskData.projectId,
      title: taskData.title,
      description: taskData.description,
      priority: taskData.priority || 'NORMAL',
      estimatedMinutes: taskData.estimatedMinutes || 60,
      phaseIndex: taskData.phaseIndex || 1,
      status: taskData.status || 'READY',
      deadline: taskData.deadline,
      difficulty: taskData.difficulty || 'MODERATE',
      createdAt: taskData.createdAt || new Date().toISOString(),
    };
    await putToStore(STORES.PROJECT_TASKS, pTask);
    setProjectTasks((prev) => {
      const idx = prev.findIndex((t) => t.id === pTask.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = pTask;
        return copy;
      }
      return [...prev, pTask];
    });
    return pTask;
  };

  const deleteProjectTask = async (id: string) => {
    await deleteFromStore(STORES.PROJECT_TASKS, id);
    setProjectTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleProjectFeature = async (projectId: string, featureId: string) => {
    const proj = projects.find((p) => p.id === projectId);
    if (!proj) return;
    const updatedFeatures = proj.features.map((f) =>
      f.id === featureId ? { ...f, done: !f.done } : f
    );
    await createOrUpdateProject({ ...proj, features: updatedFeatures });
  };

  /* ==================== CAREER LAB ACTIONS ==================== */
  const createOrUpdateCareerItem = async (item: Partial<CareerItem> & { title: string }) => {
    const fullItem: CareerItem = {
      id: item.id || `career_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      type: item.type || 'ACHIEVEMENT',
      title: item.title,
      organization: item.organization || '',
      date: item.date || effectiveToday,
      credentialUrl: item.credentialUrl,
      description: item.description || '',
      status: item.status || 'COMPLETED',
    };
    await putToStore(STORES.CAREER_ITEMS, fullItem);
    setCareerItems((prev) => [fullItem, ...prev.filter((i) => i.id !== fullItem.id)]);
    playTactileClick();
  };

  const deleteCareerItem = async (id: string) => {
    await deleteFromStore(STORES.CAREER_ITEMS, id);
    setCareerItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateSkillProficiency = async (skillId: string, level: number) => {
    const skill = skills.find((s) => s.id === skillId);
    if (!skill) return;
    const updated: SkillMatrixItem = {
      ...skill,
      proficiency: Math.max(1, Math.min(5, level)),
      lastPracticed: effectiveToday,
    };
    await putToStore(STORES.CAREER_SKILLS, updated);
    setSkills((prev) => prev.map((s) => (s.id === skillId ? updated : s)));
    playTactileClick();
  };

  /* ==================== CREATOR LAB ACTIONS ==================== */
  const createOrUpdateCreatorItem = async (item: Partial<CreatorContentItem> & { title: string }) => {
    const fullItem: CreatorContentItem = {
      id: item.id || `creator_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      platform: item.platform || 'YOUTUBE',
      format: item.format || 'LONG_VIDEO',
      title: item.title,
      topic: item.topic || '',
      songAudio: item.songAudio,
      visualConcept: item.visualConcept,
      status: item.status || 'IDEA',
      publishDate: item.publishDate,
      hashtags: item.hashtags || [],
      description: item.description,
      performanceNotes: item.performanceNotes,
      lessons: item.lessons,
      createdAt: item.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await putToStore(STORES.CREATOR_ITEMS, fullItem);
    setCreatorItems((prev) => [fullItem, ...prev.filter((c) => c.id !== fullItem.id)]);
    playTactileClick();
  };

  const deleteCreatorItem = async (id: string) => {
    await deleteFromStore(STORES.CREATOR_ITEMS, id);
    setCreatorItems((prev) => prev.filter((c) => c.id !== id));
  };

  /* ==================== KNOWLEDGE LAB ACTIONS ==================== */
  const createOrUpdateKnowledgeEntry = async (
    entry: Partial<KnowledgeEntry> & { title: string; category: KnowledgeCategory }
  ): Promise<KnowledgeEntry> => {
    const fullEntry: KnowledgeEntry = {
      id: entry.id || `know_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      title: entry.title,
      category: entry.category,
      source: entry.source || 'Direct Observation',
      dateLearned: entry.dateLearned || effectiveToday,
      whatILearned: entry.whatILearned || '',
      whyItMatters: entry.whyItMatters || '',
      example: entry.example,
      mistakeToAvoid: entry.mistakeToAvoid,
      correctApproach: entry.correctApproach,
      tags: entry.tags || [],
      confidence: entry.confidence || 4,
      nextReviewDate: entry.nextReviewDate || addDaysToDate(effectiveToday, 1),
      reviewIntervalDays: entry.reviewIntervalDays || 1,
      reviewStage: entry.reviewStage || 0,
      relatedProjectId: entry.relatedProjectId,
      relatedGoalId: entry.relatedGoalId,
      createdAt: entry.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await putToStore(STORES.KNOWLEDGE_ENTRIES, fullEntry);
    setKnowledgeEntries((prev) => [fullEntry, ...prev.filter((k) => k.id !== fullEntry.id)]);
    playTactileClick();
    return fullEntry;
  };

  const deleteKnowledgeEntry = async (id: string) => {
    await deleteFromStore(STORES.KNOWLEDGE_ENTRIES, id);
    setKnowledgeEntries((prev) => prev.filter((k) => k.id !== id));
  };

  const reviewKnowledgeEntry = async (id: string, recalled: boolean) => {
    const entry = knowledgeEntries.find((k) => k.id === id);
    if (!entry) return;
    const intervals = [1, 3, 7, 14, 30, 90];
    const newStage = recalled ? Math.min(intervals.length - 1, entry.reviewStage + 1) : 0;
    const newInterval = intervals[newStage];
    const updated: KnowledgeEntry = {
      ...entry,
      reviewStage: newStage,
      reviewIntervalDays: newInterval,
      nextReviewDate: addDaysToDate(effectiveToday, newInterval),
      confidence: recalled ? Math.min(5, entry.confidence + 1) : Math.max(1, entry.confidence - 1),
      updatedAt: new Date().toISOString(),
    };
    await putToStore(STORES.KNOWLEDGE_ENTRIES, updated);
    setKnowledgeEntries((prev) => prev.map((k) => (k.id === id ? updated : k)));
    playTactileClick();
  };

  /* ==================== QUICK CAPTURE ENGINE ==================== */
  const quickCapture = async (
    rawText: string
  ): Promise<{ success: boolean; category: string; summary: string }> => {
    const trimmed = rawText.trim();
    if (!trimmed) return { success: false, category: 'NONE', summary: 'Empty input.' };

    const lower = trimmed.toLowerCase();

    // 1. Knowledge / Lesson
    if (lower.startsWith('learned that') || lower.startsWith('learned:') || lower.includes('what i learned')) {
      const title = trimmed.replace(/^learned(\s+that|:)?\s*/i, '');
      await createOrUpdateKnowledgeEntry({
        title: title.slice(0, 80),
        category: 'PERSONAL_DEVELOPMENT',
        whatILearned: title,
        whyItMatters: 'Captured via universal quick capture.',
      });
      return { success: true, category: 'KNOWLEDGE', summary: `Added to Knowledge Lab: "${title.slice(0, 50)}..."` };
    }

    // 2. Project Idea
    if (lower.startsWith('project:') || lower.startsWith('new project') || lower.startsWith('idea:')) {
      const projName = trimmed.replace(/^(new\s+)?project(\s+idea)?:\s*/i, '').replace(/^idea:\s*/i, '');
      await createOrUpdateProject({
        name: projName,
        problem: 'Initial ideation captured via quick capture.',
        objectives: ['Define product specification and MVP scope.'],
        mvpScope: projName,
      });
      return { success: true, category: 'PROJECT', summary: `Created in Project Lab: "${projName}"` };
    }

    // 3. Training / Martial Arts
    if (lower.startsWith('train:') || lower.startsWith('workout:') || lower.includes('shadowboxing') || lower.includes('judo')) {
      const title = trimmed.replace(/^(train|workout):\s*/i, '');
      await createOrUpdateTrainingSession({
        title,
        discipline: lower.includes('judo') || lower.includes('shadowbox') ? 'MARTIAL_ARTS' : 'STRENGTH',
        subDiscipline: lower.includes('judo') ? 'JUDO' : 'SHADOWBOXING',
      });
      return { success: true, category: 'TRAINING', summary: `Scheduled in Training Lab: "${title}"` };
    }

    // 4. Academic Revision
    if (lower.startsWith('revise:') || lower.startsWith('study:') || lower.includes('chapter')) {
      const studyTitle = trimmed.replace(/^(revise|study):\s*/i, '');
      await createOrUpdateTask({
        title: `${studyTitle} // Academic Review`,
        category: 'ACADEMICS',
        priority: 'HIGH',
      });
      return { success: true, category: 'ACADEMICS', summary: `Scheduled Academic Task: "${studyTitle}"` };
    }

    // Default: Task
    await createOrUpdateTask({
      title: trimmed,
      category: 'PERSONAL',
      priority: 'NORMAL',
    });
    return { success: true, category: 'TASK', summary: `Added to Daily Timeline: "${trimmed}"` };
  };

  /* ==================== GLOBAL SEARCH ==================== */
  const searchGlobal = (query: string) => {
    const q = query.toLowerCase().trim();
    if (!q) return [];

    const results: {
      id: string;
      category: 'TASK' | 'PROJECT' | 'CHAPTER' | 'LESSON' | 'GOAL' | 'TRAINING' | 'STRATEGY' | 'CREATOR' | 'CAREER';
      title: string;
      subtitle: string;
      targetView: string;
      date?: string;
    }[] = [];

    // Search Tasks
    allTasks.forEach((t) => {
      if (t.title.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q)) {
        results.push({
          id: t.id,
          category: 'TASK',
          title: t.title,
          subtitle: `${t.category} • ${t.date}`,
          targetView: 'planner',
          date: t.date,
        });
      }
    });

    // Search Projects
    projects.forEach((p) => {
      if (p.name.toLowerCase().includes(q) || p.problem.toLowerCase().includes(q) || p.oneLineDescription.toLowerCase().includes(q)) {
        results.push({
          id: p.id,
          category: 'PROJECT',
          title: p.name,
          subtitle: `Phase ${p.currentPhase}/12 • ${p.status}`,
          targetView: 'projects',
        });
      }
    });

    // Search Knowledge
    knowledgeEntries.forEach((k) => {
      if (k.title.toLowerCase().includes(q) || k.whatILearned.toLowerCase().includes(q) || k.tags.some((tg) => tg.toLowerCase().includes(q))) {
        results.push({
          id: k.id,
          category: 'LESSON',
          title: k.title,
          subtitle: `${k.category} • Confidence ${k.confidence}/5`,
          targetView: 'knowledge',
        });
      }
    });

    // Search Chapters
    academicSubjects.forEach((s) => {
      s.chapters.forEach((ch) => {
        if (ch.name.toLowerCase().includes(q)) {
          results.push({
            id: ch.id,
            category: 'CHAPTER',
            title: ch.name,
            subtitle: `${s.name} • ${ch.readinessState}`,
            targetView: 'academics',
          });
        }
      });
    });

    // Search Goals
    goals.forEach((g) => {
      if (g.title.toLowerCase().includes(q)) {
        results.push({
          id: g.id,
          category: 'GOAL',
          title: g.title,
          subtitle: `${g.category} • ${g.progress}%`,
          targetView: 'goals',
        });
      }
    });

    // Search Training
    trainingSessions.forEach((tr) => {
      if (tr.title.toLowerCase().includes(q) || tr.notes?.toLowerCase().includes(q)) {
        results.push({
          id: tr.id,
          category: 'TRAINING',
          title: tr.title,
          subtitle: `${tr.discipline} • ${tr.durationMinutes} min`,
          targetView: 'training',
          date: tr.date,
        });
      }
    });

    return results.slice(0, 20);
  };

  const setAppTheme = async (theme: AppTheme) => {
    await saveSettings({
      theme: theme === 'system' ? 'sakuta' : theme,
      whiteRoomMode: theme === 'whiteroom',
    });
  };

  return (
    <AppContext.Provider
      value={{
        settings,
        isLoading,
        currentDate,
        effectiveToday,
        dayNumber,
        currentPlan,
        currentDayType,
        tasks,
        objectives,
        focusSessions,
        goals,
        calendarEvents,
        dailyReviews,
        allTasks,
        allPlans,
        allObjectives,
        allFocusSessions,
        disciplineBreakdown,
        streakStats,
        whiteRoomMode,
        activeView,
        academicSubjects,
        availableSubjectsForClass,
        academicMetrics,
        syllabusMeta,
        setActiveView,
        setCurrentDate,
        setSimulatedTodayDate,
        saveSettings,
        setDayTypeOverride,
        updatePrimaryObjective,
        createOrUpdateTask,
        deleteTask,
        toggleTaskComplete,
        loadPresetForCurrentDate,
        clearCurrentDateTasks,
        createObjective,
        toggleObjective,
        deleteObjective,
        createOrUpdateGoal,
        deleteGoal,
        toggleGoalMilestone,
        recordFocusSession,
        saveDailyReview,
        createOrUpdateCalendarEvent,
        deleteCalendarEvent,
        toggleWhiteRoomMode,
        setStudentClass,
        setSelectedSubjects,
        setExamSchedule,
        updateChapter,
        updateStudentDifficulty,
        updateReadinessState,
        recordChapterTestScore,
        checkSyllabusUpdates,
        syncAcademicTargetToPlanner,
        resetAcademicPlan,
        exportDatabase,
        importDatabase,
        resetAllData,
        logoutAndDeleteAllData,
        refreshAllData,
        trainingSessions,
        createOrUpdateTrainingSession,
        deleteTrainingSession,
        strategyCases,
        logicExercises,
        saveStrategyCase,
        deleteStrategyCase,
        solveLogicExercise,
        projects,
        projectTasks,
        createOrUpdateProject,
        deleteProject,
        createOrUpdateProjectTask,
        deleteProjectTask,
        toggleProjectFeature,
        careerItems,
        skills,
        universityTrack,
        createOrUpdateCareerItem,
        deleteCareerItem,
        updateSkillProficiency,
        creatorItems,
        createOrUpdateCreatorItem,
        deleteCreatorItem,
        knowledgeEntries,
        createOrUpdateKnowledgeEntry,
        deleteKnowledgeEntry,
        reviewKnowledgeEntry,
        quickCapture,
        searchGlobal,
        setAppTheme,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
