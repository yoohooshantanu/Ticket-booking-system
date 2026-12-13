import type { ReactElement } from 'react';
import { EVENT_CATEGORIES, type EventCategory } from '../types';
import { ConferenceIcon, MusicIcon, SportsIcon, TheatreIcon } from './Icons';

export interface CategoryMeta {
  label: string;
  badgeClass: string;
  activeClass: string;
  icon: (className?: string) => ReactElement;
}

export const CATEGORY_META: Record<EventCategory, CategoryMeta> = {
  [EVENT_CATEGORIES.CONCERT]: {
    label: 'Concert',
    badgeClass: 'bg-purple-50 text-purple-700 border border-purple-200/80',
    activeClass: 'bg-purple-600 text-white border border-purple-600 shadow-2xs',
    icon: (className = 'h-3.5 w-3.5') => <MusicIcon className={className} />,
  },
  [EVENT_CATEGORIES.CONFERENCE]: {
    label: 'Conference',
    badgeClass: 'bg-sky-50 text-sky-700 border border-sky-200/80',
    activeClass: 'bg-sky-600 text-white border border-sky-600 shadow-2xs',
    icon: (className = 'h-3.5 w-3.5') => <ConferenceIcon className={className} />,
  },
  [EVENT_CATEGORIES.SPORTS]: {
    label: 'Sports',
    badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
    activeClass: 'bg-emerald-600 text-white border border-emerald-600 shadow-2xs',
    icon: (className = 'h-3.5 w-3.5') => <SportsIcon className={className} />,
  },
  [EVENT_CATEGORIES.THEATRE]: {
    label: 'Theatre',
    badgeClass: 'bg-amber-50 text-amber-800 border border-amber-200/80',
    activeClass: 'bg-amber-500 text-white border border-amber-500 shadow-2xs',
    icon: (className = 'h-3.5 w-3.5') => <TheatreIcon className={className} />,
  },
};

interface CategoryBadgeProps {
  category: EventCategory;
}

/**
 * Renders a tinted category pill with its corresponding icon.
 */
export function CategoryBadge({ category }: CategoryBadgeProps) {
  const meta = CATEGORY_META[category];
  if (!meta) {
    return (
      <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700">
        {category}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
    >
      {meta.icon('h-3.5 w-3.5')}
      <span>{meta.label}</span>
    </span>
  );
}
