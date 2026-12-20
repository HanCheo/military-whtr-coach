import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  type ReminderSettings,
  type ReminderSlotId,
  applyReminderSchedule,
  downloadRemindersIcs,
  loadReminderSettings,
  syncRemindersFromNative,
  triggerWebTestNotification,
} from '../lib/reminders';
import { BellIcon, DownloadIcon } from './Icons';

interface RemindersPanelProps {
  isPro: boolean;
  onUnlock: () => void;
}

const SLOT_ORDER: ReminderSlotId[] = ['morning_waist', 'midday_hydration', 'evening_checkin'];

const SLOT_LABELS: Record<ReminderSlotId, string> = {
  morning_waist: 'Morning Fasted Navel Check',
  midday_hydration: 'Midday Hydration & Sodium Check',
  evening_checkin: 'Evening Food & Habit Lock-In',
};

function formatTimeInput(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function RemindersPanel({ isPro, onUnlock }: RemindersPanelProps) {
  const [settings, setSettings] = useState<ReminderSettings>(loadReminderSettings);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void syncRemindersFromNative().then((native) => {
      if (native) setSettings(native);
    });
  }, []);

  const updateSlot = (
    id: ReminderSlotId,
    patch: Partial<{ enabled: boolean; hour: number; minute: number }>,
  ) => {
    setSettings((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }));
  };

  const handleTimeChange = (id: ReminderSlotId, val: string) => {
    const [hStr, mStr] = val.split(':');
    const hour = Math.min(23, Math.max(0, Number(hStr) || 0));
    const minute = Math.min(59, Math.max(0, Number(mStr) || 0));
    updateSlot(id, { hour, minute });
  };

  const handleSaveSchedule = async () => {
    setSaving(true);
    const res = await applyReminderSchedule(settings);
    setStatusMsg(res.message);
    setSaving(false);
  };

  const handleDownloadIcs = () => {
    const ok = downloadRemindersIcs(settings);
    setStatusMsg(
      ok
        ? 'Downloaded passtape-reminders.ics — open it to add recurring daily alerts to your phone calendar.'
        : 'Enable at least one reminder slot before exporting .ICS.',
    );
  };

  const handleTestWeb = () => {
    if (Capacitor.isNativePlatform()) {
      setStatusMsg('Use Save & Schedule Reminders to test Android notifications on device.');
      return;
    }
    const ok = triggerWebTestNotification(settings.morning_waist);
    setStatusMsg(
      ok
        ? 'Sent test browser notification.'
        : 'Allow browser notifications first or use Download .ICS Calendar Reminders.',
    );
  };

  return (
    <section className="panel reminders-section" aria-labelledby="reminders-heading">
      <div className="section-header-row">
        <div>
          <h3 id="reminders-heading" className="section-title">
            Daily Coaching Reminders
          </h3>
          <p className="section-sub">
            {Capacitor.isNativePlatform()
              ? 'Schedules repeating local Android notifications at your preferred duty times.'
              : 'Configure browser alerts or export a 1-click recurring .ICS calendar file for iOS & Android.'}
          </p>
        </div>

        {!isPro && (
          <button type="button" className="btn-secondary btn-compact no-print" onClick={onUnlock}>
            Pro Feature — Unlock
          </button>
        )}
      </div>

      <div className="reminders-list">
        {SLOT_ORDER.map((id) => {
          const slot = settings[id];
          return (
            <div key={id} className="reminder-row">
              <label className="check-row reminder-toggle">
                <input
                  type="checkbox"
                  checked={slot.enabled}
                  disabled={!isPro}
                  onChange={(e) => updateSlot(id, { enabled: e.target.checked })}
                />
                <div>
                  <strong>{SLOT_LABELS[id]}</strong>
                  <p className="muted-sm">{slot.body}</p>
                </div>
              </label>

              <div className="reminder-time-field">
                <label htmlFor={`time-${id}`} className="sr-only">
                  {SLOT_LABELS[id]} time
                </label>
                <input
                  id={`time-${id}`}
                  type="time"
                  disabled={!isPro || !slot.enabled}
                  value={formatTimeInput(slot.hour, slot.minute)}
                  onChange={(e) => handleTimeChange(id, e.target.value)}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="action-buttons no-print">
        <button
          type="button"
          className="btn-primary"
          disabled={!isPro || saving}
          onClick={handleSaveSchedule}
        >
          <BellIcon className="icon-xs" />
          {saving ? 'Scheduling...' : 'Save & Schedule Reminders'}
        </button>

        <button
          type="button"
          className="btn-secondary"
          disabled={!isPro}
          onClick={handleDownloadIcs}
        >
          <DownloadIcon className="icon-xs" />
          Download .ICS Calendar
        </button>

        {!Capacitor.isNativePlatform() && (
          <button
            type="button"
            className="btn-secondary"
            disabled={!isPro}
            onClick={handleTestWeb}
          >
            Test Alert
          </button>
        )}
      </div>

      {statusMsg && (
        <p className="muted-sm status-feedback" role="status">
          {statusMsg}
        </p>
      )}
    </section>
  );
}
