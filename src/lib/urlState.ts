import { trackEvent } from './analytics';
import type { BranchId, CalculatorInput, UnitSystem } from './whtr';

export const BRANCH_HASH_MAP: Record<BranchId, string> = {
  army: '#army-whtr',
  navy: '#navy-bca',
  airforce: '#air-force-whtr',
  usmc: '#usmc-whtr',
};

const HASH_BRANCH_MAP: Record<string, BranchId> = {
  '#army-whtr': 'army',
  '#navy-bca': 'navy',
  '#air-force-whtr': 'airforce',
  '#usmc-whtr': 'usmc',
};

export const BRANCH_DOC_TITLES: Record<BranchId, string> = {
  army: 'PassTape — U.S. Army WHtR (<0.55) Calculator & Directive 2026-13 Coach',
  navy: 'PassTape — U.S. Navy Step 1 WHtR & Step 2 BCA Calculator (PRP Guide-4)',
  airforce: 'PassTape — U.S. Air Force PFRA 2026 WHtR 20-Point Score Coach',
  usmc: 'PassTape — U.S. Marine Corps WHtR (<0.55) & DoW 1308.03 Calculator',
};

export function branchFromHash(hash: string): BranchId | null {
  return HASH_BRANCH_MAP[hash.toLowerCase()] ?? null;
}

export interface ParsedUrlPlan {
  branch?: BranchId;
  unit?: UnitSystem;
  heightIn?: number;
  waistIn?: number;
  targetDate?: string;
}

export function parsePlanFromUrl(): ParsedUrlPlan {
  if (typeof window === 'undefined') return {};
  const result: ParsedUrlPlan = {};

  const fromHash = branchFromHash(window.location.hash);
  if (fromHash) result.branch = fromHash;

  const params = new URLSearchParams(window.location.search);
  const b = params.get('b');
  if (b === 'army' || b === 'navy' || b === 'airforce' || b === 'usmc') {
    result.branch = fromHash ?? b;
  }

  const u = params.get('u');
  if (u === 'imperial' || u === 'metric') {
    result.unit = u;
  }

  const h = Number(params.get('h'));
  if (Number.isFinite(h) && h >= 48 && h <= 86) {
    result.heightIn = +h.toFixed(2);
  }

  const w = Number(params.get('w'));
  if (Number.isFinite(w) && w >= 18 && w <= 65) {
    result.waistIn = +w.toFixed(2);
  }

  const d = params.get('d');
  if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) {
    result.targetDate = d;
  }

  return result;
}

export function buildShareablePlanUrl(input: CalculatorInput, unit: UnitSystem): string {
  const url = new URL(window.location.href);
  url.searchParams.set('b', input.branch);
  url.searchParams.set('u', unit);
  url.searchParams.set('h', input.heightIn.toFixed(2));
  url.searchParams.set('w', input.waistIn.toFixed(2));
  url.searchParams.set('d', input.targetDate);
  url.hash = BRANCH_HASH_MAP[input.branch];
  return url.toString();
}

export function syncBranchDocumentAndHash(branch: BranchId): void {
  if (typeof window === 'undefined') return;
  document.title = BRANCH_DOC_TITLES[branch];
  const targetHash = BRANCH_HASH_MAP[branch];
  if (window.location.hash.toLowerCase() !== targetHash) {
    const nextUrl = `${window.location.pathname}${window.location.search}${targetHash}`;
    window.history.replaceState(null, '', nextUrl);
  }
}

export async function copyShareablePlanUrl(
  input: CalculatorInput,
  unit: UnitSystem,
): Promise<boolean> {
  const shareUrl = buildShareablePlanUrl(input, unit);
  window.history.replaceState(null, '', shareUrl);
  trackEvent('passtape_share_link', { branch: input.branch, unit });
  try {
    await navigator.clipboard.writeText(shareUrl);
    return true;
  } catch {
    return false;
  }
}
