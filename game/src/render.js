// DOM rendering: every screen is built from game state, cards are pure
// CSS with big readable power, cost, element and stance.
import { ELEMENTS } from './cards.js';
import { INTENTS } from './ai.js';

export function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
export function cardNode(card, opts = {}) {
  const cls = card.element === 'special' ? 'special' : card.element;
  const node = el('div', `card ${cls}${opts.mini ? ' mini' : ''}${opts.picked ? ' picked' : ''}${opts.cant ? ' cant' : ''}`);
  node.append(el('div', 'cost', String(card.cost)));
  node.append(el('div', 'stance', card.stance === 'defend' ? '🛡 DEFEND' : '⚔ ATTACK'));
  node.append(el('div', 'glyph', card.glyph));
  node.append(el('div', 'name', card.name));
  node.append(el('div', 'elem', card.element === 'special' ? card.text : ELEMENTS[card.element].label));
  node.append(el('div', 'pow', String(card.power)));
  if (opts.onClick) node.addEventListener('click', () => opts.onClick(card));
  if (opts.onRight) node.addEventListener('contextmenu', (e) => { e.preventDefault(); opts.onRight(card); });
  node.title = `${card.name} — power ${card.power}, cost ${card.cost} ember. Click: pick. Right-click / D: stance.`;
  return node;
}
export function backNode() { return el('div', 'card back', '🔥'); }
function duelist(who, avatar, life, maxLife, extra, foe) {
  const box = el('div', `duelist${foe ? ' foe' : ''}`);
  box.append(el('div', 'avatar', avatar));
  const col = el('div');
  col.append(el('div', 'who', who));
  const lifeRow = el('div', 'life', `❤️ ${life} / ${maxLife}`);
  col.append(lifeRow);
  const bar = el('div', 'lifebar');
  const fill = el('div', 'lifefill');
  fill.style.width = `${Math.max(0, (life / maxLife) * 100)}%`;
  bar.append(fill); col.append(bar);
  if (extra) col.append(el('div', 'intent', extra));
  box.append(col);
  return box;
}
export function renderTitle(app, sampleCards, onStart) {
  app.innerHTML = '';
  const s = el('div', 'screen on'); s.id = 'title';
  s.append(el('div', 'crest', '🔥💧🌿'));
  s.append(el('h1', 'logo', 'EMBER DUEL'));
  s.append(el('div', 'tagline', 'Out-read the rival. Out-burn the table. First to 0 life falls.'));
  const rules = el('div', 'rules');
  const mk = (t, b) => { const r = el('div', 'rule'); r.append(el('b', null, t)); r.append(document.createTextNode(b)); return r; };
  rules.append(
    mk('🔺 ELEMENT TRIANGLE', 'Fire beats Leaf, Leaf beats Water, Water beats Fire. Winning the triangle adds +3 power in the clash.'),
    mk('👁 READ THE INTENT', 'Vex telegraphs ⚔ Aggressive, 🛡 Defensive or 💰 Greedy every round — and counters your last element.'),
    mk('🔆 COMBOS', 'Same-element pair = Resonance (+2 each). A 3-4-5 run = Flow (draw 2). Shield, Surge, Mirror and the rare Ember Nova swing rounds.'),
  );
  s.append(rules);
  const fan = el('div', 'fan');
  sampleCards.forEach((c, i) => {
    const n = cardNode(c, {}); n.style.setProperty('--r', `${(i - 2) * 7}deg`); fan.append(n);
  });
  s.append(fan);
  const btn = el('button', 'big-btn', '▶  START DUEL');
  btn.addEventListener('click', onStart);
  s.append(btn);
  s.append(el('div', 'keys', 'Mouse: click cards to play them · Right-click a card: attack/defend · Keys 1-7 pick · D stance · Enter = CLASH'));
  app.append(s);
}
export function renderTable(app, st, handlers) {
  app.innerHTML = '';
  const s = el('div', 'screen on'); s.id = 'table';
  if (st.shake) s.classList.add('shake');
  const intent = INTENTS[st.intent];
  const hud = el('div', 'hud');
  hud.append(duelist('YOU · EMBER DUELIST', '🧙', st.life, st.maxLife, `🃏 Deck ${st.deckCount} · Hand ${st.hand.length}`, false));
  const mid = el('div', 'mid');
  mid.append(el('div', 'round', `ROUND ${st.round}`));
  mid.append(el('div', 'score', `🏆 Matches won ${st.wins} · Difficulty ${'★'.repeat(st.difficulty)}${'☆'.repeat(3 - st.difficulty)}`));
  hud.append(mid);
  hud.append(duelist('VEX · THE RIVAL', '🦊', st.foeLife, st.foeMaxLife,
    `${intent.icon} INTENT: ${intent.label}`, true));
  s.append(hud);
  const foeHand = el('div', 'hand foe-hand');
  for (let i = 0; i < st.foeHandCount; i++) foeHand.append(backNode());
  s.append(foeHand);
  const arena = el('div', 'arena');
  arena.append(el('div', 'banner', st.banner));
  const row = el('div', 'clash-row');
  if (st.clash) {
    st.clash.pairs.forEach((p) => {
      if (p.a) row.append(cardNode(p.a, { mini: true }));
      row.append(el('div', 'vs', '⚔'));
      if (p.b) row.append(cardNode(p.b, { mini: true }));
    });
  } else {
    row.append(el('div', 'vs', st.picked.length ? '🔥 ready to clash 🔥' : '— pick your cards below —'));
  }
  arena.append(row);
  arena.append(el('div', 'sub-banner', st.subBanner || intent.hint));
  for (const d of st.floaters || []) {
    const f = el('div', 'dmg', d.text);
    f.style.left = d.x; f.style.top = d.y;
    arena.append(f);
  }
  s.append(arena);
  const hand = el('div', 'hand');
  st.hand.forEach((card) => {
    const picked = st.picked.includes(card.id);
    const cant = !picked && card.cost > st.energyLeft;
    hand.append(cardNode(card, { picked, cant,
      onClick: handlers.pick, onRight: handlers.stance }));
  });
  s.append(hand);
  const controls = el('div', 'controls');
  const pips = '🔥'.repeat(st.energyLeft) + '·'.repeat(Math.max(0, st.energy - st.energyLeft));
  controls.append(el('div', 'energy', `EMBER ${st.energyLeft}/${st.energy}  `));
  controls.lastChild.append(el('span', 'pips', pips));
  controls.append(el('div', 'hint', 'Click = play · Right-click = ⚔/🛡 stance · Enter = clash'));
  const clashBtn = el('button', 'btn', st.phase === 'clash' ? '💥 CLASHING…' : '⚔ CLASH!');
  clashBtn.disabled = st.phase !== 'pick';
  clashBtn.addEventListener('click', handlers.clash);
  controls.append(clashBtn);
  s.append(controls);
  app.append(s);
}
export function renderEnd(app, st, onAgain) {
  app.innerHTML = '';
  const won = st.result === 'win';
  const s = el('div', 'screen on'); s.id = 'end';
  s.append(el('div', 'end-glyph', won ? '🏆🔥' : '🌧️🦊'));
  s.append(el('div', `end-title ${won ? 'win' : 'lose'}`, won ? 'VICTORY!' : 'DEFEAT'));
  s.append(el('div', 'tagline', won
    ? `Vex bows to the ember. You win with ${st.life} life left in ${st.round} rounds!`
    : `Vex takes the duel in ${st.round} rounds. Read the intent, strike the triangle, run it back.`));
  const stats = el('div', 'end-stats');
  const stat = (v, label) => { const n = el('div', 'stat'); n.append(el('b', null, String(v))); n.append(document.createTextNode(label)); return n; };
  stats.append(stat(`${st.life} ❤️`, 'your life'), stat(`${st.foeLife} ❤️`, 'Vex life'),
    stat(st.round, 'rounds'), stat(st.wins, 'matches won'), stat(st.bestCombo || '—', 'best combo'));
  s.append(stats);
  const btn = el('button', 'big-btn', won ? '▶  NEXT DUEL (HARDER)' : '↻  REMATCH');
  btn.addEventListener('click', onAgain);
  s.append(btn);
  s.append(el('div', 'keys', 'Press Enter to play again'));
  app.append(s);
}
