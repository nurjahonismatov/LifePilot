export type Language = 'uz' | 'ru' | 'en';
export type ThemeMode = 'light' | 'dark' | 'system';

export type AppRoute =
  | 'dashboard'
  | 'tasks'
  | 'reminders'
  | 'calendar'
  | 'planner'
  | 'habits'
  | 'statistics'
  | 'settings';

export type Priority = 'low' | 'normal' | 'high' | 'urgent';
export type Category = 'personal' | 'work' | 'education' | 'health' | 'family' | 'other';
export type RepeatOption = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';
export type ReminderStatus = 'active' | 'paused' | 'completed';
export type SoundChoice = 'chime' | 'bell' | 'pulse' | 'soft' | 'none';
export type NotificationKind = 'reminder' | 'task' | 'habit' | 'system';
export type HabitFrequency = 'daily' | 'weekly';

export interface UserProfile {
  ownerId: string;
  displayName: string;
  email: string;
  photoURL: string;
  language: Language;
  theme: ThemeMode;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  soundChoice: SoundChoice;
  defaultReminderLead: number;
  timeZone: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TaskItem {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  notes: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm or ""
  priority: Priority;
  category: Category;
  completed: boolean;
  completedAt: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ReminderItem {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // HH:mm
  scheduledIso: string;
  timeZone: string;
  repeat: RepeatOption;
  customIntervalDays: number;
  category: Category;
  soundEnabled: boolean;
  soundChoice: SoundChoice;
  status: ReminderStatus;
  notified: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PlannerEntry {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm or ""
  category: Category;
  completed: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface HabitItem {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  frequency: HabitFrequency;
  goalPerPeriod: number;
  category: Category;
  completedDates: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface NotificationItem {
  id: string;
  ownerId: string;
  title: string;
  message: string;
  kind: NotificationKind;
  relatedId: string;
  relatedRoute: AppRoute;
  read: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

// Validation limits synced with firebase-blueprint.json and firestore.rules
export const LIMITS = {
  DISPLAY_NAME_MAX: 80,
  TITLE_MAX: 160,
  HABIT_NAME_MAX: 120,
  DESC_MAX: 1000,
  PLANNER_DESC_MAX: 600,
  HABIT_DESC_MAX: 400,
  NOTES_MAX: 2000,
  NOTIF_MSG_MAX: 600,
  EMAIL_MAX: 160,
  PHOTO_URL_MAX: 500,
  TZ_MAX: 80,
  HABIT_DATES_MAX: 400,
  DATE_RE: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
  TIME_RE: /^[0-9]{2}:[0-9]{2}$/,
} as const;
