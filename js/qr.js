/* Een QR-code tekenen (rapport ronde 2, punt 21): op de televisie kun je geen berichtje sturen, maar een telefoon kan wel een code van het scherm lezen.
   QR.svg(tekst) geeft een tekening, QR.vakjes(tekst) de vakjes zelf. Tekst als losse bytes, foutherstel L, versie 1 tot en met 40. Nagekeken met een echte lezer: kennelgame/test-tv/punt-21. */
const QR = (() => {
  // per versie: reparatiebytes per blok en het aantal blokken (ISO 18004, niveau L)
  const REP = [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30];
  const BLOK = [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25];
  const ruw = v => { let n = (16 * v + 128) * v + 64; if (v > 1) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v > 6) n -= 36; } return n >> 3; }, past = v => ruw(v) - REP[v] * BLOK[v], ruimte = v => past(v) - (v < 10 ? 2 : 3);
  const maal = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = z << 1 ^ (z >> 7) * 0x11d; z ^= (y >> i & 1) * x; } return z & 255; };
  const deler = n => { const r = Array(n).fill(0); r[n - 1] = 1; let w = 1; for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { r[j] = maal(r[j], w); if (j + 1 < n) r[j] ^= r[j + 1]; } w = maal(w, 2); } return r; };
  const rest = (d, g) => { const r = g.map(() => 0); for (const b of d) { const f = b ^ r.shift(); r.push(0); g.forEach((c, i) => { r[i] ^= maal(c, f); }); } return r; };
  const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];

  function bytes(tekst, v) {
    const d = new TextEncoder().encode(tekst), bits = [], zet = (w, n) => { for (let i = n - 1; i >= 0; i--) bits.push(w >> i & 1); }, vol = past(v) * 8; zet(4, 4); zet(d.length, v < 10 ? 8 : 16); for (const b of d) zet(b, 8); zet(0, Math.min(4, vol - bits.length)); while (bits.length % 8) bits.push(0);
    const l = []; for (let i = 0; i < bits.length; i += 8) l.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 0xec; l.length < vol / 8; p ^= 0xec ^ 0x11) l.push(p);
    const n = BLOK[v], e = REP[v], alle = ruw(v), kort = n - alle % n, len = Math.floor(alle / n) - e, g = deler(e), B = []; for (let i = 0, k = 0; i < n; i++) { const q = l.slice(k, k += len + (i < kort ? 0 : 1)); B.push([q, rest(q, g)]); }
    const uit = []; for (let i = 0; i <= len; i++) for (const [q] of B) if (i < q.length) uit.push(q[i]); for (let i = 0; i < e; i++) for (const [, r] of B) uit.push(r[i]); return uit;
  }
  function vakjes(tekst) {
    const lang = new TextEncoder().encode(tekst).length; let v = 1; while (v <= 40 && ruimte(v) < lang) v++; if (v > 40) return null;
    const N = 17 + 4 * v, M = Array.from({ length: N }, () => new Uint8Array(N)), vast = Array.from({ length: N }, () => new Uint8Array(N)), zet = (x, y, a) => { M[y][x] = a ? 1 : 0; vast[y][x] = 1; };
    for (let i = 0; i < N; i++) { zet(6, i, i % 2 === 0); zet(i, 6, i % 2 === 0); }
    for (const [cx, cy] of [[3, 3], [N - 4, 3], [3, N - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const a = Math.max(Math.abs(x), Math.abs(y)), X = cx + x, Y = cy + y; if (X >= 0 && X < N && Y >= 0 && Y < N) zet(X, Y, a !== 2 && a !== 4); }
    const P = []; if (v > 1) { const n = Math.floor(v / 7) + 2, st = v === 32 ? 26 : Math.ceil((N - 13) / (2 * n - 2)) * 2; for (let p = N - 7; P.length < n - 1; p -= st) P.unshift(p); P.unshift(6); }
    P.forEach((cx, i) => P.forEach((cy, j) => { if (i === 0 && j === 0 || i === 0 && j === P.length - 1 || i === P.length - 1 && j === 0) return; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) zet(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1); }));
    const soort = m => { const d = 1 << 3 | m; let r = d; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 0x537; const b = (d << 10 | r) ^ 0x5412, bit = i => b >> i & 1; for (let i = 0; i <= 5; i++) zet(8, i, bit(i)); zet(8, 7, bit(6)); zet(8, 8, bit(7)); zet(7, 8, bit(8)); for (let i = 9; i < 15; i++) zet(14 - i, 8, bit(i)); for (let i = 0; i < 8; i++) zet(N - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) zet(8, N - 15 + i, bit(i)); zet(8, N - 8, 1); };
    soort(0); if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >> 11) * 0x1f25; const b = v << 12 | r; for (let i = 0; i < 18; i++) { const a = N - 11 + i % 3, c = Math.floor(i / 3); zet(a, c, b >> i & 1); zet(c, a, b >> i & 1); } }
    const D = bytes(tekst, v); let i = 0; for (let re = N - 1; re >= 1; re -= 2) { if (re === 6) re = 5; for (let k = 0; k < N; k++) for (let j = 0; j < 2; j++) { const x = re - j, y = (re + 1 & 2) === 0 ? N - 1 - k : k; if (!vast[y][x] && i < D.length * 8) { M[y][x] = D[i >> 3] >> 7 - (i & 7) & 1; i++; } } }
    const masker = m => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!vast[y][x] && !MASK[m](x, y)) M[y][x] ^= 1; };
    // het masker met de minste verwarrende stukken: lange rijen, blokken, nephoeken en te veel zwart
    const straf = () => { let s = 0, zwart = 0; for (const draai of [0, 1]) for (let y = 0; y < N; y++) { let r = '', b = 0, was = -1; for (let x = 0; x < N; x++) { const c = draai ? M[x][y] : M[y][x]; r += c; if (c === was) { b++; if (b === 5) s += 3; else if (b > 5) s++; } else { was = c; b = 1; } if (!draai) zwart += c; } for (const p of ['10111010000', '00001011101']) for (let k = r.indexOf(p); k >= 0; k = r.indexOf(p, k + 1)) s += 40; } for (let y = 1; y < N; y++) for (let x = 1; x < N; x++) { const c = M[y][x]; if (c === M[y][x - 1] && c === M[y - 1][x] && c === M[y - 1][x - 1]) s += 3; } return s + 10 * Math.floor(Math.abs(zwart * 20 / (N * N) - 10)); };
    let best = 0, min = Infinity; for (let m = 0; m < 8; m++) { masker(m); soort(m); const s = straf(); if (s < min) { min = s; best = m; } masker(m); } masker(best); soort(best); return M;
  }
  // zwart op wit met een witte rand van vier vakjes, zoals een lezer het wil
  function svg(tekst, naam = 'Code om te scannen') { const M = vakjes(tekst); if (!M) return ''; const N = M.length + 8; let d = ''; M.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x]) { let b = 1; while (r[x + b]) b++; d += `M${x + 4} ${y + 4}h${b}v1h-${b}z`; x += b; } }); return `<svg class="qr" viewBox="0 0 ${N} ${N}" role="img" aria-label="${naam}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${N}v${N}H0z"/><path d="${d}"/></svg>`; }
  return { vakjes, svg, ruimte };
})();
if (typeof module !== 'undefined') module.exports = QR;
