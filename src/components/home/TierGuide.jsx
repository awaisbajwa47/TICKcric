import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Layers, Info, CheckCircle2 } from 'lucide-react';
import { STADIUMS, getTierMeta } from '../../data/stadiums';
import SeatingPlanExplorer from '../stadium/SeatingPlanExplorer';
import { loadCheckoutDraft } from '../../utils/checkoutSession';

export default function TierGuide() {
  const location = useLocation();
  const restoredDraft = location.state?.restoreCheckoutDraft
    ? location.state?.restoredDraft || loadCheckoutDraft()
    : null;

  const [activeStadiumId, setActiveStadiumId] = useState(() => {
    if (restoredDraft?.stadiumId && STADIUMS.some((s) => s.id === restoredDraft.stadiumId)) {
      return restoredDraft.stadiumId;
    }
    return STADIUMS[0].id;
  });

  useEffect(() => {
    if (location.state?.restoreCheckoutDraft) {
      const target = document.getElementById('seating-explorer');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [location.state]);

  const activeStadium = STADIUMS.find((s) => s.id === activeStadiumId) || STADIUMS[0];

  return (
    <section id="seating-explorer" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-emerald-400">
            <Layers className="h-4 w-4" />
            Seating Plan &amp; Enclosures
          </div>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            Enclosures &amp; Ticket Categories
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">
            Switch between Lahore and Karachi to see every enclosure name, its ticket category and,
            where we have a reliable plan, its position in the stadium.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1">
          {STADIUMS.map((stadium) => (
            <button
              key={stadium.id}
              type="button"
              onClick={() => setActiveStadiumId(stadium.id)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                activeStadiumId === stadium.id
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {stadium.city === 'Lahore' ? 'Gaddafi Stadium (Lahore)' : 'National Stadium (Karachi)'}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8">
        <SeatingPlanExplorer key={activeStadium.id} stadium={activeStadium} />
      </div>

      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-xs leading-relaxed text-slate-300 sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
        <div>
          <span className="font-semibold text-white">Capacity: </span>
          {activeStadium.capacity.breakdownNote}
        </div>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {activeStadium.tiers.map((tier) => {
          const color = getTierMeta(activeStadium.id, tier.colorKey);
          return (
            <div
              key={tier.id}
              className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-3.5 w-3.5 rounded-sm border border-white/25"
                    style={{ backgroundColor: color.hex }}
                  />
                  <h3 className="font-display text-lg font-bold text-white">{tier.name}</h3>
                </div>
                <span className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-xs font-semibold text-slate-300">
                  Price TBA
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-400 sm:text-sm">{tier.features}</p>
              <div className="mt-4 border-t border-slate-800/80 pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Enclosures ({tier.enclosures.length})
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {tier.enclosures.map((enclosure) => (
                    <span
                      key={enclosure}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/90 px-2.5 py-1.5 text-xs font-medium text-slate-200"
                    >
                      <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                      {enclosure}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
