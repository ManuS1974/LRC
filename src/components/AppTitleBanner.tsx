import React from 'react';
import emblemColorImg from '../assets/images/lrc_emblem_color_1798539126681.jpg';

interface AppTitleBannerProps {
  compact?: boolean;
}

export const AppTitleBanner: React.FC<AppTitleBannerProps> = ({ compact = false }) => {
  return (
    <div
      className={`flex items-center justify-center gap-3 sm:gap-5 ${
        compact ? 'py-4 sm:py-5' : 'py-5 sm:py-7'
      }`}
    >
      <img
        src={emblemColorImg}
        alt="Emblemă ilustrată pentru studiul limbii române"
        draggable={false}
        className={`${
          compact
            ? 'w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20'
            : 'w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24'
        } rounded-xl object-cover border border-[#DED7CA] dark:border-[#332D27] shadow-xs shrink-0 bg-[#FBF9F5]`}
      />
      <div className="min-w-0 text-left">
        <h1
          className={`font-serif font-semibold tracking-tight text-[#1C1917] dark:text-[#F5F2EB] leading-[1.12] ${
            compact
              ? 'text-[clamp(1.35rem,3.4vw,2.35rem)]'
              : 'text-[clamp(1.55rem,4.4vw,3.35rem)]'
          }`}
        >
          Limba română{' '}
          <span className="italic font-semibold text-[#7C1D26] dark:text-[#E06C78]">
            corectă
          </span>{' '}
          <span className="font-medium text-[#44403C] dark:text-[#B8B0A4]">(LRC)</span>
        </h1>
        <div className="mt-2 flex items-center gap-2.5" aria-hidden="true">
          <span className="h-px w-10 sm:w-14 bg-[#C7BEB0] dark:bg-[#3F3831]" />
          <span className="w-1.5 h-1.5 rotate-45 bg-[#7C1D26] dark:bg-[#E06C78]" />
          <span className="h-px w-10 sm:w-14 bg-[#C7BEB0] dark:bg-[#3F3831]" />
        </div>
      </div>
    </div>
  );
};
