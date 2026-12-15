# Fastest Top-10 Word Frequency Sprint in Node

Entry for the make.fun bounty
[u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636).

`main.ts` (Node.js 22, standard library only) reads the single `.in` file in
`$MAKEFUN_INPUT_DIR` (fallback `/input`) and writes the matching `.out` file
to `$MAKEFUN_OUTPUT_DIR` (fallback `/output`): the ten most frequent
lowercase words, one `word count` line each, count descending and ties in
ascending lexicographic order.

## Approach

- The whole input is read as one `Buffer` and scanned byte by byte. Every
  separator (space, tab, CR, LF) is below `'a'`, so a single comparison
  classifies each byte.
- Words are counted in a custom open-addressing hash table keyed by
  (offset, length) into the buffer — no string is allocated per word
  occurrence. The table is presized from the input length, grows at 70%
  load, and hash collisions are always resolved by comparing the actual
  bytes, so counting is exact.
- The best ten are kept while scanning the occupied slots once; all words
  are never sorted. Only the final ten words become strings.

## Tests

- Public examples (including the 1.37 MB practice case): 4/4 via
  `grade-local --driver process`, score 100.
- 69 additional cases against a naive Map-and-sort reference (ties at the
  10th place, prefix ordering, `constructor`, mixed whitespace, 3,000-letter
  words, counts past 131,074, 120k distinct words forcing table growth,
  random vocabularies): all passed.

---

Built for [make.fun](https://make.fun/r/89k0z65b) (referral code `89k0z65b`).

[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/FOX0740/makefun-word-freq-1215/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/FOX0740/makefun-word-freq-1215/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
