import React from 'react';
import { getInitials, getPalette } from '../lib/avatars';

interface AvatarProps {
  name: string;
  color?: string;
  emoji?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  online?: boolean;
  showStatus?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-7 h-7 text-[11px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-lg',
  xl: 'w-20 h-20 text-2xl',
};

const DOT_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-2 h-2 border',
  sm: 'w-2.5 h-2.5 border-2',
  md: 'w-3 h-3 border-2',
  lg: 'w-3.5 h-3.5 border-2',
  xl: 'w-4 h-4 border-2',
};

export const Avatar: React.FC<AvatarProps> = ({
  name,
  color = 'emerald',
  emoji,
  size = 'md',
  online = false,
  showStatus = false,
  className = '',
}) => {
  const palette = getPalette(color);
  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      <div
        className={`${SIZE_CLASSES[size]} rounded-full bg-gradient-to-br ${palette.bg} flex items-center justify-center font-bold text-white shadow-sm select-none`}
      >
        {emoji ? (
          <span className="leading-none">{emoji}</span>
        ) : (
          <span className="tracking-tight">{getInitials(name)}</span>
        )}
      </div>
      {showStatus && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 ${DOT_CLASSES[size]} rounded-full border-white dark:border-slate-900 ${
            online ? 'bg-emerald-500' : 'bg-slate-400'
          }`}
        />
      )}
    </div>
  );
};
