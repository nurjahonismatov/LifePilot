import React, { useMemo, useState } from 'react';
import { Plus, Bell, Pause, Play, Check, Pencil, Trash2, Volume2 } from 'lucide-react';
import type { ReminderItem, SoundChoice } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { getTodayKey } from '../utils/dateUtils';
import { getNotificationPermission, requestNotificationPermission, showBrowserNotification } from '../utils/notifications';
import { playNotificationSound } from '../utils/sound';
import { ConfirmDialog } from '../components/Modal';

interface RemindersViewProps {
  t: TranslationDict;
  reminders: ReminderItem[];
  soundChoice: SoundChoice;
  soundEnabled: boolean;
  onAddReminder: () => void;
  onEditReminder: (reminder: ReminderItem) => void;
  onTogglePause: (reminder: ReminderItem) => void;
  onCompleteReminder: (reminder: ReminderItem) => void;
  onDeleteReminder: (id: string) => void;
}

type ReminderTab = 'upcoming' | 'paused' | 'past' | 'all';

export const RemindersView: React.FC<RemindersViewProps> = ({
  t,
  reminders,
  soundChoice,
  soundEnabled,
  onAddReminder,
  onEditReminder,
  onTogglePause,
  onCompleteReminder,
  onDeleteReminder,
}) => {
  const [tab, setTab] = useState<ReminderTab>('upcoming');
  const [perm, setPerm] = useState(() => getNotificationPermission());
  const [deleteTarget, setDeleteTarget] = useState<ReminderItem | null>(null);
  const todayKey = getTodayKey();

  const filtered = useMemo(() => {
    return reminders
      .filter((rm) => {
        if (tab === 'upcoming') return rm.status === 'active' && rm.scheduledDate >= todayKey;
        if (tab === 'paused') return rm.status === 'paused';
        if (tab === 'past') return rm.status === 'completed' || (rm.status === 'active' && rm.scheduledDate < todayKey);
        return true;
      })
      .sort((a, b) => `${a.scheduledDate} ${a.scheduledTime}`.localeCompare(`${b.scheduledDate} ${b.scheduledTime}`));
  }, [reminders, tab, todayKey]);

  const handleRequestPerm = async () => {
    const next = await requestNotificationPermission();
    setPerm(next);
  };

  const handleTestNotification = async () => {
    if (soundEnabled) playNotificationSound(soundChoice);
    await showBrowserNotification(t.appName, t.reminders.testNotification, 'lifepilot-test');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#24243A] dark:text-[#F4F3FC]">
            {t.reminders.title}
          </h1>
          <p className="mt-1 text-sm text-[#68697E] dark:text-[#A3A3B8]">{t.reminders.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onAddReminder}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#665BD5] hover:bg-[#574CC2] dark:bg-[#9589F5] dark:hover:bg-[#A69BF8] text-white dark:text-[#141522] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{t.reminders.newReminder}</span>
        </button>
      </div>

      {/* Browser notification & platform status */}
      <div className="lp-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#24243A] dark:text-[#F4F3FC]">
            <Bell className="w-4 h-4 text-[#665BD5] dark:text-[#9589F5]" />
            <span>{t.reminders.permissionTitle}:</span>
            <span className="font-normal text-[#68697E] dark:text-[#A3A3B8]">
              {perm === 'granted'
                ? t.reminders.permissionGranted
                : perm === 'denied'
                  ? t.reminders.permissionDenied
                  : t.reminders.permissionDefault}
            </span>
          </div>
          <p className="text-xs text-[#68697E] dark:text-[#A3A3B8] max-w-2xl leading-relaxed">
            {t.reminders.soundLimitationNote} {t.reminders.backendNote}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {perm !== 'granted' && perm !== 'unsupported' && (
            <button
              type="button"
              onClick={handleRequestPerm}
              className="px-3.5 py-2 rounded-xl bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522] text-xs font-medium cursor-pointer whitespace-nowrap"
            >
              {t.reminders.enableNotifications}
            </button>
          )}
          <button
            type="button"
            onClick={handleTestNotification}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E9E9F1] dark:border-[#33334A] text-xs font-medium text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{t.reminders.testNotification}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(['upcoming', 'paused', 'past', 'all'] as ReminderTab[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              tab === id
                ? 'bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522]'
                : 'text-[#68697E] dark:text-[#A3A3B8] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42]'
            }`}
          >
            {id === 'upcoming'
              ? t.common.upcoming
              : id === 'paused'
                ? t.common.paused
                : id === 'past'
                  ? t.common.past
                  : t.common.all}
          </button>
        ))}
      </div>

      {/* Reminders list */}
      <div className="lp-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <h3 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC]">
              {t.reminders.emptyTitle}
            </h3>
            <p className="mt-1 text-sm text-[#68697E] dark:text-[#A3A3B8]">{t.reminders.emptyDesc}</p>
            <button
              type="button"
              onClick={onAddReminder}
              className="mt-4 px-4 py-2 rounded-xl bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522] text-sm font-medium cursor-pointer"
            >
              {t.reminders.newReminder}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#E9E9F1] dark:divide-[#33334A]">
            {filtered.map((rm) => (
              <div
                key={rm.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F5F6FA]/70 dark:hover:bg-[#282A42]/45 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className={`text-sm sm:text-base font-semibold ${rm.status === 'completed' ? 'line-through text-[#85869A]' : 'text-[#24243A] dark:text-[#F4F3FC]'}`}>
                    {rm.title}
                  </div>
                  {rm.description && (
                    <p className="text-xs sm:text-sm text-[#68697E] dark:text-[#A3A3B8] mt-0.5 line-clamp-2">
                      {rm.description}
                    </p>
                  )}
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#68697E] dark:text-[#A3A3B8] tabular-nums">
                    <span className="font-mono-num">{rm.scheduledDate} · {rm.scheduledTime}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {rm.repeat === 'custom'
                        ? `${t.repeats.custom} (${rm.customIntervalDays} ${t.common.days})`
                        : t.repeats[rm.repeat]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t.categories[rm.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t.sounds[rm.soundEnabled ? rm.soundChoice : 'none']}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        rm.status === 'active'
                          ? 'text-[#665BD5] dark:text-[#9589F5] font-medium'
                          : rm.status === 'paused'
                            ? 'text-amber-700 dark:text-amber-400 font-medium'
                            : 'text-emerald-700 dark:text-emerald-400 font-medium'
                      }
                    >
                      {rm.status === 'active'
                        ? t.common.active
                        : rm.status === 'paused'
                          ? t.common.paused
                          : t.common.completed}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {rm.status !== 'completed' && (
                    <>
                      <button
                        type="button"
                        onClick={() => onTogglePause(rm)}
                        title={rm.status === 'paused' ? t.common.resume : t.common.pause}
                        className="p-2 rounded-lg text-[#68697E] dark:text-[#A3A3B8] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] transition-colors cursor-pointer"
                      >
                        {rm.status === 'paused' ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => onCompleteReminder(rm)}
                        title={t.common.complete}
                        className="p-2 rounded-lg text-[#68697E] dark:text-[#A3A3B8] hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => onEditReminder(rm)}
                    title={t.common.edit}
                    className="p-2 rounded-lg text-[#68697E] dark:text-[#A3A3B8] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] transition-colors cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(rm)}
                    title={t.common.delete}
                    className="p-2 rounded-lg text-[#68697E] dark:text-[#A3A3B8] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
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
          if (deleteTarget) onDeleteReminder(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
