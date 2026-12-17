import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  Ticket,
  RefreshCcw,
  MapPin,
  QrCode,
  Mail,
  Search,
  Armchair,
} from 'lucide-react';
import PageHeroBanner from '../components/common/PageHeroBanner';

const HELP_SECTIONS = [
  {
    id: 'booking',
    title: 'Booking & 3D Seat Selection',
    icon: Armchair,
    items: [
      {
        q: 'How do I select my exact seat in the 3D stadium?',
        a: 'Choose a match and click Book Seat to open the 3D stadium. On desktop, hover over any stand to inspect its name, gate, and price, then click to zoom in and pick individual green seats. On mobile, tap & hold a stand or seat to preview details, and quick-tap to open or select.',
      },
      {
        q: 'How many seats can I book in one order?',
        a: 'You can select up to 6 seats per booking inside an enclosure. Selected seats turn yellow and automatically update your Booking Summary total.',
      },
      {
        q: 'Can I preview the ground view from my seat?',
        a: 'Yes. Hover (or tap & hold on mobile) any 3D seat to see a representative stand-view preview in the side panel, or click "View from Seat" at the top of the 3D viewer to look out toward the pitch.',
      },
    ],
  },
  {
    id: 'refunds',
    title: 'Refunds, Cancellations & Rain Delays',
    icon: RefreshCcw,
    items: [
      {
        q: 'What happens if a match is rained off or abandoned?',
        a: 'For official cricket fixtures, refund eligibility typically follows board policy (for example, full refund if zero overs are bowled without a result). On this TICKcric demo platform, no real money is charged — you can remove any demo pass anytime from My Tickets.',
      },
      {
        q: 'Can I change or cancel my seats before checkout?',
        a: 'Yes. You can click any yellow selected seat (or the × icon in Booking Summary) to deselect it. Even on the Checkout page, clicking "Back to Seat Selection" keeps your selected seats so you can adjust them easily.',
      },
    ],
  },
  {
    id: 'directions',
    title: 'Stadium Directions, Gates & Entry',
    icon: MapPin,
    items: [
      {
        q: 'How do I reach Gaddafi Stadium Lahore?',
        a: 'Gaddafi Stadium is located inside the Nishtar Park Sports Complex off Ferozepur Road / Main Boulevard Gulberg, Lahore. Check the Gate number printed on your e-ticket and arrive 60–90 minutes before the toss for security screening and shuttle parking.',
      },
      {
        q: 'How do I reach National Stadium Karachi?',
        a: 'National Stadium Karachi (National Bank Cricket Arena) is situated on Stadium Road near Karsaz & University Road, Karachi. Follow matchday traffic diversions to designated shuttle parking zones and enter via the enclosure gate shown on your ticket.',
      },
      {
        q: 'What items are prohibited inside cricket stadiums?',
        a: 'Standard matchday security rules restrict power banks, glass bottles, sharp objects, fireworks, and large bags. Bring only essentials and keep your e-ticket ready on your phone or printed on paper.',
      },
    ],
  },
  {
    id: 'tickets',
    title: 'Digital E-Tickets, QR Codes & Printing',
    icon: QrCode,
    items: [
      {
        q: 'Where do I find my booked tickets?',
        a: 'All completed demo bookings are saved immediately under My Tickets in the top navigation bar. You can filter by stadium, open full ticket details, download a PDF copy, or print your ticket.',
      },
      {
        q: 'Are TICKcric demo QR codes accepted at official stadium gates?',
        a: 'No. TICKcric is currently a demonstration platform. Each QR code encodes a unique demo booking verification ID (with zero personal information) for previewing the digital e-ticket flow and is not valid for official PCB stadium entry.',
      },
    ],
  },
];

export default function HelpPage() {
  const [search, setSearch] = useState('');
  const [openKey, setOpenKey] = useState('booking-0');

  const trimmed = search.trim().toLowerCase();

  const filteredSections = HELP_SECTIONS.map((sec) => ({
    ...sec,
    items: sec.items.filter(
      (item) =>
        !trimmed ||
        item.q.toLowerCase().includes(trimmed) ||
        item.a.toLowerCase().includes(trimmed) ||
        sec.title.toLowerCase().includes(trimmed)
    ),
  })).filter((sec) => sec.items.length > 0);

  return (
    <div>
      {/* Compact Horizontal Match View Banner (~15% viewport height) */}
      <PageHeroBanner
        eyebrow="Support & FAQ"
        title="HOW CAN WE HELP?"
        subtitle="Quick answers on 3D seat booking, refunds, stadium directions, and digital e-tickets."
      />

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Minimal Search */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search help topics (e.g. refund, directions, QR, seats)..."
            className="w-full rounded-xl border border-[#213B33] bg-[#172B25] py-3 pl-10 pr-4 text-sm text-white placeholder-[#9CA3AF] outline-none focus:border-[#35D07F]"
          />
        </div>

        {/* FAQ Accordions */}
        <div className="mt-7 space-y-5">
          {filteredSections.length === 0 ? (
            <div className="rounded-2xl border border-[#213B33] bg-[#172B25] p-8 text-center text-sm text-[#9CA3AF]">
              No matching help topics found. Try searching for &ldquo;refund&rdquo;,
              &ldquo;directions&rdquo;, or &ldquo;seats&rdquo;.
            </div>
          ) : (
            filteredSections.map((section, secIdx) => {
              const Icon = section.icon;
              return (
                <section
                  key={section.id}
                  style={{ animationDelay: `${secIdx * 100}ms` }}
                  className="animate-fade-up overflow-hidden rounded-2xl border border-[#213B33] bg-[#172B25]"
                >
                  <div className="flex items-center gap-2.5 border-b border-[#213B33] bg-[#101820]/70 px-5 py-3.5">
                    <Icon className="h-4 w-4 text-[#35D07F]" />
                    <h2 className="font-display text-xl font-bold tracking-wide text-white">
                      {section.title}
                    </h2>
                  </div>

                  <div className="divide-y divide-[#213B33]">
                    {section.items.map((item, idx) => {
                      const key = `${section.id}-${idx}`;
                      const isOpen = openKey === key || Boolean(trimmed);
                      return (
                        <div key={key}>
                          <button
                            type="button"
                            onClick={() => setOpenKey(isOpen && !trimmed ? null : key)}
                            aria-expanded={isOpen}
                            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white transition hover:bg-[#1C352D]"
                          >
                            <span>{item.q}</span>
                            <ChevronDown
                              className={`h-4 w-4 shrink-0 text-[#35D07F] transition-transform duration-200 ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                          {isOpen && (
                            <div className="px-5 pb-4 text-xs leading-relaxed text-[#9CA3AF] sm:text-sm">
                              {item.a}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })
          )}
        </div>

        {/* Compact Contact & Quick Links Footer Card */}
        <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-[#213B33] bg-[#172B25] p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#35D07F]/15 text-[#35D07F]">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-lg font-bold tracking-wide text-white">
                Still Need Assistance?
              </p>
              <p className="mt-0.5 text-xs text-[#9CA3AF]">
                Email us at{' '}
                <a
                  href="mailto:support@tickcric.pk"
                  className="font-semibold text-[#35D07F] hover:underline"
                >
                  support@tickcric.pk
                </a>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/matches"
              className="btn-book-feedback inline-flex items-center gap-1.5 rounded-xl bg-[#35D07F] px-4 py-2 text-xs font-bold text-[#101820]"
            >
              <Ticket className="h-3.5 w-3.5" />
              Browse Matches
            </Link>
            <Link
              to="/my-tickets"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2E5247] bg-[#101820] px-4 py-2 text-xs font-semibold text-white hover:border-[#35D07F]/50"
            >
              My Tickets
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
