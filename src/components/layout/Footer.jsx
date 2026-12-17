import { Link } from 'react-router-dom';
import { Mail, HelpCircle } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-[#213B33] bg-[#101820] text-[#9CA3AF]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          {/* Brand */}
          <div className="space-y-2.5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-[#35D07F]/35 bg-white p-0.5">
                <img
                  src="/media/logo-tickcric.jpeg"
                  alt="TICKcric Logo"
                  className="h-full w-full rounded-lg object-contain"
                />
              </div>
              <span className="font-display text-2xl font-bold tracking-wider text-white">
                TICK<span className="text-[#35D07F]">CRIC</span>
              </span>
            </Link>
            <p className="max-w-md text-xs leading-relaxed text-[#9CA3AF]">
              Fast 3D cricket ticket booking for Gaddafi Stadium Lahore &amp; National Stadium
              Karachi. Demo platform — fixtures and tickets shown are for demonstration only.
            </p>
          </div>

          {/* Minimal Links */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium">
            <Link to="/matches" className="transition hover:text-[#35D07F]">
              Matches
            </Link>
            <Link to="/my-tickets" className="transition hover:text-[#35D07F]">
              My Tickets
            </Link>
            <Link
              to="/help"
              className="inline-flex items-center gap-1 transition hover:text-[#35D07F]"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#35D07F]" />
              Help &amp; FAQ
            </Link>
            <a
              href="mailto:support@tickcric.pk"
              className="inline-flex items-center gap-1 transition hover:text-[#35D07F]"
            >
              <Mail className="h-3.5 w-3.5 text-[#35D07F]" />
              support@tickcric.pk
            </a>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-[#213B33] pt-5 text-[11px] text-[#9CA3AF] sm:flex-row">
          <p>© {new Date().getFullYear()} TICKcric. All rights reserved.</p>
          <p>Independent demo project — not affiliated with PCB or ICC.</p>
        </div>
      </div>
    </footer>
  );
}
