/**
 * Utilidades de Fecha y Hora Oficial Española (Europe/Madrid)
 * Gestiona automáticamente los cambios de horario de invierno (CET, UTC+1)
 * y verano (CEST, UTC+2) tanto en PC como en Móvil.
 */
export const SPAIN_TZ = 'Europe/Madrid';

export function getTodayMadridISO(date = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: SPAIN_TZ,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(date);
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // Fallback
  }
  return date.toISOString().slice(0, 10);
}

export function formatSpanishDateTime(input = new Date()) {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return '';
  try {
    return new Intl.DateTimeFormat('es-ES', {
      timeZone: SPAIN_TZ,
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(d);
  } catch {
    return d.toLocaleString('es-ES');
  }
}

export function formatSpanishLiveClock(date = new Date(), compact = false) {
  try {
    if (compact) {
      return new Intl.DateTimeFormat('es-ES', {
        timeZone: SPAIN_TZ,
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(date);
    }
    const dateStr = new Intl.DateTimeFormat('es-ES', {
      timeZone: SPAIN_TZ,
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(date);

    const timeStr = new Intl.DateTimeFormat('es-ES', {
      timeZone: SPAIN_TZ,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      timeZoneName: 'short'
    }).format(date);

    return `${dateStr} · ${timeStr}`;
  } catch {
    return date.toLocaleTimeString('es-ES');
  }
}

export function formatISOToSpanishDate(isoDateStr) {
  if (!isoDateStr) return '';
  const parts = String(isoDateStr).split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return isoDateStr;
}
