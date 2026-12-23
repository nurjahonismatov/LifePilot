import React, { useEffect, useState } from 'react';
import { Volume2, Download, Trash2, LogOut, KeyRound } from 'lucide-react';
import type {
  HabitItem,
  Language,
  NotificationItem,
  PlannerEntry,
  ReminderItem,
  SoundChoice,
  TaskItem,
  ThemeMode,
  UserProfile,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { playNotificationSound } from '../utils/sound';
import { getNotificationPermission, requestNotificationPermission } from '../utils/notifications';
import { ConfirmDialog } from '../components/Modal';

interface SettingsViewProps {
  t: TranslationDict;
  profile: UserProfile | null;
  language: Language;
  theme: ThemeMode;
  onLanguageChange: (lang: Language) => void;
  onThemeChange: (mode: ThemeMode) => void;
  onSaveProfile: (patch: Partial<UserProfile>) => Promise<void>;
  onSendPasswordReset: () => Promise<void>;
  onDeleteAllData: () => Promise<void>;
  onDeleteAccount: () => Promise<void>;
  onLogout: () => void;
  exportPayload: {
    tasks: TaskItem[];
    reminders: ReminderItem[];
    planner: PlannerEntry[];
    habits: HabitItem[];
    notifications: NotificationItem[];
  };
  onExportDone: () => void;
}

const SOUNDS: SoundChoice[] = ['chime', 'bell', 'pulse', 'soft', 'none'];

export const SettingsView: React.FC<SettingsViewProps> = ({
  t,
  profile,
  language,
  theme,
  onLanguageChange,
  onThemeChange,
  onSaveProfile,
  onSendPasswordReset,
  onDeleteAllData,
  onDeleteAccount,
  onLogout,
  exportPayload,
  onExportDone,
}) => {
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [photoURL, setPhotoURL] = useState(profile?.photoURL || '');
  const [timeZone, setTimeZone] = useState(profile?.timeZone || 'UTC');
  const [soundEnabled, setSoundEnabled] = useState(profile?.soundEnabled ?? true);
  const [soundChoice, setSoundChoice] = useState<SoundChoice>(profile?.soundChoice || 'chime');
  const [defaultReminderLead, setDefaultReminderLead] = useState(profile?.defaultReminderLead ?? 10);
  const [notificationsEnabled, setNotificationsEnabled] = useState(profile?.notificationsEnabled ?? true);
  const [perm, setPerm] = useState(() => getNotificationPermission());
  const [saving, setSaving] = useState(false);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.displayName);
    setPhotoURL(profile.photoURL);
    setTimeZone(profile.timeZone);
    setSoundEnabled(profile.soundEnabled);
    setSoundChoice(profile.soundChoice);
    setDefaultReminderLead(profile.defaultReminderLead);
    setNotificationsEnabled(profile.notificationsEnabled);
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveProfile({
        displayName,
        photoURL,
        timeZone,
        soundEnabled,
        soundChoice,
        defaultReminderLead,
        notificationsEnabled,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), profile, ...exportPayload }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifepilot-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onExportDone();
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#24243A] dark:text-[#F4F3FC]">
          {t.settings.title}
        </h1>
        <p className="mt-1 text-sm text-[#68697E] dark:text-[#A3A3B8]">{t.settings.subtitle}</p>
      </div>

      {/* Appearance & Language */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="lp-card p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC]">
            {t.settings.appearanceSection}
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {([
              { id: 'light', label: t.settings.themeLight },
              { id: 'dark', label: t.settings.themeDark },
              { id: 'system', label: t.settings.themeSystem },
            ] as { id: ThemeMode; label: string }[]).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onThemeChange(opt.id)}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  theme === opt.id
                    ? 'bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522] border-transparent'
                    : 'bg-[#F5F6FA] dark:bg-[#141522] text-[#24243A] dark:text-[#F4F3FC] border-[#E9E9F1] dark:border-[#33334A]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>

        <section className="lp-card p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC]">
            {t.settings.languageSection}
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {([
              { id: 'uz', label: 'O‘zbekcha' },
              { id: 'ru', label: 'Русский' },
              { id: 'en', label: 'English' },
            ] as { id: Language; label: string }[]).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onLanguageChange(opt.id)}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  language === opt.id
                    ? 'bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522] border-transparent'
                    : 'bg-[#F5F6FA] dark:bg-[#141522] text-[#24243A] dark:text-[#F4F3FC] border-[#E9E9F1] dark:border-[#33334A]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Notifications & Account Form */}
      <form onSubmit={handleSave} className="space-y-6">
        <section className="lp-card p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC]">
            {t.settings.notificationsSection}
          </h2>

          <div className="flex items-center justify-between gap-4 py-1">
            <div>
              <div className="text-sm font-medium text-[#24243A] dark:text-[#F4F3FC]">
                {t.settings.browserNotifications}
              </div>
              <div className="text-xs text-[#68697E] dark:text-[#A3A3B8]">
                {perm === 'granted'
                  ? t.reminders.permissionGranted
                  : perm === 'denied'
                    ? t.reminders.permissionDenied
                    : t.reminders.permissionDefault}
              </div>
            </div>
            {perm !== 'granted' && perm !== 'unsupported' ? (
              <button
                type="button"
                onClick={async () => setPerm(await requestNotificationPermission())}
                className="px-3.5 py-2 rounded-xl bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522] text-xs font-medium cursor-pointer whitespace-nowrap"
              >
                {t.reminders.enableNotifications}
              </button>
            ) : (
              <input
                type="checkbox"
                checked={notificationsEnabled}
                onChange={(e) => setNotificationsEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#665BD5] cursor-pointer"
              />
            )}
          </div>

          <label className="flex items-center justify-between gap-4 py-1 cursor-pointer">
            <span className="text-sm font-medium text-[#24243A] dark:text-[#F4F3FC]">
              {t.settings.soundToggle}
            </span>
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              className="w-4 h-4 accent-[#665BD5] cursor-pointer"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">
                {t.settings.soundSelect}
              </label>
              <div className="flex items-center gap-2">
                <select
                  value={soundChoice}
                  onChange={(e) => setSoundChoice(e.target.value as SoundChoice)}
                  className="flex-1 px-3.5 py-2 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC]"
                >
                  {SOUNDS.map((s) => (
                    <option key={s} value={s}>{t.sounds[s]}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => playNotificationSound(soundChoice)}
                  className="p-2.5 rounded-xl border border-[#E9E9F1] dark:border-[#33334A] text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] cursor-pointer"
                  aria-label={t.sounds.preview}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">
                {t.settings.reminderLead} ({t.settings.minutesBefore})
              </label>
              <input
                type="number"
                min={0}
                max={1440}
                value={defaultReminderLead}
                onChange={(e) => setDefaultReminderLead(Number(e.target.value) || 0)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] tabular-nums"
              />
            </div>
          </div>

          <p className="text-xs text-[#68697E] dark:text-[#A3A3B8] leading-relaxed">
            {t.settings.soundPlatformNote}
          </p>
        </section>

        <section className="lp-card p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC]">
            {t.settings.accountSection}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">
                {t.settings.displayName}
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">
                {t.settings.timeZone}
              </label>
              <input
                type="text"
                maxLength={80}
                value={timeZone}
                onChange={(e) => setTimeZone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">
              {t.settings.photoUrl}
            </label>
            <input
              type="url"
              maxLength={500}
              value={photoURL}
              onChange={(e) => setPhotoURL(e.target.value)}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC]"
            />
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onSendPasswordReset}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E9E9F1] dark:border-[#33334A] text-xs font-medium text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] cursor-pointer whitespace-nowrap"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>{t.settings.sendPasswordReset}</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E9E9F1] dark:border-[#33334A] text-xs font-medium text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.header.logout}</span>
              </button>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-[#665BD5] hover:bg-[#574CC2] dark:bg-[#9589F5] dark:hover:bg-[#A69BF8] text-white dark:text-[#141522] text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving ? t.common.loading : t.settings.saveProfile}
            </button>
          </div>
        </section>
      </form>

      {/* Data Management */}
      <section className="lp-card p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-[#24243A] dark:text-[#F4F3FC]">
          {t.settings.dataSection}
        </h2>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E9E9F1] dark:border-[#33334A] text-sm font-medium text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{t.settings.exportData}</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmWipe(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 dark:border-red-900/60 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.settings.deleteAllData}</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeleteAccount(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-sm font-medium text-white cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.settings.deleteAccount}</span>
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={confirmWipe}
        title={t.settings.deleteAllData}
        message={t.settings.deleteAllConfirm}
        confirmLabel={t.common.confirm}
        cancelLabel={t.common.cancel}
        onCancel={() => setConfirmWipe(false)}
        onConfirm={() => {
          setConfirmWipe(false);
          void onDeleteAllData();
        }}
      />

      <ConfirmDialog
        open={confirmDeleteAccount}
        title={t.settings.deleteAccount}
        message={t.settings.deleteAccountConfirm}
        confirmLabel={t.common.confirm}
        cancelLabel={t.common.cancel}
        onCancel={() => setConfirmDeleteAccount(false)}
        onConfirm={() => {
          setConfirmDeleteAccount(false);
          void onDeleteAccount();
        }}
      />
    </div>
  );
};
