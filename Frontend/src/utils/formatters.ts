/**
 * Presentation utility for formatting backend request dates.
 * Formats ISO strings like '2026-07-23T10:54:44.1651801Z' into '2026-07-23 - 10:54:44'.
 * Pure presentation concern - does not modify raw backend data.
 */
export function formatRequestDate(dateStr?: string | null): string {
  if (!dateStr) return '—';

  // Direct ISO split for pristine preservation of backend timestamp format
  if (dateStr.includes('T')) {
    const [datePart, timeWithZ] = dateStr.split('T');
    if (datePart && timeWithZ) {
      const timePart = timeWithZ.split('.')[0].replace('Z', '');
      if (timePart) {
        return `${datePart} - ${timePart}`;
      }
    }
  }

  // Fallback ISO or standard Date string parsing
  try {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime()) && dateStr.length > 10) {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const hours = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');
      const seconds = String(d.getSeconds()).padStart(2, '0');
      return `${year}-${month}-${day} - ${hours}:${minutes}:${seconds}`;
    }
  } catch {
    // Ignore invalid parsing and return original
  }

  return dateStr;
}
