import React from 'react';
import { Moon, Sun } from 'lucide-react';

interface ThemeSwitchProps {
  isDark: boolean;
  onSetDark: (dark: boolean) => void;
}

export const ThemeSwitch: React.FC<ThemeSwitchProps> = ({ isDark, onSetDark }) => {
  return (
    <div
      role="group"
      aria-label="Mod de afișare"
      className="inline-flex items-center gap-1 p-1 bg-[#F2EDE4] dark:bg-[#1D1A17] border border-[#D6CEBE] dark:border-[#332D27] rounded-md shrink-0"
    >
      <button
        type="button"
        onClick={() => onSetDark(false)}
        aria-label="Mod luminos"
        aria-pressed={!isDark}
        title="Mod luminos"
        className={`inline-flex items-center justify-center w-8 h-8 rounded transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78] ${
          !isDark
            ? 'bg-white text-[#B45309] shadow-xs'
            : 'text-[#A39A8E] hover:text-[#F5F2EB]'
        }`}
      >
        <Sun className="w-4 h-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() => onSetDark(true)}
        aria-label="Mod nocturn"
        aria-pressed={isDark}
        title="Mod nocturn"
        className={`inline-flex items-center justify-center w-8 h-8 rounded transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78] ${
          isDark
            ? 'bg-[#2C2722] text-[#E5A93B] shadow-xs'
            : 'text-[#78716C] hover:text-[#7C1D26]'
        }`}
      >
        <Moon className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
};
