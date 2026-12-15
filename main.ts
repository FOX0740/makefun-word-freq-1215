// Fastest Top-10 Word Frequency Sprint in Node.
// Input: ASCII lowercase words (a-z) separated by whitespace (space/tab/CR/LF).
// Output: up to ten lines "word count", count descending, ties lexicographic.
//
// Approach: read the whole file as a Buffer and scan bytes directly.
// Words are counted in a custom open-addressing hash table keyed by
// (offset, length) into the buffer, so no string is allocated per word
// occurrence. Hash collisions are always resolved by comparing the actual
// bytes, so counting is exact for any words. Only the final top ten are
// materialised as strings.

const fs = require("fs");

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const names = fs.readdirSync(inDir);
let inName = names[0];
for (let i = 0; i < names.length; i++) {
  if (names[i].endsWith(".in")) { inName = names[i]; break; }
}
const buf = fs.readFileSync(inDir + "/" + inName);
const n = buf.length;

// Hash table (power-of-two capacity, grows at 70% load). Presized from the
// input length so the common cases never rehash; occupied slots are listed
// so the final top-ten scan touches distinct words only, not the capacity.
let cap = 16384;
while (cap * 16 < n && cap < 131072) cap <<= 1;
let mask = cap - 1;
let used = 0;
let hashes = new Int32Array(cap);
let starts = new Int32Array(cap);
let lens = new Int32Array(cap); // 0 = empty slot (words have length >= 1)
let counts = new Int32Array(cap);
let occupied = new Int32Array(1024);
let occupiedCount = 0;

function grow() {
  const oldHashes = hashes, oldStarts = starts, oldLens = lens, oldCounts = counts;
  cap <<= 1;
  mask = cap - 1;
  hashes = new Int32Array(cap);
  starts = new Int32Array(cap);
  lens = new Int32Array(cap);
  counts = new Int32Array(cap);
  occupiedCount = 0;
  for (let i = 0; i < oldLens.length; i++) {
    const len = oldLens[i];
    if (len === 0) continue;
    const h = oldHashes[i];
    let slot = h & mask;
    while (lens[slot] !== 0) slot = (slot + 1) & mask;
    hashes[slot] = h;
    starts[slot] = oldStarts[i];
    lens[slot] = len;
    counts[slot] = oldCounts[i];
    occupied[occupiedCount++] = slot;
  }
}

let i = 0;
while (i < n) {
  // Skip whitespace: every separator byte (9, 10, 13, 32) is below 'a' (97),
  // and every letter is 97..122, so one comparison classifies a byte.
  while (i < n && buf[i] < 97) i++;
  if (i >= n) break;
  const start = i;
  let h = 0x811c9dc5 | 0;
  while (i < n && buf[i] >= 97) {
    h = Math.imul(h, 137) + buf[i];
    i++;
  }
  const len = i - start;
  // Fold high bits down so the slot (low bits) depends on every byte.
  h ^= h >>> 16;

  let slot = h & mask;
  for (;;) {
    const slotLen = lens[slot];
    if (slotLen === 0) {
      hashes[slot] = h;
      starts[slot] = start;
      lens[slot] = len;
      counts[slot] = 1;
      used++;
      if (occupiedCount === occupied.length) {
        const bigger = new Int32Array(occupied.length * 2);
        bigger.set(occupied);
        occupied = bigger;
      }
      occupied[occupiedCount++] = slot;
      if (used * 10 >= cap * 7) grow();
      break;
    }
    if (slotLen === len && hashes[slot] === h) {
      const s = starts[slot];
      let k = 0;
      while (k < len && buf[s + k] === buf[start + k]) k++;
      if (k === len) {
        counts[slot]++;
        break;
      }
    }
    slot = (slot + 1) & mask;
  }
}

// Lexicographic byte comparison of two words in the buffer.
function wordLess(aStart: number, aLen: number, bStart: number, bLen: number): boolean {
  const m = aLen < bLen ? aLen : bLen;
  for (let k = 0; k < m; k++) {
    const d = buf[aStart + k] - buf[bStart + k];
    if (d !== 0) return d < 0;
  }
  return aLen < bLen;
}

// Keep the best ten while scanning the table once; never sort all words.
const topStart: number[] = [];
const topLen: number[] = [];
const topCount: number[] = [];

for (let oi = 0; oi < occupiedCount; oi++) {
  const slot = occupied[oi];
  const len = lens[slot];
  const count = counts[slot];
  const start = starts[slot];
  const size = topCount.length;
  if (size === 10) {
    const worstCount = topCount[9];
    if (count < worstCount) continue;
    if (count === worstCount &&
        !wordLess(start, len, topStart[9], topLen[9])) continue;
  }
  // Insertion position: higher count first, ties lexicographically smaller first.
  let pos = size < 10 ? size : 9;
  while (pos > 0) {
    const prevCount = topCount[pos - 1];
    if (prevCount > count) break;
    if (prevCount === count &&
        wordLess(topStart[pos - 1], topLen[pos - 1], start, len)) break;
    pos--;
  }
  const newSize = size < 10 ? size + 1 : 10;
  for (let j = newSize - 1; j > pos; j--) {
    topStart[j] = topStart[j - 1];
    topLen[j] = topLen[j - 1];
    topCount[j] = topCount[j - 1];
  }
  topStart[pos] = start;
  topLen[pos] = len;
  topCount[pos] = count;
  topStart.length = newSize;
  topLen.length = newSize;
  topCount.length = newSize;
}

let out = "";
for (let j = 0; j < topCount.length; j++) {
  out += buf.toString("latin1", topStart[j], topStart[j] + topLen[j]) +
    " " + topCount[j] + "\n";
}

const outName = inName.endsWith(".in")
  ? inName.slice(0, -3) + ".out"
  : inName + ".out";
try {
  fs.writeFileSync(outDir + "/" + outName, out);
} catch (e) {
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outDir + "/" + outName, out);
}
