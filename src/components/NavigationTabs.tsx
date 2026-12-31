import React from 'react';
import { BookMarked, Heart, BookOpen, CheckCircle2, Lightbulb, FolderKanban, Award } from 'lucide-react';

export type MainTab = 'library' | 'favorites' | 'reading' | 'completed' | 'ideas' | 'stashes' | 'growth';

interface NavigationTabsProps {
  activeTab: MainTab;
  onTabChange: (tab: MainTab) => void;
  stashedCount?: number;
  favoritesCount?: number;
  readingCount?: number;
  completedCount?: number;
}

export const NavigationTabs: React.FC<NavigationTabsProps> = ({
  activeTab,
  onTabChange,
  stashedCount = 0,
  favoritesCount = 0,
  readingCount = 0,
  completedCount = 0
}) => {
  const tabs = [
    {
      id: 'library' as MainTab,
      label: 'Library',
      sublabel: 'Books & Summaries',
      icon: BookMarked
    },
    {
      id: 'favorites' as MainTab,
      label: 'Favorites',
      sublabel: 'Starred Books',
      icon: Heart,
      badge: favoritesCount > 0 ? favoritesCount : undefined
    },
    {
      id: 'reading' as MainTab,
      label: 'Currently Reading',
      sublabel: 'In Progress',
      icon: BookOpen,
      badge: readingCount > 0 ? readingCount : undefined
    },
    {
      id: 'completed' as MainTab,
      label: 'Completed',
      sublabel: 'Finished Books',
      icon: CheckCircle2,
      badge: completedCount > 0 ? completedCount : undefined
    },
    {
      id: 'ideas' as MainTab,
      label: 'Idea Feed',
      sublabel: 'Curated Insights',
      icon: Lightbulb
    },
    {
      id: 'stashes' as MainTab,
      label: 'Collections',
      sublabel: 'Saved Boards',
      icon: FolderKanban,
      badge: stashedCount > 0 ? stashedCount : undefined
    },
    {
      id: 'growth' as MainTab,
      label: 'Habit & Growth',
      sublabel: 'Daily Streaks',
      icon: Award
    }
  ];

  return (
    <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors w-full max-w-full overflow-hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full min-w-0">
        <nav className="flex space-x-2 sm:space-x-8 overflow-x-auto py-2 no-scrollbar w-full min-w-0" aria-label="Tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center space-x-2 py-3 px-3 sm:px-4 rounded-xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className="ml-1.5 px-2 py-0.5 text-[11px] font-bold rounded-full bg-blue-600 text-white dark:bg-blue-500">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

