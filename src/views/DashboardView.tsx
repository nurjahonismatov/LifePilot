import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Check, Circle, ArrowRight, Plus, Bell } from 'lucide-react';
import type {
  AppRoute,
  HabitItem,
  NotificationItem,
  PlannerEntry,
  ReminderItem,
  TaskItem,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { getMonthGrid, getTodayKey, isTaskOverdue } from '../utils/dateUtils';

interface DashboardViewProps {
  t: TranslationDict;
  tasks: TaskItem[];
  reminders: ReminderItem[];
  planner: PlannerEntry[];
  habits: HabitItem[];
  notifications: NotificationItem[];
  onNavigate: (route: AppRoute) => void;
  onToggleTask: (task: TaskItem) => void;
  onAddTask: (date?: string) => void;
  onAddReminder: (date?: string) => void;
  onMarkNotifRead: (id: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  t,
  tasks,
  reminders,
  planner,
  habits,
  notifications,
  onNavigate,
  onToggleTask,
  onAddTask,
  onAddReminder,
  onMarkNotifRead,
}) => {
  const todayKey = getTodayKey();
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const monthCells = useMemo(() => getMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const busyDates = useMemo(() => {
    const map = new Map<string, number>();
    tasks.forEach((tk) => map.set(tk.date, (map.get(tk.date) || 0) + 1));
    reminders.forEach((rm) => {
      if (rm.status !== 'completed') map.set(rm.scheduledDate, (map.get(rm.scheduledDate) || 0) + 1);
    });
    planner.forEach((pl) => map.set(pl.date, (map.get(pl.date) || 0) + 1));
    return map;
  }, [tasks, reminders, planner]);

  const todayTasks = useMemo(
    () =>
      tasks
        .filter((tk) => tk.date === todayKey)
        .sort((a, b) => Number(a.completed) - Number(b.completed) || (a.time || '99:99').localeCompare(b.time || '99:99')),
    [tasks, todayKey]
  );

  const overdueCount = useMemo(
    () => tasks.filter((tk) => isTaskOverdue(tk.date, tk.time, tk.completed)).length,
    [tasks]
  );

  const activeReminders = useMemo(
    () =>
      reminders
        .filter((rm) => rm.status === 'active' && rm.scheduledDate >= todayKey)
        .sort((a, b) => `${a.scheduledDate} ${a.scheduledTime}`.localeCompare(`${b.scheduledDate} ${b.scheduledTime}`)),
    [reminders, todayKey]
  );

  const habitsDoneToday = useMemo(
    () => habits.filter((h) => h.completedDates.includes(todayKey)).length,
    [habits, todayKey]
  );

  const completedTodayCount = todayTasks.filter((tk) => tk.completed).length;
  const totalTodayPct = todayTasks.length > 0 ? Math.round((completedTodayCount / todayTasks.length) * 100) : 0;

  const selectedAgenda = useMemo(() => {
    const list: { id: string; time: string; title: string; kind: string; completed?: boolean }[] = [];
    tasks
      .filter((tk) => tk.date === selectedDate)
      .forEach((tk) => list.push({ id: `t-${tk.id}`, time: tk.time || '—', title: tk.title, kind: t.calendar.tasksLabel, completed: tk.completed }));
    reminders
      .filter((rm) => rm.scheduledDate === selectedDate)
      .forEach((rm) => list.push({ id: `r-${rm.id}`, time: rm.scheduledTime, title: rm.title, kind: t.calendar.remindersLabel, completed: rm.status === 'completed' }));
    planner
      .filter((pl) => pl.date === selectedDate)
      .forEach((pl) => list.push({ id: `p-${pl.id}`, time: pl.startTime, title: pl.title, kind: t.calendar.plannerLabel, completed: pl.completed }));
    return list.sort((a, b) => a.time.localeCompare(b.time));
  }, [selectedDate, tasks, reminders, planner, t]);

  const upcomingEvents = useMemo(() => {
    const combined: { id: string; date: string; time: string; title: string; kind: string }[] = [];
    tasks
      .filter((tk) => !tk.completed && tk.date >= todayKey)
      .forEach((tk) => combined.push({ id: `ut-${tk.id}`, date: tk.date, time: tk.time, title: tk.title, kind: t.calendar.tasksLabel }));
    reminders
      .filter((rm) => rm.status === 'active' && rm.scheduledDate >= todayKey)
      .forEach((rm) => combined.push({ id: `ur-${rm.id}`, date: rm.scheduledDate, time: rm.scheduledTime, title: rm.title, kind: t.calendar.remindersLabel }));
    return combined
      .sort((a, b) => `${a.date} ${a.time || '99:99'}`.localeCompare(`${b.date} ${b.time || '99:99'}`))
      .slice(0, 5);
  }, [tasks, reminders, todayKey, t]);

  const stepMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#24243A] dark:text-[#F4F3FC]">
            {t.dashboard.title}
          </h1>
          <p className="mt-1 text-sm text-[#68697E] dark:text-[#A3A3B8] tabular-nums">
            {todayKey} · {t.common.today}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onAddReminder(selectedDate)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E9E9F1] dark:border-[#33334A] bg-white dark:bg-[#202236] text-xs sm:text-sm font-medium text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Bell className="w-4 h-4" />
            <span>{t.reminders.newReminder}</span>
          </button>
          <button
            type="button"
            onClick={() => onAddTask(selectedDate)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#665BD5] hover:bg-[#574CC2] dark:bg-[#9589F5] dark:hover:bg-[#A69BF8] text-white dark:text-[#141522] text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.tasks.newTask}</span>
          </button>
        </div>
      </div>

      {/* Three-column dashboard grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Quick Overview, Notifications, Upcoming Events */}
        <div className="xl:col-span-3 space-y-6">
          <section className="lp-card p-5">
            <h2 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC]">
              {t.dashboard.quickOverview}
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <div className="font-mono-num text-2xl font-bold text-[#24243A] dark:text-[#F4F3FC] tabular-nums">
                  {completedTodayCount}/{todayTasks.length}
                </div>
                <div className="text-xs text-[#68697E] dark:text-[#A3A3B8] mt-0.5">
                  {t.dashboard.tasksCompletedLabel}
                </div>
              </div>
              <div>
                <div className="font-mono-num text-2xl font-bold text-[#665BD5] dark:text-[#9589F5] tabular-nums">
                  {activeReminders.length}
                </div>
                <div className="text-xs text-[#68697E] dark:text-[#A3A3B8] mt-0.5">
                  {t.dashboard.activeRemindersLabel}
                </div>
              </div>
              <div>
                <div className="font-mono-num text-2xl font-bold text-[#24243A] dark:text-[#F4F3FC] tabular-nums">
                  {habitsDoneToday}/{habits.length}
                </div>
                <div className="text-xs text-[#68697E] dark:text-[#A3A3B8] mt-0.5">
                  {t.dashboard.habitsDoneLabel}
                </div>
              </div>
              <div>
                <div className={`font-mono-num text-2xl font-bold tabular-nums ${overdueCount > 0 ? 'text-red-600 dark:text-red-400' : 'text-[#24243A] dark:text-[#F4F3FC]'}`}>
                  {overdueCount}
                </div>
                <div className="text-xs text-[#68697E] dark:text-[#A3A3B8] mt-0.5">
                  {t.dashboard.overdueLabel}
                </div>
              </div>
            </div>
          </section>

          <section className="lp-card p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC]">
                {t.dashboard.upcomingEvents}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="text-xs font-medium text-[#665BD5] dark:text-[#9589F5] hover:underline cursor-pointer whitespace-nowrap"
              >
                {t.common.viewAll}
              </button>
            </div>
            <div className="mt-4 divide-y divide-[#E9E9F1] dark:divide-[#33334A]">
              {upcomingEvents.length === 0 ? (
                <p className="py-4 text-xs text-[#68697E] dark:text-[#A3A3B8]">{t.dashboard.noUpcoming}</p>
              ) : (
                upcomingEvents.map((ev) => (
                  <div key={ev.id} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="text-sm font-medium text-[#24243A] dark:text-[#F4F3FC] truncate">
                      {ev.title}
                    </div>
                    <div className="text-xs text-[#68697E] dark:text-[#A3A3B8] mt-0.5 tabular-nums">
                      {ev.kind} · {ev.date}{ev.time ? ` · ${ev.time}` : ''}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="lp-card p-5">
            <h2 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC]">
              {t.dashboard.recentNotifications}
            </h2>
            <div className="mt-3 divide-y divide-[#E9E9F1] dark:divide-[#33334A]">
              {notifications.length === 0 ? (
                <p className="py-4 text-xs text-[#68697E] dark:text-[#A3A3B8]">{t.dashboard.noNotifications}</p>
              ) : (
                notifications.slice(0, 4).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      if (!n.read) onMarkNotifRead(n.id);
                      onNavigate(n.relatedRoute);
                    }}
                    className={`w-full text-left py-2.5 first:pt-0 last:pb-0 cursor-pointer ${n.read ? 'opacity-60' : ''}`}
                  >
                    <div className="text-sm font-medium text-[#24243A] dark:text-[#F4F3FC] truncate">{n.title}</div>
                    {n.message && (
                      <div className="text-xs text-[#68697E] dark:text-[#A3A3B8] mt-0.5 line-clamp-1">{n.message}</div>
                    )}
                  </button>
                ))
              )}
            </div>
          </section>
        </div>

        {/* CENTER COLUMN: Interactive Monthly Calendar & Selected Agenda */}
        <div className="xl:col-span-5 space-y-6">
          <section className="lp-card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-5">
              <h2 className="font-display text-lg font-bold text-[#24243A] dark:text-[#F4F3FC]">
                {t.months[viewMonth]} <span className="tabular-nums">{viewYear}</span>
              </h2>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setViewYear(now.getFullYear());
                    setViewMonth(now.getMonth());
                    setSelectedDate(todayKey);
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#665BD5] dark:text-[#9589F5] hover:bg-[#EFEDFD] dark:hover:bg-[#2D2A4E] transition-colors cursor-pointer"
                >
                  {t.calendar.goToday}
                </button>
                <button
                  type="button"
                  onClick={() => stepMonth(-1)}
                  aria-label="Previous month"
                  className="p-1.5 rounded-lg text-[#68697E] dark:text-[#A3A3B8] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepMonth(1)}
                  aria-label="Next month"
                  className="p-1.5 rounded-lg text-[#68697E] dark:text-[#A3A3B8] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
              {t.weekdaysShort.map((wd) => (
                <div key={wd} className="text-center text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] py-1">
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {monthCells.map((cell) => {
                const isToday = cell.dateKey === todayKey;
                const isSelected = cell.dateKey === selectedDate;
                const count = busyDates.get(cell.dateKey) || 0;
                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => setSelectedDate(cell.dateKey)}
                    className={`h-11 sm:h-12 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer relative ${
                      isSelected
                        ? 'bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522] font-semibold'
                        : isToday
                          ? 'bg-[#EFEDFD] dark:bg-[#2D2A4E] text-[#665BD5] dark:text-[#9589F5] font-semibold'
                          : cell.inMonth
                            ? 'text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42]'
                            : 'text-[#85869A]/45 dark:text-[#68697E]/50 hover:bg-[#F0F1F7] dark:hover:bg-[#282A42]'
                    }`}
                  >
                    <span className="text-xs sm:text-sm tabular-nums">{cell.dayNum}</span>
                    {count > 0 && (
                      <span
                        className={`text-[10px] leading-none mt-0.5 font-mono-num tabular-nums ${
                          isSelected ? 'text-white/85 dark:text-[#141522]/80' : 'text-[#665BD5] dark:text-[#9589F5]'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="lp-card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E9E9F1] dark:border-[#33334A]">
              <div>
                <h2 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC]">
                  {t.dashboard.selectedAgenda}
                </h2>
                <p className="text-xs text-[#68697E] dark:text-[#A3A3B8] tabular-nums mt-0.5">
                  {selectedDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('planner')}
                className="flex items-center gap-1 text-xs font-medium text-[#665BD5] dark:text-[#9589F5] hover:underline cursor-pointer whitespace-nowrap"
              >
                <span>{t.dashboard.openPlanner}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-3 divide-y divide-[#E9E9F1] dark:divide-[#33334A]">
              {selectedAgenda.length === 0 ? (
                <div className="py-6 text-center">
                  <p className="text-sm text-[#68697E] dark:text-[#A3A3B8]">{t.dashboard.noAgendaItems}</p>
                  <button
                    type="button"
                    onClick={() => onAddTask(selectedDate)}
                    className="mt-3 text-xs font-medium text-[#665BD5] dark:text-[#9589F5] hover:underline cursor-pointer"
                  >
                    + {t.tasks.newTask}
                  </button>
                </div>
              ) : (
                selectedAgenda.map((item) => (
                  <div key={item.id} className="py-2.5 flex items-center gap-4">
                    <span className="font-mono-num text-xs text-[#68697E] dark:text-[#A3A3B8] w-12 shrink-0 tabular-nums">
                      {item.time}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm font-medium truncate ${item.completed ? 'line-through text-[#85869A]' : 'text-[#24243A] dark:text-[#F4F3FC]'}`}>
                        {item.title}
                      </div>
                      <div className="text-xs text-[#68697E] dark:text-[#A3A3B8]">{item.kind}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Daily Progress, Today's Tasks, Upcoming Reminders */}
        <div className="xl:col-span-4 space-y-6">
          <section className="lp-card p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC]">
                {t.dashboard.dailyProgress}
              </h2>
              <span className="font-mono-num text-lg font-bold text-[#665BD5] dark:text-[#9589F5] tabular-nums">
                {totalTodayPct}%
              </span>
            </div>
            <div className="mt-3 h-2.5 rounded-full bg-[#F0F1F7] dark:bg-[#282A42] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#665BD5] dark:bg-[#9589F5] transition-[width] duration-300"
                style={{ width: `${totalTodayPct}%` }}
              />
            </div>
            <p className="mt-2.5 text-xs text-[#68697E] dark:text-[#A3A3B8] tabular-nums">
              {completedTodayCount} / {todayTasks.length} {t.dashboard.tasksCompletedLabel}
            </p>
          </section>

          <section className="lp-card p-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E9E9F1] dark:border-[#33334A]">
              <h2 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC]">
                {t.dashboard.todaysTasks}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="text-xs font-medium text-[#665BD5] dark:text-[#9589F5] hover:underline cursor-pointer whitespace-nowrap"
              >
                {t.common.viewAll}
              </button>
            </div>
            <div className="mt-2 divide-y divide-[#E9E9F1] dark:divide-[#33334A]">
              {todayTasks.length === 0 ? (
                <p className="py-5 text-xs text-center text-[#68697E] dark:text-[#A3A3B8]">
                  {t.dashboard.noTasksToday}
                </p>
              ) : (
                todayTasks.slice(0, 6).map((tk) => (
                  <div key={tk.id} className="py-2.5 flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleTask(tk)}
                      aria-label={tk.completed ? t.common.restore : t.common.complete}
                      className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        tk.completed
                          ? 'bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522]'
                          : 'border border-[#C9CAD8] dark:border-[#4A4A66] text-transparent hover:border-[#665BD5]'
                      }`}
                    >
                      {tk.completed ? <Check className="w-3.5 h-3.5" /> : <Circle className="w-3 h-3" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm font-medium truncate ${tk.completed ? 'line-through text-[#85869A]' : 'text-[#24243A] dark:text-[#F4F3FC]'}`}>
                        {tk.title}
                      </div>
                      <div className="text-xs text-[#68697E] dark:text-[#A3A3B8] mt-0.5 tabular-nums">
                        {t.categories[tk.category]} · {t.priorities[tk.priority]}{tk.time ? ` · ${tk.time}` : ''}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="lp-card p-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E9E9F1] dark:border-[#33334A]">
              <h2 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC]">
                {t.dashboard.upcomingReminders}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('reminders')}
                className="text-xs font-medium text-[#665BD5] dark:text-[#9589F5] hover:underline cursor-pointer whitespace-nowrap"
              >
                {t.common.viewAll}
              </button>
            </div>
            <div className="mt-2 divide-y divide-[#E9E9F1] dark:divide-[#33334A]">
              {activeReminders.length === 0 ? (
                <p className="py-5 text-xs text-center text-[#68697E] dark:text-[#A3A3B8]">
                  {t.dashboard.noReminders}
                </p>
              ) : (
                activeReminders.slice(0, 5).map((rm) => (
                  <div key={rm.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#24243A] dark:text-[#F4F3FC] truncate">
                        {rm.title}
                      </div>
                      <div className="text-xs text-[#68697E] dark:text-[#A3A3B8] mt-0.5 tabular-nums">
                        {rm.scheduledDate} · {rm.scheduledTime} · {t.repeats[rm.repeat]}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
