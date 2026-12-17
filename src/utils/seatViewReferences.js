/**
 * Stadium-separated reference photographs for the Seat-View Preview panel.
 *
 * STRICT SEPARATION:
 *  - GSL seat previews ONLY use clean photographs from /public/images/stadiums/gsl/
 *    (GSL1.jpg, GSL2.jpg, GSL5.jpg, GSL6.jpg — no watermarks, no construction photos).
 *  - NSK seat previews ONLY use clean photographs from /public/images/stadiums/nsk/
 *    (NSK2.jpg, NSK_ticketing_view_2.png, NSK_ticketing_view_3.png, NSK_ticketing_view_7.png).
 *  - GSL and NSK photographs are NEVER mixed.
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

/**
 * Returns a strictly stadium-matched representative reference image and framing
 * hint for any seat in GSL or NSK.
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

  return {
    src: '',
    label: 'Illustrative Stand Reference',
    perspective: 'Representative cricket ground view',
    objectPosition: '50% 50%',
    disclaimer: 'Illustrative preview only — not an actual photograph from this seat.',
  };
}
