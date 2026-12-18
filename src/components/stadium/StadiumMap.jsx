import { useMemo } from 'react';
import { getTierMeta } from '../../data/stadiums';
import { computeSegments } from '../../utils/layout';

const SIZE = 440;
const C = SIZE / 2;
const R_FIELD = 118;
const R_INNER = 126;
const R_MID = 160;
const R_OUTER = 198;

function polar(r, deg) {
  const rad = (deg * Math.PI) / 180;
  return [C + r * Math.cos(rad), C + r * Math.sin(rad)];
}

function ringArcPath(rInner, rOuter, start, end) {
  const [x1, y1] = polar(rOuter, start);
  const [x2, y2] = polar(rOuter, end);
  const [x3, y3] = polar(rInner, end);
  const [x4, y4] = polar(rInner, start);
  const large = end - start > 180 ? 1 : 0;
  return [
    `M ${x1} ${y1}`,
    `A ${rOuter} ${rOuter} 0 ${large} 1 ${x2} ${y2}`,
    `L ${x3} ${y3}`,
    `A ${rInner} ${rInner} 0 ${large} 0 ${x4} ${y4}`,
    'Z',
  ].join(' ');
}

// Short labels so every enclosure fits cleanly inside its wedge without clipping.
const SHORT = {
  'Abdul Hafeez Kardar': ['A.H.', 'Kardar'],
  'Inzamam-ul-Haq': ['Inzamam-', 'ul-Haq'],
  'Inzamam-ul-Haq Pavilion': ['Inzamam', 'Pavilion'],
  'Main Pavilion': ['Main', 'Pavilion'],
  'Main Pavilion Building': ['Main', 'Pavilion'],
  'Shell End Media Center': ['Shell End', 'Media Ctr'],
  'Shahid Afridi / Saeed Anwar': ['Afridi /', 'S. Anwar'],
  'Mohammad Brothers': ['Mohd.', 'Brothers'],
  'Hanif Mohammad': ['Hanif', 'Mohd.'],
  'Elahi Brothers': ['Elahi', 'Brothers'],
  'Mushtaq Ahmed': ['Mushtaq', 'Ahmed'],
  'Shoaib Akhtar': ['Shoaib', 'Akhtar'],
  'Sohail Tanvir': ['Sohail', 'Tanvir'],
  'Azhar Mahmood': ['Azhar', 'Mahmood'],
  'Miran Bakhsh': ['Miran', 'Bakhsh'],
  'Yasir Arafat': ['Yasir', 'Arafat'],
  'Javed Akhtar': ['Javed', 'Akhtar'],
};

function labelLines(name) {
  if (SHORT[name]) return SHORT[name];
  const words = name.split(' ');
  if (words.length <= 1) return [name];
  return [words.slice(0, -1).join(' '), words[words.length - 1]];
}

/**
 * 2D seating-plan of a stadium bowl drawn in each stadium's authentic stand seat colours:
 *  - Gaddafi Stadium Lahore: two-tone Pakistan Green inner bowl + Crisp White outer bowl.
 *  - National Stadium Karachi: authentic multi-colour stand seat blocks + blue-accented Main Pavilion.
 */
export default function StadiumMap({ stadium, selectedId, onSelect, highlightTier }) {
  const segments = useMemo(() => computeSegments(stadium.layout), [stadium]);

  if (!stadium.layout) return null;

  const colorScheme = stadium.modelConfig?.colorScheme || 'twoToneGreenWhite';
  const isTwoTone = colorScheme === 'twoToneGreenWhite';
  const isMultan = colorScheme === 'multanCanopy';
  const isPindi = colorScheme === 'pindiGreenWhite';
  const lowerColorToken = stadium.modelConfig?.lowerSeatColor || '#15994E';
  const upperColorToken = stadium.modelConfig?.upperSeatColor || '#F1F5F9';
  const fieldTitle = stadium.name
    .replace(new RegExp(`\\s+${stadium.city}$`, 'i'), '')
    .toUpperCase();
  const screens = stadium.modelConfig?.screens || [];

  return (
    <svg
      viewBox={`0 -18 ${SIZE} ${SIZE + 18}`}
      className="h-auto w-full select-none"
      role="img"
      aria-label={`${stadium.name} seating plan`}
    >
      {/* Outer concourse */}
      <circle
        cx={C}
        cy={C}
        r={R_OUTER + 14}
        fill={isMultan ? '#2A1812' : '#0F172A'}
        stroke={isMultan ? '#9A523B' : '#334155'}
        strokeWidth={isMultan ? '2.5' : '1'}
      />

      {segments.map((seg) => {
        const tierMeta = getTierMeta(stadium.id, seg.tier);
        const isSelected = seg.id === selectedId;
        const isPavilion = seg.tier === 'pavilion';
        const isMainPavilion = seg.id === 'main-pavilion';
        const matchesTier =
          !highlightTier ||
          (Array.isArray(highlightTier)
            ? highlightTier.includes(seg.tier)
            : highlightTier === seg.tier);
        const dimmed = !isSelected && !matchesTier;

        const midNorm = ((seg.mid % 360) + 360) % 360;
        const radial = seg.sweep < 10;
        const rotate = radial
          ? midNorm > 90 && midNorm < 270
            ? midNorm + 180
            : midNorm
          : midNorm > 0 && midNorm < 180
            ? midNorm - 90
            : midNorm + 90;

        // Place labels cleanly in the white outer band for two-tone Gaddafi stands,
        // or centered in the full wedge for pavilions / Multan / Pindi / Karachi stands.
        const labelRadius =
          isTwoTone && !isPavilion && !radial ? (R_MID + R_OUTER) / 2 : (R_INNER + R_OUTER) / 2;
        const [lx, ly] = polar(labelRadius, seg.mid);
        const lines = radial ? [seg.name] : labelLines(seg.name);
        const [gx, gy] = polar(R_OUTER + 7, seg.mid);

        const textColor = isTwoTone
          ? '#0F172A'
          : isMultan
            ? isPavilion
              ? '#FFFFFF'
              : '#0F172A'
            : isPindi
              ? seg.id === 'shell-end-pavilion'
                ? '#0F172A'
                : '#FFFFFF'
              : seg.seatTextColor || (isPavilion ? '#0F172A' : '#FFFFFF');

        const strokeColor = isSelected ? '#10B981' : '#0F172A';
        const strokeWidth = isSelected ? 3 : 1.4;

        return (
          <g
            key={seg.id}
            onClick={() => onSelect?.(seg)}
            className="cursor-pointer transition-[filter] hover:brightness-110"
            style={{ opacity: dimmed ? 0.22 : 1, transition: 'opacity 150ms' }}
          >
            <title>
              {seg.name} — {tierMeta.label}
              {seg.gate ? ` — Gate ${seg.gate}` : ''}
            </title>

            {(isTwoTone || isMultan) && !isPavilion ? (
              <>
                {/* Lower bowl */}
                <path
                  d={ringArcPath(R_INNER, R_MID, seg.start, seg.end)}
                  fill={lowerColorToken}
                  stroke="#0F172A"
                  strokeWidth="1"
                />
                {/* Upper bowl */}
                <path
                  d={ringArcPath(R_MID, R_OUTER, seg.start, seg.end)}
                  fill={upperColorToken}
                  stroke="#0F172A"
                  strokeWidth="1"
                />
                {/* Multan curved teal canopy rim */}
                {isMultan && (
                  <path
                    d={ringArcPath(R_OUTER - 5.5, R_OUTER, seg.start, seg.end)}
                    fill="#2F6F62"
                    pointerEvents="none"
                  />
                )}
                {/* Outer wedge border (highlights cleanly when selected) */}
                <path
                  d={ringArcPath(R_INNER, R_OUTER, seg.start, seg.end)}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                />
              </>
            ) : (
              <>
                <path
                  d={ringArcPath(R_INNER, R_OUTER, seg.start, seg.end)}
                  fill={
                    isMultan && isPavilion
                      ? '#15803D'
                      : isPindi && isMainPavilion
                        ? '#C81E2B'
                        : isPavilion
                          ? '#E2E8F0'
                          : seg.seatColor || lowerColorToken
                  }
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                />
                {/* Multan pavilion curved teal canopy rim */}
                {isMultan && isPavilion && (
                  <path
                    d={ringArcPath(R_OUTER - 6.5, R_OUTER, seg.start, seg.end)}
                    fill="#2F6F62"
                    pointerEvents="none"
                  />
                )}
                {/* Pindi Main Pavilion Royal Blue + White hospitality band */}
                {isPindi && isMainPavilion && (
                  <path
                    d={ringArcPath(R_MID + 6, R_OUTER - 5, seg.start, seg.end)}
                    fill="#1E3A8A"
                    pointerEvents="none"
                  />
                )}
                {/* Crisp white parapet rim around Karachi & Pindi stands */}
                {!isTwoTone && !isMultan && !isPavilion && (
                  <path
                    d={ringArcPath(R_OUTER - 4.5, R_OUTER, seg.start, seg.end)}
                    fill="#F8FAFC"
                    fillOpacity="0.88"
                    pointerEvents="none"
                  />
                )}
                {/* Pavilion facade accent band: Gold for Gaddafi, Royal Blue mosaic for Karachi */}
                {isMainPavilion && !isMultan && !isPindi && (
                  <path
                    d={ringArcPath(R_OUTER - 6, R_OUTER, seg.start, seg.end)}
                    fill={isTwoTone ? '#C69214' : '#1D4ED8'}
                    pointerEvents="none"
                  />
                )}
              </>
            )}

            <text
              x={lx}
              y={ly}
              transform={`rotate(${rotate} ${lx} ${ly})`}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={textColor}
              fontSize={radial ? 7.8 : isTwoTone && seg.sweep < 15 ? 7.6 : 8.8}
              fontWeight="700"
              pointerEvents="none"
            >
              {lines.map((line, i) => (
                <tspan
                  key={`${seg.id}-${i}`}
                  x={lx}
                  dy={i === 0 ? `${-(lines.length - 1) * 0.55}em` : '1.1em'}
                >
                  {line}
                </tspan>
              ))}
            </text>

            {seg.gate && (
              <g pointerEvents="none">
                <circle
                  cx={gx}
                  cy={gy}
                  r="7"
                  fill={isSelected ? '#10B981' : '#1E293B'}
                  stroke={isSelected ? '#FFFFFF' : '#94A3B8'}
                  strokeWidth="1"
                />
                <text
                  x={gx}
                  y={gy}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isSelected ? '#020617' : '#F8FAFC'}
                  fontSize="8"
                  fontWeight="700"
                >
                  {seg.gate}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* Digital screen markers (e.g., Karachi 80×30 ft and 20×30 ft screens) */}
      {screens.map((scr) => {
        const [sx, sy] = polar(R_OUTER + 7, scr.angle);
        const rot = scr.angle + 90;
        const w = scr.width > 15 ? 24 : 14;
        return (
          <g key={scr.id} transform={`translate(${sx} ${sy}) rotate(${rot})`}>
            <title>{scr.label}</title>
            <rect
              x={-w / 2}
              y={-3.5}
              width={w}
              height={7}
              rx="2"
              fill="#0EA5E9"
              stroke="#E0F2FE"
              strokeWidth="1"
            />
          </g>
        );
      })}

      {/* Top plan header / clickable Far End Pavilion pill */}
      {stadium.topPlanLabel && (() => {
        const isKarachi = stadium.id === 'national-stadium-karachi';
        const targetSeg = isMultan
          ? segments.find((s) => s.id === 'waqar-younis')
          : isPindi
            ? segments.find((s) => s.id === 'shell-end-pavilion')
            : {
                id: 'far-end-pavilion',
                name: isKarachi ? 'Opposite Pavilion' : 'Far End Pavilion',
                tier: 'pavilion',
                gate: null,
                note: isKarachi
                  ? 'Opposite pavilion at the Scoreboard / Media End.'
                  : 'Far End Pavilion (Far End Box/Seat) between Entrance A and Entrance B.',
              };
        const farEndSelected = Boolean(targetSeg && selectedId === targetSeg.id);
        return (
          <g
            onClick={() => targetSeg && onSelect?.(targetSeg)}
            className="cursor-pointer"
            data-segment-id={targetSeg?.id || 'far-end-pavilion'}
          >
            <title>{targetSeg?.name || stadium.topPlanLabel} — Click to select</title>
            <rect
              x={C - 118}
              y={-15}
              width="236"
              height="15"
              rx="5"
              fill={farEndSelected ? '#10B981' : '#1E293B'}
              stroke={farEndSelected ? '#FFFFFF' : '#475569'}
              strokeWidth={farEndSelected ? '1.6' : '0.8'}
            />
            <text
              x={C}
              y={-4.8}
              textAnchor="middle"
              fill={farEndSelected ? '#020617' : '#CBD5E1'}
              fontSize="7.5"
              fontWeight="700"
            >
              {stadium.topPlanLabel}
            </text>
          </g>
        );
      })()}

      {/* Playing field */}
      <circle cx={C} cy={C} r={R_FIELD} fill="#2F8A3B" />
      <circle
        cx={C}
        cy={C}
        r={R_FIELD - 6}
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
      <rect
        x={C - 36}
        y={C - 50}
        width="72"
        height="100"
        rx="10"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.3"
      />
      <rect x={C - 6} y={C - 26} width="12" height="52" fill="#C9B27C" />
      <text x={C} y={C - 72} textAnchor="middle" fill="#FFFFFF" fontSize="14.5" fontWeight="800">
        {fieldTitle}
      </text>
      <text x={C} y={C + 80} textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="800">
        {stadium.city.toUpperCase()}
      </text>
    </svg>
  );
}
