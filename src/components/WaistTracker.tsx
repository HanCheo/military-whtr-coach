import { useEffect, useState } from 'react';
import {
  type UnitSystem,
  cmToIn,
  formatWaist,
  inToCm,
} from '../lib/whtr';
import { PlusIcon, TrashIcon } from './Icons';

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
  currentWaistIn: number;
  maxAllowableWaistIn: number;
  targetWaistIn: number;
  targetDate: string;
}

const STORAGE_KEY = 'passtape_tracker_v1';

const HABIT_LABELS: Array<{ key: keyof WaistLogEntry['habits']; label: string }> = [
  { key: 'nutrition', label: 'Calorie / Protein Target' },
  { key: 'hydration', label: 'Hydration Steady-State' },
  { key: 'sodium', label: 'Sodium Ceiling (≤2,300 mg)' },
  { key: 'cardio', label: 'Zone-2 Cardio / Steps' },
];

function loadLogs(): WaistLogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function WaistTracker({
  unit,
  currentWaistIn,
  maxAllowableWaistIn,
  targetWaistIn,
  targetDate,
}: WaistTrackerProps) {
  const [logs, setLogs] = useState<WaistLogEntry[]>(loadLogs);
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

  useEffect(() => {
    setWaistInput(
      unit === 'metric' ? inToCm(currentWaistIn).toFixed(1) : currentWaistIn.toFixed(1),
    );
  }, [unit, currentWaistIn]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [logs]);

  const sortedLogs = [...logs].sort((a, b) => a.date.localeCompare(b.date));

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
    setLogs((prev) => {
      const filtered = prev.filter((item) => item.date !== date);
      return [...filtered, entry];
    });
  };

  const handleDelete = (id: string) => {
    setLogs((prev) => prev.filter((item) => item.id !== id));
  };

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
                Fasted Navel Waist ({unit === 'metric' ? 'cm' : 'in'})
              </label>
              <div className="input-with-unit">
                <input
                  id="log-waist"
                  type="number"
                  step={0.1}
                  min={unit === 'metric' ? 50 : 20}
                  max={unit === 'metric' ? 160 : 62}
                  value={waistInput}
                  onChange={(e) => setWaistInput(e.target.value)}
                  required
                />
                <span>{unit === 'metric' ? 'cm' : 'in'}</span>
              </div>
            </div>
          </div>

          <fieldset className="habits-fieldset">
            <legend>Daily Adherence Check-Off</legend>
            <div className="habits-grid">
              {HABIT_LABELS.map(({ key, label }) => (
                <label key={key} className="check-row">
                  <input
                    type="checkbox"
                    checked={habits[key]}
                    onChange={(e) =>
                      setHabits((prev) => ({ ...prev, [key]: e.target.checked }))
                    }
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <button type="submit" className="btn-primary full-width">
            <PlusIcon className="icon-xs" />
            Save Morning Entry
          </button>
        </form>

        <div className="tracker-chart-wrap">
          <div className="chart-header tabular-nums">
            <span>Trajectory vs. Pass Line ({formatWaist(maxAllowableWaistIn, unit)})</span>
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

            {/* Y-axis min / max labels */}
            <text x={padL - 8} y={padT + 4} textAnchor="end" className="svg-label">
              {unit === 'metric' ? inToCm(maxY).toFixed(0) : maxY.toFixed(1)}
            </text>
            <text x={padL - 8} y={chartHeight - padB} textAnchor="end" className="svg-label">
              {unit === 'metric' ? inToCm(minY).toFixed(0) : minY.toFixed(1)}
            </text>

            {/* Pass line (<0.55 max waist) */}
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
              x={chartWidth - padR}
              y={Math.max(padT + 10, passLineY - 5)}
              textAnchor="end"
              className="svg-pass-label"
            >
              Pass Line ({formatWaist(maxAllowableWaistIn, unit)})
            </text>

            {/* Planned D-Day Trajectory */}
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

            {/* Logged Waist Line */}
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
  );
}
