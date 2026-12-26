import React, { useEffect, useState } from 'react';
import { Monitor } from 'lucide-react';

export const ProjectionButton: React.FC = () => {
  const [isNativeFullscreen, setIsNativeFullscreen] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return Boolean(document.fullscreenElement);
  });
  const [isExpandedFallback, setIsExpandedFallback] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsNativeFullscreen(active);
      if (active) {
        setIsExpandedFallback(false);
      }
      document.documentElement.classList.toggle(
        'lrc-projection-mode',
        active
      );
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const isActive = isNativeFullscreen || isExpandedFallback;

  const handleToggle = async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        setIsNativeFullscreen(false);
      }
      setIsExpandedFallback(false);
      document.documentElement.classList.remove('lrc-projection-mode');
      return;
    }

    if (isExpandedFallback) {
      setIsExpandedFallback(false);
      document.documentElement.classList.remove('lrc-projection-mode');
      return;
    }

    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
        return;
      }
    } catch {
      // Fallback for restricted iframe embeds where Fullscreen API is blocked
    }

    setIsExpandedFallback(true);
    document.documentElement.classList.add('lrc-projection-mode');
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={isActive}
      aria-label={
        isActive
          ? 'Ieșire din proiecția pe toată pagina'
          : 'Proiecție pe toată pagina'
      }
      title={
        isActive
          ? 'Ieșire din proiecția pe toată pagina'
          : 'Proiecție pe toată pagina'
      }
      className={`hidden md:inline-flex items-center justify-center w-9 h-9 rounded-md border transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D26] dark:focus-visible:outline-[#E06C78] cursor-pointer ${
        isActive
          ? 'bg-[#7C1D26] dark:bg-[#9E2A35] border-[#64151D] dark:border-[#B23B46] text-white'
          : 'bg-[#F2EDE4] dark:bg-[#1D1A17] hover:bg-[#E7DFD1] dark:hover:bg-[#28231F] border-[#D6CEBE] dark:border-[#332D27] text-[#7C1D26] dark:text-[#E06C78]'
      }`}
    >
      <Monitor className="w-4 h-4" aria-hidden="true" />
    </button>
  );
};
