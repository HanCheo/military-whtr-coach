import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { getStoredJson, hydrateNativeJson, saveStoredJson } from './kv';

export type ReminderSlotId = 'morning_waist' | 'midday_hydration' | 'evening_checkin';

export interface ReminderSlotConfig {
  id: ReminderSlotId;
  nativeId: number;
  title: string;
  body: string;
  hour: number;
  minute: number;
  enabled: boolean;
}

export type ReminderSettings = Record<ReminderSlotId, ReminderSlotConfig>;

const REMINDERS_KEY = 'passtape_reminders_v1';

export const DEFAULT_REMINDERS: ReminderSettings = {
  morning_waist: {
    id: 'morning_waist',
    nativeId: 101,
    title: 'PassTape Morning Navel Waist Check',
    body: 'Measure fasted navel waist on a normal exhale before food or water.',
    hour: 6,
    minute: 0,
    enabled: true,
  },
  midday_hydration: {
    id: 'midday_hydration',
    nativeId: 102,
    title: 'PassTape Midday Hydration & Sodium Check',
    body: 'Drink 16 oz water and verify DFAC/PX sodium stays under your ceiling.',
    hour: 12,
    minute: 30,
    enabled: true,
  },
  evening_checkin: {
    id: 'evening_checkin',
    nativeId: 103,
    title: 'PassTape Evening Check-In',
    body: 'Log dinner, confirm daily sodium <= 2,300 mg, and lock tomorrow habits.',
    hour: 19,
    minute: 0,
    enabled: false,
  },
};

export function loadReminderSettings(): ReminderSettings {
  const stored = getStoredJson<Partial<ReminderSettings>>(REMINDERS_KEY, {});
  return {
    morning_waist: { ...DEFAULT_REMINDERS.morning_waist, ...stored.morning_waist },
    midday_hydration: { ...DEFAULT_REMINDERS.midday_hydration, ...stored.midday_hydration },
    evening_checkin: { ...DEFAULT_REMINDERS.evening_checkin, ...stored.evening_checkin },
  };
}

export async function syncRemindersFromNative(): Promise<ReminderSettings | null> {
  const raw = await hydrateNativeJson<Partial<ReminderSettings>>(REMINDERS_KEY);
  if (!raw) return null;
  return {
    morning_waist: { ...DEFAULT_REMINDERS.morning_waist, ...raw.morning_waist },
    midday_hydration: { ...DEFAULT_REMINDERS.midday_hydration, ...raw.midday_hydration },
    evening_checkin: { ...DEFAULT_REMINDERS.evening_checkin, ...raw.evening_checkin },
  };
}

export function saveReminderSettings(settings: ReminderSettings): void {
  saveStoredJson(REMINDERS_KEY, settings);
}

export async function applyReminderSchedule(
  settings: ReminderSettings,
): Promise<{ ok: boolean; mode: 'android' | 'web'; message: string }> {
  saveReminderSettings(settings);
  const activeSlots = Object.values(settings).filter((s) => s.enabled);

  if (Capacitor.isNativePlatform()) {
    try {
      const perm = await LocalNotifications.checkPermissions();
      if (perm.display !== 'granted') {
        const req = await LocalNotifications.requestPermissions();
        if (req.display !== 'granted') {
          return {
            ok: false,
            mode: 'android',
            message: 'Android notification permission denied. Enable notifications in System Settings.',
          };
        }
      }

      // Cancel existing PassTape reminders before re-scheduling active slots
      await LocalNotifications.cancel({
        notifications: Object.values(DEFAULT_REMINDERS).map((s) => ({ id: s.nativeId })),
      });

      if (activeSlots.length > 0) {
        await LocalNotifications.schedule({
          notifications: activeSlots.map((slot) => ({
            id: slot.nativeId,
            title: slot.title,
            body: slot.body,
            schedule: {
              on: { hour: slot.hour, minute: slot.minute },
              repeats: true,
              allowWhileIdle: false,
            },
          })),
        });
      }

      return {
        ok: true,
        mode: 'android',
        message:
          activeSlots.length > 0
            ? `Scheduled ${activeSlots.length} daily Android notification(s).`
            : 'All daily Android reminders paused.',
      };
    } catch (err) {
      return {
        ok: false,
        mode: 'android',
        message: err instanceof Error ? err.message : 'Failed to schedule Android notifications.',
      };
    }
  }

  // Web Notification API path
  if (typeof Notification === 'undefined') {
    return {
      ok: true,
      mode: 'web',
      message: 'Preferences saved. Use Download .ICS below for daily phone/calendar alerts.',
    };
  }

  if (activeSlots.length > 0 && Notification.permission === 'default') {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') {
      return {
        ok: false,
        mode: 'web',
        message: 'Browser notifications blocked — use Download .ICS Calendar Reminders instead.',
      };
    }
  }

  return {
    ok: true,
    mode: 'web',
    message:
      activeSlots.length > 0
        ? `${activeSlots.length} reminder time(s) saved. Download .ICS for reliable background mobile alerts.`
        : 'All reminders paused.',
  };
}

export function triggerWebTestNotification(slot: ReminderSlotConfig): boolean {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
    return false;
  }
  new Notification(slot.title, { body: slot.body });
  return true;
}

export function generateRemindersIcs(settings: ReminderSettings): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const dateStamp = `${y}${m}${d}`;
  const dtStamp = `${dateStamp}T000000Z`;

  const enabled = Object.values(settings).filter((s) => s.enabled);
  const events = enabled.map((slot) => {
    const startTime = `${dateStamp}T${String(slot.hour).padStart(2, '0')}${String(slot.minute).padStart(2, '0')}00`;
    const endMinute = (slot.minute + 10) % 60;
    const endHour = slot.hour + Math.floor((slot.minute + 10) / 60);
    const endTime = `${dateStamp}T${String(endHour).padStart(2, '0')}${String(endMinute).padStart(2, '0')}00`;
    return [
      'BEGIN:VEVENT',
      `UID:passtape-${slot.id}@passtape.app`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART:${startTime}`,
      `DTEND:${endTime}`,
      'RRULE:FREQ=DAILY',
      `SUMMARY:${slot.title}`,
      `DESCRIPTION:${slot.body}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT0M',
      'ACTION:DISPLAY',
      `DESCRIPTION:${slot.title}`,
      'END:VALARM',
      'END:VEVENT',
    ].join('\r\n');
  });

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PassTape//Daily WHtR Coaching Reminders//EN',
    'CALSCALE:GREGORIAN',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadRemindersIcs(settings: ReminderSettings): boolean {
  const enabled = Object.values(settings).filter((s) => s.enabled);
  if (enabled.length === 0) return false;
  const ics = generateRemindersIcs(settings);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'passtape-reminders.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return true;
}
