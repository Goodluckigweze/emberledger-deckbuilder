// EMBERLEDGER content tables and seeded generators.
// Every counted thing in the title is produced here and used by the engine:
// 60 card cores x 4 forms = 240 cards, each with an upgraded form = 480 forms.
// 12 talisman bases x 4 materials = 48 talismans.
// 12 foe species x 3 depths = 36 foes, plus 6 named bosses.
// 12 event scenes x 4 twists = 48 events. 3 keepers with distinct decks.

// fx keys: d damage, hits, b block, dr draw, e energy, em ember, h heal,
// st [status, amount] on the target, buff [kind, amount], ex exhausts itself.
const C = (name, cost, type, fx, rarity = 0) => ({ name, cost, type, fx, rarity });

export const CARD_CORES = [
  C("Ledger Strike", 1, "attack", { d: 6 }),
  C("Quill Jab", 0, "attack", { d: 4 }),
  C("Cinder Arc", 1, "attack", { d: 8, st: ["burn", 2] }),
  C("Wax Seal Slam", 2, "attack", { d: 13 }, 1),
  C("Marginalia Cut", 1, "attack", { d: 5, dr: 1 }, 1),
  C("Red Ink Slash", 1, "attack", { d: 7, st: ["vuln", 1] }),
  C("Bellows Blow", 2, "attack", { d: 9, em: 3 }, 1),
  C("Soot Dart", 0, "attack", { d: 3, st: ["burn", 1] }),
  C("Paper Guillotine", 3, "attack", { d: 22 }, 2),
  C("Ember Tithe", 1, "attack", { d: 6, em: 2 }),
  C("Ashfall Volley", 2, "attack", { d: 5, hits: 3 }, 1),
  C("Flint Spark", 0, "attack", { d: 2, st: ["vuln", 2] }, 1),
  C("Charcoal Cross", 1, "attack", { d: 4, hits: 2 }),
  C("Smouldering Note", 1, "attack", { d: 5, st: ["burn", 3] }, 1),
  C("Iron Bookmark", 1, "attack", { d: 9 }, 1),
  C("Kiln Hammer", 2, "attack", { d: 15, st: ["weak", 1] }, 2),
  C("Lantern Swing", 1, "attack", { d: 7, b: 4 }),
  C("Wick Snap", 0, "attack", { d: 3, em: 1 }),
  C("Furnace Page", 2, "attack", { d: 11, st: ["burn", 2] }, 1),
  C("Gutter Flame", 1, "attack", { d: 6, st: ["weak", 1] }),
  C("Tallow Spear", 1, "attack", { d: 8 }),
  C("Brimstone Entry", 2, "attack", { d: 10, st: ["vuln", 2] }, 1),
  C("Night Audit", 1, "attack", { d: 5, dr: 1, em: 1 }, 2),
  C("Pyre Ledger", 3, "attack", { d: 18, st: ["burn", 4] }, 2),
  C("Spark Account", 0, "attack", { d: 4 }),
  C("Candle Lunge", 1, "attack", { d: 7, h: 2 }, 1),
  C("Smoke Needle", 1, "attack", { d: 4, hits: 2, st: ["burn", 1] }, 1),
  C("Vault Breaker", 2, "attack", { d: 14, b: 5 }, 2),
  C("Last Match", 0, "attack", { d: 6, ex: 1 }, 1),
  C("Final Entry", 3, "attack", { d: 26, ex: 1 }, 2),
  C("Guarded Margin", 1, "skill", { b: 8 }),
  C("Wax Wall", 2, "skill", { b: 14 }, 1),
  C("Ash Veil", 1, "skill", { b: 6, st: ["weak", 2] }),
  C("Deep Breath", 0, "skill", { dr: 2, ex: 1 }, 1),
  C("Stoke Lantern", 1, "skill", { em: 5 }),
  C("Inkwell Draught", 1, "skill", { dr: 2 }, 1),
  C("Careful Tally", 0, "skill", { b: 4, dr: 1 }, 1),
  C("Firebreak", 2, "skill", { b: 11, st: ["burn", 2] }, 1),
  C("Second Wick", 1, "skill", { e: 1, dr: 1 }, 1),
  C("Quiet Stacks", 1, "skill", { b: 7, dr: 1 }),
  C("Mend Binding", 1, "skill", { h: 6, ex: 1 }, 1),
  C("Smoke Screen", 1, "skill", { b: 5, st: ["weak", 2] }),
  C("Lantern Oil", 0, "skill", { em: 3, ex: 1 }),
  C("Borrowed Flame", 0, "skill", { e: 2, ex: 1 }, 2),
  C("Thick Ledger", 2, "skill", { b: 16 }, 1),
  C("Ember Reserve", 1, "skill", { em: 4, b: 4 }),
  C("Page Turn", 0, "skill", { dr: 1, em: 1 }, 1),
  C("Soot Ward", 1, "skill", { b: 9 }),
  C("Kindle", 1, "skill", { st: ["burn", 4], em: 2 }, 1),
  C("Read Ahead", 1, "skill", { dr: 3, ex: 1 }, 2),
  C("Brace the Door", 2, "skill", { b: 12, st: ["weak", 1] }, 1),
  C("Warm Hands", 1, "skill", { h: 4, b: 5 }),
  C("Keeper's Oath", 2, "power", { buff: ["str", 2] }, 1),
  C("Bright Lantern", 2, "power", { buff: ["lantern", 2] }, 1),
  C("Thorn Binding", 1, "power", { buff: ["thorns", 3] }, 1),
  C("Long Wick", 2, "power", { buff: ["maxEnergy", 1] }, 2),
  C("Ledger Mind", 2, "power", { buff: ["draw", 1] }, 2),
  C("Ember Heart", 2, "power", { buff: ["emberTurn", 2] }, 1),
  C("Iron Spine", 1, "power", { buff: ["dex", 2] }, 1),
  C("Pyre Saint", 3, "power", { buff: ["str", 3], b: 6 }, 2),
];

// The four forms rewrite a core's numbers in a fixed, readable way.
export const CARD_FORMS = [
  { id: "ember", prefix: "Ember", tint: "#ff7a2f", note: "+2 damage, +2 Burn" },
  { id: "ash", prefix: "Ashen", tint: "#9fb4c7", note: "+3 Block, +1 Weak" },
  { id: "wax", prefix: "Waxen", tint: "#ffd166", note: "draw or mend" },
  { id: "flint", prefix: "Flint", tint: "#c792ff", note: "+2 Vulnerable or +2 Ember" },
];

export function formFx(core, formId) {
  const fx = { ...core.fx };
  if (core.fx.st) fx.st = [...core.fx.st];
  if (core.fx.buff) fx.buff = [...core.fx.buff];
  if (formId === "ember") {
    if (fx.d) fx.d += 2;
    if (fx.st && fx.st[0] === "burn") fx.st[1] += 2;
    else if (!fx.st && core.type === "attack") fx.st = ["burn", 2];
    else fx.em = (fx.em || 0) + 2;
  } else if (formId === "ash") {
    fx.b = (fx.b || 0) + 3;
    if (fx.st && fx.st[0] === "weak") fx.st[1] += 1;
    else if (!fx.st) fx.st = ["weak", 1];
  } else if (formId === "wax") {
    if (core.type === "skill" || fx.dr) fx.dr = (fx.dr || 0) + 1;
    else fx.h = (fx.h || 0) + 3;
  } else if (formId === "flint") {
    if (core.type === "attack") {
      if (fx.st && fx.st[0] === "vuln") fx.st[1] += 2;
      else if (!fx.st) fx.st = ["vuln", 2];
      else fx.em = (fx.em || 0) + 2;
    } else fx.em = (fx.em || 0) + 2;
  }
  return fx;
}

export function upgradedFx(fx) {
  const up = { ...fx };
  if (fx.st) up.st = [fx.st[0], fx.st[1] + 1];
  if (fx.buff) up.buff = [fx.buff[0], fx.buff[1] + 1];
  if (up.d) up.d += 3;
  if (up.b) up.b += 3;
  if (up.h) up.h += 2;
  if (up.em) up.em += 1;
  if (!up.d && !up.b && !up.h && !up.em && !up.buff) up.dr = (up.dr || 0) + 1;
  return up;
}

const STATUS_WORD = { burn: "Burn", weak: "Weak", vuln: "Vulnerable" };
const BUFF_WORD = {
  str: "Strength", dex: "Dexterity", thorns: "Thorns", lantern: "Lantern",
  maxEnergy: "max Energy", draw: "draw each turn", emberTurn: "Ember each turn",
};

export function fxText(fx, mult = 1) {
  const parts = [];
  const m = (n) => n * mult;
  if (fx.d) parts.push(`Deal ${m(fx.d)} damage${fx.hits ? ` ${fx.hits} times` : ""}.`);
  if (fx.b) parts.push(`Gain ${m(fx.b)} Block.`);
  if (fx.dr) parts.push(`Draw ${m(fx.dr)}.`);
  if (fx.e) parts.push(`Gain ${m(fx.e)} Energy.`);
  if (fx.em) parts.push(`Gain ${m(fx.em)} Ember.`);
  if (fx.h) parts.push(`Heal ${m(fx.h)}.`);
  if (fx.st) parts.push(`Apply ${m(fx.st[1])} ${STATUS_WORD[fx.st[0]]}.`);
  if (fx.buff) parts.push(`Gain ${m(fx.buff[1])} ${BUFF_WORD[fx.buff[0]]}.`);
  if (fx.ex) parts.push("Exhaust.");
  return parts.join(" ");
}

// The full 240-card pool. A card instance is {core, form, up, uid}.
export const CARD_POOL = [];
CARD_CORES.forEach((core, ci) => {
  CARD_FORMS.forEach((form, fi) => {
    CARD_POOL.push({ core: ci, form: fi, id: ci * 4 + fi });
  });
});

export function cardDef(inst) {
  const core = CARD_CORES[inst.core];
  const form = CARD_FORMS[inst.form];
  let fx = formFx(core, form.id);
  if (inst.up) fx = upgradedFx(fx);
  return {
    name: `${form.prefix} ${core.name}${inst.up ? "+" : ""}`,
    cost: core.cost, type: core.type, rarity: core.rarity,
    form, fx, text: fxText(fx),
  };
}

// ---- Talismans: 12 bases x 4 materials = 48, every hook read by the engine.
const T = (name, key, amt, text) => ({ name, key, amt, text });
export const TALISMAN_BASES = [
  T("War Quill", "str", 1, "Start each fight with Strength."),
  T("Iron Margin", "dex", 1, "Start each fight with Dexterity."),
  T("Wax Heart", "maxHp", 8, "Raise max HP."),
  T("Pocket Lantern", "startEmber", 3, "Begin each fight with Ember lit."),
  T("Gilt Bookmark", "gold", 12, "Extra gold after every fight."),
  T("Warm Binding", "healAfter", 3, "Heal after every fight."),
  T("First Page", "firstDraw", 1, "Draw extra cards on turn 1."),
  T("Thorn Seal", "thorns", 2, "Attackers take damage back."),
  T("Spare Wick", "firstEnergy", 1, "Extra Energy on turn 1."),
  T("Brimstone Bead", "burnBonus", 1, "Your Burn ticks harder."),
  T("Merchant's Thumb", "discount", 10, "Shop prices fall by this percent."),
  T("Stone Cover", "startBlock", 6, "Start each fight with Block."),
];
export const TALISMAN_MATERIALS = ["Wax", "Iron", "Brass", "Glass"];
export const TALISMAN_POOL = [];
TALISMAN_BASES.forEach((base, bi) => {
  TALISMAN_MATERIALS.forEach((mat, mi) => {
    const scale = base.key === "discount" ? mi * 5 : mi;
    TALISMAN_POOL.push({
      id: bi * 4 + mi, base: bi, material: mi, key: base.key,
      name: `${mat} ${base.name}`, amt: base.amt + scale, text: base.text,
    });
  });
});

// ---- Foes: 12 species x 3 depths = 36. Shape params drive the SVG portrait.
const F = (name, hp, dmg, hue, horns, eyes, moves) => ({ name, hp, dmg, hue, horns, eyes, moves });
export const FOE_SPECIES = [
  F("Cinder Hound", 34, 7, 18, 2, 2, ["bite", "bite", "howl"]),
  F("Soot Sprite", 24, 5, 265, 0, 3, ["sting", "sting", "veil"]),
  F("Ledger Wraith", 40, 8, 210, 0, 2, ["slash", "drain", "slash"]),
  F("Kiln Brute", 58, 11, 8, 2, 1, ["slam", "guard", "slam"]),
  F("Wax Golem", 52, 9, 42, 0, 2, ["melt", "slam", "guard"]),
  F("Quill Fiend", 30, 6, 320, 1, 4, ["jab", "jab", "jab", "veil"]),
  F("Ash Revenant", 44, 9, 190, 2, 2, ["slash", "howl", "slash"]),
  F("Bellows Imp", 26, 5, 28, 2, 2, ["puff", "sting", "puff"]),
  F("Vault Keeper", 64, 10, 150, 0, 2, ["slam", "guard", "drain"]),
  F("Night Moth", 28, 6, 280, 1, 2, ["sting", "veil", "sting"]),
  F("Charcoal Knight", 56, 10, 0, 2, 1, ["slash", "guard", "charge"]),
  F("Ink Leviathan", 70, 12, 235, 1, 3, ["slam", "drain", "charge"]),
];
export const FOE_DEPTHS = [
  { prefix: "", hpMult: 1, dmgAdd: 0 },
  { prefix: "Deep ", hpMult: 1.45, dmgAdd: 2 },
  { prefix: "Ashen ", hpMult: 1.9, dmgAdd: 4 },
];
export const FOE_POOL = [];
FOE_SPECIES.forEach((sp, si) => {
  FOE_DEPTHS.forEach((depth, di) => {
    FOE_POOL.push({
      id: si * 3 + di, species: si, depth: di,
      name: depth.prefix + sp.name,
      hp: Math.round(sp.hp * depth.hpMult), dmg: sp.dmg + depth.dmgAdd,
    });
  });
});

// ---- Bosses: 6 named ends of the road, each with an enrage phase.
export const BOSSES = [
  { name: "The Unlit Archivist", hp: 168, dmg: 13, hue: 220, horns: 0, eyes: 3, title: "who shelves the dark" },
  { name: "Mother of Ashes", hp: 186, dmg: 12, hue: 12, horns: 2, eyes: 2, title: "who counts every ember twice" },
  { name: "The Waxen King", hp: 204, dmg: 14, hue: 45, horns: 1, eyes: 2, title: "melting on his throne" },
  { name: "Brimstone Auditor", hp: 176, dmg: 15, hue: 350, horns: 2, eyes: 4, title: "your debt, itemised in fire" },
  { name: "The Last Lantern", hp: 158, dmg: 12, hue: 32, horns: 0, eyes: 1, title: "it does not want to go out" },
  { name: "Saint of the Pyre", hp: 222, dmg: 13, hue: 275, horns: 2, eyes: 2, title: "canonised by burning" },
];

// ---- Events: 12 scenes x 4 twists = 48. The twist sets the stakes.
export const EVENT_SCENES = [
  ["A Shrine of Cold Wicks", "A hundred unlit candles wait in rows, each labelled with a name you almost know."],
  ["The Margin Trader", "A figure in the margin offers to edit your ledger, for a price written sideways."],
  ["Flooded Stacks", "Ink-black water laps the shelves. Something glints below the surface."],
  ["A Keeper's Grave", "A lantern still burns beside the stone. Its oil is fresh."],
  ["The Bellows Room", "Great bellows sigh on their own, stoking a fire no one tends."],
  ["Paper Cranes", "A thousand folded cranes rustle. One carries a red seal."],
  ["The Wax Mirror", "Your reflection is a half-melted stranger holding your deck."],
  ["Cold Forge", "The forge is dark, but the anvil remembers every hammer blow."],
  ["A Toll of Teeth", "A gate of bone asks its toll in a voice like turning pages."],
  ["The Ink Well", "The well is full to the brim and perfectly still. It reflects a lit room."],
  ["Charcoal Garden", "Black flowers open as your lantern passes, exhaling warm ash."],
  ["The Unwritten Door", "A door with no handle, only a blank page where the handle should be."],
];
export const EVENT_TWISTS = [
  { name: "offering", a: "Leave an offering", b: "Take what glitters" },
  { name: "bargain", a: "Strike the bargain", b: "Walk away richer in caution" },
  { name: "trial", a: "Face the trial", b: "Rest in the quiet" },
  { name: "secret", a: "Read the secret page", b: "Burn the page unread" },
];
export const EVENT_POOL = [];
EVENT_SCENES.forEach((scene, si) => {
  EVENT_TWISTS.forEach((twist, ti) => {
    EVENT_POOL.push({ id: si * 4 + ti, scene: si, twist: ti, title: scene[0], body: scene[1] });
  });
});

// ---- Keepers: 3 starting decks, passives and talismans.
export const KEEPERS = [
  {
    name: "Mara the Wick-Keeper", hp: 72, hue: 24,
    passive: "Unspent Energy becomes 2 Ember each.",
    talisman: 12, // Wax Pocket Lantern
    deck: [[0, 0], [0, 0], [0, 1], [1, 0], [30, 0], [30, 2], [34, 0], [16, 0], [42, 2], [20, 0]],
  },
  {
    name: "Odo the Ash Reader", hp: 64, hue: 210,
    passive: "Burned cards also draw 1. Unspent Energy becomes 2 Ember each.",
    talisman: 4, // Wax Iron Margin
    deck: [[2, 0], [13, 0], [30, 1], [32, 1], [35, 2], [7, 0], [48, 0], [11, 3], [39, 2], [0, 1]],
  },
  {
    name: "Sister Flint", hp: 80, hue: 330,
    passive: "First card burned each fight costs no Energy. Unspent Energy becomes 2 Ember each.",
    talisman: 0, // Wax War Quill
    deck: [[14, 3], [3, 0], [30, 0], [44, 1], [6, 0], [21, 3], [37, 0], [17, 0], [40, 2], [0, 0]],
  },
];

export const CONTENT_COUNTS = {
  cards: CARD_POOL.length, forms: CARD_POOL.length * 2,
  talismans: TALISMAN_POOL.length, foes: FOE_POOL.length,
  bosses: BOSSES.length, events: EVENT_POOL.length, keepers: KEEPERS.length,
};
