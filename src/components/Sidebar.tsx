import React from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  Bell,
  Calendar,
  Clock,
  Flame,
  BarChart3,
  Settings,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import type { AppRoute, UserProfile } from '../types';
import type { TranslationDict } from '../i18n/translations';

const AVATAR_FALLBACK = '/src/assets/images/lifepilot_avatar_placeholder_1798014886669.jpg';

interface SidebarProps {
  t: TranslationDict;
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  profile: UserProfile | null;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  overdueCount: number;
  unreadCount: number;
}

const NAV_ITEMS: { id: AppRoute; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', icon: LayoutDashboard },
  { id: 'tasks', icon: CheckSquare },
  { id: 'reminders', icon: Bell },
  { id: 'calendar', icon: Calendar },
  { id: 'planner', icon: Clock },
  { id: 'habits', icon: Flame },
  { id: 'statistics', icon: BarChart3 },
  { id: 'settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  t,
  route,
  onNavigate,
  profile,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  overdueCount,
  unreadCount,
}) => {
  const avatarSrc = profile?.photoURL || AVATAR_FALLBACK;

  const content = (isMobile: boolean) => {
    const isNarrow = collapsed && !isMobile;
    return (
      <div className="flex flex-col h-full lp-sidebar-gradient text-white select-none">
        {/* Brand header */}
        <div className={`flex items-center justify-between px-5 pt-6 pb-5 ${isNarrow ? 'px-3 justify-center' : ''}`}>
          <button
            type="button"
            onClick={() => {
              onNavigate('dashboard');
              onCloseMobile();
            }}
            className="flex items-center gap-3 cursor-pointer whitespace-nowrap shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-white/18 border border-white/25 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 2L11 13" />
                <path d="M22 2L15 22L11 13L2 9L22 2Z" />
              </svg>
            </div>
            {!isNarrow && (
              <span className="font-display text-lg font-bold tracking-tight text-white">
                {t.appName}
              </span>
            )}
          </button>

          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label={t.header.close}
              className="p-2 rounded-lg text-white/80 hover:bg-white/15 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* User profile summary */}
        <div className={`mx-4 mb-5 pb-5 border-b border-white/15 flex items-center gap-3 ${isNarrow ? 'mx-2 justify-center' : ''}`}>
          <img
            src={avatarSrc}
            alt={profile?.displayName || 'User'}
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = AVATAR_FALLBACK;
            }}
            className="w-10 h-10 rounded-full object-cover border border-white/30 shrink-0 bg-white/10"
          />
          {!isNarrow && (
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white truncate">
                {profile?.displayName || 'LifePilot'}
              </div>
              <div className="text-xs text-white/70 truncate">
                {profile?.email || ''}
              </div>
            </div>
          )}
        </div>

        {/* Navigation links */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto lp-scroll">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            const count = item.id === 'tasks' ? overdueCount : item.id === 'reminders' ? unreadCount : 0;
            return (
              <button
                key={item.id}
                type="button"
                title={isNarrow ? t.nav[item.id] : undefined}
                onClick={() => {
                  onNavigate(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  isNarrow ? 'justify-center px-2' : ''
                } ${
                  active
                    ? 'bg-white text-[#635BCE] dark:bg-[#9589F5] dark:text-[#141522] shadow-sm'
                    : 'text-white/85 hover:bg-white/12 hover:text-white'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                {!isNarrow && (
                  <>
                    <span className="truncate flex-1 text-left">{t.nav[item.id]}</span>
                    {count > 0 && (
                      <span
                        className={`font-mono-num text-xs font-semibold tabular-nums ${
                          active ? 'text-[#635BCE] dark:text-[#141522]' : 'text-white/80'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </nav>

        {/* Collapse control on desktop/tablet */}
        {!isMobile && (
          <div className="p-3 border-t border-white/12">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-white/80 hover:bg-white/12 hover:text-white transition-colors cursor-pointer text-xs font-medium"
            >
              {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
              {!collapsed && <span>{t.header.close}</span>}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Desktop & tablet persistent sidebar */}
      <aside
        className={`hidden md:block shrink-0 h-screen sticky top-0 transition-[width] duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[252px]'
        }`}
      >
        {content(false)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-[268px] max-w-[82vw] h-full shadow-2xl">{content(true)}</div>
          <div className="flex-1 bg-[#141522]/55 backdrop-blur-[1px]" onClick={onCloseMobile} />
        </div>
      )}
    </>
  );
};
