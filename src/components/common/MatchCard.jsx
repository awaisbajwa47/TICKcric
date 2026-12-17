import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, ArrowRight, Flame } from 'lucide-react';
import TeamFlag from './TeamFlag';

export default function MatchCard({ match, index = 0, animateEntrance = true, className = '' }) {
  return (
    <article
      style={animateEntrance ? { animationDelay: `${Math.min(index, 7) * 100}ms` } : undefined}
      className={`match-card-lift group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#213B33] bg-[#172B25] ${
        animateEntrance ? 'animate-fade-up' : ''
      } ${className}`}
    >
      {/* Top Matchup Banner with Original Team Flags Behind Team Names */}
      <div className="relative h-40 overflow-hidden border-b border-[#213B33] bg-[#101820]">
        {/* Split Authentic Team Flag Backdrop */}
        <div className="absolute inset-0 grid grid-cols-2">
          <div className="relative overflow-hidden">
            <TeamFlag
              code={match.homeTeam.code}
              title={`${match.homeTeam.name} flag`}
              className="h-full w-full scale-105 object-cover opacity-55 transition-transform duration-300 group-hover:scale-110"
            />
          </div>
          <div className="relative overflow-hidden">
            <TeamFlag
              code={match.awayTeam.code}
              title={`${match.awayTeam.name} flag`}
              className="h-full w-full scale-105 object-cover opacity-55 transition-transform duration-300 group-hover:scale-110"
            />
          </div>
        </div>

        {/* Contrast Gradient Overlay so Team Names Pop Crisp & Clean */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#101820] via-[#101820]/65 to-[#101820]/45" />
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/15" />

        {/* Format & Optional Low-Stock Pulsing Badge */}
        <div className="relative z-10 flex items-center justify-between gap-2 px-4 pt-3.5">
          <span className="rounded-md border border-[#35D07F]/40 bg-[#101820]/85 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#35D07F] backdrop-blur-sm">
            {match.format}
          </span>

          {match.lowStock ? (
            <span
              data-testid="low-stock-badge"
              className="animate-low-stock inline-flex items-center gap-1 rounded-full border border-[#F5B942]/60 bg-[#F5B942]/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F5B942] backdrop-blur-sm"
            >
              <Flame className="h-3 w-3" />
              Few Seats Left
            </span>
          ) : (
            <span className="max-w-[60%] truncate text-[11px] font-medium text-[#9CA3AF]">
              {match.series}
            </span>
          )}
        </div>

        {/* Matchup Title Directly Over the Team Flags */}
        <div className="relative z-10 flex h-[calc(100%-36px)] flex-col items-center justify-center px-4 pb-3 text-center">
          <div className="flex items-center justify-center gap-2.5">
            <span className="h-5 w-7 overflow-hidden rounded border border-white/30 shadow-sm">
              <TeamFlag code={match.homeTeam.code} title={match.homeTeam.name} />
            </span>
            <span className="rounded-full bg-[#101820]/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#F5B942] ring-1 ring-[#F5B942]/30">
              VS
            </span>
            <span className="h-5 w-7 overflow-hidden rounded border border-white/30 shadow-sm">
              <TeamFlag code={match.awayTeam.code} title={match.awayTeam.name} />
            </span>
          </div>

          <h3 className="mt-2 font-display text-2xl font-bold leading-none tracking-wide text-white drop-shadow-md">
            {match.homeTeam.name} <span className="text-[#35D07F]">VS</span> {match.awayTeam.name}
          </h3>
        </div>
      </div>

      {/* Match Venue, Schedule & Book Button (No "From PKR 1,500") */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div className="space-y-2 text-xs text-white/90">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#35D07F]" />
            <span className="truncate font-medium text-white">{match.venueName}</span>
          </div>
          <div className="flex items-center justify-between gap-2 text-[#9CA3AF]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#35D07F]" />
              {match.displayDate}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#35D07F]" />
              {match.time}
            </span>
          </div>
        </div>

        <div className="mt-4 border-t border-[#213B33] pt-4">
          <Link
            to={`/matches/${match.id}`}
            className="btn-book-feedback inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#35D07F] px-4 py-2.5 text-sm font-bold text-[#101820] shadow-md shadow-[#35D07F]/15"
          >
            Book Seat
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
