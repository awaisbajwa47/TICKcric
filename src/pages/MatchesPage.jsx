import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, MapPin, Calendar, RotateCcw } from 'lucide-react';
import { MATCHES } from '../data/matches';
import {
  DATE_FILTER_OPTIONS,
  FEATURED_FILTER_PILLS,
  VENUE_OPTIONS,
  filterMatches,
} from '../utils/matchFilters';
import MatchCard from '../components/common/MatchCard';
import MatchCardSkeleton from '../components/common/MatchCardSkeleton';
import PageHeroBanner from '../components/common/PageHeroBanner';

export default function MatchesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [stadium, setStadium] = useState(searchParams.get('stadium') || 'all');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [dateMode, setDateMode] = useState(searchParams.get('dateMode') || 'any');
  const [dateValue, setDateValue] = useState(searchParams.get('date') || '');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 240);
    return () => clearTimeout(t);
  }, []);

  const needsDatePicker = ['exact', 'onwards', 'before'].includes(dateMode);

  const filtered = useMemo(
    () =>
      filterMatches(MATCHES, {
        query,
        category,
        stadium,
        dateMode,
        dateValue: needsDatePicker ? dateValue : '',
      }),
    [query, category, stadium, dateMode, dateValue, needsDatePicker]
  );

  const hasFilters =
    query.trim() !== '' || stadium !== 'all' || category !== 'All' || dateMode !== 'any';

  const resetFilters = () => {
    setQuery('');
    setStadium('all');
    setCategory('All');
    setDateMode('any');
    setDateValue('');
    setSearchParams({});
  };

  return (
    <div>
      {/* Compact Horizontal Match View Banner (~15% viewport height) */}
      <PageHeroBanner
        eyebrow="Live Fixtures"
        title="UPCOMING MATCHES"
        subtitle="Select any match to open the 3D stadium and choose your exact seat."
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Category / Format Quick Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {FEATURED_FILTER_PILLS.map((pill) => (
            <button
              key={pill}
              type="button"
              onClick={() => setCategory(pill)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                category === pill
                  ? 'bg-[#35D07F] text-[#101820] shadow-sm shadow-[#35D07F]/20'
                  : 'border border-[#213B33] bg-[#172B25] text-[#9CA3AF] hover:border-[#35D07F]/40 hover:text-white'
              }`}
            >
              {pill}
            </button>
          ))}
        </div>

        {/* Search, City/Stadium & Date Filter Row */}
        <div className="mt-4 grid gap-3 rounded-2xl border border-[#213B33] bg-[#172B25] p-4 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search team, series, or city..."
              className="w-full rounded-xl border border-[#213B33] bg-[#101820] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#9CA3AF] outline-none focus:border-[#35D07F]"
            />
          </div>

          <div className="relative lg:col-span-3">
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#35D07F]" />
            <select
              value={stadium}
              onChange={(e) => setStadium(e.target.value)}
              aria-label="Filter by city or stadium"
              className="w-full appearance-none rounded-xl border border-[#213B33] bg-[#101820] py-2.5 pl-10 pr-8 text-sm text-white outline-none focus:border-[#35D07F]"
            >
              {VENUE_OPTIONS.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>

          <div className="relative lg:col-span-3">
            <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#35D07F]" />
            <select
              value={dateMode}
              onChange={(e) => setDateMode(e.target.value)}
              aria-label="Filter by date"
              className="w-full appearance-none rounded-xl border border-[#213B33] bg-[#101820] py-2.5 pl-10 pr-8 text-sm text-white outline-none focus:border-[#35D07F]"
            >
              {DATE_FILTER_OPTIONS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center lg:col-span-1">
            {hasFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex w-full items-center justify-center gap-1 rounded-xl border border-[#2E5247] bg-[#101820] px-3 py-2.5 text-xs font-semibold text-[#9CA3AF] transition hover:border-[#35D07F]/50 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            ) : (
              <span className="w-full text-center text-xs font-semibold text-[#9CA3AF]">
                {filtered.length} shown
              </span>
            )}
          </div>

          {needsDatePicker && (
            <div className="flex flex-wrap items-center gap-3 border-t border-[#213B33] pt-3 sm:col-span-2 lg:col-span-12">
              <label htmlFor="matches-date-value" className="text-xs font-semibold text-white">
                {dateMode === 'exact'
                  ? 'Exact Date:'
                  : dateMode === 'onwards'
                    ? 'On or After:'
                    : 'Before Date:'}
              </label>
              <input
                id="matches-date-value"
                type="date"
                value={dateValue}
                onChange={(e) => setDateValue(e.target.value)}
                className="rounded-lg border border-[#2E5247] bg-[#101820] px-3 py-1.5 text-xs font-medium text-white outline-none focus:border-[#35D07F]"
              />
            </div>
          )}
        </div>

        {/* Results with Skeleton Shimmer + Staggered Fade-Up */}
        {isLoading ? (
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <MatchCardSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#213B33] bg-[#172B25] p-12 text-center">
            <p className="font-display text-2xl font-bold text-white">No Matching Fixtures</p>
            <p className="mt-1 text-sm text-[#9CA3AF]">
              Try clearing a filter or selecting a broader date range.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-book-feedback mt-4 rounded-xl bg-[#35D07F] px-5 py-2.5 text-xs font-bold text-[#101820]"
            >
              Show All Matches
            </button>
          </div>
        ) : (
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((match, idx) => (
              <MatchCard key={match.id} match={match} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
