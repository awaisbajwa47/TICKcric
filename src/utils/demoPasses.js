const STORAGE_KEY = 'tickcric_demo_passes';

export function loadDemoPasses() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDemoPass(pass) {
  const existing = loadDemoPasses();
  const next = [pass, ...existing];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('tickcric:passes-changed'));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts.
  }
  return next;
}

export function removeDemoPass(passId) {
  const next = loadDemoPasses().filter((item) => item.id !== passId);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('tickcric:passes-changed'));
  } catch {
    // Ignore storage errors.
  }
  return next;
}

export function getDemoPassByReference(bookingRef) {
  if (!bookingRef) return null;
  const decoded = decodeURIComponent(bookingRef);
  return (
    loadDemoPasses().find(
      (item) => item.bookingReference === decoded || item.id === decoded
    ) || null
  );
}
