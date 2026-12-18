export const MATCH_CATEGORIES = [
  { id: 'All', label: 'All Categories' },
  { id: 'PSL', label: 'PSL' },
  { id: 'International', label: 'International (All)' },
  { id: 'T20I', label: 'International — T20I' },
  { id: 'ODI', label: 'International — ODI' },
  { id: 'Test', label: 'International — Test' },
  { id: 'Domestic', label: 'Domestic' },
];

export const FEATURED_FILTER_PILLS = ['All', 'PSL', 'International', 'T20I', 'ODI', 'Test', 'Domestic'];

export const VENUE_OPTIONS = [
  { id: 'all', label: 'All Cities / Stadiums' },
  { id: 'gaddafi-stadium-lahore', label: 'Lahore — Gaddafi Stadium' },
  { id: 'national-stadium-karachi', label: 'Karachi — National Stadium' },
  { id: 'multan-cricket-stadium', label: 'Multan — Multan Cricket Stadium' },
  { id: 'rawalpindi-cricket-stadium', label: 'Rawalpindi — Pindi Cricket Stadium' },
];

export const DATE_FILTER_OPTIONS = [
  { id: 'any', label: 'Any Date' },
  { id: 'today', label: 'Today' },
  { id: 'tomorrow', label: 'Tomorrow' },
  { id: 'this-week', label: 'This Week (Next 7 Days)' },
  { id: 'next-week', label: 'Next Week (Days 7–14)' },
  { id: 'exact', label: 'Exact Date' },
  { id: 'onwards', label: 'From Date Onwards' },
  { id: 'before', label: 'Before Date' },
];

function toIsoLocal(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysIso(baseDate, days) {
  const copy = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + days);
  return toIsoLocal(copy);
}

export function filterMatches(
  matches,
  { query = '', category = 'All', stadium = 'all', dateMode = 'any', dateValue = '' } = {}
) {
  const now = new Date();
  const todayIso = toIsoLocal(now);
  const tomorrowIso = addDaysIso(now, 1);
  const weekEndIso = addDaysIso(now, 7);
  const nextWeekEndIso = addDaysIso(now, 14);
  const trimmedQ = query.trim().toLowerCase();

  return matches.filter((m) => {
    // Venue / City filter
    if (stadium && stadium !== 'all' && m.stadiumId !== stadium) {
      return false;
    }

    // Category / Format filter
    if (category && category !== 'All') {
      if (category === 'International') {
        if (m.category !== 'International' && !['T20I', 'ODI', 'Test'].includes(m.format)) {
          return false;
        }
      } else if (m.format !== category && m.category !== category) {
        return false;
      }
    }

    // Date filter
    const matchDate = m.date || '';
    if (dateMode === 'today' && matchDate !== todayIso) return false;
    if (dateMode === 'tomorrow' && matchDate !== tomorrowIso) return false;
    if (dateMode === 'this-week' && (matchDate < todayIso || matchDate > weekEndIso)) return false;
    if (dateMode === 'next-week' && (matchDate < weekEndIso || matchDate > nextWeekEndIso)) {
      return false;
    }
    if (dateMode === 'exact' && dateValue && matchDate !== dateValue) return false;
    if (dateMode === 'onwards' && dateValue && matchDate < dateValue) return false;
    if (dateMode === 'before' && dateValue && matchDate >= dateValue) return false;

    // Text search
    if (trimmedQ) {
      const haystack = `${m.series} ${m.category || ''} ${m.format} ${m.homeTeam.name} ${m.homeTeam.code} ${m.awayTeam.name} ${m.awayTeam.code} ${m.venueName} ${m.city} ${m.displayDate}`.toLowerCase();
      if (!haystack.includes(trimmedQ)) return false;
    }

    return true;
  });
}
