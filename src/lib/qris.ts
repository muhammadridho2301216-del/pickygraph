// ---------------------------------------------------------------------------
// QRIS Dinamis (EMVCo) — port persis dari bot jualan RFX di AWS (bot.py).
// QRIS statis merchant dibaca dari env QRIS_STATIC (string QRIS dasar milik
// merchant yang sama dengan bot jualan). Nominal disisipkan sebagai tag 54,
// tag 01 diubah menjadi "12" (dinamis), tag 62 (referral acquirer) disisipkan
// sebelum tag 63, lalu CRC16-CCITT (poly 0x1021, init 0xFFFF) dihitung ulang.
// ---------------------------------------------------------------------------

const QRIS_TAG62 = process.env.QRIS_TAG62 || '60150011ID.DANA.WWW';

export function qrisCrc16(data: string): string {
  let crc = 0xffff;
  const bytes = new TextEncoder().encode(data);
  for (const ch of bytes) {
    crc ^= ch << 8;
    for (let i = 0; i < 8; i++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function parseTlv(paid: string): [string, string][] {
  const out: [string, string][] = [];
  let i = 0;
  while (i + 4 <= paid.length) {
    const tag = paid.slice(i, i + 2);
    const len = parseInt(paid.slice(i + 2, i + 4), 10);
    if (Number.isNaN(len)) break;
    out.push([tag, paid.slice(i + 4, i + 4 + len)]);
    i += 4 + len;
  }
  return out;
}

/**
 * Bangun string QRIS dinamis untuk nominal tertentu dari QRIS statis merchant.
 * Mengembalikan null bila QRIS_STATIC belum dikonfigurasi di env.
 */
export function buildDynamicQris(amount: number): string | null {
  const staticQris = process.env.QRIS_STATIC;
  if (!staticQris) return null;

  const tags = parseTlv(staticQris.slice(0, -4)); // buang CRC lama
  let out = '';
  let inserted = false;

  for (const [tag, value] of tags) {
    if (tag === '01') {
      out += '010212'; // point of initiation: dinamis
    } else if (tag === '54') {
      continue; // nominal lama dibuang, diganti di bawah
    } else if (tag === '63') {
      // Sisipkan tag 62 (additional data) tepat sebelum CRC, seperti DANA Bisnis
      out += `62${String(QRIS_TAG62.length).padStart(2, '0')}${QRIS_TAG62}`;
      out += '6304';
      continue;
    } else {
      out += `${tag}${String(value.length).padStart(2, '0')}${value}`;
    }
    if (tag === '53' && !inserted) {
      const a = String(Math.trunc(amount));
      out += `54${String(a.length).padStart(2, '0')}${a}`;
      inserted = true;
    }
  }
  if (!inserted) {
    const a = String(Math.trunc(amount));
    out += `54${String(a.length).padStart(2, '0')}${a}`;
  }
  return out + qrisCrc16(out);
}
