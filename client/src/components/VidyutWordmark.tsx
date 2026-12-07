import React from 'react';
import { useTheme } from '../context/ThemeContext';

interface VidyutWordmarkProps {
  /**
   * 'auto' adapts to current ThemeContext (navy in light mode, white in dark mode).
   * 'dark' forces white wordmark (for dark navy panels).
   * 'light' forces deep-navy wordmark (for light surfaces).
   */
  variant?: 'auto' | 'light' | 'dark';
  className?: string;
  alt?: string;
}

export const VidyutWordmark: React.FC<VidyutWordmarkProps> = ({
  variant = 'auto',
  className = 'h-5',
  alt = 'Vidyut'
}) => {
  const { isLight } = useTheme();
  const useNavy = variant === 'light' || (variant === 'auto' && isLight);

  return (
    <img
      src={useNavy ? '/vidyut-wordmark.png' : '/vidyut-wordmark-white.png'}
      alt={alt}
      className={`inline-block w-auto object-contain select-none ${className}`}
    />
  );
};

export default VidyutWordmark;
