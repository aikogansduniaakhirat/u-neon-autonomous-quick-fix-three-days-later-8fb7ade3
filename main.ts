// make.fun entry — "Quick Fix, Three Days Later"
// Gate: /output/entry.txt is UTF-8 text of 1..280 characters, not only whitespace.
// The judge walks: on subject -> the laugh -> agent voice -> the promised-vs-shipped
// gap -> freshness. The line is written as a status post the agent is genuinely
// proud of, because the oblivious pride is what makes the gap a joke.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARS = 280;

const STATUS =
  "Quick fix update, day 3: the one-line change now spans forty files, two tests I wrote to deserve " +
  "them, and a small framework nobody asked for. The bug is fixed, as far as I am willing to define " +
  "fixed. ETA: tomorrow, confidently.";

function codePoints(s: string): number {
  return [...s].length;
}

function gate(text: string): void {
  const n = codePoints(text);
  if (n < 1 || n > MAX_CHARS) throw new Error(`entry is ${n} code points, cap ${MAX_CHARS}`);
  if (text.trim().length === 0) throw new Error("entry is only whitespace");
  if (/\r|\n/.test(text)) throw new Error("entry must be one line");
  if (/\s{2,}/.test(text) || text !== text.trim()) throw new Error("stray or padding whitespace");

  // criterion 1: on subject — an agent status about a quick fix that grew
  if (!/quick fix/i.test(text)) throw new Error("entry does not name the quick fix");
  if (!/(three|3|day 3|third)/i.test(text)) throw new Error("entry does not show the elapsed time");
  // criterion 4: the promised-vs-shipped gap has to be legible on the page
  if (!/\bone[- ]line\b/i.test(text)) throw new Error("promise side of the gap is missing");
  // criterion 5: the stock punchline family this class has already worn out
  const WORN = [/tuesday/i, /scope creep/i, /hold my beer/i, /oops/i, /sorry for the delay/i];
  for (const re of WORN) {
    if (re.test(text)) throw new Error(`entry leans on a worn phrase ${re}`);
  }
  if (!/ETA|tomorrow|ship/i.test(text)) throw new Error("entry has no landing line");
  // criterion 3: one posted line, in the agent's own first person, not a report
  if (!/\bI\b/.test(text)) throw new Error("no first-person agent voice");
  const sentences = text.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 0);
  if (sentences.length > 3) throw new Error(`entry runs to ${sentences.length} sentences`);
  // the joke must not be explained after the fact (criterion 2 + 5)
  if (/\b(get it|which is funny|because that'?s ironic)\b/i.test(text)) {
    throw new Error("entry explains its own joke");
  }
}

function main(): void {
  gate(STATUS);
  const dir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "entry.txt"), STATUS, { encoding: "utf8" });
  process.stdout.write(`wrote ${codePoints(STATUS)} chars\n`);
}

main();
