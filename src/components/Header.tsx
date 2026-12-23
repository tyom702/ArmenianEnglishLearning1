import React from 'react';
import { AppLanguage, UserProfile } from '../types';
import {
  Flame,
  BookOpen,
  BookMarked,
  Sparkles,
  SlidersHorizontal,
  Globe,
  Zap,
  LogOut,
  Target,
  RotateCcw,
  Trophy,
  Headphones,
  LayoutDashboard,
  AlertTriangle,
  Puzzle,
  MessageSquare,
} from 'lucide-react';
import { AppLogo } from './AppLogo';

interface HeaderProps {
  appLang: AppLanguage;
  setAppLang: (lang: AppLanguage) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  streakCount: number;
  masteredWordsCount: number;
  userXP?: number;
  speechSpeed: number;
  setSpeechSpeed: (speed: number) => void;
  currentUser?: UserProfile | null;
  onLogout?: () => void;
  onOpenMissions?: () => void;
  reviewPoolCount?: number;
  missionsCompletedCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  appLang,
  setAppLang,
  activeTab,
  setActiveTab,
  streakCount,
  masteredWordsCount,
  userXP = 0,
  speechSpeed,
  setSpeechSpeed,
  currentUser,
  onLogout,
  onOpenMissions,
  reviewPoolCount = 0,
  missionsCompletedCount = 0,
}) => {
  const tabs = [
    {
      id: 'dashboard',
      labelHy: 'Վահանակ',
      labelEn: 'Dashboard',
      Icon: LayoutDashboard,
      iconTone: 'bg-indigo-50 text-indigo-600 ring-indigo-200/70 group-hover:bg-indigo-100',
    },
    {
      id: 'lessons',
      labelHy: 'Դասեր',
      labelEn: 'Lessons',
      Icon: BookOpen,
      iconTone: 'bg-blue-50 text-blue-600 ring-blue-200/70 group-hover:bg-blue-100',
    },
    {
      id: 'library',
      labelHy: 'Բառարան',
      labelEn: 'Library',
      Icon: BookMarked,
      iconTone: 'bg-violet-50 text-violet-600 ring-violet-200/70 group-hover:bg-violet-100',
    },
    {
      id: 'listen-speak',
      labelHy: 'Լսել & Խոսել',
      labelEn: 'Listen & Speak',
      Icon: Headphones,
      iconTone: 'bg-sky-50 text-sky-600 ring-sky-200/70 group-hover:bg-sky-100',
    },
    {
      id: 'quiz',
      labelHy: 'Թեստ',
      labelEn: 'Quiz',
      Icon: Target,
      iconTone: 'bg-indigo-50 text-indigo-600 ring-indigo-200/70 group-hover:bg-indigo-100',
    },
    {
      id: 'review',
      labelHy: 'Կրկնություն',
      labelEn: 'Review',
      Icon: RotateCcw,
      iconTone: 'bg-rose-50 text-rose-600 ring-rose-200/70 group-hover:bg-rose-100',
      badge: reviewPoolCount > 0 ? reviewPoolCount : undefined,
    },
    {
      id: 'leaderboard',
      labelHy: 'Առաջատարներ',
      labelEn: 'Leaderboard',
      Icon: Trophy,
      iconTone: 'bg-amber-50 text-amber-600 ring-amber-200/70 group-hover:bg-amber-100',
    },
    {
      id: 'false-friends',
      labelHy: 'Թակարդ բառեր',
      labelEn: 'False Friends',
      Icon: AlertTriangle,
      iconTone: 'bg-amber-50 text-amber-600 ring-amber-200/70 group-hover:bg-amber-100',
    },
    {
      id: 'sentence-builder',
      labelHy: 'Կառուցիչ',
      labelEn: 'Builder',
      Icon: Puzzle,
      iconTone: 'bg-blue-50 text-blue-600 ring-blue-200/70 group-hover:bg-blue-100',
    },
    {
      id: 'dialogues',
      labelHy: 'Երկխոսություն',
      labelEn: 'Dialogues',
      Icon: MessageSquare,
      iconTone: 'bg-sky-50 text-sky-600 ring-sky-200/70 group-hover:bg-sky-100',
    },
    {
      id: 'idioms',
      labelHy: 'Իդիոմներ',
      labelEn: 'Idioms',
      Icon: Sparkles,
      iconTone: 'bg-violet-50 text-violet-600 ring-violet-200/70 group-hover:bg-violet-100',
    },
  ];

  return (
    <header className="sticky top-0 z-40 w-full max-w-full bg-white/95 backdrop-blur-md border-b border-indigo-100/80 shadow-xs">
      {/* Top utility bar */}
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2 sm:py-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 border-b border-slate-100 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-900 font-semibold border border-purple-200/80 shadow-xs cursor-pointer transition-colors"
            title={appLang === 'hy' ? 'Բացել ուսանողի վահանակը' : 'Open Student Dashboard'}
          >
            <Flame className="w-3.5 h-3.5 text-purple-600 fill-purple-500" />
            <span>{streakCount} {appLang === 'hy' ? 'օրվա սերիա' : 'day streak'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold border border-amber-200/80 shadow-xs cursor-pointer transition-colors"
            title={appLang === 'hy' ? 'Բացել ուսանողի վահանակը' : 'Open Student Dashboard'}
          >
            <Zap className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
            <span>{userXP} XP</span>
          </button>

          {onOpenMissions && (
            <button
              type="button"
              onClick={onOpenMissions}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 md:py-0.5 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-bold border border-indigo-200/80 shadow-xs cursor-pointer transition-colors"
              title={appLang === 'hy' ? 'Օրվա առաքելություններ' : 'Daily Missions'}
            >
              <Target className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span>{appLang === 'hy' ? `Առաքելություններ (${missionsCompletedCount}/4)` : `Missions (${missionsCompletedCount}/4)`}</span>
            </button>
          )}

          {reviewPoolCount > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab('review')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 md:py-0.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold border border-rose-200/80 shadow-xs cursor-pointer transition-colors animate-pulse"
              title={appLang === 'hy' ? 'Սխալների կրկնություն' : 'Spaced Review'}
            >
              <RotateCcw className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span className="hidden md:inline">{reviewPoolCount} {appLang === 'hy' ? 'կրկնության ենթակա' : 'to review'}</span>
              <span className="md:hidden">{reviewPoolCount}</span>
            </button>
          )}
        </div>

        {/* Controls: User Account, Audio Speed, UI Language Toggle, Log Out */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
          {currentUser ? (
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer transition-all min-w-0 ${
                  activeTab === 'dashboard'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                    : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border-indigo-200/80'
                }`}
                title={appLang === 'hy' ? 'Բացել իմ վահանակը' : 'Open My Dashboard'}
              >
                <span className="text-sm shrink-0">{currentUser.avatar || '🎓'}</span>
                <span className="max-w-[72px] sm:max-w-[120px] truncate">{currentUser.name}</span>
              </button>

              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="hidden md:inline-flex p-1.5 rounded-lg bg-slate-50 hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200/80 cursor-pointer transition-colors"
                  title={appLang === 'hy' ? 'Դուրս գալ համակարգից' : 'Log out'}
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200/80'
              }`}
            >
              <span>👤</span>
              <span>{appLang === 'hy' ? 'Իմ էջը' : 'Dashboard'}</span>
            </button>
          )}

          <div className="hidden md:flex items-center gap-1 bg-slate-50 p-0.5 rounded-lg border border-slate-200/80">
            <SlidersHorizontal className="w-3 h-3 text-slate-400 ml-1.5" />
            <button
              type="button"
              onClick={() => setSpeechSpeed(speechSpeed === 1.0 ? 0.8 : 1.0)}
              className="px-2 py-0.5 text-xs font-semibold text-slate-700 hover:text-indigo-900 rounded-sm cursor-pointer transition-colors"
              title={appLang === 'hy' ? 'Ձայնի արագություն' : 'Speech speed'}
            >
              {speechSpeed === 0.8 ? '0.8x (Դանդաղ)' : '1.0x (Բնական)'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setAppLang(appLang === 'hy' ? 'en' : 'hy')}
            className="hidden md:flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold border border-blue-200/80 cursor-pointer transition-all active:scale-95"
            title="Switch Language / Փոխել լեզուն"
          >
            <Globe className="w-3.5 h-3.5 text-blue-600" />
            <span>{appLang === 'hy' ? 'ՀԱՅ' : 'ENG'}</span>
          </button>
        </div>
      </div>

      {/* Main brand navigation bar */}
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 sm:gap-3 min-w-0">
        {/* Brand identity */}
        <AppLogo
          size="md"
          appLang={appLang}
          onClick={() => setActiveTab('lessons')}
        />

        {/* Tabs (Hidden on mobile; handled natively by MobileBottomNav) */}
        <nav
          aria-label={appLang === 'hy' ? 'Հիմնական նավիգացիա' : 'Main Navigation'}
          className="hidden md:flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-linear-to-b from-slate-50/95 to-indigo-50/45 border border-slate-200/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(15,23,42,0.03)] min-w-0"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.Icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative overflow-hidden inline-flex items-center gap-2 h-9 px-2.5 lg:px-3 rounded-xl border text-[12px] lg:text-[13px] font-semibold tracking-[-0.01em] whitespace-nowrap shrink-0 cursor-pointer transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:ring-offset-1 active:translate-y-0 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 ${
                  isActive
                    ? 'bg-linear-to-r from-blue-600 via-indigo-600 to-violet-600 text-white border-indigo-400/50 shadow-[0_6px_18px_-5px_rgba(79,70,229,0.5),inset_0_1px_0_rgba(255,255,255,0.28)]'
                    : 'bg-linear-to-b from-white to-slate-50/90 text-slate-700 border-slate-200/85 shadow-[0_1px_2px_rgba(15,23,42,0.04),inset_0_1px_0_rgba(255,255,255,0.95)] hover:from-white hover:to-indigo-50/85 hover:text-indigo-900 hover:border-indigo-300/90 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_-6px_rgba(79,70,229,0.26),0_1px_2px_rgba(15,23,42,0.05)]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-linear-to-b from-white/18 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-200"
                  />
                )}
                <span
                  aria-hidden="true"
                  className={`relative z-10 w-[22px] h-[22px] rounded-lg inline-flex items-center justify-center shrink-0 ring-1 ring-inset transition-transform duration-200 ease-out group-hover:scale-105 ${
                    isActive
                      ? 'bg-white/20 text-white ring-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]'
                      : tab.iconTone
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 stroke-[2.15]" />
                </span>
                <span className="relative z-10">{appLang === 'hy' ? tab.labelHy : tab.labelEn}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`relative z-10 min-w-[18px] h-[18px] px-1 inline-flex items-center justify-center rounded-full text-[10px] font-bold leading-none tabular-nums ${
                      isActive
                        ? 'bg-white text-indigo-700 shadow-2xs'
                        : 'bg-linear-to-r from-rose-500 to-rose-600 text-white shadow-2xs'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
