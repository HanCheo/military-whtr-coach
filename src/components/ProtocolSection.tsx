import { useState } from 'react';
import { getStoredJson, saveStoredJson } from '../lib/kv';
import {
  buildDailyProtocol,
  buildSevenDayProtocol,
  formatProtocolExportText,
} from '../lib/protocol';
import { copyShareablePlanUrl } from '../lib/urlState';
import {
  WHTR_STRICT_MAX,
  type CalculatorInput,
  type UnitSystem,
  type WhtrEvaluation,
  formatWaist,
} from '../lib/whtr';
import { AlertTriangleIcon, CheckCircleIcon, CopyIcon, LinkIcon, PrinterIcon } from './Icons';

const SEVEN_DAY_CHECKS_KEY = 'passtape_7day_checks_v1';

interface ProtocolSectionProps {
  input: CalculatorInput;
  unit: UnitSystem;
  evaluation: WhtrEvaluation;
  section?: 'simulator' | 'seven-day' | 'all';
  isPro?: boolean;
  onUnlock?: () => void;
}

export function ProtocolSection({
  input,
  unit,
  evaluation,
  section = 'all',
  isPro = true,
  onUnlock,
}: ProtocolSectionProps) {
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [checkedDays, setCheckedDays] = useState<Record<string, boolean>>(() =>
    getStoredJson<Record<string, boolean>>(SEVEN_DAY_CHECKS_KEY, {}),
  );
  const [simPaceInWk, setSimPaceInWk] = useState<number>(0.35);

  const targets = buildDailyProtocol(input, evaluation);
  const sevenDay = buildSevenDayProtocol(targets);

  const weeksToDday = targets.daysRemaining / 7;
  const baselineWhtr = input.waistIn / Math.max(48, input.heightIn);
  const baselineFlagged = baselineWhtr > WHTR_STRICT_MAX;

  const simulatedLossIn = simPaceInWk * weeksToDday;
  const minPhysicalWaistIn = +(input.heightIn * 0.38).toFixed(1);
  const simulatedWaistIn = Math.max(
    minPhysicalWaistIn,
    +(input.waistIn - simulatedLossIn).toFixed(1),
  );
  const simulatedWhtr = simulatedWaistIn / Math.max(48, input.heightIn);
  const simulatedPass = simulatedWhtr <= WHTR_STRICT_MAX;
  const simulatedDeficitKcal = Math.round((simPaceInWk * 4 * 3500) / 7);

  const toggleDayCheck = (key: string) => {
    setCheckedDays((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      saveStoredJson(SEVEN_DAY_CHECKS_KEY, next);
      return next;
    });
  };

  const handleCopy = async () => {
    const text = formatProtocolExportText(input, evaluation, targets, unit);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleCopyLink = async () => {
    const ok = await copyShareablePlanUrl(input, unit);
    setLinkCopied(ok);
    if (ok) window.setTimeout(() => setLinkCopied(false), 2200);
  };

  const showSimulator = section === 'all' || section === 'simulator';
  const showSevenDay = section === 'all' || section === 'seven-day';
  const visibleSevenDay = showSevenDay && !isPro ? sevenDay.slice(0, 2) : sevenDay;

  return (
    <section
      id={section === 'seven-day' ? 'seven-day-protocol' : 'protocol'}
      className="panel protocol-section"
      aria-labelledby={section === 'seven-day' ? 'seven-day-heading' : 'protocol-heading'}
    >
      {showSimulator && (
        <>
          <div className="section-header-row">
            <div>
              <h2 id="protocol-heading" className="section-title">
                D-Day Outcome Simulator &amp; Daily Targets
              </h2>
              <p className="section-sub">
                Compare your unadjusted baseline against simulated weekly adherence, then lock in daily calorie, protein, sodium, and hydration targets.
              </p>
            </div>

            <div className="action-buttons no-print">
              <button type="button" className="btn-secondary" onClick={handleCopyLink}>
                <LinkIcon className="icon-xs" />
                {linkCopied ? 'Link Copied' : 'Copy Plan Link'}
              </button>
              <button type="button" className="btn-secondary" onClick={handleCopy}>
                <CopyIcon className="icon-xs" />
                {copied ? 'Copied Plan' : 'Copy Plan'}
              </button>
              <button type="button" className="btn-primary" onClick={() => window.print()}>
                <PrinterIcon className="icon-xs" />
                Print Protocol
              </button>
            </div>
          </div>

          <div className="simulator-box" aria-label="Interactive D-Day Outcome Simulator">
            <div className="simulator-head">
              <div>
                <h3 className="simulator-title">
                  Projected Outcome on {input.targetDate} (D-{targets.daysRemaining})
                </h3>
                <p className="muted-sm">
                  Adjust adherence pace to test whether your cut clears the 0.55 pass line by test day.
                </p>
              </div>

              <div className="slider-control no-print">
                <label htmlFor="sim-pace-slider" className="tabular-nums">
                  Adherence Pace: <strong>{simPaceInWk.toFixed(2)} in/wk</strong> (~{simulatedDeficitKcal} kcal/day deficit)
                </label>
                <input
                  id="sim-pace-slider"
                  type="range"
                  min={0.15}
                  max={0.5}
                  step={0.05}
                  value={simPaceInWk}
                  onChange={(e) => setSimPaceInWk(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="simulator-compare tabular-nums">
              <div className={`sim-outcome ${baselineFlagged ? 'is-flagged' : 'is-pass'}`}>
                <div className="sim-outcome-top">
                  <span className="sim-label">Current Trajectory (No Change)</span>
                  <span className={`sim-pill ${baselineFlagged ? 'pill-flag' : 'pill-pass'}`}>
                    {baselineFlagged ? 'FLAGGED (≥ 0.55)' : 'PASS (< 0.55)'}
                  </span>
                </div>
                <div className="sim-ratio">{baselineWhtr.toFixed(3)}</div>
                <div className="sim-detail">
                  Projected waist on D-Day: <strong>{formatWaist(input.waistIn, unit)}</strong>
                </div>
              </div>

              <div className={`sim-outcome ${simulatedPass ? 'is-pass' : 'is-flagged'}`}>
                <div className="sim-outcome-top">
                  <span className="sim-label">Protocol Adherence ({simPaceInWk.toFixed(2)} in/wk)</span>
                  <span className={`sim-pill ${simulatedPass ? 'pill-pass' : 'pill-flag'}`}>
                    {simulatedPass ? 'PASS (< 0.55)' : 'STILL FLAGGED'}
                  </span>
                </div>
                <div className="sim-ratio">{simulatedWhtr.toFixed(3)}</div>
                <div className="sim-detail">
                  Projected waist on D-Day: <strong>{formatWaist(simulatedWaistIn, unit)}</strong>{' '}
                  ({simulatedPass
                    ? `${formatWaist(Math.max(0, +(evaluation.maxAllowableWaistIn - simulatedWaistIn).toFixed(2)), unit)} below pass line`
                    : `${formatWaist(+(simulatedWaistIn - evaluation.maxAllowableWaistIn).toFixed(2), unit)} over pass line`})
                </div>
              </div>
            </div>
          </div>

          <div className="countdown-strip tabular-nums">
            <div className="metric-cell">
              <span className="metric-label">Countdown</span>
              <strong className="metric-val">D-{targets.daysRemaining}</strong>
              <span className="metric-hint">{targets.weeksRemaining} weeks out</span>
            </div>
            <div className="metric-cell">
              <span className="metric-label">Safe Target Waist</span>
              <strong className="metric-val">{formatWaist(targets.targetWaistIn, unit)}</strong>
              <span className="metric-hint">Buffer below 0.55 line</span>
            </div>
            <div className="metric-cell">
              <span className="metric-label">Waist Reduction Needed</span>
              <strong className="metric-val">{formatWaist(targets.inchesToReduce, unit)}</strong>
              <span className="metric-hint">
                {targets.isMaintenanceMode ? 'Already under 0.55' : 'To reach safe target'}
              </span>
            </div>
            <div className="metric-cell">
              <span className="metric-label">Required Pace</span>
              <strong className={`metric-val ${targets.isAggressiveTimeline ? 'text-warn' : ''}`}>
                {targets.requiredWeeklyPaceIn.toFixed(2)} in/wk
              </strong>
              <span className="metric-hint">Safe ceiling ≤ 0.50 in/wk</span>
            </div>
          </div>

          {targets.isAggressiveTimeline && (
            <div className="alert-banner alert-warn" role="alert">
              <AlertTriangleIcon className="icon-sm shrink-0" />
              <div>
                <strong>Aggressive Timeline Warning (&gt; 0.50 in/week required):</strong>{' '}
                Sustainable waist reduction averages 0.25–0.50 in/week. Your calorie target is floored at a safe minimum ({targets.dailyCalories} kcal/day). Never use extreme dehydration, sauna suits, laxatives, or crash starvation—they impair performance and trigger cortisol/water rebound. Consider pushing your test date or checking Navy Step 2 eligibility if applicable.
              </div>
            </div>
          )}

          {targets.isMaintenanceMode && (
            <div className="alert-banner alert-pass" role="status">
              <CheckCircleIcon className="icon-sm shrink-0" />
              <div>
                <strong>Passing Readiness Hold:</strong> Your current navel waist clears the 0.55 standard. Run maintenance calories ({targets.dailyCalories} kcal/day) and follow the 7-day sodium/GI steady-state checklist on the Progress tab so temporary bloat never erodes your margin.
              </div>
            </div>
          )}

          <div className="targets-grid tabular-nums">
            <div className="target-item">
              <span className="target-label">Daily Calories</span>
              <strong className="target-val">{targets.dailyCalories.toLocaleString()} kcal</strong>
              <span className="target-note">Est. TDEE {targets.tdeeKcal.toLocaleString()} kcal</span>
            </div>
            <div className="target-item">
              <span className="target-label">Protein / Carbs / Fat</span>
              <strong className="target-val">
                {targets.proteinG}g / {targets.carbsG}g / {targets.fatG}g
              </strong>
              <span className="target-note">Lean-mass sparing macro split</span>
            </div>
            <div className="target-item">
              <span className="target-label">Hydration Steady-State</span>
              <strong className="target-val">{targets.hydrationOz} oz / day</strong>
              <span className="target-note">Keep intake even; avoid water swings</span>
            </div>
            <div className="target-item">
              <span className="target-label">Sodium &amp; Fiber</span>
              <strong className="target-val">
                ≤ {targets.sodiumCeilingMg.toLocaleString()} mg Na · {targets.fiberG}g fiber
              </strong>
              <span className="target-note">Taper high-FODMAP roughage at D-2</span>
            </div>
            <div className="target-item target-item-wide">
              <span className="target-label">Cardio &amp; Daily Steps</span>
              <strong className="target-val">{targets.cardioTarget}</strong>
              <span className="target-note">Zone-2 heart rate (~130–145 bpm) preserves recovery</span>
            </div>
          </div>
        </>
      )}

      {showSevenDay && (
        <div className="seven-day-block">
          <div className="section-header-row">
            <div>
              <h3 id="seven-day-heading" className={section === 'seven-day' ? 'section-title' : 'subsection-title'}>
                Final 7-Day De-Bloat &amp; Navel Measurement Protocol
              </h3>
              <p className="muted-sm">
                Follow D-7 through D-0 to stabilize gut residue, sodium, and morning measurement timing without unsafe dehydration.
              </p>
            </div>
            {!isPro && onUnlock && (
              <button type="button" className="btn-secondary btn-compact no-print" onClick={onUnlock}>
                Unlock All 7 Days ({sevenDay.length - 2} Locked)
              </button>
            )}
          </div>

          <div className="seven-day-list">
            {visibleSevenDay.map((item) => (
              <article key={item.dayLabel} className="day-row">
                <div className="day-marker tabular-nums">
                  <span className="day-code">{item.dayLabel}</span>
                  <span className="day-phase">{item.phase}</span>
                </div>
                <div className="day-content">
                  <div className="day-focus">{item.focus}</div>
                  <ul className="day-actions">
                    {item.actions.map((action, idx) => {
                      const key = `${item.dayLabel}-${idx}`;
                      const done = Boolean(checkedDays[key]);
                      return (
                        <li key={key}>
                          <label className={`check-row ${done ? 'is-checked' : ''}`}>
                            <input
                              type="checkbox"
                              checked={done}
                              disabled={!isPro}
                              onChange={() => toggleDayCheck(key)}
                            />
                            <span>{action}</span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
