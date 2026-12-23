import React, { useMemo, useState } from 'react';
import { Plus, Check, Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Category, PlannerEntry } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { formatDateKey, getTodayKey, parseDateKey } from '../utils/dateUtils';
import { ConfirmDialog, Modal } from '../components/Modal';

interface PlannerViewProps {
  t: TranslationDict;
  entries: PlannerEntry[];
  onCreate: (data: {
    title: string;
    description: string;
    date: string;
    startTime: string;
    endTime: string;
    category: Category;
  }) => Promise<void>;
  onUpdate: (
    id: string,
    patch: Partial<Pick<PlannerEntry, 'title' | 'description' | 'date' | 'startTime' | 'endTime' | 'category' | 'completed'>>
  ) => Promise<void>;
  onDelete: (id: string) => void;
}

const CATEGORIES: Category[] = ['personal', 'work', 'education', 'health', 'family', 'other'];

export const PlannerView: React.FC<PlannerViewProps> = ({
  t,
  entries,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const [date, setDate] = useState(getTodayKey());
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PlannerEntry | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PlannerEntry | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [category, setCategory] = useState<Category>('work');
  const [saving, setSaving] = useState(false);

  const dayEntries = useMemo(
    () => entries.filter((e) => e.date === date).sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [entries, date]
  );

  const shiftDay = (delta: number) => {
    const d = parseDateKey(date);
    d.setDate(d.getDate() + delta);
    setDate(formatDateKey(d));
  };

  const openNew = (preset?: { title: string; startTime: string; endTime: string; category: Category }) => {
    setEditing(null);
    setTitle(preset?.title || '');
    setDescription('');
    setStartTime(preset?.startTime || '09:00');
    setEndTime(preset?.endTime || '10:00');
    setCategory(preset?.category || 'work');
    setModalOpen(true);
  };

  const openEdit = (item: PlannerEntry) => {
    setEditing(item);
    setTitle(item.title);
    setDescription(item.description);
    setStartTime(item.startTime);
    setEndTime(item.endTime);
    setCategory(item.category);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      if (editing) {
        await onUpdate(editing.id, { title, description, date, startTime, endTime, category });
      } else {
        await onCreate({ title, description, date, startTime, endTime, category });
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
            {t.planner.title}
          </h1>
          <p className="mt-1 text-sm text-[#68697E] dark:text-[#A3A3B8]">{t.planner.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => openNew()}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#665BD5] hover:bg-[#574CC2] dark:bg-[#9589F5] dark:hover:bg-[#A69BF8] text-white dark:text-[#141522] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{t.planner.newActivity}</span>
        </button>
      </div>

      {/* Date switcher & optional quick templates */}
      <div className="lp-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => shiftDay(-1)}
            aria-label="Previous day"
            className="p-2 rounded-lg text-[#68697E] dark:text-[#A3A3B8] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm font-medium text-[#24243A] dark:text-[#F4F3FC] tabular-nums"
          />
          <button
            type="button"
            onClick={() => shiftDay(1)}
            aria-label="Next day"
            className="p-2 rounded-lg text-[#68697E] dark:text-[#A3A3B8] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDate(getTodayKey())}
            className="px-3 py-2 rounded-lg text-xs font-medium text-[#665BD5] dark:text-[#9589F5] hover:bg-[#EFEDFD] dark:hover:bg-[#2D2A4E] cursor-pointer"
          >
            {t.common.today}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-[#68697E] dark:text-[#A3A3B8] mr-1">{t.planner.suggestedTemplates}:</span>
          <button
            type="button"
            onClick={() => openNew({ title: t.planner.templateMorning, startTime: '07:30', endTime: '08:15', category: 'education' })}
            className="px-2.5 py-1.5 rounded-lg bg-[#F0F1F7] dark:bg-[#282A42] text-xs font-medium text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#EFEDFD] dark:hover:bg-[#353261] cursor-pointer whitespace-nowrap"
          >
            07:30 · {t.planner.templateMorning}
          </button>
          <button
            type="button"
            onClick={() => openNew({ title: t.planner.templateFocus, startTime: '09:00', endTime: '11:00', category: 'work' })}
            className="px-2.5 py-1.5 rounded-lg bg-[#F0F1F7] dark:bg-[#282A42] text-xs font-medium text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#EFEDFD] dark:hover:bg-[#353261] cursor-pointer whitespace-nowrap"
          >
            09:00 · {t.planner.templateFocus}
          </button>
          <button
            type="button"
            onClick={() => openNew({ title: t.planner.templateExercise, startTime: '17:30', endTime: '18:30', category: 'health' })}
            className="px-2.5 py-1.5 rounded-lg bg-[#F0F1F7] dark:bg-[#282A42] text-xs font-medium text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#EFEDFD] dark:hover:bg-[#353261] cursor-pointer whitespace-nowrap"
          >
            17:30 · {t.planner.templateExercise}
          </button>
        </div>
      </div>

      {/* Timeline list */}
      <div className="lp-card overflow-hidden">
        {dayEntries.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <h3 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC]">
              {t.planner.emptyTitle}
            </h3>
            <p className="mt-1 text-sm text-[#68697E] dark:text-[#A3A3B8]">{t.planner.emptyDesc}</p>
            <button
              type="button"
              onClick={() => openNew()}
              className="mt-4 px-4 py-2 rounded-xl bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522] text-sm font-medium cursor-pointer"
            >
              {t.planner.newActivity}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#E9E9F1] dark:divide-[#33334A]">
            {dayEntries.map((item) => (
              <div
                key={item.id}
                className="px-5 py-4 flex items-start gap-4 hover:bg-[#F5F6FA]/70 dark:hover:bg-[#282A42]/45 transition-colors"
              >
                <div className="font-mono-num text-xs sm:text-sm font-semibold text-[#665BD5] dark:text-[#9589F5] w-24 shrink-0 tabular-nums pt-0.5">
                  {item.startTime}
                  {item.endTime ? <span className="text-[#85869A] font-normal"> – {item.endTime}</span> : null}
                </div>

                <button
                  type="button"
                  onClick={() => void onUpdate(item.id, { completed: !item.completed })}
                  aria-label={item.completed ? t.common.restore : t.common.complete}
                  className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                    item.completed
                      ? 'bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522]'
                      : 'border border-[#C9CAD8] dark:border-[#4A4A66] hover:border-[#665BD5]'
                  }`}
                >
                  {item.completed && <Check className="w-3.5 h-3.5" />}
                </button>

                <div className="flex-1 min-w-0">
                  <div className={`text-sm sm:text-base font-semibold ${item.completed ? 'line-through text-[#85869A]' : 'text-[#24243A] dark:text-[#F4F3FC]'}`}>
                    {item.title}
                  </div>
                  {item.description && (
                    <p className="text-xs sm:text-sm text-[#68697E] dark:text-[#A3A3B8] mt-0.5">{item.description}</p>
                  )}
                  <div className="text-xs text-[#68697E] dark:text-[#A3A3B8] mt-1">{t.categories[item.category]}</div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    title={t.common.edit}
                    className="p-2 rounded-lg text-[#68697E] dark:text-[#A3A3B8] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    title={t.common.delete}
                    className="p-2 rounded-lg text-[#68697E] dark:text-[#A3A3B8] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? t.planner.editActivity : t.planner.newActivity}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">{t.common.title}</label>
            <input
              type="text"
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">{t.planner.startTime}</label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">{t.planner.endTime}</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] tabular-nums"
              />
            </div>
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
          <div>
            <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">{t.common.description}</label>
            <textarea
              rows={2}
              maxLength={600}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] resize-none"
            />
          </div>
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
