import React, { useEffect, useRef, useState } from 'react';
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
  const [searchOpen, setSearchOpen] = useState(Boolean(searchValue));
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (searchValue.length > 0) {
      setSearchOpen(true);
    }
  }, [searchValue]);

  useEffect(() => {
    if (searchOpen) {
      inputRef.current?.focus();
    }
  }, [searchOpen]);

  const handleCloseSearch = () => {
    onSearchChange?.('');
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-[#FBF9F5]/95 dark:bg-[#141210]/95 backdrop-blur-sm border-b border-[#DED7CA] dark:border-[#332D27]">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 min-h-14 py-2 flex flex-wrap md:flex-nowrap items-center justify-between gap-2 sm:gap-3">
        {/* Left group: LRC + expandable search button + compact DOOM3 button */}
        <div
          className={`flex items-center gap-2 sm:gap-3 min-w-0 ${
            centerMotto ? 'shrink-0' : 'flex-1'
          }`}
        >
          {disableHomeLink ? (
            <span className="font-serif font-bold tracking-wide text-[#7C1D26] dark:text-[#E06C78] shrink-0 px-1.5 py-1 select-none">
              LRC
            </span>
          ) : (
            <button
              type="button"
              onClick={onGoHome}
              aria-label="Înapoi la pagina principală LRC"
              title="LRC"
              className="font-serif font-bold tracking-wide text-[#7C1D26] dark:text-[#E06C78] hover:opacity-80 transition-opacity shrink-0 px-1.5 py-1 rounded cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78]"
            >
              LRC
            </button>
          )}

          {!hideSearchAndDoom && (
            <>
              {!searchOpen && searchValue.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  aria-label="Caută"
                  title="Caută"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-md border bg-[#F2EDE4] dark:bg-[#1D1A17] hover:bg-[#E7DFD1] dark:hover:bg-[#28231F] border-[#D6CEBE] dark:border-[#332D27] text-[#7C1D26] dark:text-[#E06C78] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78]"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                </button>
              ) : (
                <div className="relative flex-1 max-w-[200px] sm:max-w-[260px] md:max-w-xs min-w-[120px] transition-all">
                  <label htmlFor="header-search" className="sr-only">
                    Caută
                  </label>

                  <Search
                    className="w-4 h-4 text-[#7C1D26] dark:text-[#E06C78] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />

                  <input
                    ref={inputRef}
                    id="header-search"
                    type="text"
                    value={searchValue}
                    onChange={(e) => onSearchChange?.(e.target.value)}
                    onBlur={() => {
                      if (searchValue.trim().length === 0) {
                        setSearchOpen(false);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        handleCloseSearch();
                      } else if (e.key === 'Enter' && onSearchEnter) {
                        onSearchEnter();
                      }
                    }}
                    aria-label="Caută"
                    className="w-full h-9 pl-8 pr-8 text-left bg-white dark:bg-[#1D1A17] border border-[#7C1D26] dark:border-[#E06C78] rounded-md text-[#1C1917] dark:text-[#F5F2EB] focus:outline-none"
                  />

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={handleCloseSearch}
                    aria-label="Închide căutarea"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[#78716C] dark:text-[#A39A8E] hover:text-[#1C1917] dark:hover:text-[#F5F2EB] p-1 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  {searchResults && (
                    <div className="absolute left-0 right-0 sm:right-auto sm:w-80 md:w-96 top-[calc(100%+6px)] z-40">
                      {searchResults}
                    </div>
                  )}
                </div>
              )}

              <a
                href="https://doom.lingv.ro/"
                target="_blank"
                rel="noopener noreferrer"
                title="DOOM 3"
                className="inline-flex items-center justify-center h-9 px-2.5 sm:px-3 font-semibold tracking-wide text-[#7C1D26] dark:text-[#F09BA3] bg-[#F2EDE4] dark:bg-[#1D1A17] hover:bg-[#E7DFD1] dark:hover:bg-[#28231F] border border-[#D6CEBE] dark:border-[#332D27] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78]"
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
