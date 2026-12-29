import React from 'react';
import { ArrowUp } from 'lucide-react';

interface ScrollNavControlsProps {
  showFloating?: boolean;
}

export const ScrollNavControls: React.FC<ScrollNavControlsProps> = ({
  showFloating = true,
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <p className="mt-10 pt-5 pb-14 border-t border-[#DED7CA] dark:border-[#332D27] text-center text-xs text-[#78716C] dark:text-[#A39A8E]">
        Material educațional cu acces rezervat clasei · Redistribuirea neautorizată este interzisă.
      </p>

      {showFloating && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Înapoi sus"
          className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#7C1D26] dark:bg-[#9E2A35] hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md border border-[#64151D] dark:border-[#B23B46] shadow-md transition-colors whitespace-nowrap shrink-0 min-h-[38px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78]"
        >
          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Sus</span>
        </button>
      )}
    </>
  );
};
