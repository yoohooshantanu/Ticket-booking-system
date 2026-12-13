import { useEffect, useState } from 'react';
import { EVENT_CATEGORIES, type EventCategory, type EventSearchParams } from '../types';
import { CATEGORY_META } from './CategoryBadge';
import { MapPinIcon, SearchIcon } from './Icons';

interface SearchFiltersProps {
  initialName?: string;
  onSearch: (params: EventSearchParams) => void;
  onReset: () => void;
  isLoading?: boolean;
}

const EMPTY_FILTERS: EventSearchParams = {
  name: '',
  venue: '',
  category: '',
  from: '',
  to: '',
  minPrice: '',
  maxPrice: '',
};

const CATEGORY_LIST: EventCategory[] = [
  EVENT_CATEGORIES.CONCERT,
  EVENT_CATEGORIES.CONFERENCE,
  EVENT_CATEGORIES.SPORTS,
  EVENT_CATEGORIES.THEATRE,
];

/**
 * Filter panel for searching events by name, venue, dates, category pills/select, and price range (₹).
 */
export function SearchFilters({
  initialName = '',
  onSearch,
  onReset,
  isLoading = false,
}: SearchFiltersProps) {
  const [filters, setFilters] = useState<EventSearchParams>({
    ...EMPTY_FILTERS,
    name: initialName,
  });

  useEffect(() => {
    if (initialName) {
      setFilters((prev) => ({ ...prev, name: initialName }));
    }
  }, [initialName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(filters);
  };

  const handleReset = () => {
    setFilters(EMPTY_FILTERS);
    onReset();
  };

  const toggleCategory = (category: EventCategory) => {
    setFilters((prev) => ({
      ...prev,
      category: prev.category === category ? '' : category,
    }));
  };

  const inputBase =
    'mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Search events"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Name, Venue, From Date, To Date */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5">
          <div>
            <label htmlFor="filter-name" className="block text-xs font-semibold text-slate-700">
              Event Name
            </label>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 mt-0.75 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="filter-name"
                type="text"
                placeholder="Search by artist, event name..."
                value={filters.name ?? ''}
                onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
                className={`${inputBase} pr-3 pl-9`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="filter-venue" className="block text-xs font-semibold text-slate-700">
              Venue
            </label>
            <div className="relative">
              <MapPinIcon className="pointer-events-none absolute top-1/2 left-3 mt-0.75 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="filter-venue"
                type="text"
                placeholder="All Venues or search..."
                value={filters.venue ?? ''}
                onChange={(e) => setFilters((prev) => ({ ...prev, venue: e.target.value }))}
                className={`${inputBase} pr-3 pl-9`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="filter-from" className="block text-xs font-semibold text-slate-700">
              From Date
            </label>
            <input
              id="filter-from"
              type="date"
              value={filters.from ?? ''}
              onChange={(e) => setFilters((prev) => ({ ...prev, from: e.target.value }))}
              className={`${inputBase} px-3 tabular-nums`}
            />
          </div>

          <div>
            <label htmlFor="filter-to" className="block text-xs font-semibold text-slate-700">
              To Date
            </label>
            <input
              id="filter-to"
              type="date"
              value={filters.to ?? ''}
              onChange={(e) => setFilters((prev) => ({ ...prev, to: e.target.value }))}
              className={`${inputBase} px-3 tabular-nums`}
            />
          </div>
        </div>

        {/* Category Pills + Accessible Select */}
        <div className="flex flex-col justify-between lg:col-span-4">
          <div>
            <label htmlFor="filter-category" className="block text-xs font-semibold text-slate-700">
              Category
            </label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {CATEGORY_LIST.map((cat) => {
                const meta = CATEGORY_META[cat];
                const isSelected = filters.category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleCategory(cat)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      isSelected ? meta.activeClass : `${meta.badgeClass} hover:opacity-85`
                    }`}
                  >
                    {meta.icon('h-3.5 w-3.5')}
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <select
            id="filter-category"
            aria-label="Category select"
            value={filters.category ?? ''}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                category: e.target.value as EventCategory | '',
              }))
            }
            className={`${inputBase} mt-2.5 px-3`}
          >
            <option value="">All Categories</option>
            <option value={EVENT_CATEGORIES.CONCERT}>Concert</option>
            <option value={EVENT_CATEGORIES.CONFERENCE}>Conference</option>
            <option value={EVENT_CATEGORIES.SPORTS}>Sports</option>
            <option value={EVENT_CATEGORIES.THEATRE}>Theatre</option>
          </select>
        </div>

        {/* Price Range & Actions */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-3">
          <div>
            <span className="block text-xs font-semibold text-slate-700">Price Range</span>
            <div className="mt-1.5 flex items-center gap-2">
              <div className="relative flex-1">
                <label htmlFor="filter-min-price" className="sr-only">
                  Min Price (₹)
                </label>
                <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-xs font-medium text-slate-400">
                  Min ₹
                </span>
                <input
                  id="filter-min-price"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={filters.minPrice ?? ''}
                  onChange={(e) => setFilters((prev) => ({ ...prev, minPrice: e.target.value }))}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-2.5 pl-12 text-sm text-slate-900 placeholder-slate-400 tabular-nums transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <span className="text-xs font-medium text-slate-400">to</span>

              <div className="relative flex-1">
                <label htmlFor="filter-max-price" className="sr-only">
                  Max Price (₹)
                </label>
                <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-xs font-medium text-slate-400">
                  Max ₹
                </span>
                <input
                  id="filter-max-price"
                  type="number"
                  min="0"
                  placeholder="5,000"
                  value={filters.maxPrice ?? ''}
                  onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: e.target.value }))}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-2.5 pl-13 text-sm text-slate-900 placeholder-slate-400 tabular-nums transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={isLoading}
              onClick={handleReset}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-60"
            >
              Reset Filters
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
            >
              <SearchIcon className="h-4 w-4" />
              <span>Search Events</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
