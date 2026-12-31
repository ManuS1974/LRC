import React from 'react';
import { ArrowLeft, ArrowUp } from 'lucide-react';

interface ScrollNavControlsProps {
  showFloating?: boolean;
  onGoToLessons?: () => void;
}

export const ScrollNavControls: React.FC<ScrollNavControlsProps> = ({
  showFloating = true,
  onGoToLessons,
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <p className="mt-10 pt-5 pb-14 border-t border-[#DED7CA] dark:border-[#332D27] text-center text-[#78716C] dark:text-[#A39A8E]">
        Material educațional cu acces rezervat clasei · Redistribuirea neautorizată este interzisă.
      </p>

      {onGoToLessons && (
        <button
          type="button"
          onClick={onGoToLessons}
          aria-label="Spre lecții"
          title="Spre lecții"
          className="fixed left-2 sm:left-3 bottom-6 z-30 inline-flex flex-col items-center justify-center gap-2 px-2 py-3.5 font-semibold text-[#7C1D26] dark:text-[#F09BA3] bg-[#F2EDE4]/95 dark:bg-[#1D1A17]/95 hover:bg-[#E7DFD1] dark:hover:bg-[#28231F] rounded-md border border-[#D6CEBE] dark:border-[#332D27] shadow-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78]"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="[writing-mode:vertical-rl] rotate-180 leading-none tracking-wide">
            Spre lecții
          </span>
        </button>
      )}

      {showFloating && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Sus"
          title="Sus"
          className="fixed right-2 sm:right-3 bottom-6 z-30 inline-flex flex-col items-center justify-center gap-2 px-2 py-3.5 font-semibold text-white bg-[#7C1D26]/95 dark:bg-[#9E2A35]/95 hover:bg-[#64151D] dark:hover:bg-[#85222C] rounded-md border border-[#64151D] dark:border-[#B23B46] shadow-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78]"
        >
          <ArrowUp className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="[writing-mode:vertical-rl] rotate-180 leading-none tracking-wide">
            Sus
          </span>
        </button>
      )}
    </>
  );
};
