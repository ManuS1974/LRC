import React, { useState } from 'react';
import { Search, X } from 'lucide-react';

interface CenteredSearchBarProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onEnter?: () => void;
  className?: string;
}

export const CenteredSearchBar: React.FC<CenteredSearchBarProps> = ({
  id,
  value,
  onChange,
  onEnter,
  className = '',
}) => {
  const [focused, setFocused] = useState(false);

  return (
    <div className={`relative w-full max-w-md mx-auto ${className}`}>
      <label htmlFor={id} className="sr-only">
        Caută
      </label>

      {value.length === 0 ? (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 flex items-center justify-center gap-2 text-sm text-[#78716C] dark:text-[#8E867B] transition-opacity ${
            focused ? 'opacity-40' : 'opacity-100'
          }`}
        >
          <Search className="w-4 h-4 text-[#7C1D26] dark:text-[#E06C78] shrink-0" />
          <span>Caută</span>
        </div>
      ) : (
        <Search
          className="w-4 h-4 text-[#7C1D26] dark:text-[#E06C78] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
      )}

      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && onEnter) {
            onEnter();
          }
        }}
        className="w-full px-10 py-2.5 text-sm text-center bg-white dark:bg-[#1D1A17] border border-[#D6CEBE] dark:border-[#332D27] rounded-lg text-[#1C1917] dark:text-[#F5F2EB] focus:outline-none focus:border-[#7C1D26] dark:focus:border-[#E06C78]"
      />

      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Șterge căutarea"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78716C] dark:text-[#A39A8E] hover:text-[#1C1917] dark:hover:text-[#F5F2EB] p-1 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
