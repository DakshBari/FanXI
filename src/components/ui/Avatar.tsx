import React, { useState } from 'react';

interface AvatarProps {
  name: string;
  avatarUrl: string | null;
  initials: string;
  accentHex?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  ring?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-7 w-7 text-[11px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-20 w-20 text-xl',
};

export const Avatar: React.FC<AvatarProps> = ({
  name,
  avatarUrl,
  initials,
  accentHex = '#A3E635',
  size = 'md',
  ring = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const showImage = Boolean(avatarUrl) && !imgFailed;

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-[#131C31] flex items-center justify-center font-display font-semibold text-slate-100 select-none ${
        SIZE_CLASSES[size]
      } ${ring ? 'ring-2 ring-[#A3E635] ring-offset-2 ring-offset-[#070B14]' : 'border border-slate-700/70'}`}
    >
      {showImage ? (
        <img
          src={avatarUrl!}
          alt={`${name} profile avatar`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : name.toLowerCase().includes('karan') ? (
        /* Custom SVG illustrated cricket fan portrait for Karan */
        <svg viewBox="0 0 80 80" className="h-full w-full" aria-label={`${name} illustrated avatar`}>
          <defs>
            <linearGradient id="karanBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E1B4B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" fill="url(#karanBg)" />
          <circle cx="40" cy="31" r="14" fill="#D99B78" />
          <path d="M26 28c1-10 8-15 14-15 8 0 14 5 14 15-3-4-7-6-14-6s-11 2-14 6z" fill="#1E293B" />
          <path d="M20 76c2-15 10-22 20-22s18 7 20 22H20z" fill="#FB7185" fillOpacity="0.85" />
          <path d="M35 37c2.5 2 7.5 2 10 0" stroke="#47281B" strokeWidth="2" strokeLinecap="round" fill="none" />
          <circle cx="35" cy="30" r="1.8" fill="#1E293B" />
          <circle cx="45" cy="30" r="1.8" fill="#1E293B" />
          <path d="M27 22h26l-3-6H30l-3 6z" fill="#A3E635" />
        </svg>
      ) : (
        <div
          className="h-full w-full flex items-center justify-center font-display font-bold"
          style={{
            background: `linear-gradient(135deg, ${accentHex}28 0%, #0F172A 100%)`,
            color: accentHex,
          }}
        >
          {initials}
        </div>
      )}
    </div>
  );
};
