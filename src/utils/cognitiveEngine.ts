import { UserSettings } from '../types';

export interface CircadianPhase {
  phase: 'PEAK_ANALYTICAL' | 'POST_LUNCH_DIP' | 'SECOND_WIND' | 'EVENING_SYNTHESIS' | 'WIND_DOWN';
  label: string;
  windowLabel: string;
  recommendedWork: string;
  recommendedAudio: string;
  energyPercent: number;
}

/**
 * Inspired by Endel's adaptive circadian engine:
 * Computes the user's current biological cognitive window from their wakeTime & sleepTime.
 */
export function getCircadianPhase(
  wakeTime: string,
  sleepTime: string,
  currentMinutes: number
): CircadianPhase {
  const parse = (t: string, fallback: number) => {
    const parts = (t || '').split(':').map(Number);
    if (parts.length !== 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) return fallback;
    return parts[0] * 60 + parts[1];
  };

  const wakeM = parse(wakeTime, 5 * 60 + 30);
  const sleepM = parse(sleepTime, 22 * 60 + 30);
  const awakeDuration = Math.max(480, sleepM - wakeM);
  const elapsed = currentMinutes - wakeM;

  // Before wake or after sleep
  if (elapsed < 0 || currentMinutes >= sleepM - 60) {
    return {
      phase: 'WIND_DOWN',
      label: 'Evening Wind-Down',
      windowLabel: 'Recovery & Consolidation',
      recommendedWork: 'Daily Review, spaced recall flashcards, and tomorrow’s plan',
      recommendedAudio: 'Brown Noise',
      energyPercent: 32,
    };
  }

  const ratio = elapsed / awakeDuration;

  if (ratio < 0.34) {
    return {
      phase: 'PEAK_ANALYTICAL',
      label: 'Peak Analytical Window',
      windowLabel: 'High Prefrontal Clarity',
      recommendedWork: 'Hardest CBSE chapters, math proofs, and deep coding blocks',
      recommendedAudio: '40Hz Gamma',
      energyPercent: 94,
    };
  }

  if (ratio < 0.56) {
    return {
      phase: 'POST_LUNCH_DIP',
      label: 'Midday Recovery Dip',
      windowLabel: 'Lower Executive Fuel',
      recommendedWork: 'Routine exercises, light notes, admin tasks, or physical mobility',
      recommendedAudio: 'Pink Noise',
      energyPercent: 58,
    };
  }

  if (ratio < 0.8) {
    return {
      phase: 'SECOND_WIND',
      label: 'Afternoon Second Wind',
      windowLabel: 'Sustained Execution Flow',
      recommendedWork: 'Project building, martial arts conditioning, and problem sets',
      recommendedAudio: 'Binaural Focus',
      energyPercent: 82,
    };
  }

  return {
    phase: 'EVENING_SYNTHESIS',
    label: 'Evening Synthesis',
    windowLabel: 'Creative & Reflective Mode',
    recommendedWork: 'Strategy case review, Knowledge Lab synthesis, and light revision',
    recommendedAudio: 'Ambient Rain',
    energyPercent: 64,
  };
}

/**
 * Inspired by Sunsama's daily workload budget:
 * Computes realistic available focus/study hours based on day type and compares with planned task duration.
 */
export function computeWorkloadBudget(
  settings: UserSettings,
  dayType: 'SCHOOL' | 'HOLIDAY' | 'CUSTOM',
  totalPlannedMinutes: number
) {
  const targetHours =
    dayType === 'HOLIDAY'
      ? settings.holidayStudyHours || 7
      : dayType === 'SCHOOL'
      ? settings.schoolDayStudyHours || 4
      : 5.5;

  // Account for non-study scheduled items (school block itself is separate if included, cap sensibly)
  const capacityMinutes = Math.round(targetHours * 60);
  const ratio = capacityMinutes > 0 ? totalPlannedMinutes / capacityMinutes : 0;
  const plannedHours = Number((totalPlannedMinutes / 60).toFixed(1));
  const overbookedMinutes = Math.max(0, totalPlannedMinutes - capacityMinutes);

  let status: 'LIGHT' | 'BALANCED' | 'STRETCH' | 'OVERBOOKED' = 'BALANCED';
  if (ratio < 0.5) status = 'LIGHT';
  else if (ratio <= 1.0) status = 'BALANCED';
  else if (ratio <= 1.25) status = 'STRETCH';
  else status = 'OVERBOOKED';

  return {
    targetHours,
    plannedHours,
    capacityMinutes,
    utilizationPercent: Math.min(100, Math.round(ratio * 100)),
    overbookedMinutes,
    status,
  };
}
