import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Map as MapIcon, RotateCcw } from 'lucide-react';
import ErrorBoundary from '../common/ErrorBoundary';
import StadiumMap from './StadiumMap';
import SeatGrid from '../seating/SeatGrid';
import { isWebGLAvailable } from '../../utils/webgl';

const Stadium3D = lazy(() => import('./Stadium3D'));

/**
 * Resilient wrapper around Stadium3D:
 * - Detects missing/disabled WebGL before mounting Three.js
 * - Catches WebGL context loss and any Three.js runtime errors via ErrorBoundary
 * - Falls back cleanly to the interactive 2D StadiumMap (and SeatGrid when booking)
 *   so users can always select enclosures, pick seats, and complete checkout.
 */
export default function SafeStadium3D({
  stadium,
  selectedId,
  onSelect,
  highlightTier,
  height = 600,
  mapMaxWidth = 520,
  onExploreSeats,
  seating,
  selectedSeats = [],
  maxSeats = 6,
  onToggleSeat,
  onHoverSeat,
  onAutoPick,
  onClearSeats,
  enclosureName,
  enclosureNote,
  showFallbackSeatGrid = false,
}) {
  const [webglReady, setWebglReady] = useState(() => isWebGLAvailable());
  const [contextLost, setContextLost] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const containerRef = useRef(null);

  useEffect(() => {
    setWebglReady(isWebGLAvailable());
    setContextLost(false);
  }, [stadium?.id, retryKey]);

  // Listen for runtime WebGL context loss on the underlying canvas
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const handleContextLost = (event) => {
      event.preventDefault?.();
      setContextLost(true);
    };
    el.addEventListener('webglcontextlost', handleContextLost, true);
    return () => el.removeEventListener('webglcontextlost', handleContextLost, true);
  }, [retryKey, webglReady]);

  if (!stadium || !stadium.layout) {
    return (
      <div
        data-testid="stadium-data-missing"
        className="rounded-2xl border border-[#F5B942]/35 bg-[#172B25] p-6 text-center"
      >
        <AlertTriangle className="mx-auto h-7 w-7 text-[#F5B942]" />
        <p className="mt-3 font-display text-2xl font-bold text-white">
          Stadium Layout Unavailable
        </p>
        <p className="mt-1 text-xs text-[#9CA3AF]">
          We couldn&apos;t load the seating layout for this venue right now.
        </p>
      </div>
    );
  }

  const handleRetry3D = () => {
    setContextLost(false);
    setWebglReady(isWebGLAvailable());
    setRetryKey((k) => k + 1);
  };

  const render2DFallback = (reasonMessage) => (
    <div data-testid="webgl-fallback-container" className="space-y-5">
      {/* Friendly WebGL Unavailable Notice */}
      <div
        role="status"
        data-testid="webgl-fallback-banner"
        className="flex flex-col justify-between gap-3 rounded-2xl border border-[#F5B942]/40 bg-[#172B25] p-4 sm:flex-row sm:items-center"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5B942]/15 text-[#F5B942]">
            <MapIcon className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-lg font-bold tracking-wide text-white">
              3D View Unavailable — Switched to Interactive 2D Map
            </p>
            <p className="mt-0.5 text-xs text-[#9CA3AF]">
              {reasonMessage ||
                'WebGL 3D graphics are unavailable on this browser or device. Select any enclosure on the 2D stadium map below to continue booking your seats normally.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRetry3D}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#2E5247] bg-[#101820] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#35D07F]/50"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#35D07F]" />
          Retry 3D
        </button>
      </div>

      {/* Interactive 2D Stadium Map Alternative */}
      <div className="rounded-2xl border border-[#213B33] bg-[#172B25]/80 p-4 sm:p-6">
        <div className="mx-auto" style={{ maxWidth: mapMaxWidth }}>
          <StadiumMap
            stadium={stadium}
            selectedId={selectedId}
            onSelect={onSelect}
            highlightTier={highlightTier}
          />
        </div>
        <p className="mt-3 text-center text-xs text-[#9CA3AF]">
          Click any enclosure above to switch stands, then pick your seats below.
        </p>
      </div>

      {/* Full Seat Selection Grid so Booking Continues Uninterrupted */}
      {showFallbackSeatGrid && seating && Array.isArray(seating.sections) && seating.sections.length > 0 && (
        <SeatGrid
          stadiumName={stadium.name}
          enclosureName={enclosureName || 'Selected Enclosure'}
          enclosureNote={enclosureNote}
          sections={seating.sections}
          counts={seating}
          selectedSeats={selectedSeats}
          onToggleSeat={onToggleSeat}
          onHoverSeat={(seat) => seat && onHoverSeat?.(seat)}
          onAutoPick={onAutoPick}
          onClear={onClearSeats}
          maxSeats={maxSeats}
        />
      )}
    </div>
  );

  if (!webglReady || contextLost) {
    return render2DFallback(
      contextLost
        ? 'Your browser lost the 3D WebGL graphics context. Continue selecting stands and seats using the interactive 2D map below.'
        : undefined
    );
  }

  return (
    <div ref={containerRef}>
      <ErrorBoundary
        resetKey={`${stadium.id}-${retryKey}`}
        fallback={() =>
          render2DFallback(
            'The 3D stadium viewer encountered a rendering error. Use the interactive 2D map below to select stands and continue booking.'
          )
        }
      >
        <Suspense
          fallback={
            <div
              className="skeleton-shimmer flex items-center justify-center rounded-2xl border border-[#213B33] text-sm font-medium text-[#9CA3AF]"
              style={{ height }}
            >
              Loading 3D stadium…
            </div>
          }
        >
          <Stadium3D
            key={`${stadium.id}-${retryKey}`}
            stadium={stadium}
            selectedId={selectedId}
            onSelect={onSelect}
            highlightTier={highlightTier}
            seating={seating}
            selectedSeats={selectedSeats}
            maxSeats={maxSeats}
            onToggleSeat={onToggleSeat}
            onHoverSeat={onHoverSeat}
            onExploreSeats={onExploreSeats}
            height={height}
          />
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
