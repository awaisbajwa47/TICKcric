import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Map as MapIcon, Box, Armchair, ArrowRight } from 'lucide-react';
import StadiumMap from './StadiumMap';
import SafeStadium3D from './SafeStadium3D';

export default function StadiumViewer({
  stadium,
  selectedId,
  onSelect,
  highlightTier,
  height = 460,
  mapMaxWidth = 480,
  defaultMode = '2d',
  onExploreSeats,
  seating,
  selectedSeats,
  maxSeats,
  onToggleSeat,
  onHoverSeat,
}) {
  const [mode, setMode] = useState(defaultMode);
  const { matchId } = useParams();

  const selectedSegment = selectedId
    ? stadium?.layout?.find((seg) => seg.id === selectedId) || null
    : null;

  return (
    <div>
      <div className="mb-3 inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1">
        {[
          { id: '2d', label: '2D Plan', icon: MapIcon },
          { id: '3d', label: '3D View', icon: Box },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setMode(id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              mode === id ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {mode === '2d' ? (
        <div
          className="mx-auto rounded-3xl border border-slate-800 bg-slate-950 p-3"
          style={{ maxWidth: mapMaxWidth }}
        >
          <StadiumMap
            stadium={stadium}
            selectedId={selectedId}
            onSelect={onSelect}
            highlightTier={highlightTier}
          />
        </div>
      ) : (
        <SafeStadium3D
          stadium={stadium}
          selectedId={selectedId}
          onSelect={onSelect}
          highlightTier={highlightTier}
          height={height}
          mapMaxWidth={mapMaxWidth}
          onExploreSeats={onExploreSeats}
          seating={seating}
          selectedSeats={selectedSeats}
          maxSeats={maxSeats}
          onToggleSeat={onToggleSeat}
          onHoverSeat={onHoverSeat}
        />
      )}

      {/* Explore Seats / Full-Page Seat Picker Bar (shown on match booking pages) */}
      {matchId && stadium?.layout && (
        <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-3.5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5 text-xs text-slate-200">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
              <Armchair className="h-4 w-4" />
            </span>
            <div>
              <p className="font-semibold text-white">
                {selectedSegment
                  ? `Explore individual rows & seats in ${selectedSegment.name}`
                  : 'Explore individual rows & seats'}
              </p>
              <p className="text-[11px] text-slate-400">
                Hover over any seat to preview ground perspective &amp; book directly
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onExploreSeats ? (
              <button
                type="button"
                onClick={onExploreSeats}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                Explore Seats
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <Link
                to={`/matches/${matchId}/seats${selectedId ? `?enclosure=${selectedId}` : ''}`}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                Pick Seats &amp; Rows
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
