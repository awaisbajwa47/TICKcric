import SafeImage from './SafeImage';

/**
 * Compact horizontal match-view banner (~12–18% of viewport height)
 * displayed at the top of Matches, My Tickets, and Help pages.
 */
export default function PageHeroBanner({ eyebrow, title, subtitle, action }) {
  return (
    <section
      data-testid="page-hero-banner"
      className="relative h-36 w-full overflow-hidden border-b border-[#213B33] bg-[#101820] sm:h-44"
    >
      <SafeImage
        src="/media/match-view.jpeg"
        alt="Live cricket match stadium atmosphere under floodlights"
        compact
        className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#101820]/95 via-[#101820]/70 to-[#172B25]/60" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#101820] via-transparent to-[#101820]/40" />

      <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-5 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:pb-6 lg:px-8">
        <div>
          {eyebrow && (
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#35D07F]">
              {eyebrow}
            </p>
          )}
          <h1 className="mt-1 font-display text-3xl font-bold tracking-wide text-white sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 max-w-2xl text-xs text-[#9CA3AF] sm:text-sm">{subtitle}</p>
          )}
        </div>

        {action && <div className="mt-3 shrink-0 sm:mt-0">{action}</div>}
      </div>
    </section>
  );
}
