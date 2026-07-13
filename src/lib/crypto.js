/**
 * SHA-256 hex of a string, via the Web Crypto API (available on https + localhost).
 * Used for the admin section-lock code. Deterministic + unsalted so the same hash
 * can also be produced in Postgres (pgcrypto: encode(digest(code,'sha256'),'hex')),
 * letting the database admin set the code directly.
 */
export async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
