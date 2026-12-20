import { useState } from 'react';
import { copyShareablePlanUrl } from '../lib/urlState';
import {
  BRANCHES,
  type ActivityLevel,
  type BranchId,
  type CalculatorInput,
  type Sex,
  type UnitSystem,
  type WhtrEvaluation,
  cmToIn,
  formatHeight,
  formatWaist,
  inToCm,
  kgToLb,
  lbToKg,
} from '../lib/whtr';
import { AlertTriangleIcon, CheckCircleIcon, LinkIcon, RulerIcon } from './Icons';

interface CalculatorSectionProps {
  input: CalculatorInput;
  unit: UnitSystem;
  evaluation: WhtrEvaluation;
  onChangeInput: (patch: Partial<CalculatorInput>) => void;
  onToggleUnit: (unit: UnitSystem) => void;
}

const BRANCH_ORDER: BranchId[] = ['army', 'navy', 'airforce', 'usmc'];

export function CalculatorSection({
  input,
  unit,
  evaluation,
  onChangeInput,
  onToggleUnit,
}: CalculatorSectionProps) {
  const [linkCopied, setLinkCopied] = useState(false);

  const feet = Math.floor(input.heightIn / 12);
  const remInches = +(input.heightIn - feet * 12).toFixed(1);
  const heightCm = Math.round(inToCm(input.heightIn));
  const waistDisplay = unit === 'metric' ? +inToCm(input.waistIn).toFixed(1) : +input.waistIn.toFixed(1);
  const weightDisplay = unit === 'metric' ? +lbToKg(input.weightLb).toFixed(1) : +input.weightLb.toFixed(0);
  const neckDisplay = unit === 'metric' ? +inToCm(input.neckIn).toFixed(1) : +input.neckIn.toFixed(1);
  const hipDisplay = unit === 'metric' ? +inToCm(input.hipIn).toFixed(1) : +input.hipIn.toFixed(1);

  const gaugeMin = 0.4;
  const gaugeMax = 0.65;
  const clampedRatio = Math.min(gaugeMax, Math.max(gaugeMin, evaluation.whtr));
  const markerPct = ((clampedRatio - gaugeMin) / (gaugeMax - gaugeMin)) * 100;
  const passLinePct = ((0.55 - gaugeMin) / (gaugeMax - gaugeMin)) * 100;

  const isPass = evaluation.status === 'pass' || evaluation.status === 'fallback_pass';
  const showNavyFallbackInputs = input.branch === 'navy' && evaluation.whtr >= 0.55;

  const handleFeetChange = (newFeet: number) => {
    const safeFeet = Math.min(7, Math.max(4, newFeet || 4));
    onChangeInput({ heightIn: +(safeFeet * 12 + remInches).toFixed(1) });
  };

  const handleRemInchesChange = (newIn: number) => {
    const safeIn = Math.min(11.9, Math.max(0, newIn || 0));
    onChangeInput({ heightIn: +(feet * 12 + safeIn).toFixed(1) });
  };

  const handleHeightCmChange = (cmVal: number) => {
    if (!Number.isFinite(cmVal) || cmVal <= 0) return;
    onChangeInput({ heightIn: +cmToIn(Math.min(230, Math.max(120, cmVal))).toFixed(2) });
  };

  const handleWaistChange = (val: number) => {
    if (!Number.isFinite(val) || val <= 0) return;
    onChangeInput({
      waistIn: unit === 'metric' ? +cmToIn(val).toFixed(2) : +val.toFixed(2),
    });
  };

  const handleWeightChange = (val: number) => {
    if (!Number.isFinite(val) || val <= 0) return;
    onChangeInput({
      weightLb: unit === 'metric' ? +kgToLb(val).toFixed(1) : +val.toFixed(1),
    });
  };

  const handleNeckChange = (val: number) => {
    if (!Number.isFinite(val) || val <= 0) return;
    onChangeInput({
      neckIn: unit === 'metric' ? +cmToIn(val).toFixed(2) : +val.toFixed(2),
    });
  };

  const handleHipChange = (val: number) => {
    if (!Number.isFinite(val) || val <= 0) return;
    onChangeInput({
      hipIn: unit === 'metric' ? +cmToIn(val).toFixed(2) : +val.toFixed(2),
    });
  };

  const handleCopyPlanLink = async () => {
    const ok = await copyShareablePlanUrl(input, unit);
    setLinkCopied(ok);
    if (ok) window.setTimeout(() => setLinkCopied(false), 2200);
  };

  return (
    <section id="calculator" className="panel calculator-section" aria-labelledby="calc-heading">
      <div className="section-header-row">
        <div>
          <h1 id="calc-heading" className="page-title">
            2026 Military WHtR (&lt;0.55) &amp; Tape-Test Pass Coach
          </h1>
          <p className="lead-copy">
            Check official 2026 Waist-to-Height Ratio compliance across Army, Navy, Air Force, and Marine Corps standards, then simulate your D-Day pass outcome.
          </p>
        </div>

        <div className="header-controls no-print">
          <button
            type="button"
            className="btn-secondary btn-compact"
            onClick={handleCopyPlanLink}
          >
            <LinkIcon className="icon-xs" />
            {linkCopied ? 'Link Copied' : 'Copy Plan Link'}
          </button>

          <div className="unit-toggle" role="group" aria-label="Measurement units">
            <button
              type="button"
              className={`unit-btn ${unit === 'imperial' ? 'is-active' : ''}`}
              onClick={() => onToggleUnit('imperial')}
              aria-pressed={unit === 'imperial'}
            >
              Imperial (ft/in, lb)
            </button>
            <button
              type="button"
              className={`unit-btn ${unit === 'metric' ? 'is-active' : ''}`}
              onClick={() => onToggleUnit('metric')}
              aria-pressed={unit === 'metric'}
            >
              Metric (cm, kg)
            </button>
          </div>
        </div>
      </div>

      <div className="branch-tabs" role="tablist" aria-label="Service branch standard">
        {BRANCH_ORDER.map((bId) => {
          const b = BRANCHES[bId];
          const active = input.branch === bId;
          return (
            <button
              key={bId}
              type="button"
              role="tab"
              aria-selected={active}
              className={`branch-tab ${active ? 'is-active' : ''}`}
              onClick={() => onChangeInput({ branch: bId })}
            >
              <span className="branch-tab-name">{b.name}</span>
              <span className="branch-tab-dir">{b.directive}</span>
            </button>
          );
        })}
      </div>

      <div className="calc-grid">
        <div className="calc-inputs">
          <div className="form-grid">
            <div className="field">
              <label htmlFor="sex-select">Sex</label>
              <select
                id="sex-select"
                value={input.sex}
                onChange={(e) => onChangeInput({ sex: e.target.value as Sex })}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="age-input">Age (years)</label>
              <input
                id="age-input"
                type="number"
                min={17}
                max={65}
                value={input.age}
                onChange={(e) => onChangeInput({ age: Math.min(65, Math.max(17, Number(e.target.value) || 17)) })}
              />
            </div>

            {unit === 'imperial' ? (
              <div className="field field-split">
                <span className="field-label">Standing Height</span>
                <div className="split-inputs">
                  <div className="input-with-unit">
                    <input
                      aria-label="Height feet"
                      type="number"
                      min={4}
                      max={7}
                      value={feet}
                      onChange={(e) => handleFeetChange(Number(e.target.value))}
                    />
                    <span>ft</span>
                  </div>
                  <div className="input-with-unit">
                    <input
                      aria-label="Height inches"
                      type="number"
                      min={0}
                      max={11.5}
                      step={0.5}
                      value={remInches}
                      onChange={(e) => handleRemInchesChange(Number(e.target.value))}
                    />
                    <span>in</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="field">
                <label htmlFor="height-cm">Standing Height (cm)</label>
                <div className="input-with-unit">
                  <input
                    id="height-cm"
                    type="number"
                    min={130}
                    max={220}
                    step={0.5}
                    value={heightCm}
                    onChange={(e) => handleHeightCmChange(Number(e.target.value))}
                  />
                  <span>cm</span>
                </div>
              </div>
            )}

            <div className="field">
              <label htmlFor="waist-input">
                Navel Waist ({unit === 'metric' ? 'cm' : 'in'})
              </label>
              <div className="input-with-unit">
                <input
                  id="waist-input"
                  type="number"
                  min={unit === 'metric' ? 50 : 20}
                  max={unit === 'metric' ? 160 : 62}
                  step={0.1}
                  value={waistDisplay}
                  onChange={(e) => handleWaistChange(Number(e.target.value))}
                />
                <span>{unit === 'metric' ? 'cm' : 'in'}</span>
              </div>
            </div>

            <div className="field">
              <label htmlFor="weight-input">
                Current Weight ({unit === 'metric' ? 'kg' : 'lb'})
              </label>
              <div className="input-with-unit">
                <input
                  id="weight-input"
                  type="number"
                  min={unit === 'metric' ? 40 : 90}
                  max={unit === 'metric' ? 180 : 400}
                  step={unit === 'metric' ? 0.5 : 1}
                  value={weightDisplay}
                  onChange={(e) => handleWeightChange(Number(e.target.value))}
                />
                <span>{unit === 'metric' ? 'kg' : 'lb'}</span>
              </div>
            </div>

            <div className="field">
              <label htmlFor="target-date">Target Test Date (D-Day)</label>
              <input
                id="target-date"
                type="date"
                value={input.targetDate}
                onChange={(e) => onChangeInput({ targetDate: e.target.value })}
              />
            </div>

            <div className="field field-wide">
              <label htmlFor="activity-select">Weekly Training / Activity Level</label>
              <select
                id="activity-select"
                value={input.activity}
                onChange={(e) => onChangeInput({ activity: e.target.value as ActivityLevel })}
              >
                <option value="sedentary">Sedentary (desk duty / minimal training)</option>
                <option value="light">Light (1–3 days/wk PT or walking)</option>
                <option value="moderate">Moderate (3–5 days/wk unit PT + cardio)</option>
                <option value="vigorous">Vigorous (6–7 days/wk hard conditioning)</option>
              </select>
            </div>
          </div>

          {showNavyFallbackInputs && (
            <div className="navy-fallback-box" aria-live="polite">
              <div className="navy-fallback-head">
                <RulerIcon className="icon-sm" />
                <strong>Navy Step 2 Circumference Fallback (WHtR ≥ 0.55)</strong>
              </div>
              <p className="muted-sm">
                Enter neck {input.sex === 'female' ? 'and hip ' : ''}tape measurements for the DoD Hodgdon-Beckett body fat check (pass: {input.sex === 'male' ? '≤ 26%' : '≤ 36%'}).
              </p>
              <div className="form-grid compact-grid">
                <div className="field">
                  <label htmlFor="neck-input">Neck ({unit === 'metric' ? 'cm' : 'in'})</label>
                  <div className="input-with-unit">
                    <input
                      id="neck-input"
                      type="number"
                      min={unit === 'metric' ? 25 : 10}
                      max={unit === 'metric' ? 60 : 24}
                      step={0.1}
                      value={neckDisplay}
                      onChange={(e) => handleNeckChange(Number(e.target.value))}
                    />
                    <span>{unit === 'metric' ? 'cm' : 'in'}</span>
                  </div>
                </div>

                {input.sex === 'female' && (
                  <div className="field">
                    <label htmlFor="hip-input">Hip ({unit === 'metric' ? 'cm' : 'in'})</label>
                    <div className="input-with-unit">
                      <input
                        id="hip-input"
                        type="number"
                        min={unit === 'metric' ? 70 : 28}
                        max={unit === 'metric' ? 150 : 60}
                        step={0.1}
                        value={hipDisplay}
                        onChange={(e) => handleHipChange(Number(e.target.value))}
                      />
                      <span>{unit === 'metric' ? 'cm' : 'in'}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <aside className="telemetry-panel" aria-label="WHtR compliance readout">
          <div className="telemetry-top">
            <span className="telemetry-branch">
              {BRANCHES[input.branch].name} · {BRANCHES[input.branch].directive}
            </span>
            <span className={`status-badge status-${evaluation.status}`}>
              {isPass ? (
                <CheckCircleIcon className="icon-xs" />
              ) : (
                <AlertTriangleIcon className="icon-xs" />
              )}
              {evaluation.statusLabel}
            </span>
          </div>

          <div className="telemetry-primary">
            <div>
              <div className="telemetry-label">Calculated WHtR</div>
              <div className="telemetry-value tabular-nums">{evaluation.whtr.toFixed(3)}</div>
            </div>
            <div className="telemetry-meta">
              <div>
                <span className="telemetry-label">Pass Line</span>
                <strong className="tabular-nums">&lt; 0.550</strong>
              </div>
              <div>
                <span className="telemetry-label">Max Waist</span>
                <strong className="tabular-nums">
                  {formatWaist(evaluation.maxAllowableWaistIn, unit)}
                </strong>
              </div>
            </div>
          </div>

          <div className="gauge-wrap" aria-label="WHtR pass line gauge">
            <div className="gauge-track">
              <div
                className="gauge-pass-zone"
                style={{ width: `${passLinePct}%` }}
              />
              <div
                className="gauge-threshold-line"
                style={{ left: `${passLinePct}%` }}
                title="0.55 Pass Threshold"
              />
              <div
                className={`gauge-marker status-${evaluation.status}`}
                style={{ left: `${markerPct}%` }}
              />
            </div>
            <div className="gauge-scale tabular-nums">
              <span>0.40</span>
              <span className="gauge-pass-tick">0.55 Pass Line</span>
              <span>0.65</span>
            </div>
          </div>

          <div className="telemetry-rows tabular-nums">
            <div className="telemetry-row">
              <span>Height</span>
              <span>{formatHeight(input.heightIn, unit)}</span>
            </div>
            <div className="telemetry-row">
              <span>Navel Waist</span>
              <span>{formatWaist(input.waistIn, unit)}</span>
            </div>
            <div className="telemetry-row">
              <span>Margin vs 0.5499 Line</span>
              <span className={evaluation.marginIn <= 0 ? 'text-pass' : 'text-fail'}>
                {evaluation.marginIn > 0
                  ? `+${formatWaist(evaluation.marginIn, unit)} over`
                  : `${formatWaist(Math.abs(evaluation.marginIn), unit)} under`}
              </span>
            </div>
            {evaluation.airForceScore && (
              <div className="telemetry-row">
                <span>PFRA 2026 Score</span>
                <span>
                  {evaluation.airForceScore.points} / {evaluation.airForceScore.maxPoints} pts ({evaluation.airForceScore.tierLabel})
                </span>
              </div>
            )}
            {evaluation.navyStep2?.triggered && (
              <div className="telemetry-row">
                <span>Navy Step 2 BCA</span>
                <span>
                  {evaluation.navyStep2.validInputs
                    ? `${evaluation.navyStep2.bodyFatPct}% (limit ≤ ${evaluation.navyStep2.maxAllowedPct}%)`
                    : 'Enter neck/hip measurements'}
                </span>
              </div>
            )}
          </div>

          <p className="telemetry-note">{evaluation.branchNote}</p>
        </aside>
      </div>
    </section>
  );
}
