// EMBERLEDGER boot and input: mouse clicks, right-click to burn, keyboard
// shortcuts, and deterministic ?shot= staging used for the entry screenshots.
import { Run } from "./engine.js";
import { render } from "./render.js";
import { TALISMAN_POOL } from "./data.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 20261212);
let run = new Run(seed);
const ui = { burnMode: false };
const app = document.getElementById("app");

function paint() { app.innerHTML = render(run, ui); }

function act(name, arg) {
  if (name === "keeper") run.startRun(Number(arg));
  else if (name === "node") run.enterNode(arg);
  else if (name === "target") run.combat.target = Number(arg);
  else if (name === "card") { run.playCard(Number(arg), ui.burnMode); ui.burnMode = false; }
  else if (name === "burnmode") ui.burnMode = !ui.burnMode;
  else if (name === "stoke") run.stoke();
  else if (name === "endturn") { ui.burnMode = false; run.endTurn(); }
  else if (name === "reward") run.takeReward(Number(arg));
  else if (name === "buycard") run.buyCard(Number(arg));
  else if (name === "buytalisman") run.buyTalisman();
  else if (name === "buyheal") run.buyService("heal");
  else if (name === "buyremove") run.buyService("remove");
  else if (name === "leaveshop") run.screen = "map";
  else if (name === "restheal") run.restHeal();
  else if (name === "upgrade") run.upgradeCard(Number(arg));
  else if (name === "removecard") run.removeCard(Number(arg));
  else if (name === "event") run.chooseEvent(arg);
  else if (name === "leaveevent") run.screen = "map";
  else if (name === "again") { run = new Run(seed + Math.floor(Math.random() * 1e6)); ui.burnMode = false; }
  paint();
}

app.addEventListener("click", (ev) => {
  const el = ev.target.closest("[data-act]");
  if (el && !el.disabled) act(el.dataset.act, el.dataset.arg);
});
app.addEventListener("contextmenu", (ev) => {
  const el = ev.target.closest('[data-act="card"]');
  if (el) { ev.preventDefault(); run.playCard(Number(el.dataset.arg), true); ui.burnMode = false; paint(); }
});
addEventListener("keydown", (ev) => {
  if (run.screen !== "combat") return;
  const k = ev.key.toLowerCase();
  if (k >= "1" && k <= "9") act("card", Number(k) - 1);
  else if (k === "b") act("burnmode");
  else if (k === "s") act("stoke");
  else if (k === "e" || k === " ") { ev.preventDefault(); act("endturn"); }
});

// ---- Screenshot staging: genuine mid-run states built through the engine.
function growDeck(runRef, specs) {
  for (const [core, form, up] of specs) runRef.deck.push(runRef.newCard(core, form, !!up));
}
function setFloor(runRef, floor, col = 0) {
  for (const row of runRef.map) for (const n of row) if (n.floor < floor) n.done = true;
  const node = runRef.map[floor - 1][Math.min(col, runRef.map[floor - 1].length - 1)];
  node.done = true;
  runRef.nodeId = node.id;
  runRef.floor = floor;
  return node;
}
function stageCombat(runRef, handSpecs, piles) {
  const c = runRef.combat;
  c.hand = handSpecs.map(([core, form, up]) => runRef.newCard(core, form, !!up));
  c.drawPile = runRef.deck.slice(0, piles[0]).map((x) => ({ ...x }));
  c.discard = runRef.deck.slice(0, piles[1]).map((x) => ({ ...x }));
  c.exhausted = runRef.deck.slice(0, piles[2]).map((x) => ({ ...x }));
}

function stageCover() {
  run.startRun(0);
  growDeck(run, [[8, 0, 0], [18, 3, 0], [31, 2, 1], [35, 2, 0], [52, 0, 0], [26, 0, 0], [45, 0, 0], [10, 1, 0]]);
  run.talismans = [12, 20, 33];
  run.hp = 47; run.gold = 143; run.ember = 7;
  const node = setFloor(run, 7, 1);
  run.reachable().forEach((n, i) => { n.kind = i === 0 ? "elite" : "shop"; });
  node.kind = "fight";
  run.startCombat("fight");
  const c = run.combat;
  c.enemies = [run.foeFor(7, false), run.foeFor(7, false)];
  c.enemies[0].name = "Deep Cinder Hound"; c.enemies[0].species = 0; c.enemies[0].hue = 18;
  c.enemies[0].horns = 2; c.enemies[0].eyes = 2;
  c.enemies[0].hp = 31; c.enemies[0].maxHp = 49; c.enemies[0].burn = 4; c.enemies[0].vuln = 2;
  c.enemies[0].intent = { kind: "attack", amt: 11, label: "⚔ Attack 11" };
  c.enemies[1].name = "Ledger Wraith"; c.enemies[1].species = 2; c.enemies[1].hue = 210;
  c.enemies[1].horns = 0; c.enemies[1].eyes = 2;
  c.enemies[1].hp = 38; c.enemies[1].maxHp = 40; c.enemies[1].weak = 1;
  c.enemies[1].intent = { kind: "drain", amt: 6, label: "♥ Drain 6" };
  c.turn = 3; c.energy = 2; c.block = 9; c.target = 0;
  c.buffs.str = 2;
  stageCombat(run, [[2, 0, 0], [30, 2, 1], [6, 0, 0], [34, 0, 0], [8, 0, 0]], [8, 4, 1]);
  run.log = [
    "BURNED Ashen Careful Tally is ash. Gone from your deck for this run. +2 Ember.",
    "1 unspent Energy becomes 2 Ember. The road ahead brightens.",
    "Deep Cinder Hound burns for 4.",
  ];
}

function stageMap() {
  run.startRun(1);
  growDeck(run, [[24, 0, 0], [37, 1, 0], [53, 2, 0], [15, 3, 1], [39, 2, 0], [44, 1, 0]]);
  run.talismans = [4, 16, 41];
  run.hp = 52; run.gold = 121; run.ember = 9;
  setFloor(run, 5, 1);
  run.screen = "map";
  run.log = [
    "Room cleared. +31 gold. Choose a card for the ledger.",
    "2 unspent Energy becomes 4 Ember. The road ahead brightens.",
  ];
}

function stageReward() {
  run.startRun(0);
  growDeck(run, [[8, 0, 0], [18, 3, 0], [31, 2, 1], [35, 2, 0], [52, 0, 0], [26, 0, 0], [45, 0, 0], [10, 1, 0], [55, 2, 0]]);
  run.talismans = [12, 20, 33];
  run.hp = 41; run.gold = 188; run.ember = 6;
  setFloor(run, 8, 0);
  run.reward = {
    gold: 68,
    cards: [run.newCard(23, 0), run.newCard(54, 2), run.newCard(27, 3)],
    talisman: 46,
  };
  run.screen = "reward";
  run.log = ["Elite Ashen Charcoal Knight falls. +68 gold and a talisman."];
}

function stageBoss() {
  run.startRun(2);
  growDeck(run, [[23, 0, 1], [18, 3, 0], [31, 2, 1], [54, 2, 0], [52, 0, 0], [26, 0, 1],
    [45, 0, 0], [10, 1, 0], [55, 2, 0], [8, 0, 0], [37, 1, 0]]);
  run.talismans = [0, 21, 33, 38, 46];
  run.hp = 38; run.gold = 64; run.ember = 11;
  setFloor(run, 13, 0);
  run.startCombat("boss");
  const c = run.combat;
  const boss = c.enemies[0];
  boss.name = "Mother of Ashes"; boss.title = "who counts every ember twice";
  boss.hp = 112; boss.maxHp = 186; boss.hue = 12; boss.horns = 2; boss.eyes = 2;
  boss.burn = 6; boss.vuln = 1; boss.block = 8;
  boss.intent = { kind: "attack", amt: 19, label: "⚔ Charge 19" };
  c.turn = 6; c.energy = 2; c.block = 14; c.buffs.str = 3; c.buffs.thorns = 3;
  stageCombat(run, [[23, 0, 1], [30, 2, 1], [48, 0, 0], [34, 0, 0], [29, 3, 0]], [9, 6, 1]);
  run.log = [
    "Mother of Ashes burns for 7.",
    "BURNED Waxen Second Wick is ash. +2 Ember. First burn was free.",
    "3 unspent Energy becomes 6 Ember. The lantern roars.",
  ];
}

const shot = params.get("shot");
if (shot === "cover") stageCover();
else if (shot === "map") stageMap();
else if (shot === "reward") stageReward();
else if (shot === "boss") stageBoss();

window.EMBER = { get run() { return run; }, act, TALISMAN_POOL };
paint();
