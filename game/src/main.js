// EMBERLEDGER boot and input: mouse clicks, right-click to burn, keyboard
// shortcuts, and deterministic ?shot= staging used for the entry screenshots.
import { Run } from "./engine.js";
import { render } from "./render.js";
import { TALISMAN_POOL, BOSSES } from "./data.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 20261212);
let run = new Run(seed);
const ui = { burnMode: false };
const app = document.getElementById("app");

function paint() { app.innerHTML = render(run, ui); }

function act(name, arg) {
  ui.burning = null; // staged burn visual only; any real action clears it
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
  else if (name === "compendium") { ui.prevScreen = run.screen; run.screen = "compendium"; }
  else if (name === "closecompendium") run.screen = ui.prevScreen && ui.prevScreen !== "compendium" ? ui.prevScreen : "title";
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
  const k = ev.key.toLowerCase();
  if (k === "c") { act(run.screen === "compendium" ? "closecompendium" : "compendium"); return; }
  if (run.screen !== "combat") return;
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
  // The cover is the title screen itself: the burn mechanic in the tagline,
  // the true content counts, and all four keepers ready to pick.
  run.screen = "title";
}

function stageMap() {
  run.startRun(1);
  growDeck(run, [[24, 0, 0], [37, 1, 0], [53, 2, 0], [15, 3, 1], [39, 2, 0], [44, 1, 0]]);
  run.talismans = [8, 40, 65]; // Wax Iron Margin, Wax Warm Binding, Iron Spare Wick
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
  run.talismans = [24, 32, 56]; // Wax Pocket Lantern, Wax Gilt Bookmark, Wax Thorn Seal
  run.hp = 41; run.gold = 188; run.ember = 6;
  setFloor(run, 8, 0);
  run.reward = {
    gold: 68,
    cards: [run.newCard(23, 7), run.newCard(54, 6), run.newCard(27, 4)],
    talisman: 90, // Brass Stone Cover (base 11, material 2)
  };
  run.screen = "reward";
  run.log = ["Elite Hollow Charcoal Knight falls. +68 gold and a talisman."];
}

function stageBoss() {
  // Vesna, the fourth keeper, against the Gilded Warden: crown and wings,
  // a ward-and-tax mechanic, and the new card forms in hand.
  run.startRun(3);
  growDeck(run, [[23, 7, 1], [18, 3, 0], [31, 2, 1], [54, 6, 0], [52, 0, 0], [26, 0, 1],
    [45, 4, 0], [10, 1, 0], [55, 2, 0], [8, 0, 0], [37, 1, 0]]);
  run.talismans = [80, 0, 56, 72, 88];
  run.hp = 38; run.gold = 64; run.ember = 11;
  setFloor(run, 13, 0);
  run.startCombat("boss");
  const c = run.combat;
  const boss = c.enemies[0];
  const def = BOSSES[6]; // The Gilded Warden
  Object.assign(boss, {
    name: def.name, title: def.title, maxHp: def.hp, dmg: def.dmg,
    hue: def.hue, horns: def.horns, eyes: def.eyes,
    crown: def.crown, halo: def.halo, wings: def.wings,
    moves: def.moves, mech: def.mech, mechText: def.mechText,
    enrageStr: def.enrageStr, enrageBlock: def.enrageBlock,
  });
  boss.hp = 118; boss.burn = 6; boss.vuln = 1; boss.block = 10;
  boss.intent = { kind: "attack", amt: 19, label: "⚔ Charge 19" };
  c.turn = 6; c.energy = 2; c.block = 14; c.buffs.str = 3; c.buffs.thorns = 2;
  stageCombat(run, [[23, 7, 1], [30, 5, 1], [48, 6, 0], [34, 4, 0], [29, 3, 0]], [9, 6, 1]);
  // The signature moment, caught mid-burn: the Sootblack Pyre Ledger+ is
  // ablaze for double effect and +2 Ember, then gone for the run. The
  // Ember total still shows the pre-burn 11; the badge is the incoming +2.
  ui.burning = 0;
  run.message = "🔥 BURNING Sootblack Pyre Ledger+ — ×2 effect, +2 Ember, gone for the run";
  run.log = [
    "The Gilded Warden wards itself for 5 Block.",
    "Vesna audits the margin: the Gilded card also draws 1.",
    "3 unspent Energy becomes 6 Ember. The lantern roars.",
  ];
}

function stageCompendium() {
  // The compendium is a real in-game screen (Ledger button / C key),
  // rendered straight from the data tables; staging just opens it.
  ui.prevScreen = "title";
  run.screen = "compendium";
}

const shot = params.get("shot");
if (shot === "cover") stageCover();
else if (shot === "map") stageMap();
else if (shot === "reward") stageReward();
else if (shot === "compendium") stageCompendium();
else if (shot === "boss") stageBoss();

window.EMBER = { get run() { return run; }, act, TALISMAN_POOL };
paint();
