import React, { useMemo, useState } from 'react';
import { Plus, Check, Pencil, Trash2, Flame } from 'lucide-react';
import type { Category, HabitFrequency, HabitItem } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { computeStreak, computeWeeklyCount, getOffsetDateKey, getTodayKey } from '../utils/dateUtils';
import { ConfirmDialog, Modal } from '../components/Modal';

interface HabitsViewProps {
  t: TranslationDict;
  habits: HabitItem[];
  onCreate: (data: {
    name: string;
    description: string;
    frequency: HabitFrequency;
    goalPerPeriod: number;
    category: Category;
  }) => Promise<void>;
  onUpdate: (
    id: string,
    patch: Partial<Pick<HabitItem, 'name' | 'description' | 'frequency' | 'goalPerPeriod' | 'category' | 'completedDates'>>
  ) => Promise<void>;
  onDelete: (id: string) => void;
}

const CATEGORIES: Category[] = ['personal', 'work', 'education', 'health', 'family', 'other'];

export const HabitsView: React.FC<HabitsViewProps> = ({
  t,
  habits,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<HabitItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HabitItem | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState<HabitFrequency>('daily');
  const [goalPerPeriod, setGoalPerPeriod] = useState(1);
  const [category, setCategory] = useState<Category>('health');
  const [saving, setSaving] = useState(false);

  const todayKey = getTodayKey();
  const last7Keys = useMemo(() => Array.from({ length: 7 }, (_, i) => getOffsetDateKey(i - 6)), []);

  const openNew = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setFrequency('daily');
    setGoalPerPeriod(1);
    setCategory('health');
    setModalOpen(true);
  };

  const openEdit = (h: HabitItem) => {
    setEditing(h);
    setName(h.name);
    setDescription(h.description);
    setFrequency(h.frequency);
    setGoalPerPeriod(h.goalPerPeriod);
    setCategory(h.category);
    setModalOpen(true);
  };

  const toggleDate = async (h: HabitItem, dateKey: string) => {
    const exists = h.completedDates.includes(dateKey);
    const next = exists ? h.completedDates.filter((d) => d !== dateKey) : [...h.completedDates, dateKey].sort();
    await onUpdate(h.id, { completedDates: next });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      if (editing) {
        await onUpdate(editing.id, { name, description, frequency, goalPerPeriod, category });
      } else {
        await onCreate({ name, description, frequency, goalPerPeriod, category });
      }
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#24243A] dark:text-[#F4F3FC]">
            {t.habits.title}
          </h1>
          <p className="mt-1 text-sm text-[#68697E] dark:text-[#A3A3B8]">{t.habits.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#665BD5] hover:bg-[#574CC2] dark:bg-[#9589F5] dark:hover:bg-[#A69BF8] text-white dark:text-[#141522] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{t.habits.newHabit}</span>
        </button>
      </div>

      {habits.length === 0 ? (
        <div className="lp-card py-16 px-6 text-center">
          <h3 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC]">
            {t.habits.emptyTitle}
          </h3>
          <p className="mt-1 text-sm text-[#68697E] dark:text-[#A3A3B8]">{t.habits.emptyDesc}</p>
          <button
            type="button"
            onClick={openNew}
            className="mt-4 px-4 py-2 rounded-xl bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522] text-sm font-medium cursor-pointer"
          >
            {t.habits.newHabit}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {habits.map((h) => {
            const doneToday = h.completedDates.includes(todayKey);
            const streak = computeStreak(h.completedDates);
            const weekCount = computeWeeklyCount(h.completedDates);
            const target = h.frequency === 'daily' ? 7 : h.goalPerPeriod;
            const pct = Math.min(100, Math.round((weekCount / Math.max(1, target)) * 100));

            return (
              <div key={h.id} className="lp-card p-5 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC] truncate">
                      {h.name}
                    </h3>
                    {h.description && (
                      <p className="text-xs text-[#68697E] dark:text-[#A3A3B8] mt-0.5 line-clamp-2">{h.description}</p>
                    )}
                    <div className="mt-1.5 flex items-center gap-2 text-xs text-[#68697E] dark:text-[#A3A3B8] tabular-nums">
                      <span>{h.frequency === 'daily' ? t.habits.daily : t.habits.weekly}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.categories[h.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-[#665BD5] dark:text-[#9589F5] font-medium">
                        <Flame className="w-3.5 h-3.5" />
                        {streak} {t.habits.streakDays}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(h)}
                      title={t.common.edit}
                      className="p-2 rounded-lg text-[#68697E] dark:text-[#A3A3B8] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(h)}
                      title={t.common.delete}
                      className="p-2 rounded-lg text-[#68697E] dark:text-[#A3A3B8] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 7-day history grid */}
                <div>
                  <div className="flex items-center justify-between text-xs text-[#68697E] dark:text-[#A3A3B8] mb-2">
                    <span>{t.habits.last7Days}</span>
                    <span className="tabular-nums font-medium">{weekCount} / {target} ({pct}%)</span>
                  </div>
                  <div className="grid grid-cols-7 gap-2">
                    {last7Keys.map((dk) => {
                      const checked = h.completedDates.includes(dk);
                      return (
                        <button
                          key={dk}
                          type="button"
                          onClick={() => void toggleDate(h, dk)}
                          title={dk}
                          className={`h-10 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer text-xs tabular-nums ${
                            checked
                              ? 'bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522] font-semibold'
                              : 'bg-[#F5F6FA] dark:bg-[#141522] text-[#68697E] dark:text-[#A3A3B8] border border-[#E9E9F1] dark:border-[#33334A] hover:border-[#665BD5]'
                          }`}
                        >
                          {checked ? <Check className="w-3.5 h-3.5" /> : <span>{dk.slice(8)}</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void toggleDate(h, todayKey)}
                  className={`w-full py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    doneToday
                      ? 'bg-[#EFEDFD] dark:bg-[#2D2A4E] text-[#665BD5] dark:text-[#9589F5]'
                      : 'bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522] hover:bg-[#574CC2]'
                  }`}
                >
                  {doneToday ? t.habits.doneToday : t.habits.markToday}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? t.habits.editHabit : t.habits.newHabit}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">{t.habits.habitName}</label>
            <input
              type="text"
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">{t.common.description}</label>
            <textarea
              rows={2}
              maxLength={400}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] resize-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">{t.habits.frequency}</label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as HabitFrequency)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC]"
              >
                <option value="daily">{t.habits.daily}</option>
                <option value="weekly">{t.habits.weekly}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">{t.common.category}</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{t.categories[c]}</option>
                ))}
              </select>
            </div>
          </div>
          {frequency === 'weekly' && (
            <div>
              <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">{t.habits.goalPerPeriod}</label>
              <input
                type="number"
                min={1}
                max={7}
                value={goalPerPeriod}
                onChange={(e) => setGoalPerPeriod(Number(e.target.value) || 1)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] tabular-nums"
              />
            </div>
          )}
          <div className="pt-2 flex justify-end gap-2.5">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#E9E9F1] dark:border-[#33334A] text-sm font-medium cursor-pointer">
              {t.common.cancel}
            </button>
            <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522] text-sm font-medium cursor-pointer disabled:opacity-60">
              {saving ? t.common.loading : editing ? t.common.save : t.common.create}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t.common.confirmDeleteTitle}
        message={t.common.confirmDeleteMessage}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) onDelete(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
