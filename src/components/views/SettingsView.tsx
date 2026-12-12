import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { StudentClass, ExamDateType } from '../../types/academic';
import {
  CLASS_12_PROFILE_PRESETS,
  DEFAULT_EXAM_SCHEDULE,
  DEFAULT_SELECTED_SUBJECTS,
  getOfficialSubjectsForClass,
} from '../../data/cbseCurriculum';
import {
  getEarliestExamDateForSubjects,
  getOfficialExamPaperForSubject,
} from '../../data/cbseDateSheet2027';
import { formatDisplayDate } from '../../utils/dateUtils';
import {
  AnimatedCheckbox,
  MotionEffect,
  SpotlightSurface,
} from '../animate-ui/MotionPrimitives';
import {
  Save,
  Download,
  Upload,
  Check,
  Volume2,
  VolumeX,
  Eye,
  GraduationCap,
  LogOut,
  AlertTriangle,
  User,
  Clock,
  Sliders,
  Database,
  Sparkles,
  BookOpen,
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const {
    settings,
    saveSettings,
    exportDatabase,
    importDatabase,
    logoutAndDeleteAllData,
    setSimulatedTodayDate,
    whiteRoomMode,
    toggleWhiteRoomMode,
  } = useApp();

  // Profile & Academic State
  const [name, setName] = useState(settings.name);
  const [morningQuote, setMorningQuote] = useState(settings.morningQuote);
  const [studentClass, setStudentClass] = useState<StudentClass>(settings.studentClass || '12');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(
    settings.selectedSubjects && settings.selectedSubjects.length > 0
      ? settings.selectedSubjects
      : DEFAULT_SELECTED_SUBJECTS[settings.studentClass || '12']
  );
  const [examDate, setExamDate] = useState(settings.examDate || '2027-02-16');
  const [examDateType, setExamDateType] = useState<ExamDateType>(settings.examDateType || 'OFFICIAL');

  // Schedule & Circadian State
  const [winterArcStartDate, setWinterArcStartDate] = useState(settings.winterArcStartDate);
  const [wakeTime, setWakeTime] = useState(settings.wakeTime);
  const [sleepTime, setSleepTime] = useState(settings.sleepTime);
  const [schoolDays, setSchoolDays] = useState<number[]>(settings.schoolDays);
  const [schoolStartTime, setSchoolStartTime] = useState(settings.schoolStartTime);
  const [schoolEndTime, setSchoolEndTime] = useState(settings.schoolEndTime);
  const [coachingSchedule, setCoachingSchedule] = useState(settings.coachingSchedule);

  // Study Capacity & Scoring
  const [schoolDayStudyHours, setSchoolDayStudyHours] = useState(settings.schoolDayStudyHours ?? 3.5);
  const [holidayStudyHours, setHolidayStudyHours] = useState(settings.holidayStudyHours ?? 7.0);
  const [festivalStudyHours, setFestivalStudyHours] = useState(settings.festivalStudyHours ?? 2.0);
  const [revisionBufferPercent, setRevisionBufferPercent] = useState(settings.revisionBufferPercent ?? 25);
  const [streakMinimumPercent, setStreakMinimumPercent] = useState(settings.streakMinimumPercent);
  const [soundEffects, setSoundEffects] = useState(settings.soundEffects);
  const [simulatedDateInput, setSimulatedDateInput] = useState(settings.simulatedTodayDate || '');

  // Goals
  const [academicGoals, setAcademicGoals] = useState(settings.academicGoals.join('\n'));
  const [fitnessGoals, setFitnessGoals] = useState(settings.fitnessGoals.join('\n'));
  const [personalGoals, setPersonalGoals] = useState(settings.personalGoals.join('\n'));

  // Feedback & Inline Confirmation States (no window.alert / window.confirm)
  const [savedNotice, setSavedNotice] = useState(false);
  const [subjectHint, setSubjectHint] = useState<string | null>(null);
  const [backupMessage, setBackupMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Keep form synced when settings change externally (e.g. after JSON import)
  useEffect(() => {
    setName(settings.name);
    setMorningQuote(settings.morningQuote);
    setStudentClass(settings.studentClass || '12');
    setSelectedSubjects(
      settings.selectedSubjects && settings.selectedSubjects.length > 0
        ? settings.selectedSubjects
        : DEFAULT_SELECTED_SUBJECTS[settings.studentClass || '12']
    );
    setExamDate(settings.examDate || '2027-02-16');
    setExamDateType(settings.examDateType || 'OFFICIAL');
    setWinterArcStartDate(settings.winterArcStartDate);
    setWakeTime(settings.wakeTime);
    setSleepTime(settings.sleepTime);
    setSchoolDays(settings.schoolDays);
    setSchoolStartTime(settings.schoolStartTime);
    setSchoolEndTime(settings.schoolEndTime);
    setCoachingSchedule(settings.coachingSchedule);
    setSchoolDayStudyHours(settings.schoolDayStudyHours ?? 3.5);
    setHolidayStudyHours(settings.holidayStudyHours ?? 7.0);
    setFestivalStudyHours(settings.festivalStudyHours ?? 2.0);
    setRevisionBufferPercent(settings.revisionBufferPercent ?? 25);
    setStreakMinimumPercent(settings.streakMinimumPercent);
    setSoundEffects(settings.soundEffects);
    setSimulatedDateInput(settings.simulatedTodayDate || '');
    setAcademicGoals(settings.academicGoals.join('\n'));
    setFitnessGoals(settings.fitnessGoals.join('\n'));
    setPersonalGoals(settings.personalGoals.join('\n'));
  }, [settings]);

  const classSubjects = useMemo(() => getOfficialSubjectsForClass(studentClass), [studentClass]);

  const activeSubjectSummary = useMemo(() => {
    const chosen = classSubjects.filter((s) => selectedSubjects.includes(s.id));
    const totalChapters = chosen.reduce((acc, s) => acc + s.chapters.length, 0);
    const totalHours = chosen.reduce(
      (acc, s) => acc + s.chapters.reduce((sum, ch) => sum + ch.estimatedStudyHours, 0),
      0
    );
    const earliestExam = getEarliestExamDateForSubjects(studentClass, selectedSubjects);
    return { count: chosen.length, totalChapters, totalHours, earliestExam };
  }, [classSubjects, selectedSubjects, studentClass]);

  const daysMap = [
    { label: 'Sun', value: 0 },
    { label: 'Mon', value: 1 },
    { label: 'Tue', value: 2 },
    { label: 'Wed', value: 3 },
    { label: 'Thu', value: 4 },
    { label: 'Fri', value: 5 },
    { label: 'Sat', value: 6 },
  ];

  const handleClassChange = (cls: StudentClass) => {
    setStudentClass(cls);
    const defaults = DEFAULT_SELECTED_SUBJECTS[cls];
    setSelectedSubjects(defaults);
    const earliest = getEarliestExamDateForSubjects(cls, defaults);
    setExamDate(earliest || DEFAULT_EXAM_SCHEDULE[cls].examStartDate);
    setExamDateType(DEFAULT_EXAM_SCHEDULE[cls].examDateType);
    setSubjectHint(`Loaded Class ${cls} official CBSE subjects.`);
    setTimeout(() => setSubjectHint(null), 3000);
  };

  const applyPreset = (presetSubjectIds: string[], label: string) => {
    setSelectedSubjects(presetSubjectIds);
    const earliest = getEarliestExamDateForSubjects(studentClass, presetSubjectIds);
    if (earliest && examDateType === 'OFFICIAL') {
      setExamDate(earliest);
    }
    setSubjectHint(`Profile preset applied: ${label}`);
    setTimeout(() => setSubjectHint(null), 3000);
  };

  const toggleSubject = (subjectId: string) => {
    setSelectedSubjects((prev) => {
      if (prev.includes(subjectId)) {
        if (prev.length <= 1) {
          setSubjectHint('Keep at least 1 active subject in your profile.');
          setTimeout(() => setSubjectHint(null), 3000);
          return prev;
        }
        const next = prev.filter((id) => id !== subjectId);
        const earliest = getEarliestExamDateForSubjects(studentClass, next);
        if (earliest && examDateType === 'OFFICIAL') setExamDate(earliest);
        return next;
      }
      const next = [...prev, subjectId];
      const earliest = getEarliestExamDateForSubjects(studentClass, next);
      if (earliest && examDateType === 'OFFICIAL') setExamDate(earliest);
      return next;
    });
  };

  const toggleSchoolDay = (dayVal: number) => {
    if (schoolDays.includes(dayVal)) {
      setSchoolDays(schoolDays.filter((d) => d !== dayVal));
    } else {
      setSchoolDays([...schoolDays, dayVal].sort());
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSubjects =
      selectedSubjects.length > 0 ? selectedSubjects : DEFAULT_SELECTED_SUBJECTS[studentClass];
    const earliest = getEarliestExamDateForSubjects(studentClass, cleanSubjects);
    const resolvedExamDate = examDateType === 'OFFICIAL' && earliest ? earliest : examDate;

    await saveSettings({
      name: name.trim() || 'Operative',
      morningQuote: morningQuote.trim() || 'Control the day before the day controls you.',
      studentClass,
      selectedSubjects: cleanSubjects,
      examDate: resolvedExamDate,
      examDateType,
      winterArcStartDate,
      wakeTime,
      sleepTime,
      schoolDays,
      schoolStartTime,
      schoolEndTime,
      coachingSchedule: coachingSchedule.trim(),
      schoolDayStudyHours: Number(schoolDayStudyHours) || 3.5,
      holidayStudyHours: Number(holidayStudyHours) || 7.0,
      festivalStudyHours: Number(festivalStudyHours) || 2.0,
      revisionBufferPercent: Number(revisionBufferPercent) || 25,
      streakMinimumPercent: Number(streakMinimumPercent) || 75,
      soundEffects,
      academicGoals: academicGoals.split('\n').map((s) => s.trim()).filter(Boolean),
      fitnessGoals: fitnessGoals.split('\n').map((s) => s.trim()).filter(Boolean),
      personalGoals: personalGoals.split('\n').map((s) => s.trim()).filter(Boolean),
    });

    if (simulatedDateInput !== (settings.simulatedTodayDate || '')) {
      await setSimulatedTodayDate(simulatedDateInput);
    }

    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleExport = async () => {
    try {
      const data = await exportDatabase();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `winter-arc-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setBackupMessage({ type: 'success', text: 'Backup JSON exported to your device.' });
      setTimeout(() => setBackupMessage(null), 4000);
    } catch {
      setBackupMessage({ type: 'error', text: 'Could not export backup data.' });
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Invalid JSON structure');
      }
      await importDatabase(parsed);
      setBackupMessage({ type: 'success', text: 'Backup restored successfully across all modules.' });
      setTimeout(() => setBackupMessage(null), 4500);
    } catch {
      setBackupMessage({ type: 'error', text: 'Invalid backup file. Please select a valid JSON export.' });
    } finally {
      e.target.value = '';
    }
  };

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logoutAndDeleteAllData();
    } finally {
      setIsLoggingOut(false);
      setShowLogoutConfirm(false);
    }
  };

  const isPresetActive = (presetIds: string[]) =>
    presetIds.length === selectedSubjects.length &&
    presetIds.every((id) => selectedSubjects.includes(id));

  const inputClass = `w-full px-3 py-2 rounded-lg border text-sm transition-colors focus:outline-none ${
    whiteRoomMode
      ? 'bg-black border-neutral-800 text-neutral-100 focus:border-neutral-500'
      : 'bg-[#090a0f] border-white/[0.08] text-slate-100 placeholder:text-slate-600 focus:border-violet-500/60'
  }`;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Page Header */}
      <MotionEffect delay={0.02}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Settings &amp; Profile
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Customize your CBSE subjects, exam countdown, daily routine, or log out and erase local data.
            </p>
          </div>
          {savedNotice && (
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1.5 rounded-lg">
              <Check className="w-3.5 h-3.5" />
              Profile &amp; subjects synced across app
            </div>
          )}
        </div>
      </MotionEffect>

      <form onSubmit={handleSave} className="space-y-6">
        {/* 1. Subject Selection & Academic Profile */}
        <MotionEffect delay={0.06}>
          <SpotlightSurface whiteRoomMode={whiteRoomMode} className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-violet-500/15 border border-violet-500/25 text-violet-300 flex items-center justify-center">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    CBSE Class &amp; Subject Profile
                  </h2>
                  <p className="text-xs text-slate-400">
                    Your Syllabus tracker, Planner rotation, and 2027 Exam Countdown adapt directly to these subjects.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 bg-[#090a0f] border border-white/[0.08] p-1 rounded-lg self-start sm:self-auto">
                {(['9', '10', '11', '12'] as StudentClass[]).map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => handleClassChange(cls)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      studentClass === cls
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Class {cls}
                  </button>
                ))}
              </div>
            </div>

            {/* Stream Quick Presets (Class 11 & 12) */}
            {(studentClass === '12' || studentClass === '11') && (
              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                  Quick Stream Profiles
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {CLASS_12_PROFILE_PRESETS.map((preset) => {
                    const active = isPresetActive(preset.subjectIds);
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset.subjectIds, preset.label)}
                        className={`p-3 rounded-xl border text-left transition-colors ${
                          active
                            ? 'bg-violet-500/15 border-violet-500/50 text-white'
                            : 'bg-[#090a0f]/70 border-white/[0.07] text-slate-300 hover:border-white/[0.15]'
                        }`}
                      >
                        <div className="text-xs font-semibold">{preset.label}</div>
                        <div className="text-[11px] text-slate-400 mt-1 leading-snug">
                          {preset.description}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Individual Subject Checkboxes */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                  Select Active Subjects ({activeSubjectSummary.count} selected ·{' '}
                  {activeSubjectSummary.totalChapters} chapters · ~{activeSubjectSummary.totalHours}h workload)
                </span>
                {activeSubjectSummary.earliestExam && (
                  <span className="text-xs font-mono text-violet-300 tabular-nums">
                    First 2027 exam: {formatDisplayDate(activeSubjectSummary.earliestExam)}, 2027
                  </span>
                )}
              </div>

              {subjectHint && (
                <div className="text-xs text-violet-300 bg-violet-500/10 border border-violet-500/20 px-3 py-2 rounded-lg">
                  {subjectHint}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {classSubjects.map((sub) => {
                  const isSelected = selectedSubjects.includes(sub.id);
                  const examPaper = getOfficialExamPaperForSubject(studentClass, sub.id);
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => toggleSubject(sub.id)}
                      className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition-colors ${
                        isSelected
                          ? 'bg-violet-500/10 border-violet-500/40 text-white'
                          : 'bg-[#090a0f]/70 border-white/[0.07] text-slate-400 hover:border-white/[0.15] hover:text-slate-200'
                      }`}
                    >
                      <div className="mt-0.5">
                        <AnimatedCheckbox checked={isSelected} onChange={() => {}} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium truncate">{sub.name}</span>
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: sub.color }}
                          />
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 mt-0.5 tabular-nums">
                          {sub.code} · {sub.chapters.length} chapters
                        </div>
                        {examPaper && (
                          <div className="text-[11px] font-mono text-slate-400 mt-1 tabular-nums">
                            Exam: {formatDisplayDate(examPaper.date)}, 2027
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </SpotlightSurface>
        </MotionEffect>

        {/* 2. Profile Identity & Goals */}
        <MotionEffect delay={0.1}>
          <SpotlightSurface whiteRoomMode={whiteRoomMode} className="p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-2.5 pb-4 border-b border-white/[0.06]">
              <div className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/[0.08] text-slate-300 flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white">Identity &amp; Core Objectives</h2>
                <p className="text-xs text-slate-400">Personalize your greeting, banner directive, and pillar goals.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Display Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Winter Arc Start Date</label>
                <input
                  type="date"
                  value={winterArcStartDate}
                  onChange={(e) => setWinterArcStartDate(e.target.value)}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-400 mb-1.5">Daily Banner Directive</label>
                <input
                  type="text"
                  value={morningQuote}
                  onChange={(e) => setMorningQuote(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Academic Goals</label>
                <textarea
                  rows={3}
                  value={academicGoals}
                  onChange={(e) => setAcademicGoals(e.target.value)}
                  className={`${inputClass} resize-none text-xs`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Fitness &amp; Conditioning Goals</label>
                <textarea
                  rows={3}
                  value={fitnessGoals}
                  onChange={(e) => setFitnessGoals(e.target.value)}
                  className={`${inputClass} resize-none text-xs`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Personal Focus Goals</label>
                <textarea
                  rows={3}
                  value={personalGoals}
                  onChange={(e) => setPersonalGoals(e.target.value)}
                  className={`${inputClass} resize-none text-xs`}
                />
              </div>
            </div>
          </SpotlightSurface>
        </MotionEffect>

        {/* 3. Schedule, Circadian Rhythm & Study Capacity */}
        <MotionEffect delay={0.14}>
          <SpotlightSurface whiteRoomMode={whiteRoomMode} className="p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-2.5 pb-4 border-b border-white/[0.06]">
              <div className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/[0.08] text-slate-300 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white">Schedule &amp; Study Capacity</h2>
                <p className="text-xs text-slate-400">
                  Calibrates your Endel circadian guidance, automatic School/Holiday detection, and exam prep hours.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Wake Time</label>
                <input
                  type="time"
                  value={wakeTime}
                  onChange={(e) => setWakeTime(e.target.value)}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Sleep Time</label>
                <input
                  type="time"
                  value={sleepTime}
                  onChange={(e) => setSleepTime(e.target.value)}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">School Start</label>
                <input
                  type="time"
                  value={schoolStartTime}
                  onChange={(e) => setSchoolStartTime(e.target.value)}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">School End</label>
                <input
                  type="time"
                  value={schoolEndTime}
                  onChange={(e) => setSchoolEndTime(e.target.value)}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-2">School Days</label>
              <div className="flex flex-wrap gap-2">
                {daysMap.map((d) => {
                  const isSelected = schoolDays.includes(d.value);
                  return (
                    <button
                      type="button"
                      key={d.value}
                      onClick={() => toggleSchoolDay(d.value)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-violet-500/15 border-violet-500/40 text-violet-200'
                          : 'bg-[#090a0f] border-white/[0.08] text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 text-violet-400" />}
                      <span>{d.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">School Day Study (hrs)</label>
                <input
                  type="number"
                  step={0.5}
                  min={1}
                  max={12}
                  value={schoolDayStudyHours}
                  onChange={(e) => setSchoolDayStudyHours(Number(e.target.value))}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Holiday Study (hrs)</label>
                <input
                  type="number"
                  step={0.5}
                  min={1}
                  max={16}
                  value={holidayStudyHours}
                  onChange={(e) => setHolidayStudyHours(Number(e.target.value))}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Festival Study (hrs)</label>
                <input
                  type="number"
                  step={0.5}
                  min={0}
                  max={12}
                  value={festivalStudyHours}
                  onChange={(e) => setFestivalStudyHours(Number(e.target.value))}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Revision Buffer (%)</label>
                <input
                  type="number"
                  min={15}
                  max={40}
                  value={revisionBufferPercent}
                  onChange={(e) => setRevisionBufferPercent(Number(e.target.value))}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Coaching / Tuition Notes</label>
                <input
                  type="text"
                  value={coachingSchedule}
                  onChange={(e) => setCoachingSchedule(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">
                  Exam Countdown Start Date ({examDateType})
                </label>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={examDate}
                    onChange={(e) => {
                      setExamDate(e.target.value);
                      setExamDateType('CUSTOM');
                    }}
                    className={`${inputClass} font-mono text-xs`}
                  />
                  {examDateType !== 'OFFICIAL' && (
                    <button
                      type="button"
                      onClick={() => {
                        const earliest = getEarliestExamDateForSubjects(studentClass, selectedSubjects);
                        setExamDate(earliest || DEFAULT_EXAM_SCHEDULE[studentClass].examStartDate);
                        setExamDateType('OFFICIAL');
                      }}
                      className="px-3 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs text-slate-300 shrink-0"
                    >
                      Use Official
                    </button>
                  )}
                </div>
              </div>
            </div>
          </SpotlightSurface>
        </MotionEffect>

        {/* 4. Preferences & Scoring */}
        <MotionEffect delay={0.18}>
          <SpotlightSurface whiteRoomMode={whiteRoomMode} className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5 pb-4 border-b border-white/[0.06]">
              <div className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/[0.08] text-slate-300 flex items-center justify-center">
                <Sliders className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white">Scoring &amp; Environment</h2>
                <p className="text-xs text-slate-400">Tune streak thresholds, feedback audio, and minimalist mode.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">
                  Daily Streak Minimum Discipline (%)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={50}
                    max={100}
                    value={streakMinimumPercent}
                    onChange={(e) => setStreakMinimumPercent(Number(e.target.value))}
                    className={`${inputClass} w-24 font-mono text-xs`}
                  />
                  <span className="text-xs text-slate-500">
                    Minimum score required to keep your streak alive.
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1.5">
                  Simulated Today Date (Optional)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={simulatedDateInput}
                    onChange={(e) => setSimulatedDateInput(e.target.value)}
                    className={`${inputClass} font-mono text-xs`}
                  />
                  {simulatedDateInput && (
                    <button
                      type="button"
                      onClick={() => setSimulatedDateInput('')}
                      className="px-3 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs text-slate-300 shrink-0"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#090a0f]/70 border border-white/[0.07]">
                <div className="flex items-center gap-2.5">
                  {soundEffects ? (
                    <Volume2 className="w-4 h-4 text-violet-400" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-slate-500" />
                  )}
                  <div>
                    <div className="text-xs font-medium text-slate-200">Tactile Sound Effects</div>
                    <div className="text-[11px] text-slate-500">Subtle clicks on completions &amp; saves</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSoundEffects(!soundEffects)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    soundEffects
                      ? 'bg-violet-500/15 border-violet-500/40 text-violet-200'
                      : 'bg-transparent border-white/[0.08] text-slate-500'
                  }`}
                >
                  {soundEffects ? 'On' : 'Off'}
                </button>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#090a0f]/70 border border-white/[0.07]">
                <div className="flex items-center gap-2.5">
                  <Eye className="w-4 h-4 text-slate-300" />
                  <div>
                    <div className="text-xs font-medium text-slate-200">White Room Mode</div>
                    <div className="text-[11px] text-slate-500">High-contrast monochrome focus view</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={toggleWhiteRoomMode}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    whiteRoomMode
                      ? 'bg-white text-black border-white'
                      : 'bg-transparent border-white/[0.08] text-slate-400 hover:text-white'
                  }`}
                >
                  {whiteRoomMode ? 'Active' : 'Standard'}
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Changes are stored locally on your device in IndexedDB.
              </span>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium flex items-center gap-2 transition-colors"
              >
                <Save className="w-4 h-4" />
                Save Profile &amp; Settings
              </button>
            </div>
          </SpotlightSurface>
        </MotionEffect>
      </form>

      {/* 5. Local Backup */}
      <MotionEffect delay={0.22}>
        <SpotlightSurface whiteRoomMode={whiteRoomMode} className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5 pb-4 border-b border-white/[0.06]">
            <div className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/[0.08] text-slate-300 flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">Local Backup &amp; Restore</h2>
              <p className="text-xs text-slate-400">
                Export or import your entire workspace snapshot as a portable JSON file.
              </p>
            </div>
          </div>

          {backupMessage && (
            <div
              className={`text-xs px-3 py-2 rounded-lg border ${
                backupMessage.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/25 text-rose-300'
              }`}
            >
              {backupMessage.text}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleExport}
              className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-slate-200 flex items-center gap-2 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-violet-400" />
              Export Backup JSON
            </button>

            <button
              type="button"
              onClick={handleImportClick}
              className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-slate-200 flex items-center gap-2 transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-slate-400" />
              Import Backup JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </SpotlightSurface>
      </MotionEffect>

      {/* 6. Account & Session — Log Out & Erase All User Data */}
      <MotionEffect delay={0.26}>
        <div
          className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${
            whiteRoomMode
              ? 'bg-[#0e0e0e] border-rose-900/50'
              : 'bg-rose-950/[0.14] border-rose-500/25'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center shrink-0">
                <LogOut className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Log Out &amp; Delete All User Data
                </h2>
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed max-w-xl">
                  Signs you out of your local profile and permanently erases all stored data — tasks, syllabus progress, focus logs, notes, goals, training sessions, and preferences — returning the app to a fresh setup.
                </p>
              </div>
            </div>

            {!showLogoutConfirm && (
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(true)}
                className="px-4 py-2.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-rose-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                Log Out &amp; Erase Data
              </button>
            )}
          </div>

          {showLogoutConfirm && (
            <div className="p-4 rounded-xl bg-[#090a0f]/90 border border-rose-500/35 space-y-3">
              <div className="flex items-start gap-2.5 text-xs text-rose-200">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <span className="font-semibold text-white">Are you sure you want to log out?</span>{' '}
                  This will permanently wipe all IndexedDB records and browser storage for{' '}
                  <span className="font-medium text-white">{settings.name}</span>. Export a backup above first if you want to keep a copy.
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={() => setShowLogoutConfirm(false)}
                  className="px-3.5 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-slate-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={handleConfirmLogout}
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-60"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {isLoggingOut ? 'Erasing Data...' : 'Confirm Log Out & Delete All Data'}
                </button>
              </div>
            </div>
          )}
        </div>
      </MotionEffect>
    </div>
  );
};
