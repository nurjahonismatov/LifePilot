import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import type { Category, HabitItem, Priority, ReminderItem, TaskItem } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { getOffsetDateKey, getTodayKey, isTaskOverdue } from '../utils/dateUtils';

interface StatisticsViewProps {
  t: TranslationDict;
  tasks: TaskItem[];
  reminders: ReminderItem[];
  habits: HabitItem[];
  effectiveTheme: 'light' | 'dark';
}

export const StatisticsView: React.FC<StatisticsViewProps> = ({
  t,
  tasks,
  reminders,
  habits,
  effectiveTheme,
}) => {
  const todayKey = getTodayKey();
  const isDark = effectiveTheme === 'dark';

  const metrics = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((x) => x.completed).length;
    const pending = total - completed;
    const overdue = tasks.filter((x) => isTaskOverdue(x.date, x.time, x.completed)).length;
    const todayTasks = tasks.filter((x) => x.date === todayKey);
    const todayDone = todayTasks.filter((x) => x.completed).length;
    const dailyRate = todayTasks.length > 0 ? Math.round((todayDone / todayTasks.length) * 100) : 0;
    const habitDoneToday = habits.filter((h) => h.completedDates.includes(todayKey)).length;
    const habitRate = habits.length > 0 ? Math.round((habitDoneToday / habits.length) * 100) : 0;
    return { total, completed, pending, overdue, totalReminders: reminders.length, dailyRate, habitRate };
  }, [tasks, reminders, habits, todayKey]);

  const weeklyData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const dk = getOffsetDateKey(i - 6);
      const dayTasks = tasks.filter((x) => x.date === dk);
      const completed = dayTasks.filter((x) => x.completed).length;
      const pending = dayTasks.length - completed;
      return {
        label: dk.slice(5),
        completed,
        pending,
      };
    });
  }, [tasks]);

  const monthlyData = useMemo(() => {
    return Array.from({ length: 4 }, (_, w) => {
      const start = getOffsetDateKey(-(27 - w * 7));
      const end = getOffsetDateKey(-(21 - w * 7));
      const slice = tasks.filter((x) => x.date >= start && x.date <= end);
      return {
        label: `${start.slice(5)}–${end.slice(5)}`,
        completed: slice.filter((x) => x.completed).length,
      };
    });
  }, [tasks]);

  const categoryData = useMemo(() => {
    const keys: Category[] = ['personal', 'work', 'education', 'health', 'family', 'other'];
    return keys.map((k) => ({
      name: t.categories[k],
      count: tasks.filter((x) => x.category === k).length,
    }));
  }, [tasks, t]);

  const priorityData = useMemo(() => {
    const keys: Priority[] = ['low', 'normal', 'high', 'urgent'];
    return keys.map((k) => ({
      name: t.priorities[k],
      count: tasks.filter((x) => x.priority === k).length,
    }));
  }, [tasks, t]);

  const gridStroke = isDark ? '#33334A' : '#E9E9F1';
  const tickFill = isDark ? '#A3A3B8' : '#68697E';
  const accentPrimary = isDark ? '#9589F5' : '#665BD5';
  const accentSecondary = isDark ? '#4F4A78' : '#C9C4F2';
  const tooltipStyle = {
    backgroundColor: isDark ? '#202236' : '#FFFFFF',
    borderColor: isDark ? '#33334A' : '#E9E9F1',
    borderRadius: 12,
    color: isDark ? '#F4F3FC' : '#24243A',
    fontSize: 12,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#24243A] dark:text-[#F4F3FC]">
          {t.statistics.title}
        </h1>
        <p className="mt-1 text-sm text-[#68697E] dark:text-[#A3A3B8]">{t.statistics.subtitle}</p>
      </div>

      {/* KPI summary row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: t.statistics.totalTasks, value: metrics.total },
          { label: t.statistics.completedTasks, value: metrics.completed },
          { label: t.statistics.pendingTasks, value: metrics.pending },
          { label: t.statistics.overdueTasks, value: metrics.overdue, danger: metrics.overdue > 0 },
          { label: t.statistics.totalReminders, value: metrics.totalReminders },
          { label: t.statistics.habitCompletionRate, value: `${metrics.habitRate}%` },
        ].map((stat) => (
          <div key={stat.label} className="lp-card p-4">
            <div className={`font-mono-num text-2xl font-bold tabular-nums ${stat.danger ? 'text-red-600 dark:text-red-400' : 'text-[#24243A] dark:text-[#F4F3FC]'}`}>
              {stat.value}
            </div>
            <div className="mt-1 text-xs text-[#68697E] dark:text-[#A3A3B8]">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="lp-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC]">
              {t.statistics.weeklyProductivity}
            </h2>
            <span className="font-mono-num text-xs text-[#68697E] dark:text-[#A3A3B8] tabular-nums">
              {t.statistics.dailyCompletionRate}: {metrics.dailyRate}%
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="label" stroke={tickFill} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={tickFill} fontSize={12} allowDecimals={false} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="completed" name={t.statistics.completedSeries} fill={accentPrimary} radius={[6, 6, 0, 0]} />
                <Bar dataKey="pending" name={t.statistics.pendingSeries} fill={accentSecondary} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lp-card p-5 sm:p-6">
          <h2 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC] mb-4">
            {t.statistics.monthlyProductivity}
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="label" stroke={tickFill} fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke={tickFill} fontSize={12} allowDecimals={false} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name={t.statistics.completedSeries}
                  stroke={accentPrimary}
                  strokeWidth={2}
                  fill={accentPrimary}
                  fillOpacity={0.18}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lp-card p-5 sm:p-6">
          <h2 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC] mb-4">
            {t.statistics.categoryBreakdown}
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical" margin={{ left: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                <XAxis type="number" stroke={tickFill} fontSize={12} allowDecimals={false} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" stroke={tickFill} fontSize={12} width={88} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name={t.statistics.totalTasks} fill={accentPrimary} radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lp-card p-5 sm:p-6">
          <h2 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC] mb-4">
            {t.statistics.priorityBreakdown}
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="name" stroke={tickFill} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={tickFill} fontSize={12} allowDecimals={false} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name={t.statistics.totalTasks} fill={accentPrimary} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
};
