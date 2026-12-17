import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame } from 'lucide-react';
import { MATCHES } from '../../data/matches';
import { FEATURED_FILTER_PILLS, filterMatches } from '../../utils/matchFilters';
import MatchCard from '../common/MatchCard';
import MatchCardSkeleton from '../common/MatchCardSkeleton';

export default function FeaturedMatches() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);

  // Brief shimmer skeleton reveal on mount so layout previews smoothly (Animation #9)
  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 260);
    return () => clearTimeout(t);
  }, []);

  const filteredMatches =
    selectedCategory === 'All'
      ? MATCHES
      : filterMatches(MATCHES, { category: selectedCategory });

  const shouldMarquee = filteredMatches.length >= 2;

  return (
    <section className="mx-auto max-w-7xl overflow-hidden px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#35D07F]">
            <Flame className="h-4 w-4" />
            Upcoming Fixtures
          </div>
          <h2 className="mt-1.5 font-display text-3xl font-bold tracking-wide text-white sm:text-4xl">
            Featured Match Tickets
          </h2>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            Hover over any card to pause and inspect — click Book Seat to open the 3D stadium.
          </p>
        </div>

        {/* Category & Format Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {FEATURED_FILTER_PILLS.map((pill) => (
            <button
              key={pill}
              type="button"
              onClick={() => setSelectedCategory(pill)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedCategory === pill
                  ? 'bg-[#35D07F] text-[#101820] shadow-md shadow-[#35D07F]/20'
                  : 'border border-[#213B33] bg-[#172B25] text-[#9CA3AF] hover:border-[#35D07F]/40 hover:text-white'
              }`}
            >
              {pill}
            </button>
          ))}
        </div>
      </div>

      {/* Skeleton Shimmer → Left-to-Right Moving Upcoming Fixtures Strip */}
      {isLoading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <MatchCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredMatches.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#213B33] bg-[#172B25]/70 p-10 text-center text-sm text-[#9CA3AF]">
          No fixtures in this category yet.
        </div>
      ) : shouldMarquee ? (
        <div
          data-testid="fixtures-marquee"
          className="fixtures-marquee-wrapper relative mt-8 overflow-hidden py-3"
        >
          {/* Soft edge fade masks */}
          <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-8 bg-gradient-to-r from-[#101820] to-transparent sm:w-14" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-8 bg-gradient-to-l from-[#101820] to-transparent sm:w-14" />

          <div className="fixtures-marquee-track gap-5 pr-5">
            {/* Set A */}
            {filteredMatches.map((match, idx) => (
              <div key={`a-${match.id}`} className="w-[300px] shrink-0 sm:w-[340px]">
                <MatchCard match={match} index={idx} animateEntrance={false} className="h-full" />
              </div>
            ))}
            {/* Set B (seamless continuous loop moving Left → Right) */}
            {filteredMatches.map((match, idx) => (
              <div
                key={`b-${match.id}`}
                aria-hidden="true"
                className="w-[300px] shrink-0 sm:w-[340px]"
              >
                <MatchCard match={match} index={idx} animateEntrance={false} className="h-full" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMatches.map((match, idx) => (
            <MatchCard key={match.id} match={match} index={idx} />
          ))}
        </div>
      )}

      <div className="mt-8 text-center">
        <Link
          to="/matches"
          className="btn-book-feedback inline-flex items-center gap-2 rounded-xl border border-[#2E5247] bg-[#172B25] px-6 py-3 text-sm font-semibold text-white hover:border-[#35D07F]/60 hover:bg-[#1E372F]"
        >
          View All Upcoming Matches
          <ArrowRight className="h-4 w-4 text-[#35D07F]" />
        </Link>
      </div>
    </section>
  );
}
