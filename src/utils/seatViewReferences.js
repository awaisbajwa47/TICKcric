/**
 * Stadium-separated reference photographs for the Seat-View Preview panel.
 *
 * STRICT SEPARATION:
 *  - GSL seat previews ONLY use clean photographs from /public/images/stadiums/gsl/
 *  - NSK seat previews ONLY use clean photographs from /public/images/stadiums/nsk/
 *  - MCS seat previews ONLY use clean photographs from /public/images/stadiums/mcs/
 *  - RCS seat previews ONLY use clean photographs from /public/images/stadiums/rcs/
 *  - Stadium photographs are NEVER mixed across venues.
 *
 * DATA ACCURACY:
 *  - These are representative stand-view reference photographs, NOT exact seat-level
 *    camera photography from each individual chair. Every preview displays a clear
 *    illustrative/representative disclaimer.
 */

const GSL_REFERENCES = {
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
  upperBowl: {
    src: '/images/stadiums/gsl/GSL5.jpg',
    label: 'GSL Upper White Bowl — High-Angle Reference',
    perspective: 'Elevated upper-tier panoramic view across the square and outfield',
  },
  lowerBowl: {
    src: '/images/stadiums/gsl/GSL2.jpg',
    label: 'GSL Lower Green Bowl — Boundary-Side Reference',
    perspective: 'Lower-tier view close to the boundary rope (2025 re-profiled stands)',
  },
};

const NSK_REFERENCES = {
  pavilion: {
    src: '/images/stadiums/nsk/NSK2.jpg',
    label: 'NSK Main Pavilion — Elevated Balcony Reference',
    perspective: 'Central pavilion-level view down the wicket with both digital screens visible',
  },
  angledStand: {
    src: '/images/stadiums/nsk/NSK_ticketing_view_7.png',
    label: 'NSK Side Stand — Angled Spectator Reference',
    perspective: 'Side-on / angled spectator perspective across the colourful stands and pitch',
  },
  oppositeStand: {
    src: '/images/stadiums/nsk/NSK_ticketing_view_2.png',
    label: 'NSK Opposite Stand — Main Pavilion & 80×30 ft Screen Reference',
    perspective: 'Direct view across the outfield toward the Main Pavilion and 80×30 ft main screen',
  },
  aerialOverview: {
    src: '/images/stadiums/nsk/NSK_ticketing_view_3.png',
    label: 'NSK Upper Bowl — Pre-Demolition Arena Overview Reference',
    perspective: 'High-angle pre-demolition reference view of National Bank Cricket Arena',
  },
};

const MCS_REFERENCES = {
  pavilion: {
    src: '/images/stadiums/mcs/MCS2.jpg',
    label: 'MCS Main Pavilion — Central Pitch Reference',
    perspective: 'Elevated Main Pavilion End view down the wicket toward the North Pavilion',
  },
  northEnd: {
    src: '/images/stadiums/mcs/MCS15.jpg',
    label: 'MCS North Pavilion & Terracotta Bowl Reference',
    perspective: 'Full Multan Cricket Stadium bowl with curved teal canopies and terracotta facade',
  },
  coveredStand: {
    src: '/images/stadiums/mcs/MCS1.jpg',
    label: 'MCS Covered Stand — Spectator Night View Reference',
    perspective: 'Under-canopy stand sightline across the lush outfield toward the pavilion',
  },
  aerialOverview: {
    src: '/images/stadiums/mcs/MCS13.jpg',
    label: 'MCS Upper Covered Bowl — Twilight Arena Reference',
    perspective: 'High-angle matchday view beneath Multan’s six floodlight towers',
  },
};

const RCS_REFERENCES = {
  pavilion: {
    src: '/images/stadiums/rcs/RCS.jpg',
    label: 'RCS Pavilion End — Pitch & Shell End Media Center Reference',
    perspective: 'Central Pavilion End view looking across the wicket toward the Shell End Media Center',
  },
  shellEnd: {
    src: '/images/stadiums/rcs/RCS5.jpg',
    label: 'RCS Shell End — View Toward Red & Blue Main Pavilion',
    perspective: 'Straight-down-the-ground view facing the refurbished crimson & royal-blue Main Pavilion',
  },
  bowlStand: {
    src: '/images/stadiums/rcs/RCS8.jpg',
    label: 'RCS Renovated Stand — Green & White-Star Bucket Seats Reference',
    perspective: 'Side-on spectator view across Pindi’s batting-friendly outfield and renovated pavilion',
  },
  aerialOverview: {
    src: '/images/stadiums/rcs/RCS6.jpg',
    label: 'RCS Upper Bowl — Pindi Stadium & Margalla Backdrop Reference',
    perspective: 'Elevated overview of Rawalpindi Cricket Stadium with dual digital replay screens',
  },
};

const NSK_OPPOSITE_STANDS = new Set([
  'wasim-akram',
  'asif-iqbal',
  'waqar-hasan',
  'wasim-bari',
  'mohammad-brothers',
  'iqbal-qasim',
  'nasimul-ghani',
  'intikhab-alam',
  'younis-khan',
]);

const GSL_FAR_END_STANDS = new Set([
  'gallery-1',
  'gallery-2',
  'waqar-younis',
  'wasim-akram',
  'far-end-box-seat',
]);

const MCS_NORTH_STANDS = new Set(['waqar-younis', 'zaheer-abbas', 'javed-miandad']);

const RCS_SHELL_STANDS = new Set(['shell-end-pavilion', 'javed-akhtar', 'azhar-mahmood']);

/**
 * Returns a strictly stadium-matched representative reference image and framing
 * hint for any seat in GSL, NSK, MCS, or RCS.
 */
export function getSeatViewReference({ stadiumId, segmentId, sectionId, side }) {
  const objectPosition = side === 'left' ? '44% 50%' : '56% 50%';

  if (stadiumId === 'gaddafi-stadium-lahore') {
    let ref = GSL_REFERENCES.lowerBowl;
    if (segmentId === 'main-pavilion') {
      ref = GSL_REFERENCES.pavilion;
    } else if (GSL_FAR_END_STANDS.has(segmentId)) {
      ref = GSL_REFERENCES.farEnd;
    } else if (sectionId && sectionId.includes('upper')) {
      ref = GSL_REFERENCES.upperBowl;
    }
    return {
      ...ref,
      objectPosition,
      disclaimer:
        'Representative Gaddafi Stadium stand-view reference photo (illustrative — not exact camera photography from this individual seat).',
    };
  }

  if (stadiumId === 'national-stadium-karachi') {
    let ref = NSK_REFERENCES.angledStand;
    if (segmentId === 'main-pavilion') {
      ref = NSK_REFERENCES.pavilion;
    } else if (sectionId && sectionId.includes('upper') && !NSK_OPPOSITE_STANDS.has(segmentId)) {
      ref = NSK_REFERENCES.aerialOverview;
    } else if (NSK_OPPOSITE_STANDS.has(segmentId)) {
      ref = NSK_REFERENCES.oppositeStand;
    }
    return {
      ...ref,
      objectPosition,
      disclaimer:
        'Representative pre-demolition National Stadium Karachi reference photo (illustrative — not exact photography from this individual seat; Phase 2 rebuild under way).',
    };
  }

  if (stadiumId === 'multan-cricket-stadium') {
    let ref = MCS_REFERENCES.coveredStand;
    if (segmentId === 'main-pavilion') {
      ref = MCS_REFERENCES.pavilion;
    } else if (MCS_NORTH_STANDS.has(segmentId)) {
      ref = MCS_REFERENCES.northEnd;
    } else if (sectionId && sectionId.includes('upper')) {
      ref = MCS_REFERENCES.aerialOverview;
    }
    return {
      ...ref,
      objectPosition,
      disclaimer:
        'Representative Multan Cricket Stadium stand-view reference photo (illustrative — not exact camera photography from this individual seat).',
    };
  }

  if (stadiumId === 'rawalpindi-cricket-stadium') {
    let ref = RCS_REFERENCES.bowlStand;
    if (segmentId === 'main-pavilion') {
      ref = RCS_REFERENCES.pavilion;
    } else if (RCS_SHELL_STANDS.has(segmentId)) {
      ref = RCS_REFERENCES.shellEnd;
    } else if (sectionId && sectionId.includes('upper')) {
      ref = RCS_REFERENCES.aerialOverview;
    }
    return {
      ...ref,
      objectPosition,
      disclaimer:
        'Representative Rawalpindi Cricket Stadium (Pindi Stadium) stand-view reference photo (illustrative — not exact camera photography from this individual seat).',
    };
  }

  return {
    src: '',
    label: 'Illustrative Stand Reference',
    perspective: 'Representative cricket ground view',
    objectPosition: '50% 50%',
    disclaimer: 'Illustrative preview only — not an actual photograph from this seat.',
  };
}
