import { Search, Ticket, QrCode, Box } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    icon: Search,
    title: 'Choose Your Match & Venue',
    description:
      'Browse international T20Is, ODIs, Tests, and HBL PSL fixtures at Gaddafi Stadium Lahore and National Stadium Karachi.',
  },
  {
    step: '02',
    icon: Ticket,
    title: 'Select Your Enclosure & Tier',
    description:
      'Choose from VVIP, VIP, Premium, First Class and General enclosures, named after Pakistani cricket greats, on a map that shows their real positions.',
  },
  {
    step: '03',
    icon: QrCode,
    title: 'Instant Digital Match Pass',
    description:
      'Receive your scannable QR e-ticket with gate guidance, enclosure entry details, and matchday updates.',
  },
];

export default function HowItWorks() {
  return (
    <section className="border-t border-slate-800/80 bg-slate-900/30">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Seamless Matchday Experience
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            How TICKcric Works
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-2xl border border-slate-800 bg-slate-950/80 p-6 transition hover:border-emerald-500/30"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="font-display text-3xl font-bold text-slate-800">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.description}</p>
              </div>
            );
          })}
        </div>

        {/* Upcoming 3D Stadium Roadmap Callout */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-500/25 bg-gradient-to-r from-emerald-950/60 via-slate-900 to-slate-900 p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
              <Box className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-white">
                Interactive 3D Stadium Views — Lahore &amp; Karachi Live Now
              </h3>
              <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                Rotate around Gaddafi Stadium Lahore (original green &amp; white bowl) and National
                Stadium Karachi (original multi-colour pre-demolition stands with both digital
                screens), filter by ticket category, and preview the view from any stand.
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
            Lahore &amp; Karachi: Live in 3D
          </span>
        </div>
      </div>
    </section>
  );
}
