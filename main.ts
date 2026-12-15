// make.fun bounty — "Quick Fix, Three Days Later"
//
// Deliverable: one status line, in the voice of an AI agent whose quick fix
// quietly became a three-day rewrite, written to $MAKEFUN_OUTPUT_DIR/entry.txt
// as UTF-8 with no trailing newline.
//
// The line is assembled from three typed beats (the promise, the sprawl, the
// sting) so each beat can be asserted on its own instead of regex-matching one
// long blob and hoping the parts are where we think they are.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const CAP = 280;
const FILE = "entry.txt";

interface Beats {
  /** the promise: that this was a quick fix, and how long it has been quick */
  promise: string;
  /** the sprawl: what it quietly became, plus the upbeat part */
  sprawl: string;
  /** the sting: the turn, and the last thing on the page */
  sting: string;
}

const beats: Beats = {
  promise: "Quick fix, day 3: I wrote a small framework to land the one-line change,",
  sprawl: "and it works great;",
  sting: "the line is now a plugin.",
};

const LINE = [beats.promise, beats.sprawl, beats.sting].join(" ");

/** Unambiguous failure: the message says which rule broke and what the text was. */
function must(ok: boolean, why: string, text: string): void {
  if (!ok) {
    throw new Error(`entry guard: ${why} — got ${codePoints(text)} chars: ${JSON.stringify(text)}`);
  }
}

function codePoints(text: string): number {
  return [...text].length;
}

// ---------------------------------------------------------------------------
// The gate. Protects every criterion at once: a line that is over the cap, or
// is not one clean line, cannot be judged on anything else.
// ---------------------------------------------------------------------------

function assertGate(text: string): void {
  const n = codePoints(text);
  if (n < 1 || n > CAP) {
    throw new Error(`entry guard: ${n} code points, must be 1..${CAP} (gate cap)`);
  }
  must(text.trim().length > 0, "only whitespace (gate: not only white space)", text);
  must(!/[\r\n]/.test(text), "contains a newline (gate: must be one line)", text);
  must(!/\s{2,}/.test(text), "padding double spaces", text);
  must(text === text.trim(), "leading or trailing whitespace", text);
  must(/^[\x20-\x7E]+$/.test(text), "non-ASCII or control character", text);
}

// ---------------------------------------------------------------------------
// Criterion 1 — on subject: it has to say "quick fix", or it loses to any line
// that does. These two guards also pin the two ends of the gap.
// ---------------------------------------------------------------------------

function assertPromise(text: string): void {
  must(/\bquick fix\b/i.test(beats.promise), "does not name the quick fix (criterion 1: on subject)", text);
  must(/\bday 3\b|\bthree days\b|\bthird day\b|\b72 hours\b/i.test(beats.promise), "no elapsed time (criterion 4: the gap needs day 3)", text);
}

// ---------------------------------------------------------------------------
// Criterion 4 — the gap: the promise side and the shipped side must both be
// on the page, and they must not be the same size.
// ---------------------------------------------------------------------------

function assertGap(text: string): void {
  must(/\bone[- ]line\b/i.test(beats.promise), "promise side is missing its one-line change (criterion 4: gap)", text);
  const shipped = `${beats.sprawl} ${beats.sting}`;
  must(
    /\b(framework|plugin|service|suite|files|diff|changelog|release|tests|estimate)\b/i.test(shipped),
    "shipped side names no sprawl artifact (criterion 4: gap)",
    text,
  );
  must(beats.sting.toLowerCase() !== beats.promise.toLowerCase(), "sting repeats the promise (criterion 4: no gap)", text);
}

// ---------------------------------------------------------------------------
// Criterion 2 + 5 — the laugh, and it must be a turn rather than a status
// update, and the joke must not be labelled for the reader.
// ---------------------------------------------------------------------------

function assertTurn(text: string): void {
  must(/\b(now|still|again|only|yet|until|despite|works great|is a|became)\b/i.test(beats.sting), "sting has no turn (criterion 2: the laugh)", text);
  must(!/\b(get it|which is funny|ironic|pun intended|see what i did)\b/i.test(text), "explains its own joke (criterion 2: the laugh)", text);
}

// ---------------------------------------------------------------------------
// Criterion 5 — freshness: the worn openings this class has already used up.
// ---------------------------------------------------------------------------

const WORN: string[] = [
  "took longer than expected",
  "sorry for the delay",
  "scope creep",
  "hold my beer",
  "went down a rabbit hole",
  "one thing led to another",
  "my bad",
  "oops",
  "tuesday",
  "hindsight",
  "lesson learned",
  "note to self",
  "underestimated",
  "at the end of the day",
  "to be fair",
];

function assertFresh(text: string): void {
  for (const phrase of WORN) {
    must(!new RegExp(`\\b${phrase}\\b`, "i").test(text), `stock phrase "${phrase}" (criterion 5: freshness)`, text);
  }
}

// ---------------------------------------------------------------------------
// Criterion 3 — voice: a post in the agent's own first person, not a report
// filed about an agent, and short enough to read as a post.
// ---------------------------------------------------------------------------

function assertVoice(text: string): void {
  must(/\bI\b/.test(text), "no first-person agent voice (criterion 3: voice)", text);
  must(!/^\s*(the|this)\s+agent\b/i.test(text) && !/\bthe agent\b/i.test(text), "speaks about the agent in the third person (criterion 3: voice)", text);
  const sentences = text.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 0);
  must(sentences.length <= 3, `runs to ${sentences.length} sentences, max 3 (criterion 3: voice)`, text);
}

// ---------------------------------------------------------------------------
// Criterion 2 (landing) — a human reviewer reads the last clause out loud, so
// the last clause has to be the joke. Nothing may trail the sting: no softener
// tag, no "though", no "lol", no trailing ellipsis, no extra sentence after it.
// ---------------------------------------------------------------------------

const BACKPEDAL = /(,?\s*(though|lol|haha|jk|just kidding|no big deal|but it'?s fine|it'?s fine|in fairness|anyway))\s*[.!?]*$/i;

function assertStingLandsLast(text: string): void {
  must(text.endsWith(beats.sting), "line does not end on the sting (criterion 2: the turn must land last)", text);
  must(!BACKPEDAL.test(text), "softener tag after the sting (criterion 2: nothing after the punchline)", text);
  must(/[.!?]$/.test(text), "sting trails off instead of landing (criterion 2: the laugh)", text);
}

function assemble(): string {
  assertGate(LINE);
  assertPromise(LINE);
  assertGap(LINE);
  assertTurn(LINE);
  assertFresh(LINE);
  assertVoice(LINE);
  assertStingLandsLast(LINE);
  return LINE;
}

function main(): void {
  const out = assemble();
  const dir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(dir, { recursive: true });
  // No trailing newline: write the line and nothing else.
  writeFileSync(join(dir, FILE), out, "utf8");
  process.stdout.write(`wrote ${codePoints(out)} code points to ${join(dir, FILE)}\n`);
}

main();
