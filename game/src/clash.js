// Clash resolution: pairs fight in order. Element advantage adds +3,
// defending halves damage taken, combos reward planning:
//  - Resonance: two of your cards share an element -> +2 power each
//  - Flow: a 3-card run (e.g. 3-4-5) -> draw 2 after the clash
import { beats } from './cards.js';

export function comboNotes(cards) {
  const notes = [];
  const counts = {};
  for (const c of cards) if (c.kind === 'element') counts[c.element] = (counts[c.element] || 0) + 1;
  for (const [el, n] of Object.entries(counts))
    if (n >= 2) notes.push({ type: 'resonance', element: el, text: `🔆 Resonance! ${el} pair +2 each` });
  const powers = cards.filter((c) => c.kind === 'element').map((c) => c.power).sort((a, b) => a - b);
  for (let i = 0; i + 2 < powers.length; i++)
    if (powers[i + 1] === powers[i] + 1 && powers[i + 2] === powers[i] + 2) {
      notes.push({ type: 'flow', text: '🌊 Flow! sequence draws 2' }); break;
    }
  return notes;
}
function effectivePower(card, foeCard, resonant) {
  let p = card.power;
  if (card.kind === 'mirror' && foeCard) p = foeCard.power;
  if (foeCard && beats(card.element, foeCard.element)) p += 3;
  if (resonant.has(card.element)) p += 2;
  return p;
}
// Returns damage each side takes, block gained, cards drawn, and a log.
export function resolveClash(mine, theirs) {
  const myNotes = comboNotes(mine), foeNotes = comboNotes(theirs);
  const myRes = new Set(myNotes.filter((n) => n.type === 'resonance').map((n) => n.element));
  const foeRes = new Set(foeNotes.filter((n) => n.type === 'resonance').map((n) => n.element));
  let dmgToFoe = 0, dmgToMe = 0, myBlock = 0, foeBlock = 0, myDraw = 0, foeDraw = 0;
  const pairs = [];
  const n = Math.max(mine.length, theirs.length);
  for (let i = 0; i < n; i++) {
    const a = mine[i], b = theirs[i];
    if (a && a.kind === 'shield') myBlock += 6;
    if (b && b.kind === 'shield') foeBlock += 6;
    if (a && a.kind === 'surge') myDraw += 2;
    if (b && b.kind === 'surge') foeDraw += 2;
    const pa = a ? effectivePower(a, b, myRes) : 0;
    const pb = b ? effectivePower(b, a, foeRes) : 0;
    let da = 0, db = 0;
    if (pa > pb) db = pa - pb; else if (pb > pa) da = pb - pa;
    if (a && a.stance === 'defend') da = Math.ceil(da / 2);
    if (b && b.stance === 'defend') db = Math.ceil(db / 2);
    dmgToMe += da; dmgToFoe += db;
    pairs.push({ a, b, pa, pb, da, db });
  }
  if (myNotes.some((x) => x.type === 'flow')) myDraw += 2;
  if (foeNotes.some((x) => x.type === 'flow')) foeDraw += 2;
  return {
    pairs, notes: [...myNotes, ...foeNotes],
    dmgToMe: Math.max(0, dmgToMe - myBlock),
    dmgToFoe: Math.max(0, dmgToFoe - foeBlock),
    blockedMe: Math.min(myBlock, dmgToMe), blockedFoe: Math.min(foeBlock, dmgToFoe),
    myDraw, foeDraw,
    nova: [...mine, ...theirs].some((c) => c.kind === 'nova'),
  };
}
