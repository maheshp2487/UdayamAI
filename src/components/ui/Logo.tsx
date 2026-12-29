'use client';

import { useId } from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  tagline?: string;
  contained?: boolean;
  className?: string;
}

export function Logo({
  size = 'md',
  showTagline = true,
  tagline = 'Turn Raw Ideas into Bank-Approved Business',
  contained = true,
  className = '',
}: LogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgGradId = `udayamBg-${uid}`;
  const sunGradId = `udayamSun-${uid}`;
  const sparkGradId = `udayamSpark-${uid}`;

  const iconSizes = {
    sm: 'h-8 w-8',
    md: 'h-9 w-9',
    lg: 'h-11 w-11',
  };

  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl',
  };

  const aiBadgeSizes = {
    sm: 'text-[10px] px-1 py-0.5',
    md: 'text-xs px-1.5 py-0.5',
    lg: 'text-xs px-2 py-0.5',
  };

  const containerPadding = {
    sm: 'px-2 py-1',
    md: 'px-2.5 py-1.5',
    lg: 'px-3.5 py-2',
  };

  return (
    <div
      className={`inline-flex items-center gap-2.5 transition-all duration-200 ${
        contained
          ? `${containerPadding[size]} rounded-2xl bg-gradient-to-b from-amber-50/70 via-white to-amber-50/40 border border-amber-200/90 shadow-2xs hover:border-amber-400 hover:shadow-xs`
          : ''
      } ${className}`}
    >
      <div
        className={`relative ${iconSizes[size]} shrink-0 rounded-xl overflow-hidden shadow-xs ring-1 ring-amber-300/60`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={bgGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="45%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id={sunGradId} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#fef3c7" />
            </linearGradient>
            <linearGradient id={sparkGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#fde68a" />
            </linearGradient>
          </defs>

          <rect width="36" height="36" rx="9" fill={`url(#${bgGradId})`} />
          <circle
            cx="18"
            cy="20"
            r="11"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
          <path d="M18 5 L18 8.5" stroke={`url(#${sunGradId})`} strokeWidth="2" strokeLinecap="round" />
          <path d="M11 8 L13 11" stroke={`url(#${sunGradId})`} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M25 8 L23 11" stroke={`url(#${sunGradId})`} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M6 14 L9.5 15.5" stroke={`url(#${sunGradId})`} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M30 14 L26.5 15.5" stroke={`url(#${sunGradId})`} strokeWidth="1.8" strokeLinecap="round" />
          <path
            d="M10.5 14.5 C10.5 24.5, 25.5 24.5, 25.5 14.5"
            stroke={`url(#${sunGradId})`}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M13 20 C13 16.5, 23 16.5, 23 20 Z"
            fill={`url(#${sunGradId})`}
            opacity="0.95"
          />
          <path
            d="M18 10.5 L19.2 13.2 L22 14.2 L19.2 15.2 L18 18 L16.8 15.2 L14 14.2 L16.8 13.2 Z"
            fill={`url(#${sparkGradId})`}
          />
        </svg>
      </div>

      <div className="flex flex-col justify-center min-w-0">
        <div className="flex items-center space-x-1.5 leading-none">
          <span className={`font-extrabold ${textSizes[size]} tracking-tight text-slate-900`}>
            Udayam
          </span>
          <span
            className={`font-black font-mono ${aiBadgeSizes[size]} rounded-md bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-2xs tracking-wider`}
          >
            AI
          </span>
        </div>
        {showTagline && (
          <span className="hidden 2xl:block text-[10px] text-amber-900/80 font-semibold tracking-normal mt-0.5 truncate max-w-[210px]">
            {tagline}
          </span>
        )}
      </div>
    </div>
  );
}
