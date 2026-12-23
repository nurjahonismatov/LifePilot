import React, { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { Modal } from './Modal';
import type { Category, ReminderItem, RepeatOption, SoundChoice } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { formatDateKey, getOffsetDateKey, getTodayKey, pad2 } from '../utils/dateUtils';
import { playNotificationSound } from '../utils/sound';

interface ReminderModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationDict;
  editing?: ReminderItem | null;
  defaultDate?: string;
  defaultSoundEnabled?: boolean;
  defaultSoundChoice?: SoundChoice;
  onSave: (data: {
    title: string;
    description: string;
    scheduledDate: string;
    scheduledTime: string;
    repeat: RepeatOption;
    customIntervalDays: number;
    category: Category;
    soundEnabled: boolean;
    soundChoice: SoundChoice;
  }) => Promise<void>;
}

const REPEATS: RepeatOption[] = ['none', 'daily', 'weekly', 'monthly', 'yearly', 'custom'];
const CATEGORIES: Category[] = ['personal', 'work', 'education', 'health', 'family', 'other'];
const SOUNDS: SoundChoice[] = ['chime', 'bell', 'pulse', 'soft', 'none'];

export const ReminderModal: React.FC<ReminderModalProps> = ({
  open,
  onClose,
  t,
  editing,
  defaultDate,
  defaultSoundEnabled = true,
  defaultSoundChoice = 'chime',
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [scheduledDate, setScheduledDate] = useState(getTodayKey());
  const [scheduledTime, setScheduledTime] = useState('09:00');
  const [repeat, setRepeat] = useState<RepeatOption>('none');
  const [customIntervalDays, setCustomIntervalDays] = useState(3);
  const [category, setCategory] = useState<Category>('personal');
  const [soundEnabled, setSoundEnabled] = useState(defaultSoundEnabled);
  const [soundChoice, setSoundChoice] = useState<SoundChoice>(defaultSoundChoice);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setTitle(editing.title);
      setDescription(editing.description);
      setScheduledDate(editing.scheduledDate);
      setScheduledTime(editing.scheduledTime);
      setRepeat(editing.repeat);
      setCustomIntervalDays(editing.customIntervalDays || 3);
      setCategory(editing.category);
      setSoundEnabled(editing.soundEnabled);
      setSoundChoice(editing.soundChoice);
    } else {
      setTitle('');
      setDescription('');
      setScheduledDate(defaultDate || getTodayKey());
      const inHour = new Date(Date.now() + 60 * 60 * 1000);
      setScheduledTime(`${pad2(inHour.getHours())}:00`);
      setRepeat('none');
      setCustomIntervalDays(3);
      setCategory('personal');
      setSoundEnabled(defaultSoundEnabled);
      setSoundChoice(defaultSoundChoice);
    }
  }, [open, editing, defaultDate, defaultSoundEnabled, defaultSoundChoice]);

  const applyPresetMinutes = (minutes: number) => {
    const target = new Date(Date.now() + minutes * 60 * 1000);
    setScheduledDate(formatDateKey(target));
    setScheduledTime(`${pad2(target.getHours())}:${pad2(target.getMinutes())}`);
  };

  const applyPresetDays = (days: number) => {
    setScheduledDate(getOffsetDateKey(days));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onSave({
        title,
        description,
        scheduledDate,
        scheduledTime,
        repeat,
        customIntervalDays: repeat === 'custom' ? Math.max(1, customIntervalDays) : 0,
        category,
        soundEnabled,
        soundChoice,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? t.reminders.editReminder : t.reminders.newReminder}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">
            {t.reminders.quickPresets}
          </label>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => applyPresetMinutes(10)} className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#F0F1F7] dark:bg-[#282A42] text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#EFEDFD] dark:hover:bg-[#353261] transition-colors cursor-pointer whitespace-nowrap">
              {t.reminders.preset10m}
            </button>
            <button type="button" onClick={() => applyPresetDays(1)} className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#F0F1F7] dark:bg-[#282A42] text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#EFEDFD] dark:hover:bg-[#353261] transition-colors cursor-pointer whitespace-nowrap">
              {t.reminders.presetTomorrow}
            </button>
            <button type="button" onClick={() => applyPresetDays(7)} className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#F0F1F7] dark:bg-[#282A42] text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#EFEDFD] dark:hover:bg-[#353261] transition-colors cursor-pointer whitespace-nowrap">
              {t.reminders.preset7d}
            </button>
            <button type="button" onClick={() => applyPresetDays(15)} className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#F0F1F7] dark:bg-[#282A42] text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#EFEDFD] dark:hover:bg-[#353261] transition-colors cursor-pointer whitespace-nowrap">
              {t.reminders.preset15d}
            </button>
            <button type="button" onClick={() => applyPresetDays(30)} className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#F0F1F7] dark:bg-[#282A42] text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#EFEDFD] dark:hover:bg-[#353261] transition-colors cursor-pointer whitespace-nowrap">
              {t.reminders.preset30d}
            </button>
          </div>
        </div>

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
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#665BD5]/40"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">
              {t.common.time}
            </label>
            <input
              type="time"
              required
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#665BD5]/40"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">
              {t.reminders.repeatLabel}
            </label>
            <select
              value={repeat}
              onChange={(e) => setRepeat(e.target.value as RepeatOption)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] focus:outline-none focus:ring-2 focus:ring-[#665BD5]/40"
            >
              {REPEATS.map((r) => (
                <option key={r} value={r}>
                  {t.repeats[r]}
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

        {repeat === 'custom' && (
          <div>
            <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">
              {t.reminders.customInterval}
            </label>
            <input
              type="number"
              min={1}
              max={3650}
              value={customIntervalDays}
              onChange={(e) => setCustomIntervalDays(Number(e.target.value) || 1)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#665BD5]/40"
            />
          </div>
        )}

        <div className="pt-2 border-t border-[#E9E9F1] dark:border-[#33334A] space-y-3">
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm font-medium text-[#24243A] dark:text-[#F4F3FC]">
              {t.reminders.soundEnabled}
            </span>
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              className="w-4 h-4 accent-[#665BD5] cursor-pointer"
            />
          </label>

          {soundEnabled && (
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">
                  {t.reminders.soundChoice}
                </label>
                <select
                  value={soundChoice}
                  onChange={(e) => setSoundChoice(e.target.value as SoundChoice)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC]"
                >
                  {SOUNDS.map((s) => (
                    <option key={s} value={s}>
                      {t.sounds[s]}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => playNotificationSound(soundChoice)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E9E9F1] dark:border-[#33334A] text-xs font-medium text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                {t.sounds.preview}
              </button>
            </div>
          )}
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
