// Ember Duel — game state and turn flow.
// Pick cards within your ember budget, set attack/defend stances, then
// CLASH: Vex reveals its face-down cards and pairs resolve in order.
import { makeRng } from './random.js';
import { buildDeck, elementalCard, specialCard, SPECIALS } from './cards.js';
import { rollIntent, chooseCards } from './ai.js';
import { resolveClash, comboNotes } from './clash.js';
import { renderTitle, renderTable, renderEnd } from './render.js';
import { sfx } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || (Date.now() % 100000));
let rng = makeRng(seed);
let wins = 0, difficulty = 1, st = null;

function embers() {
  for (let i = 0; i < 26; i++) {
    const e = document.createElement('div');
    e.className = 'ember';
    const size = 3 + rng() * 7;
    e.style.width = e.style.height = `${size}px`;
    e.style.left = `${rng() * 1260}px`;
    e.style.top = `${700 + rng() * 90}px`;
    e.style.animationDuration = `${5 + rng() * 7}s`;
    e.style.animationDelay = `${-rng() * 8}s`;
    document.body.append(e);
  }
}
function draw(deck, hand, n) {
  for (let i = 0; i < n && deck.length; i++) hand.push(deck.pop());
}
function newMatch() {
  rng = makeRng(seed + wins * 7919 + difficulty * 104729);
  st = {
    screen: 'table', life: 20, maxLife: 20,
    foeLife: 18 + difficulty * 2, foeMaxLife: 18 + difficulty * 2,
    round: 1, energy: 3, energyLeft: 3, foeEnergy: 3,
    deck: buildDeck(rng), foeDeck: buildDeck(rng),
    hand: [], foeHand: [], picked: [], phase: 'pick',
    intent: 'aggressive', lastPlayerElement: null,
    banner: '⚔ Round 1 — Vex is coming in hot!', subBanner: '',
    clash: null, floaters: [], shake: false, result: null, bestCombo: '',
    wins, difficulty,
  };
  draw(st.deck, st.hand, 5);
  draw(st.foeDeck, st.foeHand, 5);
  st.intent = rollIntent(rng, 1);
  show();
}
function view() {
  return { ...st, deckCount: st.deck.length, foeHandCount: st.foeHand.length };
}
function show() {
  if (st.screen === 'end') renderEnd(app, st, () => {
    if (st.result === 'win') { wins++; difficulty = Math.min(3, difficulty + 1); }
    newMatch();
  });
  else renderTable(app, view(), { pick, stance, clash });
}
function pick(card) {
  if (st.phase !== 'pick') return;
  const i = st.picked.indexOf(card.id);
  if (i >= 0) { st.picked.splice(i, 1); st.energyLeft += card.cost; sfx.unpick(); }
  else if (card.cost <= st.energyLeft && st.picked.length < 3) {
    st.picked.push(card.id); st.energyLeft -= card.cost; sfx.pick();
    const notes = comboNotes(st.hand.filter((c) => st.picked.includes(c.id)));
    st.subBanner = notes.length ? notes.map((n) => n.text).join('   ') : '';
  }
  show();
}
function stance(card) {
  if (st.phase !== 'pick') return;
  card.stance = card.stance === 'attack' ? 'defend' : 'attack';
  sfx.pick(); show();
}
function clash() {
  if (st.phase !== 'pick') return;
  st.phase = 'clash';
  const mine = st.hand.filter((c) => st.picked.includes(c.id));
  const theirs = chooseCards({
    foeHand: st.foeHand, foeEnergy: st.foeEnergy, intent: st.intent,
    lastPlayerElement: st.lastPlayerElement, difficulty, playerLife: st.life,
  }, rng);
  const result = resolveClash(mine, theirs);
  st.clash = result;
  st.banner = mine.length ? '💥 CLASH!' : '😴 You pass — Vex strikes free!';
  st.subBanner = result.notes.map((n) => n.text).join('   ');
  if (result.notes.length) st.bestCombo = result.notes[0].text.replace(/^\S+\s/, '');
  st.floaters = [];
  if (result.dmgToFoe) st.floaters.push({ text: `-${result.dmgToFoe} ❤️ VEX`, x: '62%', y: '8%' });
  if (result.dmgToMe) st.floaters.push({ text: `-${result.dmgToMe} ❤️ YOU`, x: '12%', y: '58%' });
  if (result.blockedMe) st.floaters.push({ text: `🛡 blocked ${result.blockedMe}`, x: '38%', y: '66%' });
  st.shake = result.nova || result.dmgToMe >= 6;
  if (result.nova) sfx.nova(); else sfx.clash();
  if (result.dmgToMe) setTimeout(() => sfx.hurt(), 220);
  if (result.blockedMe) setTimeout(() => sfx.shield(), 320);
  show();
  setTimeout(() => settle(mine, theirs, result), params.has('shot') ? 60 : 1500);
}
function settle(mine, theirs, result) {
  st.life -= result.dmgToMe;
  st.foeLife -= result.dmgToFoe;
  st.hand = st.hand.filter((c) => !st.picked.includes(c.id));
  st.foeHand = st.foeHand.filter((c) => !theirs.includes(c));
  const el = mine.find((c) => c.kind === 'element');
  if (el) st.lastPlayerElement = el.element;
  draw(st.deck, st.hand, 1 + result.myDraw);
  draw(st.foeDeck, st.foeHand, 1 + result.foeDraw);
  while (st.hand.length > 7) st.hand.shift();
  while (st.foeHand.length > 7) st.foeHand.shift();
  st.picked = []; st.clash = null; st.floaters = []; st.shake = false;
  if (st.foeLife <= 0 || st.life <= 0 || (!st.hand.length && !st.foeHand.length)) {
    st.result = st.foeLife <= st.life ? 'win' : 'lose';
    st.life = Math.max(0, st.life); st.foeLife = Math.max(0, st.foeLife);
    st.screen = 'end';
    if (st.result === 'win') sfx.win(); else sfx.lose();
    show(); return;
  }
  st.round++;
  st.energy = Math.min(6, 3 + Math.floor((st.round - 1) / 2));
  st.foeEnergy = st.energy;
  st.energyLeft = st.energy;
  st.intent = rollIntent(rng, st.round);
  st.phase = 'pick';
  st.banner = `⚔ Round ${st.round} — ${st.energy} ember. Read Vex, then strike.`;
  st.subBanner = '';
  show();
}
document.addEventListener('keydown', (e) => {
  if (!st) { if (e.key === 'Enter') newMatch(); return; }
  if (st.screen === 'end') { if (e.key === 'Enter') show(), document.querySelector('.big-btn')?.click(); return; }
  if (e.key === 'Enter') clash();
  const n = Number(e.key);
  if (n >= 1 && n <= st.hand.length) pick(st.hand[n - 1]);
  if ((e.key === 'd' || e.key === 'D') && st.picked.length)
    stance(st.hand.find((c) => c.id === st.picked[st.picked.length - 1]));
});
// ---- deterministic screenshot scenes: ?shot=title|table|win|loss&seed=1
function shotScene(name) {
  wins = 2; difficulty = 2;
  if (name === 'title') { title(); return; }
  newMatch();
  // Stage a readable mid-game table with a clash already revealed.
  st.round = 4; st.life = 14; st.foeLife = 11; st.energy = 5; st.energyLeft = 1;
  st.hand = [elementalCard('fire', 8), elementalCard('water', 6), elementalCard('leaf', 4),
    specialCard(SPECIALS[0]), elementalCard('fire', 5)];
  st.foeHand = [elementalCard('leaf', 7), elementalCard('water', 5), specialCard(SPECIALS[1]),
    elementalCard('fire', 6)];
  st.intent = 'aggressive';
  const mine = [st.hand[0], st.hand[4]];
  mine[1].stance = 'defend';
  const theirs = [elementalCard('leaf', 9), elementalCard('water', 7)];
  st.clash = resolveClash(mine, theirs);
  st.picked = mine.map((c) => c.id);
  st.banner = '💥 CLASH! Fire devours Leaf — triangle +3!';
  st.subBanner = '🔆 Resonance! fire pair +2 each      🛡 DEFEND stance halves damage taken';
  st.floaters = [{ text: '-8 ❤️ VEX', x: '70%', y: '30%' }, { text: '-2 ❤️ YOU', x: '4%', y: '34%' }];
  st.phase = 'clash';
  if (name === 'win' || name === 'loss') {
    st.screen = 'end'; st.result = name === 'win' ? 'win' : 'lose';
    st.life = name === 'win' ? 9 : 0; st.foeLife = name === 'win' ? 0 : 7;
    st.round = 7; st.bestCombo = 'Resonance pair';
  }
  show();
}
function title() {
  st = null;
  const sample = [elementalCard('leaf', 6), elementalCard('water', 8), specialCard(SPECIALS[3]),
    elementalCard('fire', 9), specialCard(SPECIALS[2])];
  renderTitle(app, sample, newMatch);
}
embers();
if (params.has('shot')) shotScene(params.get('shot'));
else title();
