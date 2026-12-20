export type BranchId = 'army' | 'navy' | 'airforce' | 'usmc';
export type Sex = 'male' | 'female';
export type UnitSystem = 'imperial' | 'metric';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'vigorous';

export interface BranchSpec {
  id: BranchId;
  name: string;
  shortName: string;
  directive: string;
  effectiveDate: string;
  summary: string;
}

export const BRANCHES: Record<BranchId, BranchSpec> = {
  army: {
    id: 'army',
    name: 'U.S. Army',
    shortName: 'Army',
    directive: 'Army Directive 2026-13',
    effectiveDate: 'Jul 7, 2026',
    summary: 'WHtR strictly < 0.55. Legacy height/weight tables and multi-site taping rescinded.',
  },
  navy: {
    id: 'navy',
    name: 'U.S. Navy',
    shortName: 'Navy',
    directive: 'PRP Guide-4 (June 2026)',
    effectiveDate: 'Jun 2026',
    summary: 'Step 1 WHtR ≤ 0.5499 auto-pass. ≥ 0.55 triggers Step 2 Hodgdon-Beckett BCA.',
  },
  airforce: {
    id: 'airforce',
    name: 'U.S. Air Force',
    shortName: 'Air Force',
    directive: 'PFRA 2026',
    effectiveDate: 'Mar 1, 2026',
    summary: 'WHtR carries 20 fitness test points: ≤ 0.49 = 20/20, 0.50–0.54 tiered, ≥ 0.55 fail.',
  },
  usmc: {
    id: 'usmc',
    name: 'U.S. Marine Corps',
    shortName: 'USMC',
    directive: '2026 DoW Instruction 1308.03',
    effectiveDate: '2026',
    summary: 'WHtR < 0.55 pass threshold across active, reserve, and entry screening.',
  },
};

export interface CalculatorInput {
  branch: BranchId;
  sex: Sex;
  age: number;
  heightIn: number;
  waistIn: number;
  weightLb: number;
  neckIn: number;
  hipIn: number;
  activity: ActivityLevel;
  targetDate: string;
}

export type PassStatus = 'pass' | 'fallback_pass' | 'caution' | 'fail';

export interface NavyStep2Result {
  triggered: boolean;
  bodyFatPct: number | null;
  maxAllowedPct: number;
  passed: boolean;
  validInputs: boolean;
}

export interface AirForceScoreResult {
  points: number;
  maxPoints: 20;
  tierLabel: string;
}

export interface WhtrEvaluation {
  whtr: number;
  passLineRatio: number;
  maxAllowableWaistIn: number;
  safeTargetWaistIn: number;
  marginIn: number; // positive = over pass line (needs reduction), negative/zero = under pass line
  status: PassStatus;
  statusLabel: string;
  branchNote: string;
  navyStep2: NavyStep2Result | null;
  airForceScore: AirForceScoreResult | null;
}

export const WHTR_STRICT_MAX = 0.5499;

export function cmToIn(cm: number): number {
  return cm / 2.54;
}

export function inToCm(inches: number): number {
  return inches * 2.54;
}

export function lbToKg(lb: number): number {
  return lb * 0.45359237;
}

export function kgToLb(kg: number): number {
  return kg / 0.45359237;
}

export function formatWaist(inches: number, unit: UnitSystem): string {
  if (unit === 'metric') {
    return `${inToCm(inches).toFixed(1)} cm`;
  }
  return `${inches.toFixed(1)} in`;
}

export function formatHeight(inches: number, unit: UnitSystem): string {
  if (unit === 'metric') {
    return `${Math.round(inToCm(inches))} cm`;
  }
  const wholeFeet = Math.floor(inches / 12);
  const remIn = +(inches - wholeFeet * 12).toFixed(1);
  return `${wholeFeet}'${remIn}" (${inches.toFixed(1)} in)`;
}

function computeNavyBodyFat(
  sex: Sex,
  heightIn: number,
  waistIn: number,
  neckIn: number,
  hipIn: number,
): NavyStep2Result {
  const maxAllowedPct = sex === 'male' ? 26 : 36;
  if (sex === 'male') {
    const diff = waistIn - neckIn;
    if (diff <= 0 || heightIn <= 0) {
      return { triggered: true, bodyFatPct: null, maxAllowedPct, passed: false, validInputs: false };
    }
    const bf = 86.01 * Math.log10(diff) - 70.041 * Math.log10(heightIn) + 36.76;
    const rounded = Math.max(2, +bf.toFixed(1));
    return {
      triggered: true,
      bodyFatPct: rounded,
      maxAllowedPct,
      passed: rounded <= maxAllowedPct,
      validInputs: true,
    };
  }

  const sum = waistIn + hipIn - neckIn;
  if (sum <= 0 || heightIn <= 0 || hipIn <= 0) {
    return { triggered: true, bodyFatPct: null, maxAllowedPct, passed: false, validInputs: false };
  }
  const bf = 163.205 * Math.log10(sum) - 97.684 * Math.log10(heightIn) - 78.387;
  const rounded = Math.max(5, +bf.toFixed(1));
  return {
    triggered: true,
    bodyFatPct: rounded,
    maxAllowedPct,
    passed: rounded <= maxAllowedPct,
    validInputs: true,
  };
}

function computeAirForceScore(whtr: number): AirForceScoreResult {
  if (whtr >= 0.55) {
    return { points: 0, maxPoints: 20, tierLabel: 'Fail / High Risk (≥ 0.55)' };
  }
  if (whtr <= 0.4949) {
    return { points: 20, maxPoints: 20, tierLabel: 'Full Score (≤ 0.49)' };
  }
  // Map 0.50..0.54 passing brackets cleanly; 0.545-0.5499 still passes (<0.55) at the 0.54 bracket floor.
  const tier = Math.min(54, Math.max(50, Math.round(whtr * 100)));
  const pointTable: Record<number, number> = {
    50: 19.0,
    51: 17.5,
    52: 16.0,
    53: 14.5,
    54: 13.0,
  };
  const points = pointTable[tier] ?? 13.0;
  return {
    points,
    maxPoints: 20,
    tierLabel: `Passing Tier (0.${tier})`,
  };
}

export function evaluateWhtr(input: CalculatorInput): WhtrEvaluation {
  const safeHeight = Math.max(48, input.heightIn);
  const safeWaist = Math.max(18, input.waistIn);
  const whtr = safeWaist / safeHeight;
  const maxAllowableWaistIn = +(safeHeight * WHTR_STRICT_MAX).toFixed(2);
  // Target 0.1 in below the strict 0.5499 boundary to absorb morning tape variance
  const safeTargetWaistIn = Math.floor(safeHeight * 0.549 * 10) / 10;
  const marginIn = +(safeWaist - maxAllowableWaistIn).toFixed(2);
  const passesWhtr = whtr <= WHTR_STRICT_MAX;

  let status: PassStatus = passesWhtr ? 'pass' : 'fail';
  let statusLabel = passesWhtr ? 'PASS (< 0.55)' : 'OVER PASS LINE (≥ 0.55)';
  let branchNote = '';
  let navyStep2: NavyStep2Result | null = null;
  let airForceScore: AirForceScoreResult | null = null;

  if (input.branch === 'army') {
    if (passesWhtr && whtr >= 0.54) {
      status = 'caution';
      statusLabel = 'PASS — THIN MARGIN';
    }
    branchNote =
      'Army Directive 2026-13 rescinds legacy height/weight screening tables and multi-site tape formulas. Single navel waist / height strictly < 0.55 determines compliance.';
  } else if (input.branch === 'navy') {
    if (passesWhtr) {
      navyStep2 = {
        triggered: false,
        bodyFatPct: null,
        maxAllowedPct: input.sex === 'male' ? 26 : 36,
        passed: true,
        validInputs: true,
      };
      statusLabel = 'STEP 1 AUTO-PASS';
      branchNote =
        'Navy PRP Guide-4 Step 1 clears you at WHtR ≤ 0.5499 with no Step 2 neck/hip circumference taping required.';
    } else {
      navyStep2 = computeNavyBodyFat(
        input.sex,
        safeHeight,
        safeWaist,
        input.neckIn,
        input.hipIn,
      );
      if (navyStep2.validInputs && navyStep2.passed) {
        status = 'fallback_pass';
        statusLabel = `PASS VIA STEP 2 (${navyStep2.bodyFatPct}% ≤ ${navyStep2.maxAllowedPct}%)`;
        branchNote =
          'WHtR is ≥ 0.55, triggering Step 2 DoD Hodgdon-Beckett circumference check. Your estimated body fat passes the Navy fallback threshold, though cutting below 0.55 removes taping altogether.';
      } else {
        status = 'fail';
        statusLabel = navyStep2.validInputs
          ? `FAIL STEP 2 (${navyStep2.bodyFatPct}% > ${navyStep2.maxAllowedPct}%)`
          : 'STEP 2 CHECK REQUIRED';
        branchNote =
          'WHtR ≥ 0.55 triggers Navy Step 2 circumference check (male ≤ 26%, female ≤ 36%). Enter neck (and hip for female) measurements below or cut navel waist below 0.55.';
      }
    }
  } else if (input.branch === 'airforce') {
    airForceScore = computeAirForceScore(whtr);
    if (!passesWhtr) {
      status = 'fail';
      statusLabel = 'FAIL — 0 / 20 PTS';
    } else if (whtr > 0.4949) {
      status = whtr >= 0.53 ? 'caution' : 'pass';
      statusLabel = `PASS — ${airForceScore.points} / 20 PTS`;
    } else {
      status = 'pass';
      statusLabel = 'PASS — 20 / 20 PTS';
    }
    branchNote =
      'Air Force PFRA 2026 scores WHtR up to 20 fitness points: ≤ 0.49 earns 20/20, 0.50–0.54 earns tiered passing points, and ≥ 0.55 is a high-risk fail.';
  } else {
    if (passesWhtr && whtr >= 0.54) {
      status = 'caution';
      statusLabel = 'PASS — THIN MARGIN';
    }
    branchNote =
      'Marine Corps 2026 DoW Instruction 1308.03 evaluates WHtR < 0.55 across active, reserve, and entry standards.';
  }

  return {
    whtr,
    passLineRatio: 0.5499,
    maxAllowableWaistIn,
    safeTargetWaistIn,
    marginIn,
    status,
    statusLabel,
    branchNote,
    navyStep2,
    airForceScore,
  };
}
