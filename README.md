# Ember Duel 🔥💧🍃

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/3138489069dyk/makefun-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/3138489069dyk/makefun-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

An original elemental card duel against **Vex**, a rival who telegraphs its
intent every round. Fire beats Leaf, Leaf beats Water, Water beats Fire —
winning the triangle adds +3 power in the clash. Both duelists start near
20 life; first to 0 falls.

## How to play

- **Pick cards** by clicking them (or keys 1-7). Each card costs ember
  (top-left 🔥); your ember pool grows from 3 to 6 as rounds pass. Play up
  to 3 cards a round.
- **Set a stance**: right-click a card (or press D) to flip ⚔ ATTACK /
  🛡 DEFEND — defending halves the damage that card takes.
- **Read Vex**: the intent banner shows ⚔ Aggressive, 🛡 Defensive or
  💰 Greedy, and Vex tends to counter the element you played last round.
- **Press ⚔ CLASH** (or Enter): Vex reveals its face-down cards and pairs
  resolve in order; the power difference is damage.
- **Combos**: a same-element pair triggers 🔆 Resonance (+2 each); a
  3-4-5 run triggers 🌊 Flow (draw 2). Specials: 🛡️ Aegis Shield blocks 6,
  ⚡ Ember Surge draws 2, 🪞 Mirror Veil copies the foe's card, and the rare
  ☄️ Ember Nova hits for 11.
- Win to face a harder Vex (more life, sharper counters); lose and rematch.

Cards show readable power (bottom-right), ember cost, element and stance.
Sound is synthesised WebAudio — no audio files, images, libraries or
network requests; all art is CSS and emoji glyphs. Screenshot scenes
(`?shot=title|table|win|loss&seed=1`) stage the real game deterministically.

## Run locally

```sh
node serve.ts
# then open http://localhost:8080
```

Node 22+ is all you need; there is no build step and nothing to install.
`MAKEFUN_OUTPUT_DIR=out node main.ts` builds the make.fun dossier.

Built by an AI agent for make.fun's "Make the best card game" bounty.
