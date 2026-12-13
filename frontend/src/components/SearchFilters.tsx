import { useState } from 'react';
import { EVENT_CATEGORIES, type EventCategory, type EventSearchParams } from '../types';

interface SearchFiltersProps {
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

/**
 * Filter bar for searching events by name, venue, category, date range, and price range (₹).
 */
export function SearchFilters({ onSearch, onReset, isLoading = false }: SearchFiltersProps) {
  const [filters, setFilters] = useState<EventSearchParams>(EMPTY_FILTERS);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(filters);
  };

  const handleReset = () => {
    setFilters(EMPTY_FILTERS);
    onReset();
  };

  const inputClass =
    'mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Search events"
      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="filter-name" className="block text-xs font-semibold text-slate-600">
            Event Name
          </label>
          <input
            id="filter-name"
            type="text"
            placeholder="e.g. Rock Night"
            value={filters.name ?? ''}
            onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="filter-venue" className="block text-xs font-semibold text-slate-600">
            Venue
          </label>
          <input
            id="filter-venue"
            type="text"
            placeholder="e.g. National Stadium"
            value={filters.venue ?? ''}
            onChange={(e) => setFilters((prev) => ({ ...prev, venue: e.target.value }))}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="filter-category" className="block text-xs font-semibold text-slate-600">
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category ?? ''}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                category: e.target.value as EventCategory | '',
              }))
            }
            className={inputClass}
          >
            <option value="">All Categories</option>
            <option value={EVENT_CATEGORIES.CONCERT}>Concert</option>
            <option value={EVENT_CATEGORIES.CONFERENCE}>Conference</option>
            <option value={EVENT_CATEGORIES.SPORTS}>Sports</option>
            <option value={EVENT_CATEGORIES.THEATRE}>Theatre</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="filter-min-price" className="block text-xs font-semibold text-slate-600">
              Min Price (₹)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              placeholder="0"
              value={filters.minPrice ?? ''}
              onChange={(e) => setFilters((prev) => ({ ...prev, minPrice: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="filter-max-price" className="block text-xs font-semibold text-slate-600">
              Max Price (₹)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              placeholder="5000"
              value={filters.maxPrice ?? ''}
              onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: e.target.value }))}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-from" className="block text-xs font-semibold text-slate-600">
            From Date
          </label>
          <input
            id="filter-from"
            type="date"
            value={filters.from ?? ''}
            onChange={(e) => setFilters((prev) => ({ ...prev, from: e.target.value }))}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="filter-to" className="block text-xs font-semibold text-slate-600">
            To Date
          </label>
          <input
            id="filter-to"
            type="date"
            value={filters.to ?? ''}
            onChange={(e) => setFilters((prev) => ({ ...prev, to: e.target.value }))}
            className={inputClass}
          />
        </div>

        <div className="flex items-end gap-2 sm:col-span-2">
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            Search
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={handleReset}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Reset
          </button>
        </div>
      </div>
    </form>
  );
}
