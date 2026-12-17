import { Link } from 'react-router-dom';
import { MapPin, Users, Info, ArrowUpRight, Palette, AlertTriangle } from 'lucide-react';
import { STADIUMS } from '../../data/stadiums';

export default function StadiumShowcase() {
  return (
    <section className="border-y border-slate-800/80 bg-slate-900/40">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Stadium Profiles
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            Pakistan&apos;s Premier Cricket Arenas
          </h2>
          <p className="mt-2 text-sm text-slate-400 sm:text-base">
            Capacity figures, enclosure names, seat colours and current rebuild status, taken from
            the project brief and stadium photos and plans.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          {STADIUMS.map((stadium) => {
            const isRebuildNotice = stadium.statusTone === 'amber';
            return (
              <div
                key={stadium.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-slate-800 bg-slate-950/90 shadow-xl"
              >
                {/* Hero Image */}
                <div className="relative h-60 sm:h-64">
                  <img
                    src={stadium.heroImage}
                    alt={stadium.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
                  <div className="absolute left-4 top-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shadow-md ${
                        isRebuildNotice
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-emerald-500 text-slate-950'
                      }`}
                    >
                      {stadium.statusBadge}
                    </span>
                  </div>
                  <div className="absolute bottom-4 left-5 right-5">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                      <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                      {stadium.city}, {stadium.province}
                    </div>
                    <h3 className="mt-1 font-display text-2xl font-bold text-white">
                      {stadium.name}
                    </h3>
                    {stadium.officialName !== stadium.name && (
                      <p className="text-xs text-slate-300">
                        Officially: {stadium.officialName}
                      </p>
                    )}
                  </div>
                </div>

                {/* Details */}
                <div className="flex flex-1 flex-col p-6">
                  {/* Capacity Strip */}
                  <div className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:grid-cols-2">
                    <div>
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        <Users className="h-3.5 w-3.5 text-emerald-400" />
                        Capacity
                      </p>
                      <p className="mt-1 font-display text-lg font-bold text-white">
                        {stadium.capacity.headline}
                      </p>
                      <p className="text-xs text-slate-400">{stadium.capacity.iccOfficial}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        PCB Redevelopment Target
                      </p>
                      <p className="mt-1 text-sm font-semibold text-emerald-300">
                        {stadium.capacity.pcbTarget}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {stadium.stats.totalEnclosures} Enclosures • {stadium.stats.tierCount} Tiers
                      </p>
                    </div>
                  </div>

                  {/* Renovation / December 2026 Update */}
                  <div
                    className={`mt-4 flex gap-3 rounded-xl border p-3.5 text-xs leading-relaxed ${
                      isRebuildNotice
                        ? 'border-amber-500/30 bg-amber-500/10 text-amber-100'
                        : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-100'
                    }`}
                  >
                    {isRebuildNotice ? (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    ) : (
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    )}
                    <p>{stadium.renovationUpdate}</p>
                  </div>

                  {/* Authentic Stadium Color Palette */}
                  <div className="mt-5">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                      <Palette className="h-3.5 w-3.5 text-emerald-400" />
                      Seat Colours
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {stadium.seatColors.description}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {stadium.seatColors.swatches.map((swatch) => (
                        <span
                          key={swatch.name}
                          className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300"
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full border border-white/20"
                            style={{ backgroundColor: swatch.hex }}
                          />
                          {swatch.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Action Footer */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5">
                    <Link
                      to={`/stadiums#${stadium.id}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 transition hover:text-emerald-300"
                    >
                      Inspect All {stadium.stats.totalEnclosures} Enclosures
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to={`/matches?stadium=${stadium.id}`}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:border-emerald-500/50 hover:bg-slate-800"
                    >
                      View Matches
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
