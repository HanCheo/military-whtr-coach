import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { useEffect, useState } from 'react';
import { CalculatorSection } from './components/CalculatorSection';
import {
  RulerIcon,
  ShieldCheckIcon,
  TrendingUpIcon,
  UtensilsIcon,
} from './components/Icons';
import { PricingWaitlist } from './components/PricingWaitlist';
import { ProtocolSection } from './components/ProtocolSection';
import { ReferenceAndFaq } from './components/ReferenceAndFaq';
import { RemindersPanel } from './components/RemindersPanel';
import { TodayCoach } from './components/TodayCoach';
import { WaistTracker } from './components/WaistTracker';
import {
  type EntitlementState,
  loadEntitlement,
  setDemoProMode,
  syncEntitlementFromNative,
} from './lib/billing';
import { getStoredJson, hydrateNativeJson, saveStoredJson } from './lib/kv';
import { buildDailyProtocol, getDefaultTargetDate } from './lib/protocol';
import {
  branchFromHash,
  parsePlanFromUrl,
  syncBranchDocumentAndHash,
} from './lib/urlState';
import { type CalculatorInput, type UnitSystem, evaluateWhtr } from './lib/whtr';

export type AppTab = 'check' | 'today' | 'progress' | 'pro';

const PROFILE_STORAGE_KEY = 'passtape_profile_v1';

const DEFAULT_INPUT: CalculatorInput = {
  branch: 'army',
  sex: 'male',
  age: 24,
  heightIn: 70, // 5'10"
  waistIn: 39.5,
  weightLb: 198,
  neckIn: 15.5,
  hipIn: 40,
  activity: 'moderate',
  targetDate: getDefaultTargetDate(42),
};

function getInitialState(): { input: CalculatorInput; unit: UnitSystem } {
  const stored = getStoredJson<Partial<CalculatorInput>>(PROFILE_STORAGE_KEY, {});
  const fromUrl = parsePlanFromUrl();
  const unit: UnitSystem = fromUrl.unit ?? 'imperial';
  const input: CalculatorInput = {
    ...DEFAULT_INPUT,
    ...stored,
    ...(fromUrl.branch ? { branch: fromUrl.branch } : {}),
    ...(fromUrl.heightIn ? { heightIn: fromUrl.heightIn } : {}),
    ...(fromUrl.waistIn ? { waistIn: fromUrl.waistIn } : {}),
    ...(fromUrl.targetDate ? { targetDate: fromUrl.targetDate } : {}),
  };

  return { input, unit };
}

const TAB_ITEMS: Array<{ id: AppTab; label: string; shortLabel: string }> = [
  { id: 'check', label: 'Check', shortLabel: 'Check' },
  { id: 'today', label: 'Today', shortLabel: 'Today' },
  { id: 'progress', label: 'Progress', shortLabel: 'Progress' },
  { id: 'pro', label: 'Rules & Pro', shortLabel: 'Rules & Pro' },
];

export function App() {
  const [initial] = useState(getInitialState);
  const [activeTab, setActiveTab] = useState<AppTab>('check');
  const [unit, setUnit] = useState<UnitSystem>(initial.unit);
  const [input, setInput] = useState<CalculatorInput>(initial.input);
  const [entitlement, setEntitlement] = useState<EntitlementState>(loadEntitlement);

  useEffect(() => {
    saveStoredJson(PROFILE_STORAGE_KEY, input);
  }, [input]);

  useEffect(() => {
    syncBranchDocumentAndHash(input.branch);
  }, [input.branch]);

  useEffect(() => {
    const onHashChange = () => {
      const nextBranch = branchFromHash(window.location.hash);
      if (nextBranch) {
        setInput((prev) => (prev.branch === nextBranch ? prev : { ...prev, branch: nextBranch }));
        setActiveTab('check');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      void StatusBar.setStyle({ style: Style.Dark }).catch(() => undefined);
      void StatusBar.setBackgroundColor({ color: '#141a16' }).catch(() => undefined);
      void hydrateNativeJson<Partial<CalculatorInput>>(PROFILE_STORAGE_KEY).then((nativeInput) => {
        if (nativeInput) {
          setInput((prev) => ({ ...prev, ...nativeInput }));
        }
      });
      void syncEntitlementFromNative().then((nativeEnt) => {
        if (nativeEnt) setEntitlement(nativeEnt);
      });
    }
  }, []);

  const handleChangeInput = (patch: Partial<CalculatorInput>) => {
    setInput((prev) => ({ ...prev, ...patch }));
  };

  const handleToggleDemo = (enabled: boolean) => {
    setEntitlement(setDemoProMode(enabled));
  };

  const switchTab = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const renderTabIcon = (tab: AppTab) => {
    switch (tab) {
      case 'check':
        return <RulerIcon className="icon-sm" />;
      case 'today':
        return <UtensilsIcon className="icon-sm" />;
      case 'progress':
        return <TrendingUpIcon className="icon-sm" />;
      case 'pro':
        return <ShieldCheckIcon className="icon-sm" />;
    }
  };

  const evaluation = evaluateWhtr(input);
  const protocol = buildDailyProtocol(input, evaluation);
  const isPro = entitlement.plan === 'pro';

  return (
    <div className="app-shell">
      <header className="top-bar no-print">
        <div className="top-bar-inner">
          <button
            type="button"
            className="brand-mark brand-button"
            onClick={() => switchTab('check')}
          >
            <RulerIcon className="brand-icon" />
            <span className="brand-name">PassTape</span>
          </button>

          <nav className="top-nav desktop-nav" aria-label="Primary tabs">
            {TAB_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`top-tab-btn ${activeTab === item.id ? 'is-active' : ''}`}
                aria-current={activeTab === item.id ? 'page' : undefined}
                onClick={() => switchTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            className={`pro-status-pill ${isPro ? 'is-pro' : ''}`}
            onClick={() => switchTab('pro')}
          >
            {entitlement.demoMode ? 'Demo Pro' : isPro ? 'Pro Active' : 'PassTape Pro'}
          </button>
        </div>

        {entitlement.demoMode && (
          <div className="demo-banner">
            <div className="demo-banner-inner">
              <span>
                <strong>Preview Pro Mode (Demo):</strong> Full meal swaps, NL logger, 7-day protocol &amp; reminders unlocked for preview.
              </span>
              <button
                type="button"
                className="demo-exit-btn"
                onClick={() => handleToggleDemo(false)}
              >
                Exit Demo
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="main-container">
        {activeTab === 'check' && (
          <>
            <CalculatorSection
              input={input}
              unit={unit}
              evaluation={evaluation}
              onChangeInput={handleChangeInput}
              onToggleUnit={setUnit}
            />
            <ProtocolSection
              input={input}
              unit={unit}
              evaluation={evaluation}
              section="simulator"
              isPro={isPro}
              onUnlock={() => switchTab('pro')}
            />
          </>
        )}

        {activeTab === 'today' && (
          <TodayCoach
            targets={protocol}
            isPro={isPro}
            onUnlock={() => switchTab('pro')}
            onEnableDemo={() => handleToggleDemo(true)}
          />
        )}

        {activeTab === 'progress' && (
          <div className="progress-tab-stack">
            <WaistTracker
              unit={unit}
              heightIn={input.heightIn}
              currentWaistIn={input.waistIn}
              maxAllowableWaistIn={evaluation.maxAllowableWaistIn}
              targetWaistIn={protocol.targetWaistIn}
              targetDate={input.targetDate}
              daysRemaining={protocol.daysRemaining}
              sodiumCeilingMg={protocol.sodiumCeilingMg}
              isPro={isPro}
              onUnlock={() => switchTab('pro')}
              onEnableDemo={() => handleToggleDemo(true)}
            />
            <ProtocolSection
              input={input}
              unit={unit}
              evaluation={evaluation}
              section="seven-day"
              isPro={isPro}
              onUnlock={() => switchTab('pro')}
            />
            <RemindersPanel isPro={isPro} onUnlock={() => switchTab('pro')} />
          </div>
        )}

        {activeTab === 'pro' && (
          <div className="pro-tab-stack">
            <PricingWaitlist
              currentBranch={input.branch}
              entitlement={entitlement}
              onToggleDemo={handleToggleDemo}
              onEntitlementChange={setEntitlement}
            />
            <ReferenceAndFaq />
          </div>
        )}

        <footer className="site-footer">
          <p>
            <strong>PassTape</strong> — Independent readiness &amp; nutrition planning calculator for U.S. service members and MEPS applicants. Not affiliated with or endorsed by the Department of Defense, U.S. Army, U.S. Navy, U.S. Air Force, U.S. Marine Corps, or MEPCOM.
          </p>
          <p>
            Educational planning tool only—not medical advice. Always verify current command/MEPS body composition procedures with your unit CFL, NCOIC, or recruiter, and consult a qualified clinician before starting an aggressive calorie deficit.
          </p>
        </footer>
      </main>

      <nav className="mobile-bottom-nav no-print" aria-label="Mobile tabs">
        {TAB_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`mobile-nav-btn ${activeTab === item.id ? 'is-active' : ''}`}
            aria-current={activeTab === item.id ? 'page' : undefined}
            onClick={() => switchTab(item.id)}
          >
            {renderTabIcon(item.id)}
            <span>{item.shortLabel}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
