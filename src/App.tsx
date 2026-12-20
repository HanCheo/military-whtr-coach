import { useEffect, useState } from 'react';
import { CalculatorSection } from './components/CalculatorSection';
import { RulerIcon } from './components/Icons';
import { PricingWaitlist } from './components/PricingWaitlist';
import { ProtocolSection } from './components/ProtocolSection';
import { ReferenceAndFaq } from './components/ReferenceAndFaq';
import { WaistTracker } from './components/WaistTracker';
import { buildDailyProtocol, getDefaultTargetDate } from './lib/protocol';
import {
  branchFromHash,
  parsePlanFromUrl,
  syncBranchDocumentAndHash,
} from './lib/urlState';
import { type CalculatorInput, type UnitSystem, evaluateWhtr } from './lib/whtr';

const PROFILE_STORAGE_KEY = 'passtape_profile_v1';

function getInitialState(): { input: CalculatorInput; unit: UnitSystem } {
  const fallback: CalculatorInput = {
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

  let stored: Partial<CalculatorInput> = {};
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) stored = JSON.parse(raw) as Partial<CalculatorInput>;
  } catch {
    // Ignore storage errors
  }

  const fromUrl = parsePlanFromUrl();
  const unit: UnitSystem = fromUrl.unit ?? 'imperial';
  const input: CalculatorInput = {
    ...fallback,
    ...stored,
    ...(fromUrl.branch ? { branch: fromUrl.branch } : {}),
    ...(fromUrl.heightIn ? { heightIn: fromUrl.heightIn } : {}),
    ...(fromUrl.waistIn ? { waistIn: fromUrl.waistIn } : {}),
    ...(fromUrl.targetDate ? { targetDate: fromUrl.targetDate } : {}),
  };

  return { input, unit };
}

export function App() {
  const [initial] = useState(getInitialState);
  const [unit, setUnit] = useState<UnitSystem>(initial.unit);
  const [input, setInput] = useState<CalculatorInput>(initial.input);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(input));
    } catch {
      // Ignore storage quota errors
    }
  }, [input]);

  useEffect(() => {
    syncBranchDocumentAndHash(input.branch);
  }, [input.branch]);

  useEffect(() => {
    const onHashChange = () => {
      const nextBranch = branchFromHash(window.location.hash);
      if (nextBranch) {
        setInput((prev) => (prev.branch === nextBranch ? prev : { ...prev, branch: nextBranch }));
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleChangeInput = (patch: Partial<CalculatorInput>) => {
    setInput((prev) => ({ ...prev, ...patch }));
  };

  const evaluation = evaluateWhtr(input);
  const protocol = buildDailyProtocol(input, evaluation);

  return (
    <div className="app-shell">
      <header className="top-bar no-print">
        <div className="top-bar-inner">
          <a href="#calculator" className="brand-mark">
            <RulerIcon className="brand-icon" />
            <span className="brand-name">PassTape</span>
          </a>

          <nav className="top-nav" aria-label="Primary sections">
            <a href="#calculator">Calculator</a>
            <a href="#protocol">D-Day Simulator</a>
            <a href="#tracker">Tracker</a>
            <a href="#pricing">Pro Plans</a>
            <a href="#reference">2026 Rules</a>
          </nav>
        </div>
      </header>

      <main className="main-container">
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
        />

        <WaistTracker
          unit={unit}
          currentWaistIn={input.waistIn}
          maxAllowableWaistIn={evaluation.maxAllowableWaistIn}
          targetWaistIn={protocol.targetWaistIn}
          targetDate={input.targetDate}
        />

        <PricingWaitlist currentBranch={input.branch} />

        <ReferenceAndFaq />
      </main>
    </div>
  );
}
