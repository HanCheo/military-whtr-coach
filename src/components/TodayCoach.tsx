import { useEffect, useState } from 'react';
import {
  type LoggedFoodEntry,
  QUICK_ADD_CHIPS,
  parseFoodWithOptionalAi,
} from '../lib/foodParser';
import { getStoredJson, hydrateNativeJson, saveStoredJson } from '../lib/kv';
import {
  DINING_MODE_LABELS,
  type DiningMode,
  type MealSlot,
  buildGroceryList,
  formatGroceryListText,
  generateDailyMealPlan,
} from '../lib/meals';
import type { DailyProtocolTargets } from '../lib/protocol';
import {
  AlertTriangleIcon,
  CopyIcon,
  LockIcon,
  PlusIcon,
  PrinterIcon,
  RefreshIcon,
  TrashIcon,
} from './Icons';
import { ProGateBanner } from './ProGateBanner';

export const FOOD_LOGS_STORAGE_KEY = 'passtape_food_logs_v1';
const DINING_MODE_STORAGE_KEY = 'passtape_dining_mode_v1';
const MEAL_OFFSETS_STORAGE_KEY = 'passtape_meal_offsets_v1';

interface TodayCoachProps {
  targets: DailyProtocolTargets;
  isPro: boolean;
  onUnlock: () => void;
  onEnableDemo: () => void;
}

const SLOTS: Array<{ id: MealSlot; label: string }> = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snack', label: 'Snack' },
];

const MODE_ORDER: DiningMode[] = ['dfac', 'px', 'home'];

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function TodayCoach({
  targets,
  isPro,
  onUnlock,
  onEnableDemo,
}: TodayCoachProps) {
  const today = todayIsoDate();
  const [diningMode, setDiningMode] = useState<DiningMode>(() =>
    getStoredJson<DiningMode>(DINING_MODE_STORAGE_KEY, 'dfac'),
  );
  const [slotOffsets, setSlotOffsets] = useState<Partial<Record<MealSlot, number>>>(() =>
    getStoredJson<Partial<Record<MealSlot, number>>>(MEAL_OFFSETS_STORAGE_KEY, {}),
  );
  const [foodLogs, setFoodLogs] = useState<LoggedFoodEntry[]>(() =>
    getStoredJson<LoggedFoodEntry[]>(FOOD_LOGS_STORAGE_KEY, []),
  );
  const [foodInput, setFoodInput] = useState('');
  const [parsing, setParsing] = useState(false);
  const [copiedList, setCopiedList] = useState(false);
  const [showGrocery, setShowGrocery] = useState(false);

  useEffect(() => {
    void hydrateNativeJson<LoggedFoodEntry[]>(FOOD_LOGS_STORAGE_KEY).then((nativeLogs) => {
      if (nativeLogs) setFoodLogs(nativeLogs);
    });
  }, []);

  const plan = generateDailyMealPlan(diningMode, targets, slotOffsets);
  const groceryItems = buildGroceryList(plan);
  const todaysEntries = foodLogs.filter((entry) => entry.date === today);

  const consumed = todaysEntries.reduce(
    (acc, entry) => ({
      calories: acc.calories + entry.calories,
      proteinG: acc.proteinG + entry.proteinG,
      sodiumMg: acc.sodiumMg + entry.sodiumMg,
      waterOz: acc.waterOz + entry.waterOz,
    }),
    { calories: 0, proteinG: 0, sodiumMg: 0, waterOz: 0 },
  );

  const updateDiningMode = (mode: DiningMode) => {
    setDiningMode(mode);
    saveStoredJson(DINING_MODE_STORAGE_KEY, mode);
  };

  const handleSwapMeal = (slot: MealSlot) => {
    if (!isPro) return;
    setSlotOffsets((prev) => {
      const next = { ...prev, [slot]: (prev[slot] ?? 0) + 1 };
      saveStoredJson(MEAL_OFFSETS_STORAGE_KEY, next);
      return next;
    });
  };

  const appendEntries = (entries: LoggedFoodEntry[]) => {
    setFoodLogs((prev) => {
      const next = [...entries, ...prev].slice(0, 250);
      saveStoredJson(FOOD_LOGS_STORAGE_KEY, next);
      return next;
    });
  };

  const handleLogMealOption = (slot: MealSlot) => {
    if (!isPro) return;
    const meal = plan.meals[slot];
    const entry: LoggedFoodEntry = {
      id: `${today}-${Date.now()}-${slot}`,
      date: today,
      label: meal.name,
      quantityText: meal.portion,
      calories: meal.calories,
      proteinG: meal.proteinG,
      carbsG: meal.carbsG,
      fatG: meal.fatG,
      sodiumMg: meal.sodiumMg,
      waterOz: 0,
      highSodiumAlert: meal.sodiumMg >= 650,
      createdAt: new Date().toISOString(),
    };
    appendEntries([entry]);
  };

  const handleFoodSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPro || !foodInput.trim() || parsing) return;
    setParsing(true);
    const items = await parseFoodWithOptionalAi(foodInput.trim(), today);
    appendEntries(items);
    setFoodInput('');
    setParsing(false);
  };

  const handleQuickChip = async (parseText: string) => {
    if (!isPro || parsing) return;
    const items = await parseFoodWithOptionalAi(parseText, today);
    appendEntries(items);
  };

  const handleDeleteEntry = (id: string) => {
    setFoodLogs((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveStoredJson(FOOD_LOGS_STORAGE_KEY, next);
      return next;
    });
  };

  const handleCopyGroceryList = async () => {
    try {
      await navigator.clipboard.writeText(formatGroceryListText(plan));
      setCopiedList(true);
      window.setTimeout(() => setCopiedList(false), 2200);
    } catch {
      setCopiedList(false);
    }
  };

  const budgetMetrics = [
    {
      label: 'Calories',
      current: consumed.calories,
      target: targets.dailyCalories,
      unit: 'kcal',
      overWarn: consumed.calories > targets.dailyCalories + 150,
    },
    {
      label: 'Protein',
      current: consumed.proteinG,
      target: targets.proteinG,
      unit: 'g',
      overWarn: false,
    },
    {
      label: 'Sodium Ceiling',
      current: consumed.sodiumMg,
      target: targets.sodiumCeilingMg,
      unit: 'mg',
      overWarn: consumed.sodiumMg > targets.sodiumCeilingMg,
    },
    {
      label: 'Hydration',
      current: consumed.waterOz,
      target: targets.hydrationOz,
      unit: 'oz',
      overWarn: false,
    },
  ];

  return (
    <div className="today-tab-stack">
      <section className="panel today-header-section" aria-labelledby="today-heading">
        <div className="section-header-row">
          <div>
            <h1 id="today-heading" className="page-title">
              Today&apos;s Cut &amp; Meal Coach
            </h1>
            <p className="lead-copy">
              Hit {targets.dailyCalories.toLocaleString()} kcal, {targets.proteinG}g protein, {targets.hydrationOz} oz water, and stay under {targets.sodiumCeilingMg.toLocaleString()} mg sodium across DFAC, PX, or home prep.
            </p>
          </div>

          {isPro && (
            <div className="action-buttons no-print">
              <button
                type="button"
                className="btn-secondary btn-compact"
                onClick={() => setShowGrocery((prev) => !prev)}
              >
                {showGrocery ? 'Hide Grocery List' : 'PX Grocery List'}
              </button>
              <button
                type="button"
                className="btn-secondary btn-compact"
                onClick={handleCopyGroceryList}
              >
                <CopyIcon className="icon-xs" />
                {copiedList ? 'Copied List' : 'Copy Grocery List'}
              </button>
              <button
                type="button"
                className="btn-primary btn-compact"
                onClick={() => window.print()}
              >
                <PrinterIcon className="icon-xs" />
                Print Plan
              </button>
            </div>
          )}
        </div>

        {!isPro && (
          <ProGateBanner
            title="PassTape Pro — Daily DFAC / PX Meal Swaps & Food Logger"
            description="Preview Day-1 Breakfast and live daily macro targets below. Unlock Pro (or enable Preview Pro Mode) for all 4 meal slots, 1-tap swaps, grocery lists, and natural-language sodium & hydration logging."
            onUnlock={onUnlock}
            onEnableDemo={onEnableDemo}
          />
        )}

        {/* 4 Daily Budget Progress Bars */}
        <div className="budget-grid tabular-nums" aria-label="Daily nutrition and hydration budgets">
          {budgetMetrics.map((m) => {
            const pct = Math.min(100, Math.round((m.current / Math.max(1, m.target)) * 100));
            return (
              <div key={m.label} className={`budget-item ${m.overWarn ? 'is-over' : ''}`}>
                <div className="budget-head">
                  <span className="budget-label">{m.label}</span>
                  <strong className={`budget-val ${m.overWarn ? 'text-warn' : ''}`}>
                    {m.current.toLocaleString()} / {m.target.toLocaleString()} {m.unit}
                  </strong>
                </div>
                <div className="budget-track" aria-hidden="true">
                  <div
                    className={`budget-fill ${m.overWarn ? 'is-warn' : ''}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dining Mode & Daily Meal Plan */}
      <section className="panel meal-plan-section" aria-labelledby="meal-plan-heading">
        <div className="section-header-row">
          <div>
            <h2 id="meal-plan-heading" className="section-title">
              Daily Meal Plan ({DINING_MODE_LABELS[diningMode].short})
            </h2>
            <p className="section-sub">
              {DINING_MODE_LABELS[diningMode].desc} Plan total: {plan.totals.calories.toLocaleString()} kcal · {plan.totals.proteinG}g protein · {plan.totals.sodiumMg.toLocaleString()} mg Na.
            </p>
          </div>
        </div>

        <div className="mode-tabs no-print" role="tablist" aria-label="Dining mode">
          {MODE_ORDER.map((mode) => {
            const active = diningMode === mode;
            const lockedMode = !isPro && mode !== 'dfac';
            return (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={active}
                disabled={lockedMode}
                className={`mode-tab ${active ? 'is-active' : ''}`}
                onClick={() => updateDiningMode(mode)}
              >
                <span>{DINING_MODE_LABELS[mode].label}</span>
                {lockedMode && <LockIcon className="icon-xs" />}
              </button>
            );
          })}
        </div>

        {showGrocery && isPro && (
          <div className="grocery-panel">
            <h3 className="subsection-title">PX / Commissary Shopping Checklist</h3>
            <ul className="grocery-list">
              {groceryItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="meal-list">
          {SLOTS.map(({ id, label }) => {
            const meal = plan.meals[id];
            const unlockedSlot = isPro || id === 'breakfast';
            if (!unlockedSlot) {
              return (
                <article key={id} className="meal-row is-locked">
                  <div className="meal-row-main">
                    <span className="meal-slot-tag">{label}</span>
                    <div>
                      <strong className="meal-title">
                        {DINING_MODE_LABELS[diningMode].short} {label} Plan (Pro)
                      </strong>
                      <p className="muted-sm">
                        Targets ~{Math.round(targets.dailyCalories * (id === 'snack' ? 0.12 : 0.31))} kcal high-protein swap with low-sodium lining picks.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-secondary btn-compact no-print"
                    onClick={onUnlock}
                  >
                    <LockIcon className="icon-xs" />
                    Unlock Slot
                  </button>
                </article>
              );
            }

            return (
              <article key={id} className="meal-row">
                <div className="meal-row-content">
                  <div className="meal-row-top">
                    <span className="meal-slot-tag">{label}</span>
                    {!isPro && id === 'breakfast' && (
                      <span className="preview-pill">Free Day-1 Preview</span>
                    )}
                    <span className="meal-macros tabular-nums">
                      {meal.calories} kcal · {meal.proteinG}g P · {meal.carbsG}g C · {meal.fatG}g F · {meal.sodiumMg} mg Na
                    </span>
                  </div>
                  <h3 className="meal-title">{meal.name}</h3>
                  <p className="muted-sm">{meal.portion}</p>
                  {meal.tip && <p className="meal-tip">{meal.tip}</p>}
                </div>

                {isPro && (
                  <div className="meal-row-actions no-print">
                    <button
                      type="button"
                      className="btn-secondary btn-compact"
                      onClick={() => handleSwapMeal(id)}
                    >
                      <RefreshIcon className="icon-xs" />
                      Swap
                    </button>
                    <button
                      type="button"
                      className="btn-primary btn-compact"
                      onClick={() => handleLogMealOption(id)}
                    >
                      <PlusIcon className="icon-xs" />
                      Log Meal
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Natural-Language Food & Hydration Logger */}
      <section className="panel food-logger-section" aria-labelledby="logger-heading">
        <div className="section-header-row">
          <div>
            <h2 id="logger-heading" className="section-title">
              Food, Sodium &amp; Hydration Log ({today})
            </h2>
            <p className="section-sub">
              Type natural phrases (&quot;2 grilled chicken breasts, 1 cup rice, 16oz water&quot;) or tap quick-add chips. High-sodium items (≥650 mg Na) flag automatically.
            </p>
          </div>
          {!isPro && (
            <button type="button" className="btn-secondary btn-compact no-print" onClick={onUnlock}>
              <LockIcon className="icon-xs" />
              Pro Logger
            </button>
          )}
        </div>

        <form className="food-log-form no-print" onSubmit={handleFoodSubmit}>
          <label htmlFor="food-nl-input" className="sr-only">
            Log meal or drink
          </label>
          <input
            id="food-nl-input"
            type="text"
            disabled={!isPro || parsing}
            value={foodInput}
            onChange={(e) => setFoodInput(e.target.value)}
            placeholder={
              isPro
                ? 'e.g. 2 grilled chicken breasts, 1 cup jasmine rice, 16oz water'
                : 'Unlock PassTape Pro or Preview Pro Mode to log meals & sodium...'
            }
          />
          <button
            type="submit"
            className="btn-primary"
            disabled={!isPro || parsing || !foodInput.trim()}
          >
            <PlusIcon className="icon-xs" />
            {parsing ? 'Logging...' : 'Log Food'}
          </button>
        </form>

        <div className="quick-chips no-print" role="group" aria-label="Quick add common military foods">
          {QUICK_ADD_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              disabled={!isPro || parsing}
              className={`chip-btn ${chip.tone === 'warn' ? 'is-warn' : ''}`}
              onClick={() => handleQuickChip(chip.parseText)}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {consumed.sodiumMg > targets.sodiumCeilingMg && (
          <div className="alert-banner alert-warn" role="alert">
            <AlertTriangleIcon className="icon-sm shrink-0" />
            <div>
              <strong>Sodium Ceiling Exceeded ({consumed.sodiumMg.toLocaleString()} / {targets.sodiumCeilingMg.toLocaleString()} mg):</strong>{' '}
              High sodium pulls temporary water into abdominal tissue. Keep remaining meals plain (eggs, grilled chicken, white rice, cucumber) and maintain steady hydration ({targets.hydrationOz} oz).
            </div>
          </div>
        )}

        {todaysEntries.length === 0 ? (
          <p className="empty-state">
            {isPro
              ? 'No foods logged today yet. Tap a quick-add chip above or log any meal from your plan.'
              : 'Enable Preview Pro Mode (Demo) or unlock PassTape Pro to log daily DFAC/PX foods and track sodium ceiling adherence.'}
          </p>
        ) : (
          <div className="table-scroll">
            <table className="log-table tabular-nums">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Kcal</th>
                  <th>Protein</th>
                  <th>Sodium</th>
                  <th>Water</th>
                  <th aria-label="Remove item" />
                </tr>
              </thead>
              <tbody>
                {todaysEntries.map((entry) => (
                  <tr key={entry.id}>
                    <td>
                      <div className="food-item-cell">
                        <strong>{entry.label}</strong>
                        {entry.highSodiumAlert && (
                          <span className="na-alert-pill">High Na</span>
                        )}
                        {entry.estimated && (
                          <span className="muted-sm">Est. ({entry.quantityText})</span>
                        )}
                      </div>
                    </td>
                    <td>{entry.calories}</td>
                    <td>{entry.proteinG}g</td>
                    <td className={entry.highSodiumAlert ? 'text-warn' : ''}>
                      {entry.sodiumMg} mg
                    </td>
                    <td>{entry.waterOz > 0 ? `${entry.waterOz} oz` : '—'}</td>
                    <td className="align-right">
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Remove ${entry.label}`}
                        onClick={() => handleDeleteEntry(entry.id)}
                      >
                        <TrashIcon className="icon-xs" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
