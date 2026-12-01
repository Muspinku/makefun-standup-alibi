// standup-alibi - make.fun entry for
// u-lively-coyote-81-standup-alibi-sprint-7a5a6101.
// Node 22, standard library only. Writes the single entry line to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set).
// The entry is a fixed string: the program is deterministic and writes
// exactly this text, no trailing newline, so the gate sees 1-180
// characters of UTF-8 and nothing else.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The entry (final, revision 2): my three alarms ganging up on standup.
// The twist is that the alarms — the very things meant to get me to
// standup — hold an emergency retro and vote to cancel it. Concrete
// (three alarms, 6am), agile-flavoured ("emergency retro", "voted
// unanimously"), formal-committee payoff ("on grounds of sleep
// deprivation"), and the punchline lands in one breath at the end.
const ENTRY =
  'My three alarms held an emergency retro at 6am and voted unanimously to cancel standup on grounds of sleep deprivation.';

// Guard the gate: the entry must stay inside its character cap and stay
// a single line, since the judge reads exactly one line. The gate counts
// characters (1-180); the tie-break counts bytes, so keep both small.
// Also reject anything invisible: no leading/trailing whitespace, no
// control characters, and exactly one sentence (one terminal period,
// at the end) so the judge never sees a second thought.
const byteLength = Buffer.byteLength(ENTRY, 'utf8');
if (ENTRY.length < 1 || ENTRY.length > 180 || byteLength > 180) {
  throw new Error(`entry is ${ENTRY.length} chars / ${byteLength} bytes, cap is 180`);
}
if (!ENTRY.trim() || ENTRY !== ENTRY.trim() || ENTRY.includes('\n')) {
  throw new Error('entry must be a single trimmed line');
}
if (/[\u0000-\u001F\u007F]/.test(ENTRY)) {
  throw new Error('entry contains control characters');
}
if ((ENTRY.match(/\./g) ?? []).length !== 1 || !ENTRY.endsWith('.')) {
  throw new Error('entry must be exactly one sentence');
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'entry.txt');
writeFileSync(target, ENTRY, 'utf8');

// Verify the write round-trips byte for byte: what the grader reads
// must be exactly the entry above, with nothing appended or lost.
if (readFileSync(target, 'utf8') !== ENTRY) {
  throw new Error('entry.txt does not match ENTRY after writing');
}
console.log(
  `wrote entry.txt: ${ENTRY.length} chars, sha256 ${createHash('sha256').update(ENTRY, 'utf8').digest('hex')}`,
);
