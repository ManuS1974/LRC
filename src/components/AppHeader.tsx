import React, { useState } from 'react';
import { Search, Volume2, VolumeX, X } from 'lucide-react';
import { ThemeSwitch } from './ThemeSwitch';
import { ProjectionButton } from './ProjectionButton';

interface AppHeaderProps {
  onGoHome: () => void;
  isDark: boolean;
  onSetDark: (dark: boolean) => void;
  hideSearchAndDoom?: boolean;
  disableHomeLink?: boolean;
  centerMotto?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onSearchEnter?: () => void;
  searchResults?: React.ReactNode;
  showSoundToggle?: boolean;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  onGoHome,
  isDark,
  onSetDark,
  hideSearchAndDoom = false,
  disableHomeLink = false,
  centerMotto,
  searchValue = '',
  onSearchChange,
  onSearchEnter,
  searchResults,
  showSoundToggle = false,
  soundEnabled = true,
  onToggleSound,
}) => {
  const [focused, setFocused] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-[#FBF9F5]/95 dark:bg-[#141210]/95 backdrop-blur-sm border-b border-[#DED7CA] dark:border-[#332D27]">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 min-h-14 py-2 flex flex-wrap md:flex-nowrap items-center justify-between gap-2 sm:gap-3">
        {/* Left group: LRC + (search bar with only magnifying glass) + compact DOOM3 button */}
        <div
          className={`flex items-center gap-2 sm:gap-3 min-w-0 ${
            centerMotto ? 'shrink-0' : 'flex-1'
          }`}
        >
          {disableHomeLink ? (
            <span className="font-serif text-lg sm:text-xl font-bold tracking-wide text-[#7C1D26] dark:text-[#E06C78] shrink-0 px-1.5 py-1 select-none">
              LRC
            </span>
          ) : (
            <button
              type="button"
              onClick={onGoHome}
              aria-label="Înapoi la pagina principală LRC"
              title="LRC — Pagina principală"
              className="font-serif text-lg sm:text-xl font-bold tracking-wide text-[#7C1D26] dark:text-[#E06C78] hover:opacity-80 transition-opacity shrink-0 px-1.5 py-1 rounded cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78]"
            >
              LRC
            </button>
          )}

          {!hideSearchAndDoom && (
            <>
              <div className="relative flex-1 max-w-[200px] sm:max-w-[260px] md:max-w-xs min-w-[76px]">
                <label htmlFor="header-search" className="sr-only">
                  Caută
                </label>

                {searchValue.length === 0 ? (
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity ${
                      focused ? 'opacity-40' : 'opacity-100'
                    }`}
                  >
                    <Search className="w-4 h-4 text-[#7C1D26] dark:text-[#E06C78]" />
                  </div>
                ) : (
                  <Search
                    className="w-3.5 h-3.5 text-[#7C1D26] dark:text-[#E06C78] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                )}

                <input
                  id="header-search"
                  type="text"
                  value={searchValue}
                  onChange={(e) => onSearchChange?.(e.target.value)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && onSearchEnter) {
                      onSearchEnter();
                    }
                  }}
                  aria-label="Caută"
                  className="w-full h-9 px-7 text-xs sm:text-sm text-center bg-white dark:bg-[#1D1A17] border border-[#D6CEBE] dark:border-[#332D27] rounded-md text-[#1C1917] dark:text-[#F5F2EB] focus:outline-none focus:border-[#7C1D26] dark:focus:border-[#E06C78]"
                />

                {searchValue && (
                  <button
                    type="button"
                    onClick={() => onSearchChange?.('')}
                    aria-label="Șterge căutarea"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[#78716C] dark:text-[#A39A8E] hover:text-[#1C1917] dark:hover:text-[#F5F2EB] p-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}

                {searchResults && (
                  <div className="absolute left-0 right-0 sm:right-auto sm:w-80 md:w-96 top-[calc(100%+6px)] z-40">
                    {searchResults}
                  </div>
                )}
              </div>

              <a
                href="https://doom.lingv.ro/"
                target="_blank"
                rel="noopener noreferrer"
                title="Dicționarul ortografic, ortoepic și morfologic al limbii române (DOOM 3)"
                className="inline-flex items-center justify-center h-9 px-2.5 sm:px-3 text-xs font-semibold tracking-wide text-[#7C1D26] dark:text-[#F09BA3] bg-[#F2EDE4] dark:bg-[#1D1A17] hover:bg-[#E7DFD1] dark:hover:bg-[#28231F] border border-[#D6CEBE] dark:border-[#332D27] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78]"
              >
                DOOM3
              </a>
            </>
          )}
        </div>

        {/* Optional centered creative/playful statement */}
        {centerMotto && (
          <p className="w-full md:w-auto md:flex-1 order-last md:order-none text-center font-serif italic text-xs sm:text-sm md:text-[15px] font-semibold text-[#7C1D26] dark:text-[#F09BA3] leading-tight px-1 sm:px-3">
            {centerMotto}
          </p>
        )}

        {/* Right corner symbols */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {showSoundToggle && onToggleSound && (
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Oprește sunetul' : 'Pornește sunetul'}
              title={soundEnabled ? 'Oprește sunetul' : 'Pornește sunetul'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-md border bg-[#F2EDE4] dark:bg-[#1D1A17] hover:bg-[#E7DFD1] dark:hover:bg-[#28231F] border-[#D6CEBE] dark:border-[#332D27] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78]"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#7C1D26] dark:text-[#E06C78]" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#78716C]" aria-hidden="true" />
              )}
            </button>
          )}

          <ProjectionButton />
          <ThemeSwitch isDark={isDark} onSetDark={onSetDark} />
        </div>
      </div>
    </header>
  );
};
