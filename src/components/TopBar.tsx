import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  Search,
  Sun,
  Moon,
  Bell,
  Plus,
  Menu,
  X,
  CheckCheck,
  Trash2,
  Download,
  LogOut,
  Settings,
} from 'lucide-react';
import type {
  AppRoute,
  HabitItem,
  Language,
  NotificationItem,
  PlannerEntry,
  ReminderItem,
  TaskItem,
  ThemeMode,
  UserProfile,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Modal } from './Modal';

const AVATAR_FALLBACK = '/src/assets/images/lifepilot_avatar_placeholder_1798014886669.jpg';

interface TopBarProps {
  t: TranslationDict;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  effectiveTheme: 'light' | 'dark';
  onThemeChange: (mode: ThemeMode) => void;
  profile: UserProfile | null;
  onOpenMobileMenu: () => void;
  onAddTask: () => void;
  onNavigate: (route: AppRoute) => void;
  onLogout: () => void;
  tasks: TaskItem[];
  reminders: ReminderItem[];
  habits: HabitItem[];
  planner: PlannerEntry[];
  notifications: NotificationItem[];
  onMarkNotifRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDeleteNotif: (id: string) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  t,
  language,
  onLanguageChange,
  effectiveTheme,
  onThemeChange,
  profile,
  onOpenMobileMenu,
  onAddTask,
  onNavigate,
  onLogout,
  tasks,
  reminders,
  habits,
  planner,
  notifications,
  onMarkNotifRead,
  onMarkAllRead,
  onDeleteNotif,
}) => {
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchFocused(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results: { id: string; title: string; meta: string; route: AppRoute }[] = [];
    tasks.forEach((item) => {
      if (item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)) {
        results.push({ id: `t-${item.id}`, title: item.title, meta: `${t.nav.tasks} · ${item.date}`, route: 'tasks' });
      }
    });
    reminders.forEach((item) => {
      if (item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)) {
        results.push({
          id: `r-${item.id}`,
          title: item.title,
          meta: `${t.nav.reminders} · ${item.scheduledDate} ${item.scheduledTime}`,
          route: 'reminders',
        });
      }
    });
    habits.forEach((item) => {
      if (item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)) {
        results.push({ id: `h-${item.id}`, title: item.name, meta: t.nav.habits, route: 'habits' });
      }
    });
    planner.forEach((item) => {
      if (item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)) {
        results.push({
          id: `p-${item.id}`,
          title: item.title,
          meta: `${t.nav.planner} · ${item.date} ${item.startTime}`,
          route: 'planner',
        });
      }
    });
    return results.slice(0, 8);
  }, [query, tasks, reminders, habits, planner, t]);

  return (
    <header className="sticky top-0 z-30 bg-[#FFFFFF]/92 dark:bg-[#202236]/92 backdrop-blur-md border-b border-[#E9E9F1] dark:border-[#33334A]">
      <div className="px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Mobile menu button + search */}
        <div className="flex items-center gap-2.5 flex-1 min-w-0 max-w-md" ref={searchRef}>
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Menu"
            className="md:hidden p-2 rounded-xl text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-[#85869A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.header.searchPlaceholder}
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] placeholder:text-[#85869A] focus:outline-none focus:ring-2 focus:ring-[#665BD5]/35"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t.header.clearSearch}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#85869A] hover:text-[#24243A] dark:hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {searchFocused && query.trim().length > 0 && (
              <div className="absolute left-0 right-0 mt-2 lp-card p-2 shadow-lg z-40 max-h-72 overflow-y-auto lp-scroll">
                {searchResults.length === 0 ? (
                  <p className="px-3 py-4 text-xs text-center text-[#68697E] dark:text-[#A3A3B8]">
                    {t.header.noSearchResults}
                  </p>
                ) : (
                  searchResults.map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => {
                        onNavigate(res.route);
                        setSearchFocused(false);
                        setQuery('');
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] transition-colors cursor-pointer"
                    >
                      <div className="text-sm font-medium text-[#24243A] dark:text-[#F4F3FC] truncate">{res.title}</div>
                      <div className="text-xs text-[#68697E] dark:text-[#A3A3B8] tabular-nums">{res.meta}</div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {!isInstalled && isInstallable && (
            <button
              type="button"
              onClick={install}
              className="hidden xl:flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E9E9F1] dark:border-[#33334A] text-xs font-medium text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.header.installApp}</span>
            </button>
          )}
          {!isInstalled && !isInstallable && isIOS && (
            <button
              type="button"
              onClick={() => setShowIosGuide(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E9E9F1] dark:border-[#33334A] text-xs font-medium text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.header.installIos}</span>
            </button>
          )}

          {/* Language selector */}
          <select
            value={language}
            aria-label={t.settings.languageLabel}
            onChange={(e) => onLanguageChange(e.target.value as Language)}
            className="px-2 py-1.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-xs font-semibold uppercase text-[#24243A] dark:text-[#F4F3FC] focus:outline-none focus:ring-2 focus:ring-[#665BD5]/35 cursor-pointer"
          >
            <option value="uz">UZ</option>
            <option value="ru">RU</option>
            <option value="en">EN</option>
          </select>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={() => onThemeChange(effectiveTheme === 'dark' ? 'light' : 'dark')}
            aria-label={effectiveTheme === 'dark' ? t.header.lightMode : t.header.darkMode}
            className="p-2 rounded-xl text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] transition-colors cursor-pointer shrink-0"
          >
            {effectiveTheme === 'dark' ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
          </button>

          {/* Notification Center */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label={t.header.notifications}
              className="relative p-2 rounded-xl text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] transition-colors cursor-pointer shrink-0"
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#665BD5] dark:bg-[#9589F5] text-white dark:text-[#141522] text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 max-w-[90vw] lp-card p-3 shadow-xl z-40">
                <div className="flex items-center justify-between pb-2.5 border-b border-[#E9E9F1] dark:border-[#33334A]">
                  <span className="font-display text-sm font-bold text-[#24243A] dark:text-[#F4F3FC]">
                    {t.header.notifications}
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="flex items-center gap-1 text-xs font-medium text-[#665BD5] dark:text-[#9589F5] hover:underline cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      {t.header.markAllRead}
                    </button>
                  )}
                </div>
                <div className="mt-2 max-h-72 overflow-y-auto lp-scroll divide-y divide-[#E9E9F1] dark:divide-[#33334A]">
                  {notifications.length === 0 ? (
                    <p className="py-6 text-center text-xs text-[#68697E] dark:text-[#A3A3B8]">
                      {t.dashboard.noNotifications}
                    </p>
                  ) : (
                    notifications.slice(0, 15).map((n) => (
                      <div key={n.id} className={`py-2.5 flex items-start gap-2 ${n.read ? 'opacity-65' : ''}`}>
                        <button
                          type="button"
                          onClick={() => {
                            if (!n.read) onMarkNotifRead(n.id);
                            onNavigate(n.relatedRoute);
                            setNotifOpen(false);
                          }}
                          className="flex-1 text-left min-w-0 cursor-pointer"
                        >
                          <div className="text-xs font-semibold text-[#24243A] dark:text-[#F4F3FC] truncate">
                            {n.title}
                          </div>
                          {n.message && (
                            <div className="text-xs text-[#68697E] dark:text-[#A3A3B8] mt-0.5 line-clamp-2">
                              {n.message}
                            </div>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteNotif(n.id)}
                          aria-label={t.common.delete}
                          className="p-1 text-[#85869A] hover:text-red-500 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile menu */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              aria-label={t.header.profileMenu}
              className="w-9 h-9 rounded-full overflow-hidden border border-[#E9E9F1] dark:border-[#33334A] cursor-pointer shrink-0"
            >
              <img
                src={profile?.photoURL || AVATAR_FALLBACK}
                alt={profile?.displayName || 'User'}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = AVATAR_FALLBACK;
                }}
                className="w-full h-full object-cover"
              />
            </button>
            {profileOpen && (
              <div className="absolute right-0 mt-2 w-56 lp-card p-2 shadow-xl z-40">
                <div className="px-3 py-2 border-b border-[#E9E9F1] dark:border-[#33334A]">
                  <div className="text-sm font-semibold text-[#24243A] dark:text-[#F4F3FC] truncate">
                    {profile?.displayName || 'LifePilot'}
                  </div>
                  <div className="text-xs text-[#68697E] dark:text-[#A3A3B8] truncate">
                    {profile?.email || ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('settings');
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 mt-1 rounded-lg text-sm text-[#24243A] dark:text-[#F4F3FC] hover:bg-[#F0F1F7] dark:hover:bg-[#282A42] transition-colors cursor-pointer"
                >
                  <Settings className="w-4 h-4" />
                  <span>{t.nav.settings}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{t.header.logout}</span>
                </button>
              </div>
            )}
          </div>

          {/* Primary Add Task button */}
          <button
            type="button"
            onClick={onAddTask}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#665BD5] hover:bg-[#574CC2] dark:bg-[#9589F5] dark:hover:bg-[#A69BF8] text-white dark:text-[#141522] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{t.header.addNewTask}</span>
          </button>
        </div>
      </div>

      <Modal open={showIosGuide} onClose={() => setShowIosGuide(false)} title={t.header.iosInstallTitle} maxWidth="max-w-sm">
        <div className="space-y-2 text-sm text-[#68697E] dark:text-[#A3A3B8]">
          <p>{t.header.iosInstallStep1}</p>
          <p>{t.header.iosInstallStep2}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowIosGuide(false)}
          className="mt-5 w-full py-2.5 rounded-xl bg-[#665BD5] text-white text-sm font-medium cursor-pointer"
        >
          {t.header.close}
        </button>
      </Modal>
    </header>
  );
};
