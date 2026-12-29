import React from 'react';

export type MainSection = 'home' | 'abateri' | 'greseli' | 'games' | 'quiz';

interface MainNavGridProps {
  activeSection: MainSection;
  onNavigate: (dest: Exclude<MainSection, 'home'>) => void;
}

const NAV_ITEMS: { id: Exclude<MainSection, 'home'>; label: string; highlight?: boolean }[] = [
  { id: 'abateri', label: 'Abateri lingvistice' },
  { id: 'greseli', label: 'Greșeli frecvente' },
  { id: 'games', label: 'Jocuri' },
  { id: 'quiz', label: 'Teste', highlight: true },
];

export const MainNavGrid: React.FC<MainNavGridProps> = ({
  activeSection,
  onNavigate,
}) => {
  return (
    <nav
      aria-label="Secțiuni principale"
      className="w-full"
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          let classes =
            'bg-white dark:bg-[#1D1A17] hover:bg-[#F2EDE4] dark:hover:bg-[#28231F] border-[#D6CEBE] dark:border-[#332D27] text-[#1C1917] dark:text-[#F5F2EB]';

          if (item.highlight) {
            classes = isActive
              ? 'bg-[#64151D] dark:bg-[#B23B46] border-[#64151D] dark:border-[#E06C78] text-[#FBF9F5]'
              : 'bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] border-[#64151D] dark:border-[#B23B46] text-[#FBF9F5]';
          } else if (isActive) {
            classes =
              'bg-[#F2EDE4] dark:bg-[#28231F] border-[#7C1D26] dark:border-[#E06C78] text-[#7C1D26] dark:text-[#F09BA3]';
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full px-2.5 sm:px-3 py-2 sm:py-2.5 min-h-[42px] rounded-md border text-center flex items-center justify-center font-serif text-sm sm:text-base font-semibold leading-tight transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78] ${classes}`}
            >
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
