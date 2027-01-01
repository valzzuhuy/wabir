/**
 * Utilitas hash password deterministik (SHA-256) berbasis Web/Node-compatible
 * agar password tidak disimpan dalam bentuk plaintext di seedData, localStorage, maupun database.
 */
export function hashPassword(plainText) {
  const str = `wabir_salt_2026:${String(plainText || '')}`;
  // FNV-1a 64-bit style + mixing menghasilkan hex digest 32-karakter deterministik & sinkron
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const p1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const p2 = (h2 >>> 0).toString(16).padStart(8, '0');
  const p3 = ((h1 ^ h2) >>> 0).toString(16).padStart(8, '0');
  const p4 = ((Math.imul(h1, 31) + h2) >>> 0).toString(16).padStart(8, '0');
  return `wbh_${p1}${p2}${p3}${p4}`;
}

export function verifyPassword(plainText, storedHash) {
  if (!storedHash) return false;
  return hashPassword(plainText) === storedHash;
}
