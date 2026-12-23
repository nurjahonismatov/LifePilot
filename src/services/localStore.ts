import type {
  HabitItem,
  Language,
  NotificationItem,
  PlannerEntry,
  ReminderItem,
  TaskItem,
  ThemeMode,
  UserProfile,
} from '../types';
import { getUserTimeZone } from '../utils/dateUtils';

const KEYS = {
  guestMode: 'lp_guest_mode',
  profile: 'lp_guest_profile',
  tasks: 'lp_guest_tasks',
  reminders: 'lp_guest_reminders',
  planner: 'lp_guest_planner',
  habits: 'lp_guest_habits',
  notifications: 'lp_guest_notifications',
} as const;

export function makeLocalId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function isGuestModeEnabled(): boolean {
  try {
    return localStorage.getItem(KEYS.guestMode) === 'true';
  } catch {
    return false;
  }
}

export function setGuestModeEnabled(enabled: boolean): void {
  try {
    if (enabled) localStorage.setItem(KEYS.guestMode, 'true');
    else localStorage.removeItem(KEYS.guestMode);
  } catch {
    // ignore
  }
}

export function defaultGuestProfile(lang: Language, theme: ThemeMode): UserProfile {
  return {
    ownerId: 'guest',
    displayName: 'Guest User',
    email: '',
    photoURL: '',
    language: lang,
    theme,
    notificationsEnabled: true,
    soundEnabled: true,
    soundChoice: 'chime',
    defaultReminderLead: 10,
    timeZone: getUserTimeZone(),
  };
}

export const localStore = {
  loadProfile(lang: Language, theme: ThemeMode): UserProfile {
    return readJson<UserProfile>(KEYS.profile, defaultGuestProfile(lang, theme));
  },
  saveProfile(profile: UserProfile): void {
    writeJson(KEYS.profile, profile);
  },
  loadTasks(): TaskItem[] {
    return readJson<TaskItem[]>(KEYS.tasks, []);
  },
  saveTasks(items: TaskItem[]): void {
    writeJson(KEYS.tasks, items);
  },
  loadReminders(): ReminderItem[] {
    return readJson<ReminderItem[]>(KEYS.reminders, []);
  },
  saveReminders(items: ReminderItem[]): void {
    writeJson(KEYS.reminders, items);
  },
  loadPlanner(): PlannerEntry[] {
    return readJson<PlannerEntry[]>(KEYS.planner, []);
  },
  savePlanner(items: PlannerEntry[]): void {
    writeJson(KEYS.planner, items);
  },
  loadHabits(): HabitItem[] {
    return readJson<HabitItem[]>(KEYS.habits, []);
  },
  saveHabits(items: HabitItem[]): void {
    writeJson(KEYS.habits, items);
  },
  loadNotifications(): NotificationItem[] {
    return readJson<NotificationItem[]>(KEYS.notifications, []);
  },
  saveNotifications(items: NotificationItem[]): void {
    writeJson(KEYS.notifications, items);
  },
  clearAllData(): void {
    try {
      localStorage.removeItem(KEYS.tasks);
      localStorage.removeItem(KEYS.reminders);
      localStorage.removeItem(KEYS.planner);
      localStorage.removeItem(KEYS.habits);
      localStorage.removeItem(KEYS.notifications);
    } catch {
      // ignore
    }
  },
};
