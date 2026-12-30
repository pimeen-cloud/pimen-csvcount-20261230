// Count CSV fields per line with the brief's exact scanner.
//
// The scan works on raw bytes. In valid UTF-8 the bytes for comma,
// double-quote and LF never occur inside a multi-byte character, so
// every other character (any script, emoji, BOM, NUL, control signs)
// is automatically inert, exactly as the brief requires. No decoding,
// no line splitting helpers, no CSV library: one left-to-right pass.
//
// Scanner, per line:
//   - a double-quote toggles the inside-quotes flag, wherever it sits;
//   - except that, while inside quotes, a double-quote immediately
//     followed by another double-quote consumes both as one literal
//     quote and leaves the flag on;
//   - a comma while the flag is off is a field boundary;
//   - LF ends the line (and only LF does), the flag resets, and the
//     field count is the outside-quote commas plus one, so an empty
//     line counts as one empty field.

const fs = require("fs");
const path = require("path");

const LF = 10;
const QUOTE = 34;
const COMMA = 44;

function main() {
  const names = fs.readdirSync("/input");
  if (names.length === 0) return;
  const name = names[0];
  const id = name.endsWith(".in") ? name.slice(0, -3) : name;
  const data = fs.readFileSync(path.join("/input", name));

  const out = [];
  const n = data.length;
  let inQuotes = false;
  let commas = 0;
  // Index just past the most recent LF. Anything from here to the end
  // of the file is a final line that has not been reported yet; the
  // common case (file ends in LF) leaves this equal to n.
  let lineStart = 0;

  for (let i = 0; i < n; i++) {
    const b = data[i];
    if (b === LF) {
      out.push(commas + 1);
      commas = 0;
      inQuotes = false;
      lineStart = i + 1;
    } else if (b === QUOTE) {
      if (inQuotes && i + 1 < n && data[i + 1] === QUOTE) {
        // Doubled quote inside quotes: one literal quote, flag stays.
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (b === COMMA && !inQuotes) {
      commas++;
    }
  }

  // The brief guarantees a trailing LF, so normally nothing is left
  // over. If a final line somehow lacks one, still report it rather
  // than dropping it silently.
  if (lineStart < n) out.push(commas + 1);

  fs.mkdirSync("/output", { recursive: true });
  const text = out.length === 0 ? "" : out.join("\n") + "\n";
  fs.writeFileSync(path.join("/output", id + ".out"), text);
}

main();
