import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  compact = false,
  className = ''
}) => {
  const { isLight, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
      title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
      className={`inline-flex items-center justify-center gap-1.5 rounded-md border transition-colors ${
        isLight
          ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
          : 'bg-[#1F2937] hover:bg-slate-700 text-slate-200 border-[#303B4D]'
      } ${compact ? 'p-1.5 h-8 w-8' : 'px-3 h-9 text-xs font-medium'} ${className}`}
    >
      {isLight ? (
        <>
          <Moon className="w-3.5 h-3.5 text-slate-700 shrink-0" />
          {!compact && <span>Dark</span>}
        </>
      ) : (
        <>
          <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          {!compact && <span>Light</span>}
        </>
      )}
    </button>
  );
};

export default ThemeToggle;
