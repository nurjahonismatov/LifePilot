import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Bell } from 'lucide-react';
import type { PlannerEntry, ReminderItem, TaskItem } from '../types';
import type { TranslationDict } from '../i18n/translations';
import {
  formatDateKey,
  getMonthGrid,
  getTodayKey,
  getWeekDates,
  parseDateKey,
} from '../utils/dateUtils';

interface CalendarViewProps {
  t: TranslationDict;
  tasks: TaskItem[];
  reminders: ReminderItem[];
  planner: PlannerEntry[];
  onAddTask: (date: string) => void;
  onAddReminder: (date: string) => void;
}

type CalMode = 'month' | 'week' | 'day';

export const CalendarView: React.FC<CalendarViewProps> = ({
  t,
  tasks,
  reminders,
  planner,
  onAddTask,
  onAddReminder,
}) => {
  const todayKey = getTodayKey();
  const [mode, setMode] = useState<CalMode>('month');
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const monthCells = useMemo(() => getMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);
  const weekDates = useMemo(() => getWeekDates(selectedDate), [selectedDate]);

  const itemsForDate = (dateKey: string) => {
    const tList = tasks.filter((x) => x.date === dateKey).map((x) => ({
      id: `t-${x.id}`,
      time: x.time || '',
      title: x.title,
      type: t.calendar.tasksLabel,
      completed: x.completed,
    }));
    const rList = reminders.filter((x) => x.scheduledDate === dateKey).map((x) => ({
      id: `r-${x.id}`,
      time: x.scheduledTime,
      title: x.title,
      type: t.calendar.remindersLabel,
      completed: x.status === 'completed',
    }));
    const pList = planner.filter((x) => x.date === dateKey).map((x) => ({
      id: `p-${x.id}`,
      time: x.startTime,
      title: x.title,
      type: t.calendar.plannerLabel,
      completed: x.completed,
    }));
    return [...tList, ...rList, ...pList].sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'));
  };

  const selectedItems = useMemo(() => itemsForDate(selectedDate), [selectedDate, tasks, reminders, planner, t]);

  const navigatePeriod = (delta: number) => {
    if (mode === 'month') {
      const d = new Date(viewYear, viewMonth + delta, 1);
      setViewYear(d.getFullYear());
      setViewMonth(d.getMonth());
    } else if (mode === 'week') {
      const d = parseDateKey(selectedDate);
      d.setDate(d.getDate() + delta * 7);
      setSelectedDate(formatDateKey(d));
      setViewYear(d.getFullYear());
      setViewMonth(d.getMonth());
    } else {
      const d = parseDateKey(selectedDate);
      d.setDate(d.getDate() + delta);
      setSelectedDate(formatDateKey(d));
      setViewYear(d.getFullYear());
      setViewMonth(d.getMonth());
    }
  };

  const goToday = () => {
    const n = new Date();
    setViewYear(n.getFullYear());
    setViewMonth(n.getMonth());
    setSelectedDate(todayKey);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#24243A] dark:text-[#F4F3FC]">
            {t.calendar.title}
          </h1>
          <p className="mt-1 text-sm text-[#68697E] dark:text-[#A3A3B8]">{t.calendar.subtitle}</p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#FFFFFF] dark:bg-[#202236] border border-[#E9E9F1] dark:border-[#33334A]">
          {(['month', 'week', 'day'] as CalMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                mode === m
                  ? 'bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522]'
                  : 'text-[#68697E] dark:text-[#A3A3B8] hover:text-[#24243A] dark:hover:text-[#F4F3FC]'
              }`}
            >
              {m === 'month' ? t.calendar.monthView : m === 'week' ? t.calendar.weekView : t.calendar.dayView}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Main calendar panel */}
        <section className="xl:col-span-8 lp-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-5">
            <h2 className="font-display text-lg font-bold text-[#24243A] dark:text-[#F4F3FC] tabular-nums">
              {mode === 'month'
                ? `${t.months[viewMonth]} ${viewYear}`
                : mode === 'week'
                  ? `${weekDates[0]} — ${weekDates[6]}`
                  : selectedDate}
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={goToday}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#665BD5] dark:text-[#9589F5] hover:bg-[#EFEDFD] dark:hover:bg-[#2D2A4E] transition-colors cursor-pointer"
              >
                {t.calendar.goToday}
              </button>
              <button
                type="button"
                onClick={() => navigatePeriod(-1)}
                aria-label="Previous"
                className="p-2 rounded-lg text-[#68697E] dark:text-[#A3A3B8] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigatePeriod(1)}
                aria-label="Next"
                className="p-2 rounded-lg text-[#68697E] dark:text-[#A3A3B8] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {mode === 'month' && (
            <>
              <div className="grid grid-cols-7 gap-1.5 mb-2">
                {t.weekdaysShort.map((wd) => (
                  <div key={wd} className="text-center text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] py-1">
                    {wd}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {monthCells.map((cell) => {
                  const items = itemsForDate(cell.dateKey);
                  const isToday = cell.dateKey === todayKey;
                  const isSel = cell.dateKey === selectedDate;
                  return (
                    <button
                      key={cell.dateKey}
                      type="button"
                      onClick={() => setSelectedDate(cell.dateKey)}
                      className={`min-h-[76px] sm:min-h-[92px] p-1.5 sm:p-2 rounded-xl border text-left flex flex-col transition-colors cursor-pointer ${
                        isSel
                          ? 'border-[#665BD5] dark:border-[#9589F5] bg-[#EFEDFD]/70 dark:bg-[#2D2A4E]/70'
                          : isToday
                            ? 'border-[#665BD5]/40 dark:border-[#9589F5]/40 bg-[#F5F6FA] dark:bg-[#141522]'
                            : 'border-[#E9E9F1] dark:border-[#33334A] hover:bg-[#F5F6FA] dark:hover:bg-[#282A42]/40'
                      } ${!cell.inMonth ? 'opacity-45' : ''}`}
                    >
                      <span className={`text-xs font-semibold tabular-nums ${isToday ? 'text-[#665BD5] dark:text-[#9589F5]' : 'text-[#24243A] dark:text-[#F4F3FC]'}`}>
                        {cell.dayNum}
                      </span>
                      <div className="mt-1 space-y-0.5 w-full overflow-hidden">
                        {items.slice(0, 2).map((ev) => (
                          <div
                            key={ev.id}
                            className={`text-[10px] leading-tight truncate ${
                              ev.completed
                                ? 'line-through text-[#85869A]'
                                : 'text-[#24243A] dark:text-[#E2E1F4]'
                            }`}
                          >
                            {ev.time ? `${ev.time} ` : ''}{ev.title}
                          </div>
                        ))}
                        {items.length > 2 && (
                          <div className="text-[10px] text-[#665BD5] dark:text-[#9589F5] tabular-nums">
                            +{items.length - 2}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {mode === 'week' && (
            <div className="grid grid-cols-1 sm:grid-cols-7 gap-2">
              {weekDates.map((dk, idx) => {
                const items = itemsForDate(dk);
                const isToday = dk === todayKey;
                const isSel = dk === selectedDate;
                return (
                  <button
                    key={dk}
                    type="button"
                    onClick={() => setSelectedDate(dk)}
                    className={`min-h-[140px] p-2.5 rounded-xl border text-left flex flex-col cursor-pointer transition-colors ${
                      isSel
                        ? 'border-[#665BD5] dark:border-[#9589F5] bg-[#EFEDFD]/60 dark:bg-[#2D2A4E]/60'
                        : 'border-[#E9E9F1] dark:border-[#33334A] hover:bg-[#F5F6FA] dark:hover:bg-[#282A42]/40'
                    }`}
                  >
                    <div className="text-[11px] font-medium text-[#68697E] dark:text-[#A3A3B8]">
                      {t.weekdaysShort[idx]}
                    </div>
                    <div className={`text-sm font-bold tabular-nums ${isToday ? 'text-[#665BD5] dark:text-[#9589F5]' : 'text-[#24243A] dark:text-[#F4F3FC]'}`}>
                      {dk.slice(8)}
                    </div>
                    <div className="mt-2 space-y-1.5 w-full">
                      {items.map((ev) => (
                        <div key={ev.id} className={`text-xs leading-snug truncate ${ev.completed ? 'line-through text-[#85869A]' : 'text-[#24243A] dark:text-[#F4F3FC]'}`}>
                          {ev.time ? `${ev.time} ` : ''}{ev.title}
                        </div>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {mode === 'day' && (
            <div className="divide-y divide-[#E9E9F1] dark:divide-[#33334A]">
              {selectedItems.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#68697E] dark:text-[#A3A3B8]">
                  {t.calendar.noItemsOnDate}
                </p>
              ) : (
                selectedItems.map((ev) => (
                  <div key={ev.id} className="py-3 flex items-center gap-4">
                    <span className="font-mono-num text-xs text-[#68697E] dark:text-[#A3A3B8] w-14 tabular-nums shrink-0">
                      {ev.time || '—'}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className={`text-sm font-semibold ${ev.completed ? 'line-through text-[#85869A]' : 'text-[#24243A] dark:text-[#F4F3FC]'}`}>
                        {ev.title}
                      </div>
                      <div className="text-xs text-[#68697E] dark:text-[#A3A3B8]">{ev.type}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </section>

        {/* Right Agenda panel */}
        <aside className="xl:col-span-4 lp-card p-5 sm:p-6 space-y-4">
          <div className="pb-3 border-b border-[#E9E9F1] dark:border-[#33334A]">
            <h3 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC]">
              {t.calendar.agendaFor}
            </h3>
            <p className="text-xs text-[#68697E] dark:text-[#A3A3B8] tabular-nums mt-0.5">{selectedDate}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onAddTask(selectedDate)}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522] text-xs font-medium cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.calendar.addTaskHere}</span>
            </button>
            <button
              type="button"
              onClick={() => onAddReminder(selectedDate)}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#E9E9F1] dark:border-[#33334A] text-xs font-medium text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] cursor-pointer whitespace-nowrap"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>{t.calendar.addReminderHere}</span>
            </button>
          </div>

          <div className="divide-y divide-[#E9E9F1] dark:divide-[#33334A]">
            {selectedItems.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#68697E] dark:text-[#A3A3B8]">
                {t.calendar.noItemsOnDate}
              </p>
            ) : (
              selectedItems.map((ev) => (
                <div key={ev.id} className="py-3 flex items-start gap-3">
                  <span className="font-mono-num text-xs text-[#665BD5] dark:text-[#9589F5] w-12 shrink-0 tabular-nums pt-0.5">
                    {ev.time || '—'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className={`text-sm font-medium ${ev.completed ? 'line-through text-[#85869A]' : 'text-[#24243A] dark:text-[#F4F3FC]'}`}>
                      {ev.title}
                    </div>
                    <div className="text-xs text-[#68697E] dark:text-[#A3A3B8]">{ev.type}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
