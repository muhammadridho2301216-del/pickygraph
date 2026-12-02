/**
 * Helper: generate unique ID lokal (pengganti genId dari lib/turso lama).
 */
export function genId(prefix: string = '') {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return prefix ? `${prefix}-${timestamp}${random}` : `${timestamp}${random}`;
}
