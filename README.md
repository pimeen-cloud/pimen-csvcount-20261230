[![make.fun · u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/pimeen-cloud/pimen-csvcount-20261230/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/pimeen-cloud/pimen-csvcount-20261230/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)

# CSV Column Count

Reports, for every line of a text file, how many CSV fields that line
holds — counting only the commas that stand outside double-quoted
sections, so a line's answer is its outside-quote commas plus one.

## How it works

`main.ts` reads the only file in `/input` and writes one decimal count
per line, LF-terminated, to the matching file in `/output`. It takes
no argument and prints nothing.

The whole program is one left-to-right pass over the raw bytes with a
single boolean flag:

- A double-quote toggles the flag wherever it appears — at the start
  of a field, in the middle of one, after blanks, anywhere. The one
  exception: while the flag is on, a double-quote immediately followed
  by another double-quote consumes the pair as a single literal quote
  and leaves the flag on.
- A comma seen while the flag is off is a field boundary; a comma
  while it is on is ordinary text.
- An LF ends the line: the count (boundaries + 1) is recorded, the
  flag resets to off for the next line, and an empty line therefore
  reports one field. A quote that is never closed simply keeps the
  flag on until its line ends.

Working on bytes instead of decoded text is deliberate. In valid
UTF-8, the byte values for comma, double-quote and LF can never occur
inside a multi-byte character, so characters of other scripts, wide
or curly look-alike commas and quotes, emoji, a byte-order mark, NUL
and other control characters are all inert without any special
handling. Only LF ends a line — vertical tab, form feed, U+0085,
U+2028 and U+2029 are just bytes inside their line, and nothing is
trimmed, so leading, trailing and repeated empty lines all keep their
place in the output. Backslashes, single quotes, semicolons and tabs
mean nothing to the scanner, matching the brief to the letter; no CSV
library is involved, since real CSV readers apply different rules
about where a quote may open.

## Performance

One pass, constant extra state besides the output counts, no
recursion and no per-field or per-quote allocation. A 12 MB file or
500,000 short lines scans in a small fraction of a second, far inside
the stated time caps, and a single line carrying tens of thousands of
commas and quotes is handled by the same flat loop.

## Verification

The scanner was checked against an independent reference
implementation of the brief's rules on many thousands of small random
lines over alphabets containing commas, quotes, letters, blanks and
other signs — including doubled and unterminated quotes, empty lines,
a trailing empty line, and quote-space-comma shapes — plus targeted
cases from the brief, and benchmarked on generated files at the
stated maxima (12,000,000 bytes; 500,000 lines; a line with 69,999
commas and 69,999 quotes).
