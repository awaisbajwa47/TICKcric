/**
 * Deterministic DEMO row & seat generator for TICKcric.
 *
 * IMPORTANT DATA ACCURACY:
 *  - All rows, seat numbers, availability states, and prices generated here are
 *    clearly labelled DEMO data for booking-flow demonstration.
 *  - Official PCB per-enclosure seat counts and physical seat numbering are NOT
 *    published; sample seats do not represent actual physical stadium capacities.
 *  - GSL seats strictly use GSL enclosure data; NSK seats strictly use NSK
 *    enclosure data. The two stadiums are never mixed.
 */

export const MAX_SEATS_PER_BOOKING = 6;

// Clearly labelled DEMO ticket prices (PKR) per venue & tier key.
const DEMO_TIER_PRICES = {
  'gaddafi-stadium-lahore': {
    pavilion: 15000,
    vvip: 10000,
    vip: 6000,
    premium: 3500,
    firstClass: 2000,
    general: 1000,
  },
  'national-stadium-karachi': {
    pavilion: 18000,
    vvip: 10000,
    vip: 5500,
    premium: 3000,
    firstClassGeneral: 1500,
  },
  'multan-cricket-stadium': {
    pavilion: 12000,
    vip: 6000,
    premium: 3500,
    firstClass: 2200,
    general: 1200,
  },
  'rawalpindi-cricket-stadium': {
    pavilion: 14000,
    vip: 6500,
    premium: 4000,
    firstClass: 2500,
    general: 1500,
  },
};

export function getDemoUnitPrice(stadiumId, tierKey) {
  return DEMO_TIER_PRICES[stadiumId]?.[tierKey] ?? 2500;
}

function hashString(str) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function getDemoSeatState(seedKey, sectionId, rowIdx, seatNum) {
  const h = hashString(`${seedKey}:${sectionId}:${rowIdx}:${seatNum}`) % 100;
  // ~18% booked (Grey), ~7% temporarily unavailable (Red), ~75% available (Green)
  if (h < 18) return 'booked';
  if (h < 25) return 'unavailable';
  return 'available';
}

/**
 * Generates DEMO seating sections for a single stadium + enclosure + match.
 * Sections are ordered Back (top, furthest from pitch) → Front (bottom, closest to pitch).
 */
export function generateEnclosureSeating({
  stadium,
  segment,
  matchId,
  tierKey,
  userBookedSeats = [],
}) {
  if (!stadium || !segment) {
    return {
      sections: [],
      totalSeats: 0,
      availableSeats: 0,
      bookedSeats: 0,
      unavailableSeats: 0,
      unitPrice: 0,
    };
  }

  const bookedByUserSet = new Set(userBookedSeats);
  const seedKey = `${matchId || 'demo'}:${stadium.id}:${segment.id}`;
  const isGsl = stadium.id === 'gaddafi-stadium-lahore';
  const isNsk = stadium.id === 'national-stadium-karachi';
  const isMcs = stadium.id === 'multan-cricket-stadium';
  const isRcs = stadium.id === 'rawalpindi-cricket-stadium';
  const resolvedTierKey = tierKey || segment.tier;
  const unitPrice = getDemoUnitPrice(stadium.id, resolvedTierKey);

  let sectionSpecs = [];

  if (segment.id === 'main-pavilion') {
    sectionSpecs = isNsk
      ? [
          {
            id: 'nsk-floor-3',
            title: '3rd Floor — Hospitality Boxes 13–24 (Demo Grid)',
            subtitle: 'Elevated central viewing suites • 12 boxes',
            standAccent: '#1D4ED8',
            rows: ['B3-C', 'B3-B', 'B3-A'].map((label) => ({ label, seatsPerSide: 6 })),
          },
          {
            id: 'nsk-floor-2',
            title: '2nd Floor — Hospitality Boxes 1–12 (Demo Grid)',
            subtitle: 'Lower hospitality boxes • 12 boxes',
            standAccent: '#E2E8F0',
            rows: ['B2-C', 'B2-B', 'B2-A'].map((label) => ({ label, seatsPerSide: 6 })),
          },
        ]
      : isMcs
        ? [
            {
              id: 'mcs-pavilion-upper',
              title: 'Inzamam-ul-Haq Pavilion — Upper Deck (Rows C–D · Demo)',
              subtitle: 'Raised green-seated hospitality balcony under curved teal canopy',
              standAccent: '#2F6F62',
              rows: ['D', 'C'].map((label) => ({ label, seatsPerSide: 6 })),
            },
            {
              id: 'mcs-pavilion-lower',
              title: 'Inzamam-ul-Haq Pavilion — Lower Boxes (Rows A–B · Demo)',
              subtitle: 'Direct central Main Pavilion End sightline',
              standAccent: '#15803D',
              rows: ['B', 'A'].map((label) => ({ label, seatsPerSide: 6 })),
            },
          ]
        : isRcs
          ? [
              {
                id: 'rcs-pavilion-upper',
                title: 'Main Pavilion — Upper VIP Deck (Rows C–D · Demo)',
                subtitle: 'Refurbished Pavilion End hospitality suites (2024–25 upgrade)',
                standAccent: '#1E3A8A',
                rows: ['D', 'C'].map((label) => ({ label, seatsPerSide: 6 })),
              },
              {
                id: 'rcs-pavilion-lower',
                title: 'Main Pavilion — Lower Crimson Deck (Rows A–B · Demo)',
                subtitle: 'Central Pavilion End elevated bucket seating',
                standAccent: '#C81E2B',
                rows: ['B', 'A'].map((label) => ({ label, seatsPerSide: 6 })),
              },
            ]
          : [
              {
                id: 'gsl-pavilion-upper',
                title: 'Main Pavilion — Upper Suites (Demo Grid)',
                subtitle: 'Elevated central pavilion balcony',
                standAccent: '#F1F5F9',
                rows: ['P-D', 'P-C'].map((label) => ({ label, seatsPerSide: 6 })),
              },
              {
                id: 'gsl-pavilion-lower',
                title: 'Main Pavilion — Lower Box Seating (Demo Grid)',
                subtitle: 'Direct central pitch view • Pavilion Gold facade',
                standAccent: '#15994E',
                rows: ['P-B', 'P-A'].map((label) => ({ label, seatsPerSide: 6 })),
              },
            ];
  } else if (isMcs && segment.id === 'waqar-younis') {
    sectionSpecs = [
      {
        id: 'mcs-north-pavilion-upper',
        title: 'Waqar Younis — North Pavilion Upper Deck (Rows C–D · Demo)',
        subtitle: 'Elevated straight-down-the-wicket hospitality rows',
        standAccent: '#2F6F62',
        rows: ['D', 'C'].map((label) => ({ label, seatsPerSide: 6 })),
      },
      {
        id: 'mcs-north-pavilion-lower',
        title: 'Waqar Younis — North Pavilion Lower Deck (Rows A–B · Demo)',
        subtitle: 'Direct North Pavilion End pitch sightline',
        standAccent: '#15803D',
        rows: ['B', 'A'].map((label) => ({ label, seatsPerSide: 6 })),
      },
    ];
  } else if (isRcs && segment.id === 'shell-end-pavilion') {
    sectionSpecs = [
      {
        id: 'rcs-shell-upper',
        title: 'Shell End Media Center — Upper VIP Boxes (Rows C–D · Demo)',
        subtitle: 'Refurbished Shell End hospitality deck between both replay screens',
        standAccent: '#E2E8F0',
        rows: ['D', 'C'].map((label) => ({ label, seatsPerSide: 6 })),
      },
      {
        id: 'rcs-shell-lower',
        title: 'Shell End Media Center — Lower Viewing Deck (Rows A–B · Demo)',
        subtitle: 'Straight-down-the-ground Shell End viewing seats',
        standAccent: '#0E5A36',
        rows: ['B', 'A'].map((label) => ({ label, seatsPerSide: 6 })),
      },
    ];
  } else if (segment.id.startsWith('gallery-')) {
    const prefix = segment.id === 'gallery-1' ? 'G1' : 'G2';
    sectionSpecs = [
      {
        id: `gsl-${segment.id}`,
        title: `${segment.name} — Elevated Far End Gallery (Demo Grid)`,
        subtitle: 'Straight-down-the-wicket sightline',
        standAccent: '#CBD5E1',
        rows: ['E', 'D', 'C', 'B', 'A'].map((letter) => ({
          label: `${prefix}-${letter}`,
          seatsPerSide: 5,
        })),
      },
    ];
  } else if (segment.id === 'far-end-box-seat') {
    sectionSpecs = [
      {
        id: 'gsl-far-end-boxes',
        title: 'Far End Box / Seat — Hospitality Deck (Demo Grid)',
        subtitle: 'Elevated Far End Pavilion viewing boxes',
        standAccent: '#C69214',
        rows: ['FE-D', 'FE-C', 'FE-B', 'FE-A'].map((label) => ({
          label,
          seatsPerSide: 6,
        })),
      },
    ];
  } else if (isGsl) {
    // Gaddafi Stadium Lahore: Upper White Bowl (G–L) + Lower Green Bowl (A–F)
    sectionSpecs = [
      {
        id: 'gsl-upper-white',
        title: 'Upper Bowl — White Stand Section (Rows G–L · Demo)',
        subtitle: 'Elevated full-ground view',
        standAccent: '#F1F5F9',
        rows: ['L', 'K', 'J', 'I', 'H', 'G'].map((label) => ({ label, seatsPerSide: 8 })),
      },
      {
        id: 'gsl-lower-green',
        title: 'Lower Bowl — Green Stand Section (Rows A–F · Demo)',
        subtitle: 'Closer to the boundary rope (2025 re-profiled bowl)',
        standAccent: '#15994E',
        rows: ['F', 'E', 'D', 'C', 'B', 'A'].map((label) => ({ label, seatsPerSide: 8 })),
      },
    ];
  } else if (isMcs) {
    // Multan Cricket Stadium: Covered Amber Upper Bowl (F–J) + Crisp White Lower Bowl (A–E)
    sectionSpecs = [
      {
        id: 'mcs-upper-amber',
        title: 'Upper Covered Stand — Amber Bucket Seats (Rows F–J · Demo)',
        subtitle: 'Shaded beneath Multan’s iconic curved teal-green roof canopy',
        standAccent: '#D99B26',
        rows: ['J', 'I', 'H', 'G', 'F'].map((label) => ({ label, seatsPerSide: 8 })),
      },
      {
        id: 'mcs-lower-white',
        title: 'Lower Covered Stand — White Bucket Seats (Rows A–E · Demo)',
        subtitle: 'Closer to the boundary rope with fast outfield views',
        standAccent: '#F8FAFC',
        rows: ['E', 'D', 'C', 'B', 'A'].map((label) => ({ label, seatsPerSide: 8 })),
      },
    ];
  } else if (isRcs) {
    // Rawalpindi Cricket Stadium: Renovated 2024–25 Permanent Forest-Green Bucket Seats (A–J)
    sectionSpecs = [
      {
        id: 'rcs-upper-green',
        title: 'Upper Bowl — Renovated Green Bucket Seats (Rows F–J · Demo)',
        subtitle: 'Elevated panoramic view with 2024–25 LED floodlight illumination',
        standAccent: '#147A4B',
        rows: ['J', 'I', 'H', 'G', 'F'].map((label) => ({ label, seatsPerSide: 8 })),
      },
      {
        id: 'rcs-lower-green',
        title: 'Lower Bowl — Boundary-Side Green Bucket Seats (Rows A–E · Demo)',
        subtitle: 'Close-up pitch perspective in the renovated Pindi bowl',
        standAccent: '#0E5A36',
        rows: ['E', 'D', 'C', 'B', 'A'].map((label) => ({ label, seatsPerSide: 8 })),
      },
    ];
  } else {
    // National Stadium Karachi: authentic stand colour metadata + upper/lower demo sections
    const standAccent = segment.seatColor || '#1D63D8';
    sectionSpecs = [
      {
        id: 'nsk-upper',
        title: 'Upper Stand Section (Rows F–J · Demo)',
        subtitle: 'Elevated pre-demolition schematic rows',
        standAccent,
        rows: ['J', 'I', 'H', 'G', 'F'].map((label) => ({ label, seatsPerSide: 8 })),
      },
      {
        id: 'nsk-lower',
        title: 'Lower Stand Section (Rows A–E · Demo)',
        subtitle: 'Boundary-side pre-demolition schematic rows',
        standAccent,
        rows: ['E', 'D', 'C', 'B', 'A'].map((label) => ({ label, seatsPerSide: 8 })),
      },
    ];
  }

  let totalSeats = 0;
  let availableSeats = 0;
  let bookedSeats = 0;
  let unavailableSeats = 0;

  const sections = sectionSpecs.map((spec) => {
    const rows = spec.rows.map((rowSpec, rowIdx) => {
      const count = rowSpec.seatsPerSide * 2;
      const seats = [];
      for (let num = 1; num <= count; num += 1) {
        const padded = String(num).padStart(2, '0');
        const code = `${rowSpec.label}-${padded}`;
        const uid = `${stadium.id}:${segment.id}:${code}`;
        const bookedByUser = bookedByUserSet.has(code) || bookedByUserSet.has(uid);
        const status = bookedByUser
          ? 'booked'
          : getDemoSeatState(seedKey, spec.id, rowIdx, num);

        totalSeats += 1;
        if (status === 'available') availableSeats += 1;
        else if (status === 'booked') bookedSeats += 1;
        else unavailableSeats += 1;

        seats.push({
          uid,
          id: code,
          stadiumId: stadium.id,
          enclosureId: segment.id,
          enclosureName: segment.name,
          sectionId: spec.id,
          sectionTitle: spec.title,
          matchId: matchId || null,
          row: rowSpec.label,
          number: num,
          side: num <= rowSpec.seatsPerSide ? 'left' : 'right',
          status,
          bookedByUser,
          unitPrice,
        });
      }
      return {
        label: rowSpec.label,
        seatsPerSide: rowSpec.seatsPerSide,
        seats,
      };
    });

    return {
      id: spec.id,
      title: spec.title,
      subtitle: spec.subtitle,
      standAccent: spec.standAccent,
      rows,
    };
  });

  return {
    sections,
    totalSeats,
    availableSeats,
    bookedSeats,
    unavailableSeats,
    unitPrice,
  };
}

/**
 * Finds `count` adjacent available seats closest to the central aisle,
 * preferring front rows closest to the pitch first.
 */
export function findBestAdjacentSeats(sections, count = 2) {
  const orderedSections = [...sections].reverse();
  for (const section of orderedSections) {
    const orderedRows = [...section.rows].reverse();
    for (const row of orderedRows) {
      const leftSeats = row.seats.filter((s) => s.side === 'left');
      const rightSeats = row.seats.filter((s) => s.side === 'right');
      for (const block of [rightSeats, [...leftSeats].reverse()]) {
        let run = [];
        for (const seat of block) {
          if (seat.status === 'available') {
            run.push(seat);
            if (run.length === count) {
              return run.sort((a, b) => a.number - b.number);
            }
          } else {
            run = [];
          }
        }
      }
    }
  }
  return [];
}
