import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ArrowRight, Check, GraduationCap, Sparkles } from 'lucide-react';
import { DayType } from '../../types';
import { StudentClass } from '../../types/academic';
import { getTodayDateString } from '../../utils/dateUtils';
import {
  DEFAULT_EXAM_SCHEDULE,
  DEFAULT_SELECTED_SUBJECTS,
  CLASS_12_PROFILE_PRESETS,
  getOfficialSubjectsForClass,
} from '../../data/cbseCurriculum';
import { getEarliestExamDateForSubjects } from '../../data/cbseDateSheet2027';
import { AnimatedCheckbox } from '../animate-ui/MotionPrimitives';

export const FirstRunModal: React.FC = () => {
  const { settings, saveSettings, loadPresetForCurrentDate, currentDayType } = useApp();

  const [name, setName] = useState(settings.name || 'Operative');
  const [studentClass, setStudentClass] = useState<StudentClass>(settings.studentClass || '12');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(
    settings.selectedSubjects && settings.selectedSubjects.length > 0
      ? settings.selectedSubjects
      : DEFAULT_SELECTED_SUBJECTS[settings.studentClass || '12']
  );
  const [academicYear, setAcademicYear] = useState('2026–27');
  const [todayDateInput, setTodayDateInput] = useState(getTodayDateString());
  const [wakeTime, setWakeTime] = useState(settings.wakeTime || '05:30');
  const [sleepTime, setSleepTime] = useState(settings.sleepTime || '22:30');
  const [schoolDays, setSchoolDays] = useState<number[]>(settings.schoolDays || [1, 2, 3, 4, 5, 6]);
  const [schoolStartTime, setSchoolStartTime] = useState(settings.schoolStartTime || '06:00');
  const [schoolEndTime, setSchoolEndTime] = useState(settings.schoolEndTime || '15:00');
  const [coachingSchedule, setCoachingSchedule] = useState(
    settings.coachingSchedule || 'None / Self-Directed Deep Work'
  );
  const [initialPreset, setInitialPreset] = useState<DayType>(currentDayType || 'SCHOOL');

  const availableSubjects = useMemo(
    () => getOfficialSubjectsForClass(studentClass),
    [studentClass]
  );

  const daysMap = [
    { label: 'Sun', value: 0 },
    { label: 'Mon', value: 1 },
    { label: 'Tue', value: 2 },
    { label: 'Wed', value: 3 },
    { label: 'Thu', value: 4 },
    { label: 'Fri', value: 5 },
    { label: 'Sat', value: 6 },
  ];

  const handleClassSwitch = (cls: StudentClass) => {
    setStudentClass(cls);
    setSelectedSubjects(DEFAULT_SELECTED_SUBJECTS[cls]);
  };

  const toggleSubject = (subjectId: string) => {
    setSelectedSubjects((prev) => {
      if (prev.includes(subjectId)) {
        if (prev.length <= 1) return prev; // Keep at least 1 subject active
        return prev.filter((id) => id !== subjectId);
      }
      return [...prev, subjectId];
    });
  };

  const toggleSchoolDay = (dayVal: number) => {
    if (schoolDays.includes(dayVal)) {
      setSchoolDays(schoolDays.filter((d) => d !== dayVal));
    } else {
      setSchoolDays([...schoolDays, dayVal].sort());
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const defaultExam = DEFAULT_EXAM_SCHEDULE[studentClass];
    const finalSubjects =
      selectedSubjects.length > 0 ? selectedSubjects : DEFAULT_SELECTED_SUBJECTS[studentClass];
    const earliestExam = getEarliestExamDateForSubjects(studentClass, finalSubjects);
    const chosenNames = availableSubjects
      .filter((s) => finalSubjects.includes(s.id))
      .map((s) => s.name);

    await saveSettings({
      name: name.trim() || 'Operative',
      studentClass,
      selectedSubjects: finalSubjects,
      academicYear,
      board: 'CBSE',
      simulatedTodayDate: todayDateInput !== getTodayDateString() ? todayDateInput : '',
      examDate: earliestExam || defaultExam.examStartDate,
      examDateType: defaultExam.examDateType,
      wakeTime,
      sleepTime,
      schoolDays,
      schoolStartTime,
      schoolEndTime,
      coachingSchedule: coachingSchedule.trim(),
      academicGoals:
        chosenNames.length > 0
          ? [`Master ${chosenNames.slice(0, 3).join(', ')} & remaining selected subjects`, 'Top tier CBSE 2027 board score']
          : settings.academicGoals,
      hasCompletedInit: true,
    });

    await loadPresetForCurrentDate(initialPreset);
  };

  const inputClass =
    'w-full px-3 py-2 rounded-lg bg-[#090a0f] border border-white/[0.08] text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-violet-500/60 transition-colors';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-[#11131b] border border-white/[0.09] rounded-2xl shadow-2xl p-6 sm:p-8 my-8 text-slate-200">
        <div className="flex items-center gap-3.5 border-b border-white/[0.07] pb-5 mb-6">
          <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-500/30 text-violet-300 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-semibold text-white tracking-tight">
              Set Up Your Winter Arc Profile
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Choose your CBSE class, subjects, and daily schedule — your exam timer and syllabus will adapt automatically.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 1. Profile & Class */}
          <div className="space-y-3">
            <div className="text-xs font-medium text-slate-400 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-200">
                <GraduationCap className="w-4 h-4 text-violet-400" />
                Student Profile & Class
              </span>
              <span className="font-mono text-[11px] text-violet-300">CBSE {academicYear}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Your Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                  placeholder="Enter your name"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1.5">CBSE Class</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['9', '10', '11', '12'] as StudentClass[]).map((cls) => (
                    <button
                      type="button"
                      key={cls}
                      onClick={() => handleClassSwitch(cls)}
                      className={`py-2 rounded-lg border text-xs font-medium transition-colors ${
                        studentClass === cls
                          ? 'bg-violet-600 border-violet-500 text-white'
                          : 'bg-[#090a0f] border-white/[0.08] text-slate-400 hover:text-white'
                      }`}
                    >
                      {cls}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Today&apos;s Date</label>
                <input
                  type="date"
                  required
                  value={todayDateInput}
                  onChange={(e) => setTodayDateInput(e.target.value)}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>
            </div>
          </div>

          {/* 2. Subject Selection */}
          <div className="space-y-3 pt-4 border-t border-white/[0.06]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-200">
                Select Your Subjects ({selectedSubjects.length} active)
              </span>
              {(studentClass === '12' || studentClass === '11') && (
                <div className="flex flex-wrap gap-1.5">
                  {CLASS_12_PROFILE_PRESETS.slice(0, 3).map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedSubjects(preset.subjectIds)}
                      className="text-[11px] px-2 py-1 rounded-md bg-white/[0.04] hover:bg-violet-500/20 text-slate-300 hover:text-violet-200 border border-white/[0.06] transition-colors"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {availableSubjects.map((sub) => {
                const active = selectedSubjects.includes(sub.id);
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => toggleSubject(sub.id)}
                    className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-colors ${
                      active
                        ? 'bg-violet-500/10 border-violet-500/40 text-white'
                        : 'bg-[#090a0f]/70 border-white/[0.07] text-slate-400 hover:border-white/[0.14]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <AnimatedCheckbox checked={active} onChange={() => {}} />
                      <div className="min-w-0">
                        <div className="text-xs font-medium truncate">{sub.name}</div>
                        <div className="text-[11px] font-mono text-slate-500">
                          {sub.code} · {sub.chapters.length} chapters
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Circadian & School Hours */}
          <div className="space-y-3 pt-4 border-t border-white/[0.06]">
            <div className="text-xs font-medium text-slate-200">Daily Schedule & School Hours</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Wake Time</label>
                <input
                  type="time"
                  required
                  value={wakeTime}
                  onChange={(e) => setWakeTime(e.target.value)}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Sleep Time</label>
                <input
                  type="time"
                  required
                  value={sleepTime}
                  onChange={(e) => setSleepTime(e.target.value)}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">School Start</label>
                <input
                  type="time"
                  required
                  value={schoolStartTime}
                  onChange={(e) => setSchoolStartTime(e.target.value)}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">School End</label>
                <input
                  type="time"
                  required
                  value={schoolEndTime}
                  onChange={(e) => setSchoolEndTime(e.target.value)}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {daysMap.map((d) => {
                const isSelected = schoolDays.includes(d.value);
                return (
                  <button
                    type="button"
                    key={d.value}
                    onClick={() => toggleSchoolDay(d.value)}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs transition-colors flex items-center gap-1 ${
                      isSelected
                        ? 'bg-violet-500/15 border-violet-500/40 text-violet-200'
                        : 'bg-[#090a0f] border-white/[0.07] text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 text-violet-400" />}
                    <span>{d.label}</span>
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Coaching / Study Routine</label>
              <input
                type="text"
                value={coachingSchedule}
                onChange={(e) => setCoachingSchedule(e.target.value)}
                className={inputClass}
                placeholder="e.g. Self-Directed Deep Work"
              />
            </div>
          </div>

          {/* 4. Initial Day Template */}
          <div className="space-y-2.5 pt-4 border-t border-white/[0.06]">
            <div className="text-xs font-medium text-slate-200">Today&apos;s Starting Plan</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                {
                  id: 'SCHOOL' as DayType,
                  title: 'School Day',
                  desc: 'School block + afternoon deep study & training',
                },
                {
                  id: 'HOLIDAY' as DayType,
                  title: 'Holiday Intensive',
                  desc: 'Full-day study blocks, workout & revision',
                },
                {
                  id: 'CUSTOM' as DayType,
                  title: 'Blank Canvas',
                  desc: 'Start empty and schedule your own blocks',
                },
              ].map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setInitialPreset(preset.id)}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    initialPreset === preset.id
                      ? 'border-violet-500/50 bg-violet-500/10 text-white'
                      : 'border-white/[0.07] bg-[#090a0f]/70 text-slate-400 hover:border-white/[0.14]'
                  }`}
                >
                  <div className="text-xs font-semibold">{preset.title}</div>
                  <div className="text-[11px] text-slate-400 mt-1 leading-snug">{preset.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-white/[0.07] flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              You can change your subjects, schedule, or log out anytime in Settings.
            </span>

            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <span>Launch Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
