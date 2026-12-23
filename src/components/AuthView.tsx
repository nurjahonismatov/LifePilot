import React, { useState } from 'react';
import { Moon, Sun, Mail, Lock, User as UserIcon, ArrowRight } from 'lucide-react';
import type { Language, ThemeMode } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { signInEmail, signInWithGoogle, signUpEmail, sendPasswordResetEmail, auth } from '../services/firebase';

const AUTH_SCENE = '/src/assets/images/lifepilot_auth_scene_1798014887031.jpg';

interface AuthViewProps {
  t: TranslationDict;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  effectiveTheme: 'light' | 'dark';
  onThemeChange: (mode: ThemeMode) => void;
  onContinueGuest: () => void;
}

type AuthTab = 'login' | 'signup' | 'forgot';

export const AuthView: React.FC<AuthViewProps> = ({
  t,
  language,
  onLanguageChange,
  effectiveTheme,
  onThemeChange,
  onContinueGuest,
}) => {
  const [tab, setTab] = useState<AuthTab>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const mapAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/operation-not-allowed') return t.auth.emailAuthDisabledHint;
    if (code === 'auth/unauthorized-domain') {
      const host = typeof window !== 'undefined' ? window.location.hostname : '';
      return `${t.auth.unauthorizedDomainHint} ${host}`;
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return t.auth.invalidCredentials;
    }
    if (code === 'auth/popup-closed-by-user') return '';
    return (err as { message?: string })?.message || t.auth.genericAuthError;
  };

  const handleGoogle = async () => {
    setError('');
    setInfo('');
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = mapAuthError(err);
      if (msg) setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      if (tab === 'login') {
        await signInEmail(email, password);
      } else if (tab === 'signup') {
        await signUpEmail(email, password, displayName);
      } else {
        await sendPasswordResetEmail(auth, email.trim());
        setInfo(t.auth.resetSent);
      }
    } catch (err) {
      const msg = mapAuthError(err);
      if (msg) setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6FA] dark:bg-[#141522] flex flex-col lg:flex-row">
      {/* Left editorial photo panel */}
      <div className="relative lg:w-[52%] min-h-[260px] lg:min-h-screen overflow-hidden lp-sidebar-gradient flex flex-col justify-between p-8 lg:p-12">
        <img
          src={AUTH_SCENE}
          alt="LifePilot minimal desk workspace"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-80 mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2C256F]/90 via-[#4B43A8]/60 to-[#635BCE]/45" />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 2L11 13" />
                <path d="M22 2L15 22L11 13L2 9L22 2Z" />
              </svg>
            </div>
            <span className="font-display text-xl font-bold text-white tracking-tight">LifePilot</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-white/15 backdrop-blur-sm rounded-lg p-0.5">
              {(['uz', 'ru', 'en'] as Language[]).map((lng) => (
                <button
                  key={lng}
                  type="button"
                  onClick={() => onLanguageChange(lng)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    language === lng ? 'bg-white text-[#635BCE]' : 'text-white/90 hover:text-white'
                  }`}
                >
                  {lng}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onThemeChange(effectiveTheme === 'dark' ? 'light' : 'dark')}
              aria-label={effectiveTheme === 'dark' ? t.header.lightMode : t.header.darkMode}
              className="p-2 rounded-lg bg-white/15 backdrop-blur-sm text-white hover:bg-white/25 transition-colors cursor-pointer"
            >
              {effectiveTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="relative z-10 max-w-lg mt-12 lg:mt-0">
          <h1 className="font-display text-3xl lg:text-5xl font-bold text-white leading-tight [text-wrap:balance]">
            {t.auth.welcomeTitle}
          </h1>
          <p className="mt-4 text-base lg:text-lg text-white/85 leading-relaxed">
            {t.auth.welcomeSubtitle}
          </p>
        </div>
      </div>

      {/* Right auth card panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md lp-card p-6 sm:p-8">
          {/* Segmented tabs */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F0F1F7] dark:bg-[#282A42] mb-6">
            <button
              type="button"
              onClick={() => { setTab('login'); setError(''); setInfo(''); }}
              className={`flex-1 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'login'
                  ? 'bg-white dark:bg-[#202236] text-[#24243A] dark:text-[#F4F3FC] shadow-sm'
                  : 'text-[#68697E] dark:text-[#A3A3B8] hover:text-[#24243A] dark:hover:text-[#F4F3FC]'
              }`}
            >
              {t.auth.loginTab}
            </button>
            <button
              type="button"
              onClick={() => { setTab('signup'); setError(''); setInfo(''); }}
              className={`flex-1 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'signup'
                  ? 'bg-white dark:bg-[#202236] text-[#24243A] dark:text-[#F4F3FC] shadow-sm'
                  : 'text-[#68697E] dark:text-[#A3A3B8] hover:text-[#24243A] dark:hover:text-[#F4F3FC]'
              }`}
            >
              {t.auth.signupTab}
            </button>
          </div>

          {/* Primary Google Sign-In */}
          {tab !== 'forgot' && (
            <>
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogle}
                className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl bg-[#665BD5] hover:bg-[#574CC2] dark:bg-[#9589F5] dark:hover:bg-[#A69BF8] text-white dark:text-[#141522] font-medium text-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="currentColor" fillOpacity="0.85" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="currentColor" fillOpacity="0.7" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                  <path fill="currentColor" fillOpacity="0.9" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                <span>{t.auth.continueGoogle}</span>
              </button>

              <button
                type="button"
                onClick={onContinueGuest}
                className="mt-2.5 w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[#665BD5]/35 dark:border-[#9589F5]/40 bg-[#EFEDFD]/70 dark:bg-[#2D2A4E]/60 hover:bg-[#EFEDFD] dark:hover:bg-[#353261] text-[#665BD5] dark:text-[#C5BDFB] font-medium text-sm transition-colors cursor-pointer"
              >
                <span>{t.auth.continueGuest}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="mt-1.5 text-center text-[11px] text-[#68697E] dark:text-[#A3A3B8]">
                {t.auth.guestModeNote}
              </p>

              <div className="flex items-center gap-3 my-5">
                <div className="h-px flex-1 bg-[#E9E9F1] dark:bg-[#33334A]" />
                <span className="text-xs text-[#68697E] dark:text-[#A3A3B8]">{t.auth.orDivider}</span>
                <div className="h-px flex-1 bg-[#E9E9F1] dark:bg-[#33334A]" />
              </div>
            </>
          )}

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300 leading-relaxed">
              {error}
            </div>
          )}

          {info && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-xs text-emerald-700 dark:text-emerald-300 leading-relaxed">
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">
                  {t.auth.fullName}
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-[#85869A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] focus:outline-none focus:ring-2 focus:ring-[#665BD5]/40"
                    placeholder="Aziz Karimov"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8] mb-1.5">
                {t.auth.email}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#85869A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] focus:outline-none focus:ring-2 focus:ring-[#665BD5]/40"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            {tab !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-[#68697E] dark:text-[#A3A3B8]">
                    {t.auth.password}
                  </label>
                  {tab === 'login' && (
                    <button
                      type="button"
                      onClick={() => { setTab('forgot'); setError(''); setInfo(''); }}
                      className="text-xs text-[#665BD5] dark:text-[#9589F5] hover:underline cursor-pointer"
                    >
                      {t.auth.forgotTab}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#85869A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F5F6FA] dark:bg-[#141522] border border-[#E9E9F1] dark:border-[#33334A] text-sm text-[#24243A] dark:text-[#F4F3FC] focus:outline-none focus:ring-2 focus:ring-[#665BD5]/40"
                    placeholder="••••••"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#24243A] hover:bg-[#33334A] dark:bg-[#2E304A] dark:hover:bg-[#3B3E5E] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
            >
              <span>
                {tab === 'login'
                  ? t.auth.signInBtn
                  : tab === 'signup'
                    ? t.auth.signUpBtn
                    : t.auth.sendResetBtn}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {tab === 'forgot' && (
              <button
                type="button"
                onClick={() => { setTab('login'); setError(''); setInfo(''); }}
                className="w-full py-2 text-xs text-[#68697E] dark:text-[#A3A3B8] hover:text-[#24243A] dark:hover:text-[#F4F3FC] cursor-pointer"
              >
                {t.auth.backToLogin}
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
