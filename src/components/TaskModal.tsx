import React, { useEffect, useState } from 'react';
import { Modal } from './Modal';
import type { Category, Priority, TaskItem } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { getTodayKey } from '../utils/dateUtils';

interface TaskModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationDict;
  editing?: TaskItem | null;
  defaultDate?: string;
  onSave: (data: {
    title: string;
    description: string;
    notes: string;
    date: string;
    time: string;
    priority: Priority;
    category: Category;
  }) => Promise<void>;
}

const PRIORITIES: Priority[] = ['low', 'normal', 'high', 'urgent'];
const CATEGORIES: Category[] = ['personal', 'work', 'education', 'health', 'family', 'other'];

export const TaskModal: React.FC<TaskModalProps> = ({ open, onClose, t, editing, defaultDate, onSave }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(getTodayKey());
  const [time, setTime] = useState('');
  const [priority, setPriority] = useState<Priority>('normal');
  const [category, setCategory] = useState<Category>('personal');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setTitle(editing.title);
      setDescription(editing.description);
      setNotes(editing.notes);
      setDate(editing.date);
      setTime(editing.time);
      setPriority(editing.priority);
      setCategory(editing.category);
    } else {
      setTitle('');
      setDescription('');
      setNotes('');
      setDate(defaultDate || getTodayKey());
      setTime('');
      setPriority('normal');
      setCategory('personal');
    }
  }, [open, editing, defaultDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onSave({ title, description, notes, date, time, priority, category });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? t.tasks.editTask : t.tasks.newTask}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">
            {t.common.title}
          </label>
          <input
            type="text"
            required
            maxLength={160}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] focus:outline-none focus:ring-2 focus:ring-[#665BD5]/40"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">
            {t.common.description}
          </label>
          <textarea
            rows={2}
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] focus:outline-none focus:ring-2 focus:ring-[#665BD5]/40 resize-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">
              {t.common.date}
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#665BD5]/40"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">
              {t.common.time}
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#665BD5]/40"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">
              {t.common.priority}
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] focus:outline-none focus:ring-2 focus:ring-[#665BD5]/40"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {t.priorities[p]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">
              {t.common.category}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] focus:outline-none focus:ring-2 focus:ring-[#665BD5]/40"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {t.categories[c]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">
            {t.common.notes}
          </label>
          <textarea
            rows={2}
            maxLength={2000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] focus:outline-none focus:ring-2 focus:ring-[#665BD5]/40 resize-none"
          />
        </div>

        <div className="pt-2 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#E9E9F1] dark:border-[#33334A] text-sm font-medium text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] transition-colors cursor-pointer"
          >
            {t.common.cancel}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-[#665BD5] hover:bg-[#574CC2] dark:bg-[#9589F5] dark:hover:bg-[#A69BF8] text-white dark:text-[#141522] text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
          >
            {saving ? t.common.loading : editing ? t.common.save : t.common.create}
          </button>
        </div>
      </form>
    </Modal>
  );
};
