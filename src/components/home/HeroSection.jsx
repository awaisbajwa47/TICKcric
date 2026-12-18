import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Calendar,
  Layers,
  Armchair,
  ArrowRight,
  RotateCcw,
  Ticket,
} from 'lucide-react';
import { MATCHES } from '../../data/matches';
import {
  DATE_FILTER_OPTIONS,
  MATCH_CATEGORIES,
  VENUE_OPTIONS,
  filterMatches,
} from '../../utils/matchFilters';

function getNextMatchTargetDate() {
  const now = Date.now();
  const sorted = [...MATCHES]
    .map((m) => {
      const target = new Date(`${m.date}T19:00:00+05:00`).getTime();
      return { match: m, target };
    })
    .filter((entry) => Number.isFinite(entry.target) && entry.target > now)
    .sort((a, b) => a.target - b.target);

  if (sorted.length > 0) return sorted[0];
  return {
    match: MATCHES[0],
    target: now + 2 * 24 * 60 * 60 * 1000,
  };
}

function computeCountdownParts(targetMs) {
  const diff = Math.max(0, targetMs - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

export default function HeroSection() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [stadium, setStadium] = useState('all');
  const [dateMode, setDateMode] = useState('any');
  const [dateValue, setDateValue] = useState('');
  const [selectedMatchId, setSelectedMatchId] = useState(MATCHES[0]?.id || '');

  // Live Matchday Countdown (Animation #5: 300ms flip/fade on digit change)
  const nextFixture = useMemo(() => getNextMatchTargetDate(), []);
  const [countdown, setCountdown] = useState(() => computeCountdownParts(nextFixture.target));

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(computeCountdownParts(nextFixture.target));
    }, 1000);
    return () => clearInterval(interval);
  }, [nextFixture.target]);

  const needsDatePicker = ['exact', 'onwards', 'before'].includes(dateMode);

  const matchingFixtures = useMemo(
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

  useEffect(() => {
    if (matchingFixtures.length === 0) {
      setSelectedMatchId('');
    } else if (!matchingFixtures.some((m) => m.id === selectedMatchId)) {
      setSelectedMatchId(matchingFixtures[0].id);
    }
  }, [matchingFixtures, selectedMatchId]);

  const activeMatch =
    matchingFixtures.find((m) => m.id === selectedMatchId) || matchingFixtures[0] || null;

  const hasActiveFilters =
    query.trim() !== '' || category !== 'All' || stadium !== 'all' || dateMode !== 'any';

  const handleReset = () => {
    setQuery('');
    setCategory('All');
    setStadium('all');
    setDateMode('any');
    setDateValue('');
    setSelectedMatchId(MATCHES[0]?.id || '');
  };

  const handleBookSeatNow = (e) => {
    e.preventDefault();
    if (activeMatch) {
      navigate(`/matches/${activeMatch.id}`);
      return;
    }
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (category !== 'All') params.set('category', category);
    if (stadium !== 'all') params.set('stadium', stadium);
    if (dateMode !== 'any') params.set('dateMode', dateMode);
    if (needsDatePicker && dateValue) params.set('date', dateValue);
    navigate(`/matches${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const handleBrowseFiltered = () => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (category !== 'All') params.set('category', category);
    if (stadium !== 'all') params.set('stadium', stadium);
    if (dateMode !== 'any') params.set('dateMode', dateMode);
    if (needsDatePicker && dateValue) params.set('date', dateValue);
    navigate(`/matches${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <section className="relative border-b border-[#213B33] bg-[#101820]">
      {/* Full-Width Slightly Covered Shot Video Hero */}
      <div
        data-testid="home-video-hero"
        className="relative min-h-[430px] w-full overflow-hidden sm:min-h-[500px] lg:min-h-[540px]"
      >
        <video
          src="/media/shot.mp4"
          poster="/media/match-view.jpeg"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        {/* Subtle dark translucent cover so the video remains visible and text pops */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#101820]/90 via-[#101820]/55 to-[#101820]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101820] via-transparent to-[#101820]/45" />

        <div className="relative mx-auto flex min-h-[430px] max-w-7xl flex-col justify-between px-4 py-12 sm:min-h-[500px] sm:px-6 sm:py-14 lg:min-h-[540px] lg:flex-row lg:items-end lg:px-8 lg:pb-16">
          {/* LEFT: Bold Bebas Neue Headline + Ticking Matchday Countdown */}
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#35D07F]/40 bg-[#172B25]/85 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#35D07F] backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-[#35D07F]" />
              Live 3D Stadium Ticketing
            </span>

            <h1 className="mt-4 font-display text-5xl font-bold uppercase leading-[0.94] tracking-wide text-white drop-shadow-lg sm:text-6xl lg:text-7xl">
              THE COUNTDOWN TO{' '}
              <span className="text-[#35D07F]">MATCHDAY</span> BEGINS
            </h1>

            <p className="mt-3 max-w-lg text-sm text-[#9CA3AF] sm:text-base">
              Pick your match, explore the 3D stadium, choose your exact seat, and get your digital
              e-ticket in seconds.
            </p>

            {/* Live Matchday Countdown Strip (Animation #5) */}
            <div className="mt-6 inline-flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#213B33] bg-[#172B25]/85 p-3 backdrop-blur-md">
              {[
                { label: 'Days', value: countdown.days },
                { label: 'Hrs', value: countdown.hours },
                { label: 'Min', value: countdown.minutes },
                { label: 'Sec', value: countdown.seconds },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="flex min-w-[58px] flex-col items-center rounded-xl border border-[#213B33] bg-[#101820]/90 px-3 py-2"
                >
                  <span
                    key={`${unit.label}-${unit.value}`}
                    data-testid={`countdown-${unit.label.toLowerCase()}`}
                    className="animate-countdown-tick font-display text-2xl font-bold leading-none text-white sm:text-3xl"
                  >
                    {unit.value}
                  </span>
                  <span className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-[#9CA3AF]">
                    {unit.label}
                  </span>
                </div>
              ))}
              {nextFixture.match && (
                <div className="hidden pl-2 pr-1 text-left sm:block">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#F5B942]">
                    Next Match
                  </p>
                  <p className="text-xs font-semibold text-white">
                    {nextFixture.match.homeTeam.name} vs {nextFixture.match.awayTeam.name}
                  </p>
                  <p className="text-[11px] text-[#9CA3AF]">{nextFixture.match.city}</p>
                </div>
              )}
            </div>
          </div>

          {/* SLIGHTLY BELOW RIGHT OF VIDEO: Prominent Book Button */}
          <div className="mt-8 flex flex-col items-start gap-2 lg:mt-0 lg:items-end lg:pb-2">
            <button
              type="button"
              data-testid="hero-video-book-btn"
              onClick={() => {
                if (activeMatch) {
                  navigate(`/matches/${activeMatch.id}`);
                } else {
                  navigate('/matches');
                }
              }}
              className="btn-book-feedback inline-flex items-center gap-3 rounded-2xl bg-[#35D07F] px-8 py-4 font-display text-2xl font-bold tracking-wider text-[#101820] shadow-2xl shadow-[#35D07F]/30"
            >
              <Ticket className="h-5 w-5 stroke-[2.5]" />
              BOOK NOW
              <ArrowRight className="h-5 w-5 stroke-[2.5]" />
            </button>
            <span className="text-xs font-medium text-[#9CA3AF]">
              Instant 3D seat selection • Lahore · Karachi · Multan · Rawalpindi
            </span>
          </div>
        </div>
      </div>

      {/* Responsive Match Search + Filter + Quick "Book Seat" Bar */}
      <div className="relative z-10 mx-auto -mt-6 max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
        <form
          onSubmit={handleBookSeatNow}
          data-testid="home-search-bar"
          className="rounded-3xl border border-[#213B33] bg-[#172B25]/95 p-4 shadow-2xl shadow-black/50 backdrop-blur-md sm:p-5"
        >
          {/* Row 1: Search, Category, City/Stadium, Date Filter */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative lg:col-span-4">
              <label htmlFor="home-search-query" className="sr-only">
                Search teams or series
              </label>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
              <input
                id="home-search-query"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search team or series (e.g. Pakistan, PSL)..."
                className="w-full rounded-xl border border-[#213B33] bg-[#101820] py-3 pl-10 pr-3.5 text-sm text-white placeholder-[#9CA3AF] outline-none transition focus:border-[#35D07F]"
              />
            </div>

            <div className="relative lg:col-span-3">
              <label htmlFor="home-category-filter" className="sr-only">
                Match category
              </label>
              <Layers className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#35D07F]" />
              <select
                id="home-category-filter"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full appearance-none rounded-xl border border-[#213B33] bg-[#101820] py-3 pl-10 pr-8 text-sm text-white outline-none transition focus:border-[#35D07F]"
              >
                {MATCH_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative lg:col-span-3">
              <label htmlFor="home-venue-filter" className="sr-only">
                City or stadium
              </label>
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#35D07F]" />
              <select
                id="home-venue-filter"
                value={stadium}
                onChange={(e) => setStadium(e.target.value)}
                className="w-full appearance-none rounded-xl border border-[#213B33] bg-[#101820] py-3 pl-10 pr-8 text-sm text-white outline-none transition focus:border-[#35D07F]"
              >
                {VENUE_OPTIONS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative lg:col-span-2">
              <label htmlFor="home-date-mode" className="sr-only">
                Date filter
              </label>
              <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#35D07F]" />
              <select
                id="home-date-mode"
                value={dateMode}
                onChange={(e) => setDateMode(e.target.value)}
                className="w-full appearance-none rounded-xl border border-[#213B33] bg-[#101820] py-3 pl-10 pr-7 text-sm text-white outline-none transition focus:border-[#35D07F]"
              >
                {DATE_FILTER_OPTIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {needsDatePicker && (
            <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-[#213B33] bg-[#101820] px-3.5 py-2.5">
              <label htmlFor="home-date-value" className="text-xs font-semibold text-white">
                {dateMode === 'exact'
                  ? 'Choose Exact Match Date:'
                  : dateMode === 'onwards'
                    ? 'Show Matches On or After:'
                    : 'Show Matches Before:'}
              </label>
              <input
                id="home-date-value"
                type="date"
                value={dateValue}
                onChange={(e) => setDateValue(e.target.value)}
                className="rounded-lg border border-[#2E5247] bg-[#172B25] px-3 py-1.5 text-xs font-medium text-white outline-none focus:border-[#35D07F]"
              />
            </div>
          )}

          {/* Row 2: Direct Match Selection + Prominent "Book Seat in 3D" CTA */}
          <div className="mt-4 flex flex-col gap-3 border-t border-[#213B33] pt-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
              {matchingFixtures.length > 0 ? (
                <>
                  <label
                    htmlFor="home-quick-match-select"
                    className="shrink-0 text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]"
                  >
                    Match ({matchingFixtures.length}):
                  </label>
                  <select
                    id="home-quick-match-select"
                    data-testid="home-quick-match-select"
                    value={activeMatch?.id || ''}
                    onChange={(e) => setSelectedMatchId(e.target.value)}
                    className="w-full rounded-xl border border-[#2E5247] bg-[#101820] px-3.5 py-2.5 text-sm font-medium text-white outline-none focus:border-[#35D07F]"
                  >
                    {matchingFixtures.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.homeTeam.name} vs {m.awayTeam.name} ({m.format}) — {m.displayDate} ·{' '}
                        {m.city}
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <p className="text-sm text-[#F5B942]">
                  No matches fit those filters yet. Try clearing a filter or choosing another date.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#2E5247] bg-[#101820] px-3.5 py-3 text-xs font-semibold text-[#9CA3AF] transition hover:border-[#35D07F]/50 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              )}

              {matchingFixtures.length > 1 && (
                <button
                  type="button"
                  onClick={handleBrowseFiltered}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#2E5247] bg-[#101820] px-4 py-3 text-xs font-semibold text-white transition hover:border-[#35D07F]/50"
                >
                  View All ({matchingFixtures.length})
                </button>
              )}

              <button
                type="submit"
                disabled={!activeMatch}
                data-testid="home-book-seat-btn"
                className="btn-book-feedback inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#35D07F] px-6 py-3 text-sm font-bold text-[#101820] shadow-lg shadow-[#35D07F]/20 disabled:cursor-not-allowed disabled:bg-[#213B33] disabled:text-[#9CA3AF] disabled:shadow-none sm:flex-none"
              >
                <Armchair className="h-4 w-4" />
                Book Seat in 3D
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
