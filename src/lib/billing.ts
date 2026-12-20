import { Capacitor } from '@capacitor/core';
import { trackEvent } from './analytics';
import { getStoredJson, hydrateNativeJson, saveStoredJson } from './kv';
import type { BranchId } from './whtr';

export type PricingTierId = 'weekly' | 'meps_8wk' | 'annual';

export interface PricingTier {
  id: PricingTierId;
  name: string;
  price: string;
  cadence: string;
  audience: string;
  recommended?: boolean;
  checkoutUrl?: string;
  playProductId: string;
  bullets: string[];
}

export interface EntitlementState {
  plan: 'free' | 'pro';
  demoMode: boolean;
  tier: PricingTierId | null;
  source: 'none' | 'demo' | 'web' | 'play_billing';
  updatedAt: string;
}

export const ANDROID_APK_RELEASE_URL =
  'https://github.com/HanCheo/military-whtr-coach/releases/tag/android-latest';

const ENTITLEMENT_KEY = 'passtape_entitlement_v1';

const DEFAULT_ENTITLEMENT: EntitlementState = {
  plan: 'free',
  demoMode: false,
  tier: null,
  source: 'none',
  updatedAt: '',
};

function cleanEnv(val: string | undefined): string | undefined {
  const trimmed = val?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'weekly',
    name: 'Weekly Pass',
    price: '$6.99',
    cadence: 'per week',
    audience: 'Short-notice weigh-in or final 14-day crunch',
    checkoutUrl: cleanEnv(import.meta.env.VITE_CHECKOUT_WEEKLY),
    playProductId: 'passtape_pro_weekly',
    bullets: [
      'Full DFAC / PX meal plan swaps & grocery list',
      'Natural-language food, sodium & hydration logger',
      '7-day de-bloat checklist & daily push/ICS reminders',
    ],
  },
  {
    id: 'meps_8wk',
    name: '8-Week MEPS Ship Pass',
    price: '$19.99',
    cadence: 'one-time',
    audience: 'Recruits preparing for MEPS & initial ship date',
    checkoutUrl: cleanEnv(import.meta.env.VITE_CHECKOUT_SHIP_PASS),
    playProductId: 'passtape_pro_meps_8wk',
    bullets: [
      '8-week progressive cut macros + PX barracks meal plans',
      'Weekly Readiness Report Card & trajectory chart',
      'Zero recurring billing while in basic training',
    ],
  },
  {
    id: 'annual',
    name: 'Annual Active / Reserve',
    price: '$29.99',
    cadence: 'per year',
    audience: 'Covers semi-annual ABCP, BCA & PFRA cycles year-round',
    recommended: true,
    checkoutUrl: cleanEnv(import.meta.env.VITE_CHECKOUT_ANNUAL),
    playProductId: 'passtape_pro_annual',
    bullets: [
      'Year-round cut & maintenance DFAC/Home meal coaching',
      'Multi-cycle waist log, readiness export & PFRA tracking',
      'Single entitlement across Web PWA & Android app',
    ],
  },
];

export function loadEntitlement(): EntitlementState {
  return getStoredJson<EntitlementState>(ENTITLEMENT_KEY, DEFAULT_ENTITLEMENT);
}

export async function syncEntitlementFromNative(): Promise<EntitlementState | null> {
  return hydrateNativeJson<EntitlementState>(ENTITLEMENT_KEY);
}

export function setDemoProMode(enabled: boolean): EntitlementState {
  const next: EntitlementState = enabled
    ? {
        plan: 'pro',
        demoMode: true,
        tier: 'annual',
        source: 'demo',
        updatedAt: new Date().toISOString(),
      }
    : {
        ...DEFAULT_ENTITLEMENT,
        updatedAt: new Date().toISOString(),
      };
  saveStoredJson(ENTITLEMENT_KEY, next);
  trackEvent('passtape_demo_pro_toggle', { enabled });
  return next;
}

export interface PurchaseActionResult {
  action: 'checkout_opened' | 'play_billing_ready' | 'waitlist';
  message: string;
}

export function handleTierPurchase(
  tier: PricingTier,
  currentBranch: BranchId,
): PurchaseActionResult {
  const isNativeAndroid = Capacitor.isNativePlatform();
  const rcKey = cleanEnv(import.meta.env.VITE_REVENUECAT_ANDROID_KEY);

  trackEvent('passtape_plan_select', {
    plan_id: tier.id,
    plan_name: tier.name,
    price_label: `${tier.price} ${tier.cadence}`,
    branch: currentBranch,
    platform: isNativeAndroid ? 'android' : 'web',
    checkout_mode: isNativeAndroid
      ? rcKey
        ? 'play_billing'
        : 'waitlist'
      : tier.checkoutUrl
        ? 'web_direct'
        : 'waitlist',
  });

  if (isNativeAndroid) {
    if (rcKey) {
      // RevenueCat / Google Play Billing product hook ready once SDK plugin is linked
      return {
        action: 'play_billing_ready',
        message: `Google Play Billing product "${tier.playProductId}" configured. Complete Play Console product activation to finalize.`,
      };
    }
    return {
      action: 'waitlist',
      message: 'Google Play Billing not yet linked — join Early Access or enable Preview Pro Mode.',
    };
  }

  if (tier.checkoutUrl) {
    window.open(tier.checkoutUrl, '_blank', 'noopener,noreferrer');
    return {
      action: 'checkout_opened',
      message: `Opened checkout for ${tier.name}.`,
    };
  }

  return {
    action: 'waitlist',
    message: 'Direct checkout not configured — opening Early Access waitlist.',
  };
}

export async function restoreProAccess(): Promise<{
  restored: boolean;
  state: EntitlementState;
  message: string;
}> {
  const nativeState = await syncEntitlementFromNative();
  const current = nativeState ?? loadEntitlement();
  if (current.plan === 'pro') {
    return {
      restored: true,
      state: current,
      message: current.demoMode
        ? 'Preview Pro Mode (Demo) is active on this device.'
        : 'PassTape Pro entitlement restored.',
    };
  }
  return {
    restored: false,
    state: current,
    message: 'No active Pro purchase found on this device.',
  };
}
