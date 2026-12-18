const DRAFT_STORAGE_KEY = 'tickcric_checkout_draft';

export const SERVICE_CHARGE_CONFIG = {
  enabled: true,
  rate: 0.05,
  label: 'Platform Service Charge (5% Demo)',
};

/**
 * Calculates subtotal, configured service charges, and final payable amount.
 */
export function calculateCheckoutTotals(selectedSeats = [], fallbackUnitPrice = 0) {
  const safeSeats = Array.isArray(selectedSeats) ? selectedSeats : [];
  const quantity = safeSeats.length;
  const unitPrice =
    quantity > 0 && typeof safeSeats[0]?.unitPrice === 'number'
      ? safeSeats[0].unitPrice
      : fallbackUnitPrice;
  const subtotal = safeSeats.reduce(
    (sum, seat) => sum + (typeof seat?.unitPrice === 'number' ? seat.unitPrice : fallbackUnitPrice),
    0
  );
  const serviceCharge =
    SERVICE_CHARGE_CONFIG.enabled && subtotal > 0
      ? Math.round(subtotal * SERVICE_CHARGE_CONFIG.rate)
      : 0;
  const finalTotal = subtotal + serviceCharge;

  return {
    quantity,
    unitPrice,
    subtotal,
    serviceCharge,
    serviceChargeEnabled: SERVICE_CHARGE_CONFIG.enabled,
    serviceChargeLabel: SERVICE_CHARGE_CONFIG.label,
    finalTotal,
  };
}

/**
 * Generates a unique, clearly labelled DEMO booking reference.
 * Example: TC-DEMO-GSL-8K4P2M
 */
export function generateDemoBookingReference(stadiumId) {
  const venueCode =
    stadiumId === 'gaddafi-stadium-lahore'
      ? 'GSL'
      : stadiumId === 'national-stadium-karachi'
        ? 'NSK'
        : stadiumId === 'multan-cricket-stadium'
          ? 'MCS'
          : stadiumId === 'rawalpindi-cricket-stadium'
            ? 'RCS'
            : 'VEN';
  const timePart = Date.now().toString(36).slice(-4).toUpperCase();
  const randPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `TC-DEMO-${venueCode}-${timePart}${randPart}`;
}

export function saveCheckoutDraft(draft) {
  try {
    sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts.
  }
}

export function loadCheckoutDraft() {
  try {
    const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.selectedSeats) || parsed.selectedSeats.length === 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearCheckoutDraft() {
  try {
    sessionStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

/**
 * Validates customer checkout details (Full Name, Email, Phone).
 * Intentionally does NOT collect CNIC.
 */
export function validateCustomerInfo({ fullName = '', email = '', phone = '' }) {
  const errors = {};
  const trimmedName = fullName.trim();
  const trimmedEmail = email.trim();
  const trimmedPhone = phone.trim();

  if (!trimmedName) {
    errors.fullName = 'Please enter your full name.';
  } else if (trimmedName.length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  } else if (!/[a-zA-Z]/.test(trimmedName)) {
    errors.fullName = 'Please enter a valid full name.';
  }

  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address (e.g. name@example.com).';
  }

  const digitsOnly = trimmedPhone.replace(/\D/g, '');
  if (!trimmedPhone) {
    errors.phone = 'Please enter your phone number.';
  } else if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    errors.phone = 'Please enter a valid phone number (10–15 digits, e.g. 0300-1234567).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    cleaned: {
      fullName: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
    },
  };
}
