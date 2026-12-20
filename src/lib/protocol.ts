import {
  type ActivityLevel,
  BRANCHES,
  type CalculatorInput,
  type UnitSystem,
  type WhtrEvaluation,
  inToCm,
  lbToKg,
} from './whtr';

export interface DailyProtocolTargets {
  daysRemaining: number;
  weeksRemaining: number;
  targetWaistIn: number;
  inchesToReduce: number;
  requiredWeeklyPaceIn: number;
  isAggressiveTimeline: boolean;
  isMaintenanceMode: boolean;
  deficitCapped: boolean;
  tdeeKcal: number;
  dailyCalories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  hydrationOz: number;
  sodiumCeilingMg: number;
  fiberG: number;
  cardioTarget: string;
}

export interface DayChecklistItem {
  dayLabel: string;
  phase: string;
  focus: string;
  actions: string[];
}

const ACTIVITY_MULTIPLIER: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  vigorous: 1.725,
};

export function getDefaultTargetDate(daysAhead = 42): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

export function computeDaysRemaining(targetDateStr: string): number {
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const parts = targetDateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 0;
  const targetStart = new Date(parts[0], parts[1] - 1, parts[2]).getTime();
  const diffDays = Math.round((targetStart - todayStart) / 86_400_000);
  return Math.max(0, diffDays);
}

export function buildDailyProtocol(
  input: CalculatorInput,
  evalResult: WhtrEvaluation,
): DailyProtocolTargets {
  const daysRemaining = computeDaysRemaining(input.targetDate);
  const weeksRemaining = +(Math.max(daysRemaining, 1) / 7).toFixed(1);
  const targetWaistIn = evalResult.safeTargetWaistIn;
  const inchesToReduce = Math.max(0, +(input.waistIn - targetWaistIn).toFixed(1));
  const isMaintenanceMode = inchesToReduce === 0;

  const effectiveWeeks = Math.max(daysRemaining / 7, 0.5);
  const requiredWeeklyPaceIn = isMaintenanceMode
    ? 0
    : +(inchesToReduce / effectiveWeeks).toFixed(2);
  const isAggressiveTimeline = !isMaintenanceMode && requiredWeeklyPaceIn > 0.5;

  const weightKg = lbToKg(Math.max(85, input.weightLb));
  const heightCm = inToCm(Math.max(48, input.heightIn));
  const bmr =
    10 * weightKg +
    6.25 * heightCm -
    5 * Math.max(17, Math.min(70, input.age)) +
    (input.sex === 'male' ? 5 : -161);
  const tdeeKcal = Math.round(bmr * ACTIVITY_MULTIPLIER[input.activity]);

  // Estimate ~4 lb mass loss per 1.0 in navel waist change (~14,000 kcal), bounded safely at 300-750 kcal/day.
  const rawDailyDeficit = isMaintenanceMode
    ? 0
    : Math.round((requiredWeeklyPaceIn * 4 * 3500) / 7);
  const boundedDeficit = isMaintenanceMode ? 0 : Math.min(750, Math.max(300, rawDailyDeficit));
  const safeCalorieFloor = input.sex === 'male' ? 1500 : 1200;
  const uncappedTarget = tdeeKcal - boundedDeficit;
  const dailyCalories = Math.max(safeCalorieFloor, uncappedTarget);
  const deficitCapped =
    !isMaintenanceMode && (rawDailyDeficit > 750 || uncappedTarget < safeCalorieFloor);

  const proteinG = Math.min(240, Math.max(100, Math.round(input.weightLb * 0.9)));
  const fatG = Math.max(40, Math.round((dailyCalories * 0.25) / 9));
  const carbsG = Math.max(45, Math.round((dailyCalories - proteinG * 4 - fatG * 9) / 4));
  const hydrationOz = Math.min(140, Math.max(80, Math.round(input.weightLb * 0.65)));
  const sodiumCeilingMg = 2300;
  const fiberG = input.sex === 'male' ? 32 : 25;
  const cardioTarget = isMaintenanceMode
    ? '8,500+ steps/day + 2–3x Zone-2 (25 min)'
    : '10,000–12,000 steps/day + 30–40 min Zone-2 (4–5x/wk)';

  return {
    daysRemaining,
    weeksRemaining,
    targetWaistIn,
    inchesToReduce,
    requiredWeeklyPaceIn,
    isAggressiveTimeline,
    isMaintenanceMode,
    deficitCapped,
    tdeeKcal,
    dailyCalories,
    proteinG,
    carbsG,
    fatG,
    hydrationOz,
    sodiumCeilingMg,
    fiberG,
    cardioTarget,
  };
}

export function buildSevenDayProtocol(targets: DailyProtocolTargets): DayChecklistItem[] {
  const hydro = `${targets.hydrationOz} oz`;
  return [
    {
      dayLabel: 'D-7',
      phase: 'Baseline Lock',
      focus: 'Lock sodium & hydration steady-state',
      actions: [
        `Hold sodium ≤ ${targets.sodiumCeilingMg.toLocaleString()} mg with zero restaurant/fast-food meals.`,
        `Drink ${hydro} water evenly across waking hours to stabilize aldosterone.`,
        'Log fasted morning navel waist right after waking and using the restroom.',
      ],
    },
    {
      dayLabel: 'D-6',
      phase: 'Baseline Lock',
      focus: 'Consistent protein & fiber pacing',
      actions: [
        `Hit ${targets.dailyCalories} kcal (${targets.proteinG}g protein) from simple whole foods.`,
        `Hit ${targets.fiberG}g fiber from cooked greens, oats, or berries; avoid carbonated drinks.`,
        'Complete 35 min steady Zone-2 cardio + 10k steps.',
      ],
    },
    {
      dayLabel: 'D-5',
      phase: 'GI Normalization',
      focus: 'Eliminate fermentable bloat triggers',
      actions: [
        'Cut sugar alcohols, gum, artificial sweeteners, and heavy dairy.',
        `Maintain ${hydro} water intake and potassium-rich foods (banana, potato, spinach).`,
        'Prioritize 7.5+ hours sleep to keep morning cortisol low.',
      ],
    },
    {
      dayLabel: 'D-4',
      phase: 'GI Normalization',
      focus: 'Train core posture & breathing',
      actions: [
        'Practice relaxed-exhale posture (no sucking in; stand tall with shoulders neutral).',
        'Keep meals evenly spaced; finish dinner at least 3 hours before sleep.',
        'Do 30 min low-impact Zone-2 cardio; skip heavy DOMS-inducing leg sessions.',
      ],
    },
    {
      dayLabel: 'D-3',
      phase: 'De-Bloat Taper',
      focus: 'Reduce bulky raw roughage',
      actions: [
        'Swap raw cruciferous salads and beans for cooked rice, lean poultry/fish, and eggs.',
        `Hold sodium steady at 1,800–${targets.sodiumCeilingMg.toLocaleString()} mg — do NOT drop to zero.`,
        'Keep training light (walking + mobility) so systemic inflammation settles.',
      ],
    },
    {
      dayLabel: 'D-2',
      phase: 'De-Bloat Taper',
      focus: 'Low-residue meals & steady fluids',
      actions: [
        'Eat easily digested, low-residue meals (white rice, lean meat, oatmeal, peeled fruit).',
        `Maintain full ${hydro} hydration — avoid unsafe dehydration or sauna cuts.`,
        'Verify morning rehearsal tape at navel level parallel to the deck.',
      ],
    },
    {
      dayLabel: 'D-1',
      phase: 'Pre-Test Readiness',
      focus: 'Early light dinner & rest',
      actions: [
        'Eat your final light, low-sodium, low-residue meal 12–14 hours before morning taping.',
        'Sip water normally through evening; avoid salty snacks or late heavy carbs.',
        'Lay out PT uniform/ID and get 8 hours of uninterrupted sleep.',
      ],
    },
    {
      dayLabel: 'D-0',
      phase: 'Official Tape Test',
      focus: 'Morning execution & tape technique',
      actions: [
        'Use the restroom immediately on waking; stay fasted (or minimal sips of water) until taped.',
        'Stand erect, arms relaxed at sides, feet together; breathe normally and relax at end of normal exhale.',
        'Confirm tape sits horizontally across the navel/iliac crest, flat against skin without compressing tissue.',
      ],
    },
  ];
}

export function formatProtocolExportText(
  input: CalculatorInput,
  evalResult: WhtrEvaluation,
  targets: DailyProtocolTargets,
  unit: UnitSystem,
): string {
  const branch = BRANCHES[input.branch];
  const sevenDay = buildSevenDayProtocol(targets);
  const waistStr =
    unit === 'metric'
      ? `${inToCm(input.waistIn).toFixed(1)} cm (${input.waistIn.toFixed(1)} in)`
      : `${input.waistIn.toFixed(1)} in`;
  const targetStr =
    unit === 'metric'
      ? `${inToCm(targets.targetWaistIn).toFixed(1)} cm (${targets.targetWaistIn.toFixed(1)} in)`
      : `${targets.targetWaistIn.toFixed(1)} in`;

  const lines: string[] = [
    `# PassTape — 2026 Military WHtR Action Plan`,
    `Branch: ${branch.name} (${branch.directive})`,
    `Test Date (D-Day): ${input.targetDate} (D-${targets.daysRemaining} / ${targets.weeksRemaining} wks)`,
    ``,
    `## WHtR Assessment`,
    `- Current WHtR: ${evalResult.whtr.toFixed(3)} (${evalResult.statusLabel})`,
    `- Official Pass Line: < 0.55 (Max Allowable Waist: ${evalResult.maxAllowableWaistIn.toFixed(2)} in)`,
    `- Current Navel Waist: ${waistStr}`,
    `- Safe Target Waist: ${targetStr} (${targets.inchesToReduce.toFixed(1)} in to reduce @ ${targets.requiredWeeklyPaceIn.toFixed(2)} in/wk)`,
  ];

  if (targets.isAggressiveTimeline) {
    lines.push(
      `- SAFETY ALERT: Required pace (${targets.requiredWeeklyPaceIn.toFixed(2)} in/wk) exceeds safe 0.50 in/wk guideline. Never use dehydration or starvation.`,
    );
  }

  lines.push(
    ``,
    `## Daily Cut & Macro Targets`,
    `- Calories: ${targets.dailyCalories} kcal/day (Est. TDEE ${targets.tdeeKcal} kcal)`,
    `- Protein / Carbs / Fat: ${targets.proteinG}g P / ${targets.carbsG}g C / ${targets.fatG}g F`,
    `- Hydration: ${targets.hydrationOz} oz/day steady-state`,
    `- Sodium Ceiling: <= ${targets.sodiumCeilingMg} mg/day | Fiber: ${targets.fiberG} g/day`,
    `- Activity: ${targets.cardioTarget}`,
    ``,
    `## Final 7-Day De-Bloat & Tape Protocol`,
  );

  for (const day of sevenDay) {
    lines.push(`### ${day.dayLabel} — ${day.phase}: ${day.focus}`);
    for (const action of day.actions) {
      lines.push(`- [ ] ${action}`);
    }
  }

  lines.push(
    ``,
    `Disclaimer: Educational readiness planning tool only. Not affiliated with DoD/MEPCOM and not medical advice.`,
  );

  return lines.join('\n');
}
