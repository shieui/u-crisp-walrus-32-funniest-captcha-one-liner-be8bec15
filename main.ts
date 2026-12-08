import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// One line a CAPTCHA says to the human proving they are not a robot:
// fake politeness, suspicion, and a tiny bit of power — from a box with no eyes.
const LINE =
  "Congratulations — you clicked all nine traffic lights. I, a box with no eyes, remain unconvinced. Again, please. Slower this time.";

// Strict validation of the sealed gate, enforced before anything is written:
// exactly one line, 1-200 characters excluding the trailing newline, not only
// whitespace, and valid UTF-8 with no lone surrogates.
function validate(line: string): void {
  if (line.length === 0 || line.length > 200) {
    throw new Error(`entry must be 1-200 characters, got ${line.length}`);
  }
  if (/[\r\n]/.test(line)) {
    throw new Error("entry must be exactly one line");
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  // Lone surrogates would not survive a UTF-8 round-trip.
  for (let i = 0; i < line.length; i++) {
    const code = line.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = line.charCodeAt(i + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) {
        throw new Error("entry contains a lone surrogate");
      }
      i++;
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      throw new Error("entry contains a lone surrogate");
    }
  }
}

validate(LINE);

const expected = Buffer.from(LINE + "\n", "utf8");
mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", expected);

// Read-back byte-identity verify: the file on disk must be exactly the bytes
// we validated, nothing more, nothing less.
const actual = readFileSync("/output/entry.txt");
if (!actual.equals(expected)) {
  throw new Error(
    `read-back mismatch: wrote ${expected.length} bytes, read ${actual.length} bytes`,
  );
}
