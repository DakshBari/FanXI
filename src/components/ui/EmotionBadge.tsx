import React from 'react';
import {
  AlertTriangle,
  Flame,
  Frown,
  HeartHandshake,
  ShieldCheck,
  Smile,
  Sparkles,
  Zap,
} from 'lucide-react';
import { EMOTIONS } from '../../data/mockData';
import { EmotionId } from '../../types/fanxi';

export const EmotionIcon: React.FC<{ emotion: EmotionId; className?: string }> = ({
  emotion,
  className = 'h-4 w-4',
}) => {
  switch (emotion) {
    case 'excited':
      return <Flame className={className} />;
    case 'nervous':
      return <AlertTriangle className={className} />;
    case 'frustrated':
      return <Zap className={className} />;
    case 'confident':
      return <ShieldCheck className={className} />;
    case 'disappointed':
      return <Frown className={className} />;
    case 'happy':
      return <Smile className={className} />;
    case 'shocked':
      return <Sparkles className={className} />;
    case 'hopeful':
      return <HeartHandshake className={className} />;
  }
};

export const EmotionIndicator: React.FC<{
  emotion: EmotionId;
  compact?: boolean;
}> = ({ emotion, compact = false }) => {
  const meta = EMOTIONS[emotion];
  return (
    <span className={`inline-flex items-center gap-1.5 font-medium ${meta.textClass} ${compact ? 'text-xs' : 'text-sm'}`}>
      <EmotionIcon emotion={emotion} className={compact ? 'h-3.5 w-3.5 shrink-0' : 'h-4 w-4 shrink-0'} />
      <span className="whitespace-nowrap">{meta.label}</span>
    </span>
  );
};
