import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { WifiOff, X } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthView } from './components/AuthView';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { TaskModal } from './components/TaskModal';
import { ReminderModal } from './components/ReminderModal';
import { DashboardView } from './views/DashboardView';
import { TasksView } from './views/TasksView';
import { RemindersView } from './views/RemindersView';
import { CalendarView } from './views/CalendarView';
import { PlannerView } from './views/PlannerView';
import { HabitsView } from './views/HabitsView';
import { StatisticsView } from './views/StatisticsView';
import { SettingsView } from './views/SettingsView';
import { translations } from './i18n/translations';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  auth,
  createHabit,
  createNotification,
  createPlannerEntry,
  createReminder,
  createTask,
  deleteAllUserData,
  deleteHabit,
  deleteNotification,
  deletePlannerEntry,
  deleteReminder,
  deleteTask,
  deleteUser,
  ensureUserProfile,
  markAllNotificationsRead,
  markNotificationRead,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  subscribeCollection,
  updateHabit,
  updatePlannerEntry,
  updateProfile,
  updateReminder,
  updateTask,
  updateUserProfileDoc,
  type User,
} from './services/firebase';
import {
  defaultGuestProfile,
  isGuestModeEnabled,
  localStore,
  makeLocalId,
  setGuestModeEnabled,
} from './services/localStore';
import {
  advanceReminderDate,
  combineDateTimeIso,
  getTodayKey,
  getUserTimeZone,
  isTaskOverdue,
} from './utils/dateUtils';
import { playNotificationSound } from './utils/sound';
import { showBrowserNotification } from './utils/notifications';
import type {
  AppRoute,
  Category,
  HabitFrequency,
  HabitItem,
  Language,
  NotificationItem,
  PlannerEntry,
  Priority,
  ReminderItem,
  RepeatOption,
  SoundChoice,
  TaskItem,
  ThemeMode,
  ToastMessage,
  UserProfile,
} from './types';

function readStoredLang(): Language {
  try {
    const v = localStorage.getItem('lp_lang');
    if (v === 'uz' || v === 'ru' || v === 'en') return v;
  } catch {
    // ignore storage errors
  }
  return 'uz';
}

function readStoredTheme(): ThemeMode {
  try {
    const v = localStorage.getItem('lp_theme');
    if (v === 'light' || v === 'dark' || v === 'system') return v;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

function LifePilotApp() {
  const isOnline = useOnlineStatus();
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [guestMode, setGuestMode] = useState<boolean>(isGuestModeEnabled);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [language, setLanguage] = useState<Language>(readStoredLang);
  const [theme, setTheme] = useState<ThemeMode>(readStoredTheme);
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : false
  );

  const [route, setRoute] = useState<AppRoute>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [planner, setPlanner] = useState<PlannerEntry[]>([]);
  const [habits, setHabits] = useState<HabitItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [taskDefaultDate, setTaskDefaultDate] = useState<string | undefined>(undefined);

  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<ReminderItem | null>(null);
  const [reminderDefaultDate, setReminderDefaultDate] = useState<string | undefined>(undefined);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const triggeredRemindersRef = useRef<Set<string>>(new Set());

  const t = translations[language];

  const effectiveTheme: 'light' | 'dark' = useMemo(() => {
    if (theme === 'system') return systemDark ? 'dark' : 'light';
    return theme;
  }, [theme, systemDark]);

  // Listen to system color scheme
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Apply .dark class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (effectiveTheme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [effectiveTheme]);

  // Keep local preferences synced
  useEffect(() => {
    try {
      localStorage.setItem('lp_lang', language);
    } catch {
      // ignore
    }
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem('lp_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const pushToast = useCallback((type: ToastMessage['type'], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        if (isGuestModeEnabled()) {
          const lang = readStoredLang();
          const th = readStoredTheme();
          setGuestMode(true);
          setProfile(localStore.loadProfile(lang, th));
          setTasks(localStore.loadTasks());
          setReminders(localStore.loadReminders());
          setPlanner(localStore.loadPlanner());
          setHabits(localStore.loadHabits());
          setNotifications(localStore.loadNotifications());
        } else {
          setProfile(null);
          setTasks([]);
          setReminders([]);
          setPlanner([]);
          setHabits([]);
          setNotifications([]);
        }
        return;
      }
      setGuestMode(false);
      setGuestModeEnabled(false);
      if (nextUser.emailVerified) {
        try {
          const p = await ensureUserProfile(nextUser, readStoredLang());
          setProfile(p);
          if (p.language) setLanguage(p.language);
          if (p.theme) setTheme(p.theme);
        } catch (err) {
          console.error(err);
        }
      }
    });
    return unsub;
  }, []);

  // Firestore real-time subscriptions gated on verified auth user
  const uid = user?.emailVerified ? user.uid : undefined;
  const isGuestActive = !user && guestMode;
  useEffect(() => {
    if (!authReady || !uid) return;
    const u1 = subscribeCollection<TaskItem>('tasks', uid, 150, setTasks);
    const u2 = subscribeCollection<ReminderItem>('reminders', uid, 120, setReminders);
    const u3 = subscribeCollection<PlannerEntry>('planner', uid, 120, setPlanner);
    const u4 = subscribeCollection<HabitItem>('habits', uid, 60, setHabits);
    const u5 = subscribeCollection<NotificationItem>('notifications', uid, 60, (items) => {
      const sorted = [...items].sort((a, b) => {
        const ta = (a.createdAt as { seconds?: number } | undefined)?.seconds || 0;
        const tb = (b.createdAt as { seconds?: number } | undefined)?.seconds || 0;
        return tb - ta;
      });
      setNotifications(sorted);
    });
    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
    };
  }, [authReady, uid]);

  // Foreground reminder delivery helper (paired with backend Cloud Functions for closed-browser delivery)
  useEffect(() => {
    if ((!uid && !isGuestActive) || reminders.length === 0) return;

    const checkDue = async () => {
      const nowMs = Date.now();
      for (const rm of reminders) {
        if (rm.status !== 'active') continue;
        const key = `${rm.id}:${rm.scheduledDate}:${rm.scheduledTime}`;
        if (triggeredRemindersRef.current.has(key)) continue;
        const targetMs = new Date(rm.scheduledIso).getTime();
        if (Number.isNaN(targetMs)) continue;
        // Fire if due within last 5 minutes up to now
        if (targetMs <= nowMs && nowMs - targetMs <= 5 * 60 * 1000 && !rm.notified) {
          triggeredRemindersRef.current.add(key);
          if (rm.soundEnabled && (profile?.soundEnabled ?? true)) {
            playNotificationSound(rm.soundChoice || profile?.soundChoice || 'chime');
          }
          if (profile?.notificationsEnabled ?? true) {
            void showBrowserNotification(
              `LifePilot — ${rm.title}`,
              rm.description || `${rm.scheduledDate} ${rm.scheduledTime}`,
              rm.id
            );
          }
          pushToast('info', `${rm.title} (${rm.scheduledTime})`);
          try {
            const nextDate = advanceReminderDate(rm.scheduledDate, rm.repeat, rm.customIntervalDays);
            if (uid) {
              await createNotification(uid, {
                title: rm.title,
                message: rm.description || `${rm.scheduledDate} · ${rm.scheduledTime}`,
                kind: 'reminder',
                relatedId: rm.id,
                relatedRoute: 'reminders',
              });
              if (nextDate) {
                await updateReminder(rm.id, {
                  scheduledDate: nextDate,
                  scheduledIso: combineDateTimeIso(nextDate, rm.scheduledTime).slice(0, 40),
                  notified: false,
                  status: 'active',
                });
              } else {
                await updateReminder(rm.id, {
                  notified: true,
                  status: 'completed',
                });
              }
            } else if (isGuestActive) {
              const newNotif: NotificationItem = {
                id: makeLocalId('notif'),
                ownerId: 'guest',
                title: rm.title,
                message: rm.description || `${rm.scheduledDate} · ${rm.scheduledTime}`,
                kind: 'reminder',
                relatedId: rm.id,
                relatedRoute: 'reminders',
                read: false,
                createdAt: { seconds: Math.floor(Date.now() / 1000) },
              };
              setNotifications((prev) => {
                const updated = [newNotif, ...prev];
                localStore.saveNotifications(updated);
                return updated;
              });
              setReminders((prev) => {
                const updated = prev.map((item) =>
                  item.id !== rm.id
                    ? item
                    : nextDate
                      ? {
                          ...item,
                          scheduledDate: nextDate,
                          scheduledIso: combineDateTimeIso(nextDate, rm.scheduledTime).slice(0, 40),
                          notified: false,
                          status: 'active' as const,
                        }
                      : { ...item, notified: true, status: 'completed' as const }
                );
                localStore.saveReminders(updated);
                return updated;
              });
            }
          } catch (err) {
            console.error(err);
          }
        }
      }
    };

    void checkDue();
    const timer = window.setInterval(() => void checkDue(), 30000);
    return () => window.clearInterval(timer);
  }, [uid, isGuestActive, reminders, profile, pushToast]);

  const handleEnterGuestMode = () => {
    setGuestModeEnabled(true);
    setGuestMode(true);
    const loadedProfile = localStore.loadProfile(language, theme);
    setProfile(loadedProfile);
    setTasks(localStore.loadTasks());
    setReminders(localStore.loadReminders());
    setPlanner(localStore.loadPlanner());
    setHabits(localStore.loadHabits());
    setNotifications(localStore.loadNotifications());
    setRoute('dashboard');
  };

  const handleLanguageChange = async (next: Language) => {
    setLanguage(next);
    if (uid) {
      try {
        await updateUserProfileDoc(uid, { language: next });
        setProfile((prev) => (prev ? { ...prev, language: next } : prev));
      } catch (err) {
        console.error(err);
      }
    } else if (isGuestActive) {
      setProfile((prev) => {
        const updated = { ...(prev || defaultGuestProfile(next, theme)), language: next };
        localStore.saveProfile(updated);
        return updated;
      });
    }
  };

  const handleThemeChange = async (next: ThemeMode) => {
    setTheme(next);
    if (uid) {
      try {
        await updateUserProfileDoc(uid, { theme: next });
        setProfile((prev) => (prev ? { ...prev, theme: next } : prev));
      } catch (err) {
        console.error(err);
      }
    } else if (isGuestActive) {
      setProfile((prev) => {
        const updated = { ...(prev || defaultGuestProfile(language, next)), theme: next };
        localStore.saveProfile(updated);
        return updated;
      });
    }
  };

  // --- Task Handlers ---
  const openAddTask = (date?: string) => {
    setEditingTask(null);
    setTaskDefaultDate(date);
    setTaskModalOpen(true);
  };

  const handleSaveTask = async (data: {
    title: string;
    description: string;
    notes: string;
    date: string;
    time: string;
    priority: Priority;
    category: Category;
  }) => {
    if (isGuestActive) {
      if (editingTask) {
        setTasks((prev) => {
          const updated = prev.map((x) => (x.id === editingTask.id ? { ...x, ...data } : x));
          localStore.saveTasks(updated);
          return updated;
        });
        pushToast('success', t.tasks.updatedMsg);
      } else {
        const item: TaskItem = {
          id: makeLocalId('task'),
          ownerId: 'guest',
          ...data,
          completed: false,
          completedAt: '',
        };
        setTasks((prev) => {
          const updated = [item, ...prev];
          localStore.saveTasks(updated);
          return updated;
        });
        pushToast('success', t.tasks.createdMsg);
      }
      return;
    }
    if (!uid) return;
    if (editingTask) {
      await updateTask(editingTask.id, data);
      pushToast('success', t.tasks.updatedMsg);
    } else {
      await createTask(uid, data);
      pushToast('success', t.tasks.createdMsg);
    }
  };

  const handleToggleTask = async (task: TaskItem) => {
    const nextCompleted = !task.completed;
    const completedAt = nextCompleted ? new Date().toISOString() : '';
    if (isGuestActive) {
      setTasks((prev) => {
        const updated = prev.map((x) => (x.id === task.id ? { ...x, completed: nextCompleted, completedAt } : x));
        localStore.saveTasks(updated);
        return updated;
      });
      pushToast('success', nextCompleted ? t.tasks.completedMsg : t.tasks.restoredMsg);
      return;
    }
    await updateTask(task.id, { completed: nextCompleted, completedAt });
    pushToast('success', nextCompleted ? t.tasks.completedMsg : t.tasks.restoredMsg);
  };

  const handleDeleteTask = async (id: string) => {
    if (isGuestActive) {
      setTasks((prev) => {
        const updated = prev.filter((x) => x.id !== id);
        localStore.saveTasks(updated);
        return updated;
      });
      pushToast('success', t.tasks.deletedMsg);
      return;
    }
    await deleteTask(id);
    pushToast('success', t.tasks.deletedMsg);
  };

  // --- Reminder Handlers ---
  const openAddReminder = (date?: string) => {
    setEditingReminder(null);
    setReminderDefaultDate(date);
    setReminderModalOpen(true);
  };

  const handleSaveReminder = async (data: {
    title: string;
    description: string;
    scheduledDate: string;
    scheduledTime: string;
    repeat: RepeatOption;
    customIntervalDays: number;
    category: Category;
    soundEnabled: boolean;
    soundChoice: SoundChoice;
  }) => {
    const scheduledIso = combineDateTimeIso(data.scheduledDate, data.scheduledTime).slice(0, 40);
    if (isGuestActive) {
      if (editingReminder) {
        setReminders((prev) => {
          const updated = prev.map((x) => (x.id === editingReminder.id ? { ...x, ...data, scheduledIso, notified: false } : x));
          localStore.saveReminders(updated);
          return updated;
        });
        pushToast('success', t.reminders.updatedMsg);
      } else {
        const item: ReminderItem = {
          id: makeLocalId('rem'),
          ownerId: 'guest',
          ...data,
          scheduledIso,
          timeZone: getUserTimeZone(),
          status: 'active',
          notified: false,
        };
        setReminders((prev) => {
          const updated = [item, ...prev];
          localStore.saveReminders(updated);
          return updated;
        });
        pushToast('success', t.reminders.createdMsg);
      }
      return;
    }
    if (!uid) return;
    if (editingReminder) {
      await updateReminder(editingReminder.id, { ...data, scheduledIso, notified: false });
      pushToast('success', t.reminders.updatedMsg);
    } else {
      await createReminder(uid, data);
      pushToast('success', t.reminders.createdMsg);
    }
  };

  const handleTogglePauseReminder = async (rm: ReminderItem) => {
    const nextStatus = rm.status === 'paused' ? 'active' : 'paused';
    if (isGuestActive) {
      setReminders((prev) => {
        const updated = prev.map((x) => (x.id === rm.id ? { ...x, status: nextStatus as ReminderItem['status'] } : x));
        localStore.saveReminders(updated);
        return updated;
      });
      pushToast('success', t.reminders.updatedMsg);
      return;
    }
    await updateReminder(rm.id, { status: nextStatus });
    pushToast('success', t.reminders.updatedMsg);
  };

  const handleCompleteReminder = async (rm: ReminderItem) => {
    const nextDate = advanceReminderDate(rm.scheduledDate, rm.repeat, rm.customIntervalDays);
    if (isGuestActive) {
      setReminders((prev) => {
        const updated = prev.map((x) =>
          x.id !== rm.id
            ? x
            : nextDate
              ? {
                  ...x,
                  scheduledDate: nextDate,
                  scheduledIso: combineDateTimeIso(nextDate, rm.scheduledTime).slice(0, 40),
                  notified: false,
                  status: 'active' as const,
                }
              : { ...x, status: 'completed' as const, notified: true }
        );
        localStore.saveReminders(updated);
        return updated;
      });
      pushToast('success', t.reminders.updatedMsg);
      return;
    }
    if (nextDate) {
      await updateReminder(rm.id, {
        scheduledDate: nextDate,
        scheduledIso: combineDateTimeIso(nextDate, rm.scheduledTime).slice(0, 40),
        notified: false,
        status: 'active',
      });
    } else {
      await updateReminder(rm.id, { status: 'completed', notified: true });
    }
    pushToast('success', t.reminders.updatedMsg);
  };

  const handleDeleteReminder = async (id: string) => {
    if (isGuestActive) {
      setReminders((prev) => {
        const updated = prev.filter((x) => x.id !== id);
        localStore.saveReminders(updated);
        return updated;
      });
      pushToast('success', t.reminders.deletedMsg);
      return;
    }
    await deleteReminder(id);
    pushToast('success', t.reminders.deletedMsg);
  };

  // --- Planner Handlers ---
  const handleCreatePlanner = async (data: {
    title: string;
    description: string;
    date: string;
    startTime: string;
    endTime: string;
    category: Category;
  }) => {
    if (isGuestActive) {
      const item: PlannerEntry = { id: makeLocalId('plan'), ownerId: 'guest', ...data, completed: false };
      setPlanner((prev) => {
        const updated = [...prev, item];
        localStore.savePlanner(updated);
        return updated;
      });
      pushToast('success', t.planner.createdMsg);
      return;
    }
    if (!uid) return;
    await createPlannerEntry(uid, data);
    pushToast('success', t.planner.createdMsg);
  };

  const handleUpdatePlanner = async (
    id: string,
    patch: Partial<Pick<PlannerEntry, 'title' | 'description' | 'date' | 'startTime' | 'endTime' | 'category' | 'completed'>>
  ) => {
    if (isGuestActive) {
      setPlanner((prev) => {
        const updated = prev.map((x) => (x.id === id ? { ...x, ...patch } : x));
        localStore.savePlanner(updated);
        return updated;
      });
      pushToast('success', t.planner.updatedMsg);
      return;
    }
    await updatePlannerEntry(id, patch);
    pushToast('success', t.planner.updatedMsg);
  };

  const handleDeletePlanner = async (id: string) => {
    if (isGuestActive) {
      setPlanner((prev) => {
        const updated = prev.filter((x) => x.id !== id);
        localStore.savePlanner(updated);
        return updated;
      });
      pushToast('success', t.planner.deletedMsg);
      return;
    }
    await deletePlannerEntry(id);
    pushToast('success', t.planner.deletedMsg);
  };

  // --- Habit Handlers ---
  const handleCreateHabit = async (data: {
    name: string;
    description: string;
    frequency: HabitFrequency;
    goalPerPeriod: number;
    category: Category;
  }) => {
    if (isGuestActive) {
      const item: HabitItem = { id: makeLocalId('habit'), ownerId: 'guest', ...data, completedDates: [] };
      setHabits((prev) => {
        const updated = [...prev, item];
        localStore.saveHabits(updated);
        return updated;
      });
      pushToast('success', t.habits.createdMsg);
      return;
    }
    if (!uid) return;
    await createHabit(uid, data);
    pushToast('success', t.habits.createdMsg);
  };

  const handleUpdateHabit = async (
    id: string,
    patch: Partial<Pick<HabitItem, 'name' | 'description' | 'frequency' | 'goalPerPeriod' | 'category' | 'completedDates'>>
  ) => {
    if (isGuestActive) {
      setHabits((prev) => {
        const updated = prev.map((x) => (x.id === id ? { ...x, ...patch } : x));
        localStore.saveHabits(updated);
        return updated;
      });
      pushToast('success', t.habits.updatedMsg);
      return;
    }
    await updateHabit(id, patch);
    pushToast('success', t.habits.updatedMsg);
  };

  const handleDeleteHabit = async (id: string) => {
    if (isGuestActive) {
      setHabits((prev) => {
        const updated = prev.filter((x) => x.id !== id);
        localStore.saveHabits(updated);
        return updated;
      });
      pushToast('success', t.habits.deletedMsg);
      return;
    }
    await deleteHabit(id);
    pushToast('success', t.habits.deletedMsg);
  };

  // --- Notification Handlers ---
  const handleMarkNotifRead = async (id: string) => {
    if (isGuestActive) {
      setNotifications((prev) => {
        const updated = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
        localStore.saveNotifications(updated);
        return updated;
      });
      return;
    }
    await markNotificationRead(id, true);
  };

  const handleMarkAllNotifRead = async () => {
    if (isGuestActive) {
      setNotifications((prev) => {
        const updated = prev.map((n) => ({ ...n, read: true }));
        localStore.saveNotifications(updated);
        return updated;
      });
      return;
    }
    await markAllNotificationsRead(notifications);
  };

  const handleDeleteNotif = async (id: string) => {
    if (isGuestActive) {
      setNotifications((prev) => {
        const updated = prev.filter((n) => n.id !== id);
        localStore.saveNotifications(updated);
        return updated;
      });
      return;
    }
    await deleteNotification(id);
  };

  // --- Settings Handlers ---
  const handleSaveProfile = async (patch: Partial<UserProfile>) => {
    if (isGuestActive) {
      setProfile((prev) => {
        const updated = { ...(prev || defaultGuestProfile(language, theme)), ...patch };
        localStore.saveProfile(updated);
        return updated;
      });
      pushToast('success', t.settings.profileSaved);
      return;
    }
    if (!uid || !user) return;
    await updateUserProfileDoc(uid, patch);
    if (patch.displayName || patch.photoURL !== undefined) {
      try {
        await updateProfile(user, {
          displayName: patch.displayName || user.displayName || undefined,
          photoURL: patch.photoURL || undefined,
        });
      } catch {
        // non-blocking auth metadata sync
      }
    }
    setProfile((prev) => (prev ? { ...prev, ...patch } : prev));
    pushToast('success', t.settings.profileSaved);
  };

  const handleLogout = async () => {
    if (isGuestActive) {
      setGuestModeEnabled(false);
      setGuestMode(false);
      setProfile(null);
      setTasks([]);
      setReminders([]);
      setPlanner([]);
      setHabits([]);
      setNotifications([]);
      setRoute('dashboard');
      return;
    }
    await signOut(auth);
    setRoute('dashboard');
  };

  const handleSendPasswordReset = async () => {
    if (!user?.email) {
      pushToast('info', t.auth.guestModeNote);
      return;
    }
    await sendPasswordResetEmail(auth, user.email);
    pushToast('success', t.auth.resetSent);
  };

  const handleDeleteAllData = async () => {
    if (isGuestActive) {
      localStore.clearAllData();
      setTasks([]);
      setReminders([]);
      setPlanner([]);
      setHabits([]);
      setNotifications([]);
      pushToast('success', t.settings.deleteAllDone);
      return;
    }
    if (!uid) return;
    await deleteAllUserData(uid);
    pushToast('success', t.settings.deleteAllDone);
  };

  const handleDeleteAccount = async () => {
    if (isGuestActive) {
      localStore.clearAllData();
      await handleLogout();
      return;
    }
    if (!uid || !user) return;
    await deleteAllUserData(uid);
    try {
      await deleteUser(user);
    } catch (err) {
      pushToast('error', (err as Error)?.message || t.auth.genericAuthError);
    }
  };

  const overdueCount = useMemo(
    () => tasks.filter((tk) => isTaskOverdue(tk.date, tk.time, tk.completed)).length,
    [tasks]
  );
  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  // Loading gate
  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F6FA] dark:bg-[#141522]">
        <div className="text-sm font-medium text-[#68697E] dark:text-[#A3A3B8]">{t.common.loading}</div>
      </div>
    );
  }

  // Signed-out auth gate (unless user chose Guest Mode)
  if (!user && !guestMode) {
    return (
      <AuthView
        t={t}
        language={language}
        onLanguageChange={handleLanguageChange}
        effectiveTheme={effectiveTheme}
        onThemeChange={handleThemeChange}
        onContinueGuest={handleEnterGuestMode}
      />
    );
  }

  // Email verification prompt for email/password signups
  if (user && !user.emailVerified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F6FA] dark:bg-[#141522] p-6">
        <div className="lp-card max-w-md w-full p-6 sm:p-8 text-center space-y-4">
          <h1 className="font-display text-xl font-bold text-[#24243A] dark:text-[#F4F3FC]">
            {t.auth.verifyBannerTitle}
          </h1>
          <p className="text-sm text-[#68697E] dark:text-[#A3A3B8] leading-relaxed">
            {t.auth.verifyBannerDesc}
          </p>
          <p className="text-xs font-mono-num text-[#665BD5] dark:text-[#9589F5]">{user.email}</p>
          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <button
              type="button"
              onClick={async () => {
                await user.reload();
                if (auth.currentUser?.emailVerified) {
                  window.location.reload();
                }
              }}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#665BD5] text-white text-sm font-medium cursor-pointer"
            >
              {t.common.refresh}
            </button>
            <button
              type="button"
              onClick={async () => {
                await sendEmailVerification(user);
                pushToast('success', t.auth.verifySent);
              }}
              className="flex-1 py-2.5 px-4 rounded-xl border border-[#E9E9F1] dark:border-[#33334A] text-sm font-medium text-[#24243A] dark:text-[#F4F3FC] cursor-pointer"
            >
              {t.auth.resendVerify}
            </button>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="text-xs text-[#68697E] dark:text-[#A3A3B8] hover:underline cursor-pointer"
          >
            {t.header.logout}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F5F6FA] dark:bg-[#141522] text-[#24243A] dark:text-[#F4F3FC]">
      <Sidebar
        t={t}
        route={route}
        onNavigate={setRoute}
        profile={profile}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        overdueCount={overdueCount}
        unreadCount={unreadCount}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          t={t}
          language={language}
          onLanguageChange={handleLanguageChange}
          effectiveTheme={effectiveTheme}
          onThemeChange={handleThemeChange}
          profile={profile}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onAddTask={() => openAddTask(getTodayKey())}
          onNavigate={setRoute}
          onLogout={handleLogout}
          tasks={tasks}
          reminders={reminders}
          habits={habits}
          planner={planner}
          notifications={notifications}
          onMarkNotifRead={(id) => void handleMarkNotifRead(id)}
          onMarkAllRead={() => void handleMarkAllNotifRead()}
          onDeleteNotif={(id) => void handleDeleteNotif(id)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {route === 'dashboard' && (
            <DashboardView
              t={t}
              tasks={tasks}
              reminders={reminders}
              planner={planner}
              habits={habits}
              notifications={notifications}
              onNavigate={setRoute}
              onToggleTask={handleToggleTask}
              onAddTask={openAddTask}
              onAddReminder={openAddReminder}
              onMarkNotifRead={(id) => void handleMarkNotifRead(id)}
            />
          )}
          {route === 'tasks' && (
            <TasksView
              t={t}
              tasks={tasks}
              onAddTask={() => openAddTask(getTodayKey())}
              onEditTask={(tk) => {
                setEditingTask(tk);
                setTaskModalOpen(true);
              }}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
            />
          )}
          {route === 'reminders' && (
            <RemindersView
              t={t}
              reminders={reminders}
              soundChoice={profile?.soundChoice || 'chime'}
              soundEnabled={profile?.soundEnabled ?? true}
              onAddReminder={() => openAddReminder(getTodayKey())}
              onEditReminder={(rm) => {
                setEditingReminder(rm);
                setReminderModalOpen(true);
              }}
              onTogglePause={handleTogglePauseReminder}
              onCompleteReminder={handleCompleteReminder}
              onDeleteReminder={handleDeleteReminder}
            />
          )}
          {route === 'calendar' && (
            <CalendarView
              t={t}
              tasks={tasks}
              reminders={reminders}
              planner={planner}
              onAddTask={openAddTask}
              onAddReminder={openAddReminder}
            />
          )}
          {route === 'planner' && (
            <PlannerView
              t={t}
              entries={planner}
              onCreate={handleCreatePlanner}
              onUpdate={handleUpdatePlanner}
              onDelete={handleDeletePlanner}
            />
          )}
          {route === 'habits' && (
            <HabitsView
              t={t}
              habits={habits}
              onCreate={handleCreateHabit}
              onUpdate={handleUpdateHabit}
              onDelete={handleDeleteHabit}
            />
          )}
          {route === 'statistics' && (
            <StatisticsView
              t={t}
              tasks={tasks}
              reminders={reminders}
              habits={habits}
              effectiveTheme={effectiveTheme}
            />
          )}
          {route === 'settings' && (
            <SettingsView
              t={t}
              profile={profile}
              language={language}
              theme={theme}
              onLanguageChange={handleLanguageChange}
              onThemeChange={handleThemeChange}
              onSaveProfile={handleSaveProfile}
              onSendPasswordReset={handleSendPasswordReset}
              onDeleteAllData={handleDeleteAllData}
              onDeleteAccount={handleDeleteAccount}
              onLogout={handleLogout}
              exportPayload={{ tasks, reminders, planner, habits, notifications }}
              onExportDone={() => pushToast('success', t.settings.exportSuccess)}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <TaskModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        t={t}
        editing={editingTask}
        defaultDate={taskDefaultDate}
        onSave={handleSaveTask}
      />

      <ReminderModal
        open={reminderModalOpen}
        onClose={() => setReminderModalOpen(false)}
        t={t}
        editing={editingReminder}
        defaultDate={reminderDefaultDate}
        defaultSoundEnabled={profile?.soundEnabled ?? true}
        defaultSoundChoice={profile?.soundChoice || 'chime'}
        onSave={handleSaveReminder}
      />

      {/* Offline banner */}
      {!isOnline && (
        <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>{t.common.offlineBanner}</span>
        </div>
      )}

      {/* Toast stack */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-xs w-full pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium border ${
              toast.type === 'error'
                ? 'bg-red-600 border-red-700 text-white'
                : toast.type === 'success'
                  ? 'bg-[#24243A] dark:bg-[#2D2A4E] border-[#33334A] text-white'
                  : 'bg-[#665BD5] border-[#574CC2] text-white'
            }`}
          >
            <span className="truncate">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== toast.id))}
              className="text-white/80 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LifePilotApp />
    </ErrorBoundary>
  );
}
