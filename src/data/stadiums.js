/**
 * Stadium data for TICKcric.
 *
 * Colour & accuracy rules followed in this file:
 *  - Gaddafi Stadium Lahore uses its original Green & White stand colours
 *    (#15994E lower rows, #F1F5F9 upper rows) across 2D, 3D, and UI badges.
 *  - National Stadium Karachi uses the real multi-colour stand seat blocks
 *    observed in NSK3.jpg & NSK_ticketing_view_3.png (Royal Blue, Sunburst
 *    Yellow, Crimson Red, Emerald Teal, Indigo Purple) across 2D, 3D, and UI.
 *  - Ticket prices and per-enclosure seat counts are NOT published by the PCB,
 *    so they remain "TBA" in the UI.
 */

// Stadium-specific badge/filter colours so Gaddafi stays strictly Green & White
// while Karachi reflects its authentic multi-colour stand palette.
export const TIER_COLORS = {
  vvip: { label: 'VVIP', hex: '#047857', text: '#FFFFFF' },
  vip: { label: 'VIP', hex: '#15994E', text: '#FFFFFF' },
  premium: { label: 'Premium', hex: '#22C55E', text: '#0F172A' },
  firstClass: { label: 'First Class', hex: '#CBD5E1', text: '#0F172A' },
  firstClassGeneral: { label: 'First-Class & General', hex: '#0F9677', text: '#FFFFFF' },
  general: { label: 'General', hex: '#F1F5F9', text: '#0F172A' },
  pavilion: { label: 'Pavilion / Gallery', hex: '#E2E8F0', text: '#0F172A' },
};

// Stadium-specific tier pill colors (override defaults per venue)
export const STADIUM_TIER_SWATCHES = {
  'gaddafi-stadium-lahore': {
    vvip: { label: 'VVIP', hex: '#065F46', border: '#10B981' },
    vip: { label: 'VIP', hex: '#15994E', border: '#34D399' },
    premium: { label: 'Premium', hex: '#22C55E', border: '#86EFAC' },
    firstClass: { label: 'First Class', hex: '#CBD5E1', border: '#F8FAFC' },
    general: { label: 'General', hex: '#F1F5F9', border: '#FFFFFF' },
    pavilion: { label: 'Pavilion / Gallery', hex: '#C69214', border: '#FDE68A' },
  },
  'national-stadium-karachi': {
    vvip: { label: 'Hospitality & VVIP', hex: '#1D63D8', border: '#60A5FA' },
    vip: { label: 'VIP', hex: '#D92D20', border: '#F87171' },
    premium: { label: 'Premium', hex: '#F2B705', border: '#FDE047' },
    firstClassGeneral: { label: 'First-Class & General', hex: '#0F9677', border: '#2DD4BF' },
    pavilion: { label: 'Main Pavilion (24 Boxes)', hex: '#E2E8F0', border: '#93C5FD' },
  },
};

export function getTierMeta(stadiumId, tierKey) {
  const venueMap = STADIUM_TIER_SWATCHES[stadiumId];
  if (venueMap && venueMap[tierKey]) {
    return venueMap[tierKey];
  }
  const fallback = TIER_COLORS[tierKey] || { label: tierKey, hex: '#15994E' };
  return { label: fallback.label, hex: fallback.hex, border: fallback.hex };
}

/**
 * Gaddafi Stadium seating ring, transcribed from the uploaded plan GSL7.jpg.
 * Order is clockwise starting at the Main Pavilion (bottom of the plan).
 * Physical seat colours on every spectator stand: Pakistan Green lower rows
 * (#15994E) + Crisp White upper rows (#F1F5F9), as seen in GSL9.png & GSL1.jpg.
 * Sweep sum = 360 degrees.
 */
const GADDAFI_LAYOUT = [
  { id: 'main-pavilion', name: 'Main Pavilion', tier: 'pavilion', sweep: 20, gate: null },
  { id: 'majid-khan', name: 'Majid Khan', tier: 'vvip', sweep: 20, gate: 1 },
  { id: 'fazal-mahmood', name: 'Fazal Mahmood', tier: 'vip', sweep: 20, gate: 2 },
  { id: 'ah-kardar', name: 'Abdul Hafeez Kardar', tier: 'firstClass', sweep: 21, gate: 3 },
  { id: 'imtiaz-ahmed', name: 'Imtiaz Ahmed', tier: 'general', sweep: 22.5, gate: 4 },
  { id: 'hanif-mohammad', name: 'Hanif Mohammad', tier: 'general', sweep: 22.5, gate: 5 },
  { id: 'abdul-qadir', name: 'Abdul Qadir', tier: 'firstClass', sweep: 21, gate: 6 },
  { id: 'rajas', name: "Raja's", tier: 'premium', sweep: 23, gate: 7 },
  { id: 'gallery-2', name: 'Gallery 2', tier: 'pavilion', sweep: 8, gate: null },
  { id: 'waqar-younis', name: 'Waqar Younis', tier: 'vvip', sweep: 12, gate: 8 },
  { id: 'wasim-akram', name: 'Wasim Akram', tier: 'vvip', sweep: 12, gate: 9 },
  { id: 'gallery-1', name: 'Gallery 1', tier: 'pavilion', sweep: 8, gate: null },
  { id: 'saeed-anwar', name: 'Saeed Anwar', tier: 'premium', sweep: 23, gate: 10 },
  { id: 'sarfaraz-nawaz', name: 'Sarfaraz Nawaz', tier: 'firstClass', sweep: 21, gate: 11 },
  { id: 'saeed-ahmed', name: 'Saeed Ahmed', tier: 'general', sweep: 22.5, gate: 12 },
  { id: 'inzamam-ul-haq', name: 'Inzamam-ul-Haq', tier: 'general', sweep: 22.5, gate: 13 },
  { id: 'javed-miandad', name: 'Javed Miandad', tier: 'firstClass', sweep: 21, gate: 14 },
  { id: 'imran-khan', name: 'Imran Khan', tier: 'vip', sweep: 20, gate: 15 },
  { id: 'zaheer-abbas', name: 'Zaheer Abbas', tier: 'vvip', sweep: 20, gate: 16 },
];

/**
 * National Stadium Karachi (National Bank Cricket Arena) pre-demolition schematic.
 * Uses the project brief's exact tier list and enclosure names with real stand
 * seat colours sampled from NSK3.jpg & NSK_ticketing_view_3.png.
 * Sweep sum = 24 + 19*4 + 20*13 = 360 degrees.
 */
const KARACHI_LAYOUT = [
  {
    id: 'main-pavilion',
    name: 'Main Pavilion Building',
    tier: 'pavilion',
    sweep: 24,
    gate: null,
    seatColor: '#E2E8F0',
    seatTextColor: '#0F172A',
    note: 'Houses 24 Hospitality Boxes (12 on 2nd floor, 12 on 3rd floor) & ~1,050 VVIP seats.',
  },
  {
    id: 'hanif-mohammad',
    name: 'Hanif Mohammad',
    tier: 'vvip',
    sweep: 19,
    gate: null,
    seatColor: '#F2B705',
    seatTextColor: '#0F172A',
    note: 'Hospitality & VVIP stand with central elevated views beside the Main Pavilion.',
  },
  {
    id: 'waqar-younis',
    name: 'Waqar Younis',
    tier: 'vip',
    sweep: 19,
    gate: null,
    seatColor: '#0F9677',
    seatTextColor: '#FFFFFF',
    note: 'VIP enclosure adjacent to the pavilion flank with angled pitch views.',
  },
  {
    id: 'wasim-akram',
    name: 'Wasim Akram',
    tier: 'premium',
    sweep: 20,
    gate: null,
    seatColor: '#5B4BC4',
    seatTextColor: '#FFFFFF',
    note: 'Premium mid-tier stand facing the main 80×30 ft digital screen.',
  },
  {
    id: 'asif-iqbal',
    name: 'Asif Iqbal',
    tier: 'firstClassGeneral',
    sweep: 20,
    gate: null,
    seatColor: '#1D63D8',
    seatTextColor: '#FFFFFF',
    note: 'First-Class & General upper/boundary-end stand.',
  },
  {
    id: 'waqar-hasan',
    name: 'Waqar Hasan',
    tier: 'firstClassGeneral',
    sweep: 20,
    gate: null,
    seatColor: '#D92D20',
    seatTextColor: '#FFFFFF',
    note: 'First-Class & General upper/boundary-end stand.',
  },
  {
    id: 'wasim-bari',
    name: 'Wasim Bari',
    tier: 'premium',
    sweep: 20,
    gate: null,
    seatColor: '#F2B705',
    seatTextColor: '#0F172A',
    note: 'Premium mid-tier stand offering balanced pitch sightlines.',
  },
  {
    id: 'mohammad-brothers',
    name: 'Mohammad Brothers',
    tier: 'firstClassGeneral',
    sweep: 20,
    gate: null,
    seatColor: '#0F9677',
    seatTextColor: '#FFFFFF',
    note: 'First-Class & General boundary-end stand.',
  },
  {
    id: 'iqbal-qasim',
    name: 'Iqbal Qasim',
    tier: 'firstClassGeneral',
    sweep: 20,
    gate: null,
    seatColor: '#D92D20',
    seatTextColor: '#FFFFFF',
    note: 'First-Class & General stand near the scoreboard end.',
  },
  {
    id: 'nasimul-ghani',
    name: 'Nasimul Ghani',
    tier: 'firstClassGeneral',
    sweep: 20,
    gate: null,
    seatColor: '#1D63D8',
    seatTextColor: '#FFFFFF',
    note: 'First-Class & General stand near the scoreboard end.',
  },
  {
    id: 'intikhab-alam',
    name: 'Intikhab Alam',
    tier: 'firstClassGeneral',
    sweep: 20,
    gate: null,
    seatColor: '#D92D20',
    seatTextColor: '#FFFFFF',
    note: 'First-Class & General stand facing the secondary 20×30 ft digital screen.',
  },
  {
    id: 'younis-khan',
    name: 'Younis Khan',
    tier: 'firstClassGeneral',
    sweep: 20,
    gate: null,
    seatColor: '#F2B705',
    seatTextColor: '#0F172A',
    note: 'First-Class & General upper/boundary-end stand.',
  },
  {
    id: 'shahid-afridi-saeed-anwar',
    name: 'Shahid Afridi / Saeed Anwar',
    tier: 'premium',
    sweep: 20,
    gate: null,
    seatColor: '#1D63D8',
    seatTextColor: '#FFFFFF',
    note: 'Premium mid-tier stand (renamed across tournaments).',
  },
  {
    id: 'imran-khan',
    name: 'Imran Khan',
    tier: 'premium',
    sweep: 20,
    gate: null,
    seatColor: '#5B4BC4',
    seatTextColor: '#FFFFFF',
    note: 'Premium mid-tier stand offering balanced sightlines.',
  },
  {
    id: 'fazal-mahmood',
    name: 'Fazal Mahmood',
    tier: 'vip',
    sweep: 20,
    gate: null,
    seatColor: '#D92D20',
    seatTextColor: '#FFFFFF',
    note: 'VIP stand adjacent to the main pavilion with prime side-on views.',
  },
  {
    id: 'javed-miandad',
    name: 'Javed Miandad',
    tier: 'vip',
    sweep: 20,
    gate: null,
    seatColor: '#0F9677',
    seatTextColor: '#FFFFFF',
    note: 'VIP stand adjacent to the main pavilion with prime angled pitch views.',
  },
  {
    id: 'majid-khan',
    name: 'Majid Khan',
    tier: 'vvip',
    sweep: 19,
    gate: null,
    seatColor: '#1D63D8',
    seatTextColor: '#FFFFFF',
    note: 'Hospitality & VVIP stand with central elevated views.',
  },
  {
    id: 'zaheer-abbas',
    name: 'Zaheer Abbas',
    tier: 'vvip',
    sweep: 19,
    gate: null,
    seatColor: '#5B4BC4',
    seatTextColor: '#FFFFFF',
    note: 'Hospitality & VVIP stand flanking the Main Pavilion Building.',
  },
];

export const STADIUMS = [
  {
    id: 'gaddafi-stadium-lahore',
    name: 'Gaddafi Stadium',
    officialName: 'Gaddafi Stadium Lahore',
    city: 'Lahore',
    province: 'Punjab',
    country: 'Pakistan',
    statusBadge: '2025 Reconstruction Complete',
    statusTone: 'emerald',
    heroImage: '/images/stadiums/gsl/GSL1.jpg',
    seatingPlanImage: '/images/stadiums/gsl/GSL7.jpg',
    gallery: [
      { src: '/images/stadiums/gsl/GSL1.jpg', caption: 'Aerial view of the rebuilt stadium and main pavilion' },
      { src: '/images/stadiums/gsl/GSL9.png', caption: 'Top-down view of the green and white seating bowl' },
      { src: '/images/stadiums/gsl/GSL11.png', caption: 'Green bucket seats facing the far-end pavilion' },
    ],
    capacity: {
      headline: '35,000',
      iccOfficial: '35,000 (ICC official profile)',
      pcbTarget: '34,000+ (PCB redevelopment target)',
      preRenovation: 'Roughly 21,500–27,000 usable seats before the rebuild',
      breakdownNote:
        'The PCB has not published a seat-by-seat capacity for each enclosure since the 2025 reconstruction. Some databases (including Wikipedia) still show the pre-renovation figure of 27,000.',
    },
    renovationUpdate:
      'The 2025 reconstruction re-profiled the stands and moved them 20 feet closer to the boundary. All enclosure names stayed the same.',
    seatColors: {
      description:
        'Original stadium stands are two-tone Pakistan Green (lower bowl) and Crisp White (upper bowl) with a white and gold Main Pavilion.',
      swatches: [
        { name: 'Lower Bowl Green', hex: '#15994E' },
        { name: 'Upper Bowl White', hex: '#F1F5F9' },
        { name: 'Pavilion Gold', hex: '#C69214' },
      ],
    },
    stats: { totalEnclosures: 16, tierCount: 5, gates: 16 },
    layout: GADDAFI_LAYOUT,
    layoutSource: 'Uploaded seating plan GSL7.jpg & aerial bowl photos (GSL9.png / GSL1.jpg)',
    isApproximateLayout: false,
    topPlanLabel: 'ENTRANCE A · FAR END PAVILION · ENTRANCE B',
    modelConfig: {
      pavilionStyle: 'gaddafi',
      colorScheme: 'twoToneGreenWhite',
      lowerSeatColor: '#15994E',
      upperSeatColor: '#F1F5F9',
      farEndBuilding: { angle: 270, width: 50, height: 22, depth: 12 },
      floodlightAngles: [45, 135, 225, 315],
      screens: [],
      caption:
        'Schematic 3D model using Gaddafi Stadium’s original green (lower) and white (upper) stand colours, with enclosure positions and gates from GSL7.jpg. Stand heights and row counts are approximate. Drag to rotate, scroll to zoom.',
    },
    tiers: [
      {
        id: 'vvip',
        name: 'VVIP',
        colorKey: 'vvip',
        enclosures: [
          'Majid Khan (Jinnah End)',
          'Zaheer Abbas (Jinnah End)',
          'Waqar Younis (Iqbal End)',
          'Wasim Akram (Iqbal End)',
        ],
        features:
          'Majid Khan and Zaheer Abbas sit either side of the Main Pavilion. Waqar Younis and Wasim Akram are at the far end, between Gallery 2 and Gallery 1.',
      },
      {
        id: 'vip',
        name: 'VIP',
        colorKey: 'vip',
        enclosures: ['Fazal Mahmood', 'Imran Khan'],
        features: 'Next to the VVIP enclosures on each side of the Main Pavilion.',
      },
      {
        id: 'premium',
        name: 'Premium',
        colorKey: 'premium',
        enclosures: ["Raja's", 'Saeed Anwar'],
        features: 'Either side of the far-end VVIP block.',
      },
      {
        id: 'first-class',
        name: 'First Class',
        colorKey: 'firstClass',
        enclosures: ['Abdul Hafeez Kardar', 'Abdul Qadir', 'Javed Miandad', 'Sarfaraz Nawaz'],
        features: 'Four enclosures, two on each side, placed on both sides of the General stands.',
      },
      {
        id: 'general',
        name: 'General',
        colorKey: 'general',
        enclosures: ['Hanif Mohammad', 'Imtiaz Ahmed', 'Inzamam-ul-Haq', 'Saeed Ahmed'],
        features: 'Square-of-the-wicket side stands: Imtiaz Ahmed and Hanif Mohammad on one side, Saeed Ahmed and Inzamam-ul-Haq on the other.',
      },
      {
        id: 'hospitality',
        name: 'Hospitality / Boxes',
        colorKey: 'pavilion',
        enclosures: ['Far End Box/Seat', 'Gallery', 'Hospitality Boxes'],
        features: 'Pavilion boxes and gallery seating. The plan shows Entrance A and Entrance B at the Far End Pavilion.',
      },
    ],
    openQuestions: [],
  },
  {
    id: 'national-stadium-karachi',
    name: 'National Stadium Karachi',
    officialName: 'National Bank Cricket Arena',
    city: 'Karachi',
    province: 'Sindh',
    country: 'Pakistan',
    statusBadge: 'Phase 2 rebuild under way (target 50,000 by March 2027)',
    statusTone: 'amber',
    heroImage: '/images/stadiums/nsk/NSK_ticketing_view_2.png',
    seatingPlanImage: '/images/stadiums/nsk/NSK8.png',
    gallery: [
      { src: '/images/stadiums/nsk/NSK_ticketing_view_2.png', caption: 'Pre-demolition stand view with the main pavilion and big screen' },
      { src: '/images/stadiums/nsk/NSK_ticketing_view_3.png', caption: 'Pre-demolition aerial view of the bowl' },
      { src: '/images/stadiums/nsk/NSK6.jpg', caption: 'Multi-coloured pre-demolition enclosures' },
    ],
    capacity: {
      headline: '30,000 – 34,238',
      iccOfficial: '30,000 – 34,238 (before renovation)',
      pcbTarget: '50,000 (Phase 2 target, March 2027)',
      preRenovation: '14 spectator enclosures + 24 hospitality boxes (~1,050 VVIP seats)',
      breakdownNote:
        'The PCB has not itemized per-enclosure seat counts for the old layout, and has not finalized them for the new 50,000-seat stands.',
    },
    renovationUpdate:
      'December 2026 update: the PCB has demolished roughly 80% of the existing stands (only 3 enclosures remain) for the Phase 2 redevelopment, which aims to raise capacity to 50,000 by March 2027.',
    seatColors: {
      description:
        'Original pre-demolition stands feature bold multi-colour seat blocks (Royal Blue, Sunburst Yellow, Crimson Red, Emerald Teal, and Indigo Purple) with a white and blue-mosaic Main Pavilion.',
      swatches: [
        { name: 'Royal Blue', hex: '#1D63D8' },
        { name: 'Sunburst Yellow', hex: '#F2B705' },
        { name: 'Crimson Red', hex: '#D92D20' },
        { name: 'Emerald Teal', hex: '#0F9677' },
        { name: 'Indigo Purple', hex: '#5B4BC4' },
      ],
    },
    stats: { totalEnclosures: 14, tierCount: 4, hospitalityBoxes: 24 },
    layout: KARACHI_LAYOUT,
    layoutSource: 'Pre-demolition tier list from project brief & aerial stand photos (NSK3.jpg / NSK_ticketing_view_3.png)',
    isApproximateLayout: true,
    topPlanLabel: 'PRE-DEMOLITION APPROXIMATE LAYOUT · SCOREBOARD / MEDIA END',
    modelConfig: {
      pavilionStyle: 'karachi',
      colorScheme: 'multiColor',
      farEndBuilding: { angle: 270, width: 42, height: 20, depth: 12 },
      floodlightAngles: [35, 145, 205, 245, 295, 335],
      screens: [
        {
          id: 'main-screen',
          label: '80×30 ft Main Screen',
          angle: 330, // Directly across the pitch from Wasim Akram (150°)
          width: 24,
          height: 9,
          elevation: 16,
        },
        {
          id: 'secondary-screen',
          label: '20×30 ft Screen',
          angle: 110, // Directly across the pitch from Intikhab Alam (290°)
          width: 9,
          height: 6,
          elevation: 14,
        },
      ],
      caption:
        'Pre-demolition schematic using National Stadium Karachi’s original multi-colour stand seats (blue, yellow, red, teal, purple), Main Pavilion (24 boxes), 80×30 ft screen facing Wasim Akram, and 20×30 ft screen facing Intikhab Alam. Phase 2 rebuild (50,000 seats) is under way.',
    },
    tiers: [
      {
        id: 'hospitality-vvip',
        name: 'Hospitality & VVIP',
        colorKey: 'vvip',
        enclosures: ['Main Pavilion Building', '24 Hospitality Boxes', 'Hanif Mohammad', 'Majid Khan', 'Zaheer Abbas'],
        features:
          'Central elevated views. 12 hospitality boxes on the 2nd floor and 12 on the 3rd floor; ~1,050 VVIP seats.',
      },
      {
        id: 'vip',
        name: 'VIP',
        colorKey: 'vip',
        enclosures: ['Fazal Mahmood', 'Javed Miandad', 'Waqar Younis'],
        features: 'Next to the main pavilion, with side-on or angled views of the pitch.',
      },
      {
        id: 'premium',
        name: 'Premium',
        colorKey: 'premium',
        enclosures: ['Imran Khan', 'Wasim Akram', 'Wasim Bari', 'Shahid Afridi / Saeed Anwar (renamed across tournaments)'],
        features: 'Mid-tier stands. The Wasim Akram enclosure faces the main 80×30 ft digital screen.',
      },
      {
        id: 'first-class-general',
        name: 'First-Class & General',
        colorKey: 'firstClassGeneral',
        enclosures: ['Asif Iqbal', 'Intikhab Alam', 'Iqbal Qasim', 'Mohammad Brothers', 'Nasimul Ghani', 'Waqar Hasan', 'Younis Khan'],
        features: 'Upper and boundary-end stands. The Intikhab Alam enclosure faces the secondary 20×30 ft screen.',
      },
    ],
    openQuestions: [
      'Enclosure positions are approximate pre-demolition placements from your brief.',
      'Roughly 80% of stands were demolished in December 2026 for the Phase 2 expansion to 50,000 seats (target March 2027); final post-rebuild enclosure layout is pending.',
    ],
  },
];

export function getStadiumById(id) {
  return STADIUMS.find((stadium) => stadium.id === id);
}
