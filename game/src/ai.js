// The rival, Vex: a readable opponent. Every round Vex telegraphs an
// intent (aggressive / defensive / greedy) and tends to counter the
// element you played last, so reading the intent is a real decision.
import { beats } from './cards.js';

export const INTENTS = {
  aggressive: { icon: '⚔️', label: 'AGGRESSIVE', hint: 'Vex will strike hard — defend or out-element it' },
  defensive:  { icon: '🛡️', label: 'DEFENSIVE',  hint: 'Vex will block — save your big cards or break through' },
  greedy:     { icon: '💰', label: 'GREEDY',     hint: 'Vex is drawing cards — punish it now' },
};
export function rollIntent(rng, round) {
  const r = rng();
  if (round <= 1) return 'aggressive';
  if (r < 0.45) return 'aggressive';
  if (r < 0.75) return 'defensive';
  return 'greedy';
}
// Choose Vex's face-down cards within its ember budget.
export function chooseCards(state, rng) {
  const { foeHand, foeEnergy, intent, lastPlayerElement, difficulty } = state;
  const scored = foeHand.map((card) => {
    let s = card.power * 2 - card.cost;
    if (lastPlayerElement && beats(card.element, lastPlayerElement)) s += 4 + difficulty;
    if (intent === 'aggressive') s += card.power * 1.4;
    if (intent === 'defensive') s += (card.kind === 'shield' ? 14 : 0) + (10 - card.power) * 0.4;
    if (intent === 'greedy') s += (card.kind === 'surge' ? 16 : 0) + (card.kind === 'nova' ? 6 : 0);
    if (card.kind === 'nova' && state.playerLife > 12 && intent !== 'aggressive') s -= 8;
    return { card, s: s + rng() * 2 };
  }).sort((a, b) => b.s - a.s);
  const chosen = []; let spent = 0;
  for (const { card } of scored) {
    if (spent + card.cost <= foeEnergy && chosen.length < 3) {
      chosen.push(card); spent += card.cost;
      if (intent === 'defensive' && chosen.length >= 2) break;
    }
  }
  if (!chosen.length && foeHand.length) {
    const cheapest = foeHand.slice().sort((a, b) => a.cost - b.cost)[0];
    if (cheapest.cost <= foeEnergy) chosen.push(cheapest);
  }
  for (const c of chosen) c.stance = intent === 'defensive' ? 'defend' : 'attack';
  return chosen;
}
