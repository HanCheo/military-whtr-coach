import { useEffect, useState } from 'react';
import type { LoggedFoodEntry } from '../lib/foodParser';
import { getStoredJson, hydrateNativeJson, saveStoredJson } from '../lib/kv';
import {
  type UnitSystem,
  cmToIn,
  formatWaist,
  inToCm,
} from '../lib/whtr';
import { CopyIcon, PlusIcon, PrinterIcon, TrashIcon } from './Icons';
import { ProGateBanner } from './ProGateBanner';
import { FOOD_LOGS_STORAGE_KEY } from './TodayCoach';

export interface WaistLogEntry {
  id: string;
  date: string;
  waistIn: number;
  habits: {
    nutrition: boolean;
    hydration: boolean;
    sodium: boolean;
    cardio: boolean;
  };
}

interface WaistTrackerProps {
  unit: UnitSystem;
  heightIn: number;
  currentWaistIn: number;
  maxAllowableWaistIn: number;
  targetWaistIn: number;
  targetDate: string;
  daysRemaining: number;
  sodiumCeilingMg: number;
  isPro: boolean;
  onUnlock: () => void;
  onEnableDemo: () => void;
}

const STORAGE_KEY = 'passtape_tracker_v1';

const HABIT_LABELS: Array<{ key: keyof WaistLogEntry['habits']; label: string }> = [
  { key: 'nutrition', label: 'Calorie / Protein Target' },
  { key: 'hydration', label: 'Hydration Steady-State' },
  { key: 'sodium', label: 'Sodium Ceiling (≤2,300 mg)' },
  { key: 'cardio', label: 'Zone-2 Cardio / Steps' },
];

export function WaistTracker({
  unit,
  heightIn,
  currentWaistIn,
  maxAllowableWaistIn,
  targetWaistIn,
  targetDate,
  daysRemaining,
  sodiumCeilingMg,
  isPro,
  onUnlock,
  onEnableDemo,
}: WaistTrackerProps) {
  const [logs, setLogs] = useState<WaistLogEntry[]>(() =>
    getStoredJson<WaistLogEntry[]>(STORAGE_KEY, []),
  );
  const [foodLogs, setFoodLogs] = useState<LoggedFoodEntry[]>(() =>
    getStoredJson<LoggedFoodEntry[]>(FOOD_LOGS_STORAGE_KEY, []),
  );
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [waistInput, setWaistInput] = useState<string>(() =>
    unit === 'metric' ? inToCm(currentWaistIn).toFixed(1) : currentWaistIn.toFixed(1),
  );
  const [habits, setHabits] = useState<WaistLogEntry['habits']>({
    nutrition: true,
    hydration: true,
    sodium: true,
    cardio: false,
  });
  const [copiedReport, setCopiedReport] = useState(false);

  useEffect(() => {
    void hydrateNativeJson<WaistLogEntry[]>(STORAGE_KEY).then((nativeLogs) => {
      if (nativeLogs) setLogs(nativeLogs);
    });
    void hydrateNativeJson<LoggedFoodEntry[]>(FOOD_LOGS_STORAGE_KEY).then((nativeFood) => {
      if (nativeFood) setFoodLogs(nativeFood);
    });
  }, []);

  useEffect(() => {
    setWaistInput(
      unit === 'metric' ? inToCm(currentWaistIn).toFixed(1) : currentWaistIn.toFixed(1),
    );
  }, [unit, currentWaistIn]);

  const sortedLogs = [...logs].sort((a, b) => a.date.localeCompare(b.date));

  const persistLogs = (next: WaistLogEntry[]) => {
    setLogs(next);
    saveStoredJson(STORAGE_KEY, next);
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(waistInput);
    if (!Number.isFinite(numeric) || numeric <= 0) return;
    const waistIn = unit === 'metric' ? +cmToIn(numeric).toFixed(2) : +numeric.toFixed(2);
    const entry: WaistLogEntry = {
      id: `${date}-${Date.now()}`,
      date,
      waistIn,
      habits: { ...habits },
    };
    const filtered = logs.filter((item) => item.date !== date);
    persistLogs([...filtered, entry]);
  };

  const handleDelete = (id: string) => {
    persistLogs(logs.filter((item) => item.id !== id));
  };

  // Readiness Report Card calculations (last 7 entries / days)
  const recentSeven = sortedLogs.slice(-7);
  const latestWaistIn =
    recentSeven.length > 0 ? recentSeven[recentSeven.length - 1].waistIn : currentWaistIn;
  const earliestRecent = recentSeven.length > 1 ? recentSeven[0] : null;
  const waistDeltaIn = earliestRecent
    ? +(latestWaistIn - earliestRecent.waistIn).toFixed(2)
    : null;

  const totalHabitChecks = recentSeven.length * 4;
  const completedHabitChecks = recentSeven.reduce(
    (sum, item) => sum + Object.values(item.habits).filter(Boolean).length,
    0,
  );
  const habitAdherencePct =
    totalHabitChecks > 0 ? Math.round((completedHabitChecks / totalHabitChecks) * 100) : null;

  const sodiumByDate = foodLogs.reduce<Record<string, number>>((acc, item) => {
    acc[item.date] = (acc[item.date] ?? 0) + item.sodiumMg;
    return acc;
  }, {});
  const loggedFoodDays = Object.keys(sodiumByDate).slice(-7);
  const sodiumCompliantDays = loggedFoodDays.filter(
    (d) => sodiumByDate[d] <= sodiumCeilingMg,
  ).length;

  let weeklyTrendInWk = 0;
  if (earliestRecent && recentSeven.length >= 2) {
    const startMs = new Date(earliestRecent.date).getTime();
    const endMs = new Date(recentSeven[recentSeven.length - 1].date).getTime();
    const spanWeeks = Math.max(1 / 7, (endMs - startMs) / (7 * 86_400_000));
    weeklyTrendInWk = (latestWaistIn - earliestRecent.waistIn) / spanWeeks;
  }
  const projectedDdayWaistIn =
    waistDeltaIn !== null && weeklyTrendInWk < 0
      ? Math.max(+(heightIn * 0.38).toFixed(1), +(latestWaistIn + weeklyTrendInWk * (daysRemaining / 7)).toFixed(2))
      : latestWaistIn;
  const projectedDdayWhtr = projectedDdayWaistIn / Math.max(48, heightIn);

  const handleCopyMarkdownReport = async () => {
    const lines = [
      `# PassTape Weekly Readiness Report (${new Date().toISOString().slice(0, 10)})`,
      `- Target Date: ${targetDate} (D-${daysRemaining})`,
      `- Latest Navel Waist: ${formatWaist(latestWaistIn, unit)} (Pass Line: ${formatWaist(maxAllowableWaistIn, unit)})`,
      `- 7-Check Waist Trend: ${waistDeltaIn === null ? 'Need >= 2 checks' : `${waistDeltaIn > 0 ? '+' : ''}${formatWaist(waistDeltaIn, unit)}`}`,
      `- Habit Adherence: ${habitAdherencePct === null ? 'No logs yet' : `${habitAdherencePct}%`}`,
      `- Sodium Compliance: ${loggedFoodDays.length === 0 ? 'No food logs yet' : `${sodiumCompliantDays}/${loggedFoodDays.length} logged days <= ${sodiumCeilingMg} mg`}`,
      `- Projected D-Day WHtR: ${projectedDdayWhtr.toFixed(3)} (${projectedDdayWhtr < 0.55 ? 'PASS' : 'FLAGGED'})`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedReport(true);
      window.setTimeout(() => setCopiedReport(false), 2200);
    } catch {
      setCopiedReport(false);
    }
  };

  // SVG Chart Geometry
  const chartWidth = 640;
  const chartHeight = 200;
  const padL = 44;
  const padR = 20;
  const padT = 18;
  const padB = 30;
  const plotW = chartWidth - padL - padR;
  const plotH = chartHeight - padT - padB;

  const waistValues = sortedLogs.map((l) => l.waistIn);
  const allVals = [...waistValues, maxAllowableWaistIn, targetWaistIn, currentWaistIn];
  const minY = Math.floor((Math.min(...allVals) - 1) * 2) / 2;
  const maxY = Math.ceil((Math.max(...allVals) + 1) * 2) / 2;
  const yRange = Math.max(2, maxY - minY);

  const yPos = (waistIn: number) =>
    padT + ((maxY - waistIn) / yRange) * plotH;

  const passLineY = yPos(maxAllowableWaistIn);
  const targetY = yPos(targetWaistIn);

  const firstWaist = sortedLogs.length > 0 ? sortedLogs[0].waistIn : currentWaistIn;
  const firstY = yPos(firstWaist);

  const points = sortedLogs.map((entry, idx) => {
    const x =
      sortedLogs.length === 1
        ? padL + plotW * 0.15
        : padL + (idx / Math.max(1, sortedLogs.length - 1)) * (plotW * 0.78);
    return { x, y: yPos(entry.waistIn), entry };
  });

  const polylineStr = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <>
      {/* Weekly Readiness Report Card */}
      <section className="panel calculator-section" aria-labelledby="readiness-heading">
        <div className="section-header-row">
          <div>
            <h1 id="readiness-heading" className="page-title">
              Weekly Readiness Report Card
            </h1>
            <p className="lead-copy">
              Track fasted morning navel checks, 4-habit adherence, sodium compliance, and your projected D-{daysRemaining} WHtR trajectory.
            </p>
          </div>

          {isPro && (
            <div className="action-buttons no-print">
              <button
                type="button"
                className="btn-secondary btn-compact"
                onClick={handleCopyMarkdownReport}
              >
                <CopyIcon className="icon-xs" />
                {copiedReport ? 'Copied Summary' : 'Copy Markdown'}
              </button>
              <button
                type="button"
                className="btn-primary btn-compact"
                onClick={() => window.print()}
              >
                <PrinterIcon className="icon-xs" />
                Print Report
              </button>
            </div>
          )}
        </div>

        {!isPro && (
          <ProGateBanner
            title="PassTape Pro — Full 7-Day Protocol, Readiness Export & Daily Reminders"
            description="Daily waist logging stays free on your device. Unlock Pro (or preview Demo Mode) for Markdown readiness reports, all 7 de-bloat days, and repeating Android/Calendar coaching reminders."
            onUnlock={onUnlock}
            onEnableDemo={onEnableDemo}
          />
        )}

        <div className="countdown-strip tabular-nums" aria-label="Readiness report metrics">
          <div className="metric-cell">
            <span className="metric-label">7-Check Waist Delta</span>
            <strong className="metric-val">
              {waistDeltaIn === null
                ? '—'
                : `${waistDeltaIn > 0 ? '+' : ''}${formatWaist(waistDeltaIn, unit)}`}
            </strong>
            <span className="metric-hint">
              {recentSeven.length < 2 ? 'Log >=2 checks' : `Across ${recentSeven.length} checks`}
            </span>
          </div>
          <div className="metric-cell">
            <span className="metric-label">Habit Adherence</span>
            <strong className="metric-val">
              {habitAdherencePct === null ? '—' : `${habitAdherencePct}%`}
            </strong>
            <span className="metric-hint">4 daily readiness habits</span>
          </div>
          <div className="metric-cell">
            <span className="metric-label">Sodium Compliance</span>
            <strong className="metric-val">
              {loggedFoodDays.length === 0 ? '—' : `${sodiumCompliantDays}/${loggedFoodDays.length}d`}
            </strong>
            <span className="metric-hint">≤ {sodiumCeilingMg.toLocaleString()} mg/day</span>
          </div>
          <div className="metric-cell">
            <span className="metric-label">Projected D-Day WHtR</span>
            <strong className={`metric-val ${projectedDdayWhtr < 0.55 ? 'text-pass' : 'text-warn'}`}>
              {projectedDdayWhtr.toFixed(3)}
            </strong>
            <span className="metric-hint">
              {projectedDdayWhtr < 0.55 ? 'Clears 0.55 line' : 'Needs cut pace'}
            </span>
          </div>
        </div>
      </section>

      {/* Waist & Habit Tracker */}
      <section id="tracker" className="panel tracker-section" aria-labelledby="tracker-heading">
        <div className="section-header-row">
          <div>
            <h2 id="tracker-heading" className="section-title">
              Daily Navel Waist &amp; Habit Tracker
            </h2>
            <p className="section-sub">
              Saved locally on your device. Log fasted morning navel measurements to track adherence against the &lt;0.55 pass line.
            </p>
          </div>
        </div>

        <div className="tracker-grid">
          <form className="tracker-form" onSubmit={handleAddEntry}>
            <div className="form-grid compact-grid">
              <div className="field">
                <label htmlFor="log-date">Morning Check Date</label>
                <input
                  id="log-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="log-waist">
                  Fasted Waist ({unit === 'metric' ? 'cm' : 'in'})
                </label>
                <input
                  id="log-waist"
                  type="number"
                  step="0.1"
                  min={unit === 'metric' ? 45 : 18}
                  max={unit === 'metric' ? 165 : 65}
                  value={waistInput}
                  onChange={(e) => setWaistInput(e.target.value)}
                  required
                />
              </div>
            </div>

            <fieldset className="habits-fieldset">
              <legend>Daily Adherence Checklist</legend>
              <div className="habits-grid">
                {HABIT_LABELS.map((h) => (
                  <label key={h.key} className="check-row">
                    <input
                      type="checkbox"
                      checked={habits[h.key]}
                      onChange={(e) =>
                        setHabits((prev) => ({ ...prev, [h.key]: e.target.checked }))
                      }
                    />
                    <span>{h.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <button type="submit" className="btn-primary full-width">
              <PlusIcon className="icon-xs" />
              Save Morning Check
            </button>
          </form>

          <div className="tracker-chart-wrap">
            <div className="chart-header tabular-nums">
              <span>Trajectory vs. 0.55 Pass Line ({formatWaist(maxAllowableWaistIn, unit)})</span>
              <span className="muted-sm">D-Day Target: {targetDate}</span>
            </div>

            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="waist-svg"
              role="img"
              aria-label="Daily waist trajectory chart against 0.55 pass line"
            >
              <line
                x1={padL}
                y1={padT}
                x2={padL}
                y2={chartHeight - padB}
                stroke="#d8d6ce"
                strokeWidth="1"
              />
              <line
                x1={padL}
                y1={chartHeight - padB}
                x2={chartWidth - padR}
                y2={chartHeight - padB}
                stroke="#d8d6ce"
                strokeWidth="1"
              />

              <text x={padL - 8} y={padT + 4} textAnchor="end" className="svg-label">
                {unit === 'metric' ? inToCm(maxY).toFixed(0) : maxY.toFixed(1)}
              </text>
              <text x={padL - 8} y={chartHeight - padB} textAnchor="end" className="svg-label">
                {unit === 'metric' ? inToCm(minY).toFixed(0) : minY.toFixed(1)}
              </text>

              <line
                x1={padL}
                y1={passLineY}
                x2={chartWidth - padR}
                y2={passLineY}
                stroke="#15803d"
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
              <text
                x={padL + 6}
                y={
                  firstY <= passLineY
                    ? Math.min(chartHeight - padB - 6, passLineY + 13)
                    : Math.max(padT + 10, passLineY - 6)
                }
                textAnchor="start"
                className="svg-pass-label"
              >
                Pass Line ({formatWaist(maxAllowableWaistIn, unit)})
              </text>

              <line
                x1={points.length > 0 ? points[0].x : padL}
                y1={firstY}
                x2={chartWidth - padR}
                y2={targetY}
                stroke="#8b6f2b"
                strokeWidth="1.5"
                strokeDasharray="3 4"
              />
              <circle cx={chartWidth - padR} cy={targetY} r="3.5" fill="#8b6f2b" />

              {points.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#161b18"
                  strokeWidth="2.25"
                  points={polylineStr}
                />
              )}
              {points.map((p) => (
                <g key={p.entry.id}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="4.5"
                    fill={p.entry.waistIn <= maxAllowableWaistIn ? '#15803d' : '#b45309'}
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <text x={p.x} y={chartHeight - 10} textAnchor="middle" className="svg-label">
                    {p.entry.date.slice(5)}
                  </text>
                </g>
              ))}
            </svg>

            {sortedLogs.length === 0 ? (
              <p className="empty-state">
                No morning checks saved yet. Enter today&apos;s fasted navel measurement on the left to start tracking against your {formatWaist(maxAllowableWaistIn, unit)} pass line.
              </p>
            ) : (
              <div className="log-table-wrap">
                <table className="log-table tabular-nums">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Navel Waist</th>
                      <th>Adherence</th>
                      <th aria-label="Remove entry" />
                    </tr>
                  </thead>
                  <tbody>
                    {[...sortedLogs].reverse().map((entry) => {
                      const score = Object.values(entry.habits).filter(Boolean).length;
                      const underPass = entry.waistIn <= maxAllowableWaistIn;
                      return (
                        <tr key={entry.id}>
                          <td>{entry.date}</td>
                          <td className={underPass ? 'text-pass' : ''}>
                            {formatWaist(entry.waistIn, unit)}
                          </td>
                          <td>{score} / 4 habits</td>
                          <td className="align-right">
                            <button
                              type="button"
                              className="icon-btn"
                              aria-label={`Delete ${entry.date} entry`}
                              onClick={() => handleDelete(entry.id)}
                            >
                              <TrashIcon className="icon-xs" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
