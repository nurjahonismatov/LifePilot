import React, { useMemo, useState } from 'react';
import { Plus, Check, RotateCcw, Pencil, Trash2, Search } from 'lucide-react';
import type { Category, Priority, TaskItem } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { getOffsetDateKey, getTodayKey, isTaskOverdue, isWithinNextDays } from '../utils/dateUtils';
import { ConfirmDialog } from '../components/Modal';

interface TasksViewProps {
  t: TranslationDict;
  tasks: TaskItem[];
  onAddTask: () => void;
  onEditTask: (task: TaskItem) => void;
  onToggleTask: (task: TaskItem) => void;
  onDeleteTask: (id: string) => void;
}

type TaskFilter = 'all' | 'today' | 'tomorrow' | 'week' | 'upcoming' | 'completed' | 'overdue';
type SortMode = 'date' | 'priority' | 'title';

const PRIORITY_WEIGHT: Record<Priority, number> = { urgent: 0, high: 1, normal: 2, low: 3 };
const CATEGORIES: (Category | 'all')[] = ['all', 'personal', 'work', 'education', 'health', 'family', 'other'];

export const TasksView: React.FC<TasksViewProps> = ({
  t,
  tasks,
  onAddTask,
  onEditTask,
  onToggleTask,
  onDeleteTask,
}) => {
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortMode>('date');
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<TaskItem | null>(null);

  const today = getTodayKey();
  const tomorrow = getOffsetDateKey(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks
      .filter((tk) => {
        if (categoryFilter !== 'all' && tk.category !== categoryFilter) return false;
        if (q && !tk.title.toLowerCase().includes(q) && !tk.description.toLowerCase().includes(q)) return false;
        switch (filter) {
          case 'today':
            return tk.date === today;
          case 'tomorrow':
            return tk.date === tomorrow;
          case 'week':
            return isWithinNextDays(tk.date, 6);
          case 'upcoming':
            return !tk.completed && tk.date > today;
          case 'completed':
            return tk.completed;
          case 'overdue':
            return isTaskOverdue(tk.date, tk.time, tk.completed);
          default:
            return true;
        }
      })
      .sort((a, b) => {
        if (sortBy === 'priority') return PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        return `${a.date} ${a.time || '99:99'}`.localeCompare(`${b.date} ${b.time || '99:99'}`);
      });
  }, [tasks, filter, categoryFilter, sortBy, search, today, tomorrow]);

  const filterTabs: { id: TaskFilter; label: string }[] = [
    { id: 'all', label: t.common.all },
    { id: 'today', label: t.common.today },
    { id: 'tomorrow', label: t.common.tomorrow },
    { id: 'week', label: t.common.thisWeek },
    { id: 'upcoming', label: t.common.upcoming },
    { id: 'completed', label: t.common.completed },
    { id: 'overdue', label: t.common.overdue },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#24243A] dark:text-[#F4F3FC]">
            {t.tasks.title}
          </h1>
          <p className="mt-1 text-sm text-[#68697E] dark:text-[#A3A3B8]">{t.tasks.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onAddTask}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#665BD5] hover:bg-[#574CC2] dark:bg-[#9589F5] dark:hover:bg-[#A69BF8] text-white dark:text-[#141522] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{t.tasks.newTask}</span>
        </button>
      </div>

      {/* Filters toolbar */}
      <div className="lp-card p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522]'
                  : 'text-[#68697E] dark:text-[#A3A3B8] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#85869A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.header.searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC]"
            />
          </div>
          <select
            value={categoryFilter}
            aria-label={t.common.category}
            onChange={(e) => setCategoryFilter(e.target.value as Category | 'all')}
            className="px-3.5 py-2 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === 'all' ? `${t.common.category}: ${t.common.all}` : t.categories[c]}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            aria-label={t.tasks.sortLabel}
            onChange={(e) => setSortBy(e.target.value as SortMode)}
            className="px-3.5 py-2 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC]"
          >
            <option value="date">{t.tasks.sortDate}</option>
            <option value="priority">{t.tasks.sortPriority}</option>
            <option value="title">{t.tasks.sortTitle}</option>
          </select>
        </div>
      </div>

      {/* Tasks list */}
      <div className="lp-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <h3 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC]">
              {t.tasks.emptyTitle}
            </h3>
            <p className="mt-1 text-sm text-[#68697E] dark:text-[#A3A3B8]">{t.tasks.emptyDesc}</p>
            <button
              type="button"
              onClick={onAddTask}
              className="mt-4 px-4 py-2 rounded-xl bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522] text-sm font-medium cursor-pointer"
            >
              {t.tasks.newTask}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#E9E9F1] dark:divide-[#33334A]">
            {filtered.map((tk) => {
              const overdue = isTaskOverdue(tk.date, tk.time, tk.completed);
              return (
                <div
                  key={tk.id}
                  className="px-5 py-4 flex items-start gap-4 hover:bg-[#F5F6FA]/70 dark:hover:bg-[#282A42]/45 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onToggleTask(tk)}
                    aria-label={tk.completed ? t.common.restore : t.common.complete}
                    className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      tk.completed
                        ? 'bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522]'
                        : 'border border-[#C9CAD8] dark:border-[#4A4A66] hover:border-[#665BD5]'
                    }`}
                  >
                    {tk.completed && <Check className="w-3.5 h-3.5" />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className={`text-sm sm:text-base font-semibold ${tk.completed ? 'line-through text-[#85869A]' : 'text-[#24243A] dark:text-[#F4F3FC]'}`}>
                      {tk.title}
                    </div>
                    {tk.description && (
                      <p className="text-xs sm:text-sm text-[#68697E] dark:text-[#A3A3B8] mt-0.5 line-clamp-2">
                        {tk.description}
                      </p>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#68697E] dark:text-[#A3A3B8] tabular-nums">
                      <span>{tk.date}{tk.time ? ` ${tk.time}` : ''}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.categories[tk.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          tk.priority === 'urgent'
                            ? 'text-red-600 dark:text-red-400 font-medium'
                            : tk.priority === 'high'
                              ? 'text-amber-700 dark:text-amber-400 font-medium'
                              : ''
                        }
                      >
                        {t.priorities[tk.priority]}
                      </span>
                      {overdue && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-red-600 dark:text-red-400 font-medium">{t.common.overdue}</span>
                        </>
                      )}
                      {tk.completed && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-700 dark:text-emerald-400 font-medium">{t.common.completed}</span>
                        </>
                      )}
                    </div>
                    {tk.notes && (
                      <p className="mt-1 text-xs text-[#85869A] dark:text-[#9696AC] italic line-clamp-1">
                        {tk.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleTask(tk)}
                      title={tk.completed ? t.common.restore : t.common.complete}
                      className="p-2 rounded-lg text-[#68697E] dark:text-[#A3A3B8] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] transition-colors cursor-pointer"
                    >
                      {tk.completed ? <RotateCcw className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditTask(tk)}
                      title={t.common.edit}
                      className="p-2 rounded-lg text-[#68697E] dark:text-[#A3A3B8] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(tk)}
                      title={t.common.delete}
                      className="p-2 rounded-lg text-[#68697E] dark:text-[#A3A3B8] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t.common.confirmDeleteTitle}
        message={t.common.confirmDeleteMessage}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) onDeleteTask(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
