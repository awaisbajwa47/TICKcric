import { Link } from 'react-router-dom';
import { MapPin, Users, AlertTriangle, Info, CheckCircle2, Palette, ArrowRight } from 'lucide-react';
import { STADIUMS, getTierMeta } from '../data/stadiums';
import SeatingPlanExplorer from '../components/stadium/SeatingPlanExplorer';
import SafeImage from '../components/common/SafeImage';
import ErrorBoundary from '../components/common/ErrorBoundary';

export default function StadiumsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Stadium Profiles
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
          Stadiums, Enclosures &amp; Seating Tiers
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400 sm:text-base">
          Complete venue specifications for Gaddafi Stadium Lahore, National Stadium Karachi,
          Multan Cricket Stadium, and Rawalpindi Cricket Stadium (Pindi Stadium): enclosure names,
          ticket categories, seat colours and venue updates.
        </p>
      </div>

      <div className="mt-10 space-y-14">
        {STADIUMS.map((stadium) => {
          const isRebuild = stadium.statusTone === 'amber';
          return (
            <section
              key={stadium.id}
              id={stadium.id}
              className="scroll-mt-28 overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/60"
            >
              {/* Top Banner */}
              <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
                      isRebuild ? 'bg-amber-400 text-slate-950' : 'bg-emerald-500 text-slate-950'
                    }`}
                  >
                    {stadium.statusBadge}
                  </span>
                  <h2 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
                    {stadium.name}
                  </h2>
                  {stadium.officialName !== stadium.name && (
                    <p className="mt-0.5 text-sm text-slate-300">
                      Officially: {stadium.officialName}
                    </p>
                  )}
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-400">
                    <MapPin className="h-4 w-4 text-emerald-400" />
                    {stadium.city}, {stadium.province}, {stadium.country}
                  </p>

                  {/* Capacity Specs */}
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                        <Users className="h-3.5 w-3.5 text-emerald-400" />
                        Capacity
                      </p>
                      <p className="mt-1 font-display text-xl font-bold text-white">
                        {stadium.capacity.headline}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">{stadium.capacity.iccOfficial}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
                      <p className="text-xs font-semibold text-slate-400">PCB Redevelopment</p>
                      <p className="mt-1 text-sm font-bold text-emerald-300">
                        {stadium.capacity.pcbTarget}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {stadium.capacity.preRenovation}
                      </p>
                    </div>
                  </div>

                  {/* Update Banner */}
                  <div
                    className={`mt-4 flex gap-3 rounded-2xl border p-4 text-xs leading-relaxed sm:text-sm ${
                      isRebuild
                        ? 'border-amber-500/30 bg-amber-500/10 text-amber-100'
                        : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-100'
                    }`}
                  >
                    {isRebuild ? (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    ) : (
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    )}
                    <p>{stadium.renovationUpdate}</p>
                  </div>

                  {/* Transparent Source Data Verification Notes (e.g. RCS4.png Buksh spelling discrepancy) */}
                  {stadium.openQuestions?.length > 0 && !isRebuild && (
                    <div
                      data-testid={`data-verification-note-${stadium.id}`}
                      className="mt-3 flex gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-100"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      <div className="space-y-1">
                        {stadium.openQuestions.map((note, idx) => (
                          <p key={idx}>{note}</p>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Color Swatches */}
                  <div className="mt-5">
                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      <Palette className="h-3.5 w-3.5 text-emerald-400" />
                      Seat Colours
                    </p>
                    <p className="mt-1 text-xs text-slate-300">{stadium.seatColors.description}</p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {stadium.seatColors.swatches.map((sw) => (
                        <span
                          key={sw.name}
                          className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-950 px-3 py-1 text-xs text-slate-200"
                        >
                          <span
                            className="h-3 w-3 rounded-full border border-white/25"
                            style={{ backgroundColor: sw.hex }}
                          />
                          {sw.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Gallery */}
                <div className="space-y-3 lg:col-span-5">
                  <div className="overflow-hidden rounded-2xl border border-slate-800">
                    <SafeImage
                      src={stadium.gallery[0]?.src}
                      alt={stadium.gallery[0]?.caption || stadium.name}
                      placeholderTitle={stadium.name}
                      placeholderSubtitle="Stadium photo unavailable"
                      className="h-56 w-full object-cover sm:h-64"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {stadium.gallery.slice(1).map((img) => (
                      <div
                        key={img.src}
                        className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950"
                      >
                        <SafeImage
                          src={img.src}
                          alt={img.caption}
                          compact
                          className="h-28 w-full object-cover"
                          loading="lazy"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Enclosures Table / Cards */}
              <div className="border-t border-slate-800 bg-slate-950/60 p-6 sm:p-8">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white">
                      Enclosures by Ticket Category
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      {stadium.capacity.breakdownNote}
                    </p>
                  </div>
                  <Link
                    to={`/matches?stadium=${stadium.id}`}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
                  >
                    Matches at {stadium.city}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="mt-6">
                  <ErrorBoundary
                    variant="section"
                    resetKey={stadium.id}
                    title="Stadium Map Unavailable"
                    message="Could not render the seating explorer for this stadium."
                  >
                    <SeatingPlanExplorer stadium={stadium} />
                  </ErrorBoundary>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {stadium.tiers.map((tier) => (
                    <div
                      key={tier.id}
                      className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3 w-3 rounded-full border border-white/25"
                            style={{ backgroundColor: getTierMeta(stadium.id, tier.colorKey).hex }}
                          />
                          <h4 className="font-display text-base font-bold text-white">
                            {tier.name}
                          </h4>
                        </div>
                        <span className="text-xs font-semibold text-slate-400">
                          Price TBA
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-400">
                        {tier.features}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {tier.enclosures.map((enc) => {
                          const seg = stadium.layout?.find(
                            (s) => s.name.toLowerCase() === enc.toLowerCase()
                          );
                          return (
                            <span
                              key={enc}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs text-slate-200"
                            >
                              <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                              <span>{enc}</span>
                              {seg?.gate ? (
                                <span className="text-[10px] text-slate-400">· G{seg.gate}</span>
                              ) : null}
                              {seg?.indicatedCapacity ? (
                                <span className="text-[10px] font-semibold text-emerald-300">
                                  · {seg.indicatedCapacity.toLocaleString()} seats
                                </span>
                              ) : null}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
