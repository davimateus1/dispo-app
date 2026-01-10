/**
 * Retorna a data no formato YYYY-MM-DD usando o timezone local
 * Evita problemas com toISOString() que usa UTC
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Retorna a data de hoje no formato YYYY-MM-DD
 */
export function getTodayKey(): string {
  return getLocalDateKey(new Date());
}
