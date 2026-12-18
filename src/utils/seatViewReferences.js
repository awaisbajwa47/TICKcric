/**
 * Configuration-driven, strictly stadium-separated reference photographs
 * for the Seat-View Preview panel across all 4 stadiums (GSL, NSK, MCS, RCS).
 *
 * STRICT SEPARATION:
 *  - Every stadium entry references ONLY clean photographs from its own directory:
 *      /images/stadiums/gsl/ | /images/stadiums/nsk/ | /images/stadiums/mcs/ | /images/stadiums/rcs/
 *  - Stadium photographs are NEVER mixed across venues.
 *
 * DATA ACCURACY:
 *  - These are representative stand-view reference photographs, NOT exact seat-level
 *    camera photography from each individual chair. Every preview displays a clear
 *    illustrative/representative disclaimer.
 */

const STADIUM_VIEW_CONFIG = {
  'gaddafi-stadium-lahore': {
    disclaimer:
      'Representative Gaddafi Stadium stand-view reference photo (illustrative — not exact camera photography from this individual seat).',
    farEndStands: new Set([
      'gallery-1',
      'gallery-2',
      'waqar-younis',
      'wasim-akram',
      'far-end-box-seat',
    ]),
    views: {
      pavilion: {
        src: '/images/stadiums/gsl/GSL1.jpg',
        label: 'GSL Main Pavilion — Elevated Bowl Reference',
        perspective: 'Elevated central hospitality perspective overlooking the rebuilt green & white bowl',
      },
      farEnd: {
        src: '/images/stadiums/gsl/GSL6.jpg',
        label: 'GSL Far End / Straight-Pitch Reference',
        perspective: 'Straight-down-the-ground sightline facing the Main Pavilion',
      },
      upper: {
        src: '/images/stadiums/gsl/GSL5.jpg',
        label: 'GSL Upper White Bowl — High-Angle Reference',
        perspective: 'Elevated upper-tier panoramic view across the square and outfield',
      },
      default: {
        src: '/images/stadiums/gsl/GSL2.jpg',
        label: 'GSL Lower Green Bowl — Boundary-Side Reference',
        perspective: 'Lower-tier view close to the boundary rope (2025 re-profiled stands)',
      },
    },
  },
  'national-stadium-karachi': {
    disclaimer:
      'Representative pre-demolition National Stadium Karachi reference photo (illustrative — not exact photography from this individual seat; Phase 2 rebuild under way).',
    farEndStands: new Set([
      'wasim-akram',
      'asif-iqbal',
      'waqar-hasan',
      'wasim-bari',
      'mohammad-brothers',
      'iqbal-qasim',
      'nasimul-ghani',
      'intikhab-alam',
      'younis-khan',
    ]),
    views: {
      pavilion: {
        src: '/images/stadiums/nsk/NSK2.jpg',
        label: 'NSK Main Pavilion — Elevated Balcony Reference',
        perspective: 'Central pavilion-level view down the wicket with both digital screens visible',
      },
      farEnd: {
        src: '/images/stadiums/nsk/NSK_ticketing_view_2.png',
        label: 'NSK Opposite Stand — Main Pavilion & 80×30 ft Screen Reference',
        perspective: 'Direct view across the outfield toward the Main Pavilion and 80×30 ft main screen',
      },
      upper: {
        src: '/images/stadiums/nsk/NSK_ticketing_view_3.png',
        label: 'NSK Upper Bowl — Pre-Demolition Arena Overview Reference',
        perspective: 'High-angle pre-demolition reference view of National Bank Cricket Arena',
      },
      default: {
        src: '/images/stadiums/nsk/NSK_ticketing_view_7.png',
        label: 'NSK Side Stand — Angled Spectator Reference',
        perspective: 'Side-on / angled spectator perspective across the colourful stands and pitch',
      },
    },
  },
  'multan-cricket-stadium': {
    disclaimer:
      'Representative Multan Cricket Stadium stand-view reference photo (illustrative — not exact camera photography from this individual seat).',
    farEndStands: new Set(['waqar-younis', 'zaheer-abbas', 'javed-miandad']),
    views: {
      pavilion: {
        src: '/images/stadiums/mcs/MCS2.jpg',
        label: 'MCS Main Pavilion — Central Pitch Reference',
        perspective: 'Elevated Main Pavilion End view down the wicket toward the North Pavilion',
      },
      farEnd: {
        src: '/images/stadiums/mcs/MCS15.jpg',
        label: 'MCS North Pavilion & Terracotta Bowl Reference',
        perspective: 'Full Multan Cricket Stadium bowl with curved teal canopies and terracotta facade',
      },
      upper: {
        src: '/images/stadiums/mcs/MCS13.jpg',
        label: 'MCS Upper Covered Bowl — Twilight Arena Reference',
        perspective: 'High-angle matchday view beneath Multan’s six floodlight towers',
      },
      default: {
        src: '/images/stadiums/mcs/MCS1.jpg',
        label: 'MCS Covered Stand — Spectator Night View Reference',
        perspective: 'Under-canopy stand sightline across the lush outfield toward the pavilion',
      },
    },
  },
  'rawalpindi-cricket-stadium': {
    disclaimer:
      'Representative Rawalpindi Cricket Stadium (Pindi Stadium) stand-view reference photo (illustrative — not exact camera photography from this individual seat).',
    farEndStands: new Set(['shell-end-pavilion', 'javed-akhtar', 'azhar-mahmood']),
    views: {
      pavilion: {
        src: '/images/stadiums/rcs/RCS.jpg',
        label: 'RCS Pavilion End — Pitch & Shell End Media Center Reference',
        perspective: 'Central Pavilion End view looking across the wicket toward the Shell End Media Center',
      },
      farEnd: {
        src: '/images/stadiums/rcs/RCS5.jpg',
        label: 'RCS Shell End — View Toward Main Pavilion',
        perspective: 'Straight-down-the-ground view facing the refurbished Main Pavilion under LED floodlights',
      },
      upper: {
        src: '/images/stadiums/rcs/RCS6.jpg',
        label: 'RCS Upper Bowl — Pindi Stadium & Margalla Backdrop Reference',
        perspective: 'Elevated overview of Rawalpindi Cricket Stadium with dual digital replay screens',
      },
      default: {
        src: '/images/stadiums/rcs/RCS8.jpg',
        label: 'RCS Renovated Stand — Spectator Bowl Reference',
        perspective: 'Side-on spectator view across Pindi’s batting-friendly outfield and renovated pavilion',
      },
    },
  },
};

/**
 * Returns a strictly stadium-matched representative reference image and framing
 * hint for any seat across all configured stadiums.
 */
export function getSeatViewReference({ stadiumId, segmentId, sectionId, side }) {
  const objectPosition = side === 'left' ? '44% 50%' : '56% 50%';
  const config = STADIUM_VIEW_CONFIG[stadiumId];

  if (!config) {
    return {
      src: '',
      label: 'Illustrative Stand Reference',
      perspective: 'Representative cricket ground view',
      objectPosition: '50% 50%',
      disclaimer: 'Illustrative preview only — not an actual photograph from this seat.',
    };
  }

  let ref = config.views.default;
  if (segmentId === 'main-pavilion') {
    ref = config.views.pavilion;
  } else if (config.farEndStands.has(segmentId)) {
    ref = config.views.farEnd;
  } else if (sectionId && sectionId.includes('upper')) {
    ref = config.views.upper;
  }

  return {
    ...ref,
    objectPosition,
    disclaimer: config.disclaimer,
  };
}
