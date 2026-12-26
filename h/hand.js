// The letters behind the # of a link are a hand of mahjong: the same ones Engine/Dare.swift writes. They are read here, on this device, and go nowhere.
const Hand = (() => {
  const signs = '0123456789abcdefghjkmnpqrstvwxyz', M = (1n << 64n) - 1n;
  function read(code) {
    code = (code || '').toLowerCase().replace(/o/g, '0').replace(/[il]/g, '1');
    if (code.length !== 25) return null;
    const bits = [];
    for (const c of code) { const v = signs.indexOf(c); if (v < 0) return null; for (let i = 4; i >= 0; i--) bits.push(v >> i & 1); }
    let at = 0; const take = n => { let v = 0n; while (n--) v = v << 1n | BigInt(bits[at++]); return v; }, num = n => Number(take(n));
    if (num(4) !== 1) return null;
    const seed = take(64), east = num(2), level = num(2), passing = num(2);
    let by = ''; for (let i = 0; i < 3; i++) { const c = num(5); if (c > 0 && c < 27) by += String.fromCharCode(64 + c); }
    const end = num(2), line = num(6), turns = num(6), helped = num(1) === 1, day = num(13);
    let h = 0x2F; for (let i = 0; i < at; i++) h = (h << 1 ^ (h >> 7 & 1 ? 0x1D : 0) ^ (bits[i] ? 0x4D : 0)) & 0xFF;
    if (num(8) !== h || level > 2 || passing > 2 || end > 2) return null;
    return { seed, east, level, passing, by, end: ['open', 'lost', 'won'][end], line, turns, helped, day };
  }
  // SplitMix64 and the shuffle of Engine/Tiles.swift; the person gets the first tiles of the wall
  function tiles(x) {
    let s = x.seed;
    const next = () => { s = s + 0x9E3779B97F4A7C15n & M; let z = s; z = (z ^ z >> 30n) * 0xBF58476D1CE4E5B9n & M; z = (z ^ z >> 27n) * 0x94D049BB133111EBn & M; return z ^ z >> 31n; };
    const a = Array.from({ length: 152 }, (_, i) => i);
    for (let i = 151; i > 0; i--) { const j = Number(next() % BigInt(i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a.slice(0, x.east === 0 ? 14 : 13);
  }
  const cell = t => t < 136 ? t >> 2 : t < 144 ? 34 + t - 136 : 42;          // which picture of tiles.webp
  const at = c => `${c % 9 / 8 * 100}% ${Math.floor(c / 9) / 4 * 100}%`;          // where it is on that sheet
  const name = t => { const k = t < 136 ? t >> 2 : t < 144 ? 34 : 35; return k < 27 ? k % 9 + 1 + ' ' + ['Bam', 'Crak', 'Dot'][Math.floor(k / 9)] : ['North', 'East', 'West', 'South', 'Green', 'Red', 'Soap', 'Flower', 'Joker'][k - 27]; };
  const throws = n => n === 0 ? 'no throw at all' : n === 1 ? '1 throw' : n + ' throws';
  function words(x) {
    const who = x.by || 'Your friend';
    if (x.end === 'won') return [x.by ? `Can you beat ${x.by}?` : 'Can you beat it?', `Same tiles. Mahjong in ${throws(x.turns)}${x.helped ? ', one taken back' : ''}.`];
    if (x.end === 'lost') return ['Can you win it?', `Same tiles. ${who} couldn’t.`];
    return [`${who} dealt you in.`, 'The same tiles for both of you.'];
  }
  return { read, tiles, cell, at, name, words };
})();
if (typeof module !== 'undefined') module.exports = Hand;
