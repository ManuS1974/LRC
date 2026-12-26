import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUp } from 'lucide-react';

interface ScrollNavControlsProps {
  onBack: () => void;
  showFloating?: boolean;
  alwaysShowFloating?: boolean;
  floatingSusOnly?: boolean;
  floatingOnly?: boolean;
}

export const ScrollNavControls: React.FC<ScrollNavControlsProps> = ({
  onBack,
  showFloating = true,
  alwaysShowFloating = false,
  floatingSusOnly = false,
  floatingOnly = false,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 240);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const shouldRenderFloating = showFloating && (alwaysShowFloating || isScrolled);

  return (
    <>
      {!floatingOnly && (
        <div className="mt-10 pt-6 border-t border-[#DED7CA] dark:border-[#332D27] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#1C1917] dark:text-[#F5F2EB] bg-[#F2EDE4] dark:bg-[#1D1A17] hover:bg-[#E7DFD1] dark:hover:bg-[#28231F] border border-[#D6CEBE] dark:border-[#332D27] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#7C1D26] dark:text-[#E06C78]" aria-hidden="true" />
            <span>Pag pornire</span>
          </button>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#7C1D26] dark:text-[#F09BA3] bg-[#F2EDE4] dark:bg-[#1D1A17] hover:bg-[#E7DFD1] dark:hover:bg-[#28231F] border border-[#D6CEBE] dark:border-[#332D27] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78] cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
            <span>Sus</span>
          </button>
        </div>
      )}

      <p
        className={`${
          floatingOnly ? 'mt-10 pt-5 border-t border-[#DED7CA] dark:border-[#332D27]' : 'mt-5'
        } pb-12 text-center text-xs text-[#78716C] dark:text-[#A39A8E]`}
      >
        Material educațional cu acces rezervat clasei · Redistribuirea neautorizată este interzisă.
      </p>

      {/* Floating bottom-right navigation button */}
      {shouldRenderFloating && (
        <div
          className="fixed bottom-4 right-4 z-30 flex items-center gap-2 bg-[#FBF9F5]/95 dark:bg-[#1D1A17]/95 backdrop-blur-sm p-1.5 rounded-lg border border-[#D6CEBE] dark:border-[#332D27] shadow-md"
          role="region"
          aria-label="Navigare rapidă"
        >
          {!floatingSusOnly && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1C1917] dark:text-[#F5F2EB] hover:bg-[#F2EDE4] dark:hover:bg-[#28231F] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#7C1D26] dark:text-[#E06C78]" aria-hidden="true" />
              <span>Pag pornire</span>
            </button>
          )}

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Înapoi sus"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sus</span>
          </button>
        </div>
      )}
    </>
  );
};
