/**
 * DEMO FIXTURES ONLY.
 * These matches are placeholders used to demonstrate the TICKcric booking flow.
 * They are NOT an official PCB / ICC schedule.
 */

function offsetDateIso(daysFromToday) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + daysFromToday);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDisplayDate(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

const TOMORROW_ISO = offsetDateIso(1);
const NEXT_WEEK_ISO = offsetDateIso(7);

export const MATCHES = [
  {
    id: 'pak-vs-aus-1st-t20i-lhr',
    series: 'Pakistan vs Australia T20I Series',
    category: 'International',
    format: 'T20I',
    homeTeam: { name: 'Pakistan', code: 'PAK', flag: '🇵🇰' },
    awayTeam: { name: 'Australia', code: 'AUS', flag: '🇦🇺' },
    stadiumId: 'gaddafi-stadium-lahore',
    venueName: 'Gaddafi Stadium Lahore',
    city: 'Lahore',
    date: '2027-01-24',
    displayDate: 'Sun, 24 Jan 2027',
    time: '7:00 PM PKT',
    status: 'Demo Fixture',
    featured: true,
    lowStock: true,
    image: '/images/stadiums/gsl/GSL1.jpg',
  },
  {
    id: 'pak-vs-aus-2nd-t20i-lhr',
    series: 'Pakistan vs Australia T20I Series',
    category: 'International',
    format: 'T20I',
    homeTeam: { name: 'Pakistan', code: 'PAK', flag: '🇵🇰' },
    awayTeam: { name: 'Australia', code: 'AUS', flag: '🇦🇺' },
    stadiumId: 'gaddafi-stadium-lahore',
    venueName: 'Gaddafi Stadium Lahore',
    city: 'Lahore',
    date: '2027-01-27',
    displayDate: 'Wed, 27 Jan 2027',
    time: '7:00 PM PKT',
    status: 'Demo Fixture',
    featured: true,
    image: '/images/stadiums/gsl/GSL9.png',
  },
  {
    id: 'lq-vs-kk-psl-opener-lhr',
    series: 'HBL PSL 12 — Opening Clash',
    category: 'PSL',
    format: 'PSL',
    homeTeam: { name: 'Lahore Qalandars', code: 'LQ', flag: '💚' },
    awayTeam: { name: 'Karachi Kings', code: 'KK', flag: '💙' },
    stadiumId: 'gaddafi-stadium-lahore',
    venueName: 'Gaddafi Stadium Lahore',
    city: 'Lahore',
    date: '2027-02-14',
    displayDate: 'Sun, 14 Feb 2027',
    time: '7:30 PM PKT',
    status: 'Demo Fixture',
    featured: true,
    lowStock: true,
    image: '/images/stadiums/gsl/GSL3.jpg',
  },
  {
    id: 'kk-vs-pz-nsk-reopening',
    series: 'HBL PSL 12 — Karachi Clash',
    category: 'PSL',
    format: 'PSL',
    homeTeam: { name: 'Karachi Kings', code: 'KK', flag: '💙' },
    awayTeam: { name: 'Peshawar Zalmi', code: 'PZ', flag: '💛' },
    stadiumId: 'national-stadium-karachi',
    venueName: 'National Stadium Karachi',
    city: 'Karachi',
    date: '2027-03-28',
    displayDate: 'Sun, 28 Mar 2027',
    time: '7:30 PM PKT',
    status: 'Demo Fixture',
    featured: true,
    image: '/images/stadiums/nsk/NSK_ticketing_view_2.png',
  },
  {
    id: 'pak-vs-nz-1st-odi-khi',
    series: 'Pakistan vs New Zealand ODI Series',
    category: 'International',
    format: 'ODI',
    homeTeam: { name: 'Pakistan', code: 'PAK', flag: '🇵🇰' },
    awayTeam: { name: 'New Zealand', code: 'NZ', flag: '🇳🇿' },
    stadiumId: 'national-stadium-karachi',
    venueName: 'National Stadium Karachi',
    city: 'Karachi',
    date: '2027-04-10',
    displayDate: 'Sat, 10 Apr 2027',
    time: '2:30 PM PKT',
    status: 'Demo Fixture',
    featured: false,
    image: '/images/stadiums/nsk/NSK_ticketing_view_3.png',
  },
  {
    id: 'pak-vs-eng-test-lhr',
    series: 'ICC World Test Championship',
    category: 'International',
    format: 'Test',
    homeTeam: { name: 'Pakistan', code: 'PAK', flag: '🇵🇰' },
    awayTeam: { name: 'England', code: 'ENG', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
    stadiumId: 'gaddafi-stadium-lahore',
    venueName: 'Gaddafi Stadium Lahore',
    city: 'Lahore',
    date: '2027-05-02',
    displayDate: 'Sun, 02 May 2027',
    time: '10:00 AM PKT',
    status: 'Demo Fixture',
    featured: false,
    image: '/images/stadiums/gsl/GSL1.jpg',
  },
  {
    id: 'lhr-whites-vs-khi-blues-dom-lhr',
    series: 'National T20 Cup — Domestic',
    category: 'Domestic',
    format: 'Domestic',
    homeTeam: { name: 'Lahore Whites', code: 'LHW', flag: '🏏' },
    awayTeam: { name: 'Karachi Blues', code: 'KHB', flag: '🏏' },
    stadiumId: 'gaddafi-stadium-lahore',
    venueName: 'Gaddafi Stadium Lahore',
    city: 'Lahore',
    date: TOMORROW_ISO,
    displayDate: formatDisplayDate(TOMORROW_ISO),
    time: '6:30 PM PKT',
    status: 'Demo Fixture',
    featured: true,
    image: '/images/stadiums/gsl/GSL2.jpg',
  },
  {
    id: 'khi-whites-vs-sialkot-dom-khi',
    series: 'Quaid-e-Azam Trophy — Domestic',
    category: 'Domestic',
    format: 'Domestic',
    homeTeam: { name: 'Karachi Whites', code: 'KHW', flag: '🏏' },
    awayTeam: { name: 'Sialkot Region', code: 'SLK', flag: '🏏' },
    stadiumId: 'national-stadium-karachi',
    venueName: 'National Stadium Karachi',
    city: 'Karachi',
    date: NEXT_WEEK_ISO,
    displayDate: formatDisplayDate(NEXT_WEEK_ISO),
    time: '10:00 AM PKT',
    status: 'Demo Fixture',
    featured: false,
    image: '/images/stadiums/nsk/NSK_ticketing_view_7.png',
  },
];

export function getMatchById(id) {
  return MATCHES.find((match) => match.id === id);
}
