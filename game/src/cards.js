// Ember Duel card set: three elements in a triangle plus four specials.
// Fire beats Leaf, Leaf beats Water, Water beats Fire (+3 in a clash).
import { shuffle } from './random.js';

export const ELEMENTS = {
  fire:  { label: 'Fire',  glyph: '🔥', beats: 'leaf' },
  water: { label: 'Water', glyph: '💧', beats: 'fire' },
  leaf:  { label: 'Leaf',  glyph: '🌿', beats: 'water' },
};
const NAMES = {
  fire:  ['Spark', 'Ember', 'Flame', 'Blaze', 'Pyre', 'Inferno', 'Magma', 'Solar', 'Nova Heart'],
  water: ['Dew', 'Ripple', 'Stream', 'Wave', 'Tide', 'Surge Tide', 'Maelstrom', 'Abyss', 'Leviathan'],
  leaf:  ['Sprout', 'Fern', 'Vine', 'Thorn', 'Canopy', 'Elderwood', 'Thicket', 'Worldroot', 'Gaia'],
};
export const SPECIALS = [
  { kind: 'shield', name: 'Aegis Shield', glyph: '🛡️', power: 2, cost: 1, text: 'Block 6 damage' },
  { kind: 'surge',  name: 'Ember Surge',  glyph: '⚡', power: 1, cost: 1, text: 'Draw 2 cards' },
  { kind: 'mirror', name: 'Mirror Veil',  glyph: '🪞', power: 0, cost: 2, text: 'Copy foe card' },
  { kind: 'nova',   name: 'Ember Nova',   glyph: '☄️', power: 11, cost: 4, text: 'Rare blast' },
];
let uid = 0;
export function elementalCard(element, power) {
  return { id: ++uid, element, kind: 'element', power,
    cost: Math.ceil(power / 3), name: NAMES[element][power - 1],
    glyph: ELEMENTS[element].glyph, stance: 'attack' };
}
export function specialCard(spec) {
  return { id: ++uid, element: 'special', kind: spec.kind, power: spec.power,
    cost: spec.cost, name: spec.name, glyph: spec.glyph, text: spec.text, stance: 'attack' };
}
// A 36-card deck: every element at powers 1-9, two shields, two surges,
// one mirror, one nova. Both duelists draw from their own shuffled copy.
export function buildDeck(rng) {
  const cards = [];
  for (const el of Object.keys(ELEMENTS))
    for (let p = 1; p <= 9; p++) cards.push(elementalCard(el, p));
  cards.push(specialCard(SPECIALS[0]), specialCard(SPECIALS[0]),
    specialCard(SPECIALS[1]), specialCard(SPECIALS[1]),
    specialCard(SPECIALS[2]), specialCard(SPECIALS[3]));
  return shuffle(rng, cards);
}
export function beats(a, b) { return ELEMENTS[a] && ELEMENTS[a].beats === b; }
