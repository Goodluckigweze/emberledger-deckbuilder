// EMBERLEDGER run engine: map, combat, rewards, shop, rest and events.
// The one rule everything hangs on: unspent Energy becomes Ember at end of
// turn, Ember lights the road ahead, and any card can be BURNED for double
// effect at the price of leaving your deck for the rest of the run.
import {
  CARD_POOL, TALISMAN_POOL, FOE_POOL, FOE_SPECIES, BOSSES,
  EVENT_POOL, EVENT_TWISTS, KEEPERS, cardDef,
} from "./data.js";

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

const NODE_KINDS = ["fight", "fight", "fight", "event", "shop", "rest", "elite", "treasure"];

export class Run {
  constructor(seed = 1) {
    this.rng = makeRng(seed);
    this.seed = seed;
    this.screen = "title";
    this.keeper = null;
    this.hp = 0; this.maxHp = 0; this.gold = 99; this.ember = 4;
    this.deck = []; this.talismans = [];
    this.floor = 0; this.map = []; this.nodeId = null;
    this.combat = null; this.reward = null; this.shop = null; this.event = null;
    this.log = []; this.stats = { fights: 0, burned: 0, cardsPlayed: 0, goldEarned: 0, emberMade: 0 };
    this.uid = 1;
    this.message = "";
  }

  ri(n) { return Math.floor(this.rng() * n); }
  pick(arr) { return arr[this.ri(arr.length)]; }
  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = this.ri(i + 1); [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  newCard(core, form, up = false) { return { core, form, up, uid: this.uid++ }; }
  randomCard(minRarity = 0) {
    const pool = CARD_POOL.filter((c) => cardDef({ ...c, up: false }).rarity >= minRarity);
    const c = this.pick(pool);
    return this.newCard(c.core, c.form);
  }
  talismanBonus(key) {
    return this.talismans.reduce((sum, id) => {
      const t = TALISMAN_POOL[id];
      return sum + (t.key === key ? t.amt : 0);
    }, 0);
  }
  say(line) { this.log.unshift(line); this.log = this.log.slice(0, 6); }

  startRun(keeperIdx) {
    const k = KEEPERS[keeperIdx];
    this.keeper = keeperIdx;
    this.maxHp = k.hp; this.hp = k.hp; this.gold = 99; this.ember = 5;
    this.deck = k.deck.map(([core, form]) => this.newCard(core, form));
    this.talismans = [k.talisman];
    this.floor = 0; this.nodeId = null;
    this.stats = { fights: 0, burned: 0, cardsPlayed: 0, goldEarned: 0, emberMade: 0 };
    this.map = this.buildMap();
    this.screen = "map";
    this.say(`${k.name} lights the lantern. The road is dark beyond its glow.`);
  }

  // 13 floors of branching rooms; the boss waits on the last.
  buildMap() {
    const rows = [];
    for (let floor = 1; floor <= 13; floor++) {
      const width = floor === 13 ? 1 : floor === 1 ? 3 : 3 + this.ri(2);
      const row = [];
      for (let col = 0; col < width; col++) {
        let kind;
        if (floor === 13) kind = "boss";
        else if (floor === 1) kind = "fight";
        else if (floor === 12) kind = "rest";
        else if (floor === 6) kind = col === 0 ? "treasure" : this.pick(NODE_KINDS);
        else kind = this.pick(NODE_KINDS);
        row.push({ id: `${floor}-${col}`, floor, col, kind, done: false, next: [] });
      }
      rows.push(row);
    }
    for (let f = 0; f < rows.length - 1; f++) {
      for (const node of rows[f]) {
        const targets = rows[f + 1].filter(
          (n) => Math.abs(n.col - node.col) <= 1 || rows[f + 1].length === 1,
        );
        node.next = this.shuffle([...targets]).slice(0, 1 + this.ri(2)).map((n) => n.id);
        if (!node.next.length) node.next = [rows[f + 1][0].id];
      }
      for (const n of rows[f + 1]) {
        if (!rows[f].some((p) => p.next.includes(n.id))) {
          const parent = rows[f][Math.min(n.col, rows[f].length - 1)];
          parent.next.push(n.id);
        }
      }
    }
    return rows;
  }

  nodeById(id) {
    for (const row of this.map) for (const n of row) if (n.id === id) return n;
    return null;
  }
  reachable() {
    if (!this.nodeId) return this.map[0];
    const cur = this.nodeById(this.nodeId);
    return cur.next.map((id) => this.nodeById(id)).filter(Boolean);
  }
  // Ember is lantern light: it reveals rooms this many floors ahead.
  litFloors() { return 1 + Math.floor(this.ember / 4); }
  nodeRevealed(node) {
    return node.kind === "boss" || node.floor - this.floor <= this.litFloors() || node.done;
  }

  enterNode(id) {
    const node = this.nodeById(id);
    if (!node || !this.reachable().includes(node)) return false;
    this.nodeId = id; this.floor = node.floor; node.done = true;
    if (node.kind === "fight" || node.kind === "elite" || node.kind === "boss") this.startCombat(node.kind);
    else if (node.kind === "shop") this.openShop();
    else if (node.kind === "rest") this.screen = "rest";
    else if (node.kind === "event") this.openEvent();
    else if (node.kind === "treasure") this.openTreasure();
    return true;
  }

  foeFor(floor, elite) {
    // Floor bands walk all six depths up the road; elites step one deeper.
    const band = floor <= 2 ? [0, 0] : floor <= 4 ? [0, 1] : floor <= 6 ? [1, 2]
      : floor <= 8 ? [2, 3] : floor <= 10 ? [3, 4] : [4, 5];
    let depth = band[0] + this.ri(band[1] - band[0] + 1);
    if (elite) depth = Math.min(5, depth + 1);
    const pool = FOE_POOL.filter((f) => f.depth === depth);
    const base = this.pick(pool);
    const sp = FOE_SPECIES[base.species];
    const hp = Math.round(base.hp * (elite ? 1.5 : 1) * (0.92 + this.rng() * 0.16));
    return {
      name: (elite ? "Elite " : "") + base.name, species: base.species, depth,
      hp, maxHp: hp, block: 0,
      dmg: base.dmg + (elite ? 2 : 0) + (floor >= 8 ? 1 : 0) + (floor >= 11 ? 1 : 0),
      hue: base.hue, horns: base.horns, eyes: base.eyes, crown: base.crown,
      halo: false, wings: depth >= 5, moves: sp.moves,
      burn: 0, weak: 0, vuln: 0, str: 0, intent: null, boss: false,
    };
  }

  startCombat(kind) {
    const enemies = [];
    if (kind === "boss") {
      const b = this.pick(BOSSES);
      enemies.push({
        name: b.name, title: b.title, species: -1, hp: b.hp, maxHp: b.hp,
        block: 0, dmg: b.dmg, hue: b.hue, horns: b.horns, eyes: b.eyes,
        crown: b.crown, halo: b.halo, wings: b.wings,
        moves: b.moves, mech: b.mech, mechText: b.mechText,
        enrageStr: b.enrageStr, enrageBlock: b.enrageBlock,
        burn: 0, weak: 0, vuln: 0,
        str: 0, intent: null, boss: true, enraged: false,
      });
    } else {
      const count = kind === "elite" ? 1 : this.floor <= 2 ? 1 : 1 + this.ri(2) + (this.rng() < 0.25 ? 1 : 0);
      for (let i = 0; i < count; i++) enemies.push(this.foeFor(this.floor, kind === "elite"));
    }
    this.combat = {
      kind, enemies, turn: 0, energy: 0, maxEnergy: 3,
      drawPile: this.shuffle(this.deck.map((c) => ({ ...c }))),
      hand: [], discard: [], exhausted: [], burnedThisFight: 0, gildedDrawn: false,
      block: this.talismanBonus("startBlock"),
      buffs: {
        str: this.talismanBonus("str"), dex: this.talismanBonus("dex"),
        thorns: this.talismanBonus("thorns"), lantern: 0, draw: 0, emberTurn: 0,
      },
      target: 0, over: false,
    };
    this.ember = Math.min(20, this.ember + this.talismanBonus("startEmber"));
    // Opening-status talismans: every foe starts Vulnerable and/or Weak.
    // Applied before startTurn so Weak already softens the first intents.
    const startVuln = this.talismanBonus("startVuln");
    const startWeak = this.talismanBonus("startWeak");
    if (startVuln || startWeak) {
      for (const e of enemies) { e.vuln += startVuln; e.weak += startWeak; }
      this.say(`The margin is marked: foes start`
        + `${startVuln ? ` ${startVuln} Vulnerable` : ""}`
        + `${startVuln && startWeak ? " and" : ""}`
        + `${startWeak ? ` ${startWeak} Weak` : ""}.`);
    }
    this.screen = "combat";
    this.say(kind === "boss" ? "The last room. The ledger closes here, one way or the other."
      : `Floor ${this.floor}: ${enemies.map((e) => e.name).join(", ")} block the road.`);
    this.startTurn();
  }

  rollIntent(enemy) {
    const move = this.pick(enemy.moves);
    const weakCut = enemy.weak > 0 ? 0.75 : 1;
    if (move === "guard" || move === "veil") {
      enemy.intent = { kind: "block", amt: 8 + this.ri(6), label: `🛡 Guard ${8}` };
      enemy.intent.label = `🛡 Guard ${enemy.intent.amt}`;
    } else if (move === "howl" || move === "puff") {
      enemy.intent = { kind: "buff", amt: 2, label: "▲ Grows stronger (+2 Str)" };
    } else if (move === "drain") {
      const amt = Math.max(1, Math.round((enemy.dmg - 2 + enemy.str) * weakCut));
      enemy.intent = { kind: "drain", amt, label: `♥ Drain ${amt}` };
    } else if (move === "charge") {
      const amt = Math.max(1, Math.round((enemy.dmg + 5 + enemy.str) * weakCut));
      enemy.intent = { kind: "attack", amt, label: `⚔ Charge ${amt}` };
    } else if (move === "jab" || move === "sting") {
      const amt = Math.max(1, Math.round((Math.ceil(enemy.dmg * 0.55) + enemy.str) * weakCut));
      enemy.intent = { kind: "multi", amt, hits: 2, label: `⚔ ${amt} × 2` };
    } else {
      const amt = Math.max(1, Math.round((enemy.dmg + this.ri(4) + enemy.str) * weakCut));
      enemy.intent = { kind: "attack", amt, label: `⚔ Attack ${amt}` };
    }
  }

  drawCards(n) {
    const c = this.combat;
    for (let i = 0; i < n; i++) {
      if (!c.drawPile.length) {
        if (!c.discard.length) break;
        c.drawPile = this.shuffle(c.discard); c.discard = [];
        this.say("Discard shuffled back into the deck.");
      }
      if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
    }
  }

  startTurn() {
    const c = this.combat;
    c.turn++;
    c.block = c.turn === 1 ? c.block : 0;
    c.energy = c.maxEnergy + (c.turn === 1 ? this.talismanBonus("firstEnergy") : 0);
    const turnEmber = c.buffs.emberTurn + this.talismanBonus("emberTurn");
    if (turnEmber) this.gainEmber(turnEmber);
    const draw = 5 + c.buffs.draw + (c.turn === 1 ? this.talismanBonus("firstDraw") : 0);
    this.drawCards(draw);
    for (const e of c.enemies) if (e.hp > 0) this.rollIntent(e);
  }

  gainEmber(n) {
    this.ember = Math.min(20, this.ember + n);
    if (n > 0) this.stats.emberMade += n;
  }
  lanternDamage() { return Math.floor(this.ember / 4) + this.combat.buffs.lantern; }

  damageEnemy(enemy, raw) {
    let amt = raw;
    if (enemy.vuln > 0) amt = Math.round(amt * 1.5);
    const blocked = Math.min(enemy.block, amt);
    enemy.block -= blocked; amt -= blocked;
    enemy.hp -= amt;
    if (enemy.boss && !enemy.enraged && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
      enemy.enraged = true; enemy.str += enemy.enrageStr || 3;
      if (enemy.enrageBlock) enemy.block += enemy.enrageBlock;
      this.say(`${enemy.name} enrages: +${enemy.enrageStr || 3} Strength`
        + `${enemy.enrageBlock ? ` and ${enemy.enrageBlock} Block` : ""}. The flame leans toward you.`);
    }
    if (amt > 0 && enemy.hp > 0 && enemy.mech?.reflect && this.screen === "combat") {
      this.say(`${enemy.name} burns back for ${enemy.mech.reflect}.`);
      this.damagePlayer(enemy.mech.reflect);
    }
    return amt;
  }
  damagePlayer(raw) {
    const c = this.combat;
    const blocked = Math.min(c.block, raw);
    c.block -= blocked;
    this.hp -= raw - blocked;
    if (this.hp <= 0) { this.hp = 0; this.endRun(false); }
    return raw - blocked;
  }

  // Play hand[index]. burn=true doubles every number and exiles the card
  // from the deck for the rest of the run. That is the whole game.
  playCard(index, burn = false) {
    const c = this.combat;
    if (!c || c.over || this.screen !== "combat") return false;
    const inst = c.hand[index];
    if (!inst) return false;
    const def = cardDef(inst);
    let cost = def.cost;
    if (burn && this.keeper === 2 && c.burnedThisFight === 0) cost = 0;
    if (cost > c.energy) { this.message = "Not enough Energy. End the turn and bank it as Ember instead."; return false; }
    c.energy -= cost;
    c.hand.splice(index, 1);
    const mult = burn ? 2 : 1;
    const fx = def.fx;
    const target = c.enemies[c.target]?.hp > 0 ? c.enemies[c.target]
      : c.enemies.find((e) => e.hp > 0);
    const hits = fx.hits || 1;
    if (fx.d && target) {
      const per = fx.d * mult + c.buffs.str + this.lanternDamage();
      let dealt = 0;
      for (let i = 0; i < hits; i++) dealt += this.damageEnemy(target, per);
      this.say(`${burn ? "BURNED " : ""}${def.name} hits ${target.name} for ${dealt}.`);
    } else {
      this.say(`${burn ? "BURNED " : ""}${def.name}.`);
    }
    if (fx.b) c.block += fx.b * mult + c.buffs.dex;
    if (fx.dr) this.drawCards(fx.dr * mult);
    if (fx.e) c.energy += fx.e * mult;
    if (fx.em) this.gainEmber(fx.em * mult);
    if (fx.h) this.hp = Math.min(this.maxHp, this.hp + fx.h * mult);
    if (fx.g) { this.gold += fx.g * mult; this.stats.goldEarned += fx.g * mult; }
    if (fx.self) {
      this.hp = Math.max(1, this.hp - fx.self * mult);
      this.say(`The soot bites back: lose ${fx.self * mult} HP.`);
    }
    // Vesna's passive: her first Gilded card each fight also draws 1.
    if (this.keeper === 3 && inst.form === 4 && !c.gildedDrawn) {
      c.gildedDrawn = true; this.drawCards(1);
      this.say("Vesna audits the margin: the Gilded card also draws 1.");
    }
    if (fx.st && target) target[fx.st[0]] += fx.st[1] * mult;
    if (fx.buff) {
      if (fx.buff[0] === "maxEnergy") c.maxEnergy += fx.buff[1] * mult;
      else c.buffs[fx.buff[0]] += fx.buff[1] * mult;
    }
    this.stats.cardsPlayed++;
    if (burn) {
      c.burnedThisFight++; this.stats.burned++;
      this.gainEmber(2);
      this.deck = this.deck.filter((d) => d.uid !== inst.uid);
      c.exhausted.push(inst);
      this.say(`${def.name} is ash. Gone from your deck for this run. +2 Ember.`);
      // Burn talismans pay out on top of the flat +2 Ember.
      const burnEmber = this.talismanBonus("burnEmber");
      const burnBlock = this.talismanBonus("burnBlock");
      const burnGold = this.talismanBonus("burnGold");
      if (burnEmber) { this.gainEmber(burnEmber); this.say(`Ash Dividend: +${burnEmber} Ember from the burn.`); }
      if (burnBlock) { c.block += burnBlock; this.say(`Cinder Aegis: +${burnBlock} Block from the burn.`); }
      if (burnGold) {
        this.gold += burnGold; this.stats.goldEarned += burnGold;
        this.say(`Gilt Ashes: +${burnGold} gold sifted from the ash.`);
      }
      if (this.keeper === 1) this.drawCards(1);
    } else if (def.type === "power" || fx.ex) c.exhausted.push(inst);
    else c.discard.push(inst);
    this.message = "";
    this.checkCombatEnd();
    return true;
  }

  stoke() {
    const c = this.combat;
    if (!c || this.ember < 3) { this.message = "Stoking costs 3 Ember."; return false; }
    this.ember -= 3; c.energy += 1;
    this.say("You stoke the lantern: 3 Ember becomes 1 Energy.");
    return true;
  }

  endTurn() {
    const c = this.combat;
    if (!c || c.over) return;
    // The rule: unspent Energy becomes Ember, 2 per point.
    const banked = c.energy * 2;
    if (banked > 0) {
      this.gainEmber(banked);
      this.say(`${c.energy} unspent Energy becomes ${banked} Ember. The road ahead brightens.`);
    }
    c.discard.push(...c.hand); c.hand = [];
    // Burn ticks, then enemies act on their shown intents.
    for (const e of c.enemies) {
      if (e.hp > 0 && e.burn > 0) {
        const tick = e.burn + this.talismanBonus("burnBonus");
        e.hp -= tick;
        this.say(`${e.name} burns for ${tick}.`);
        e.burn = Math.max(0, e.burn - 1);
      }
    }
    if (this.checkCombatEnd()) return;
    // Boss passives run before the boss acts: wards, regrowth, lantern decay.
    for (const e of c.enemies) {
      if (e.hp <= 0 || !e.mech) continue;
      if (e.mech.ward) { e.block += e.mech.ward; this.say(`${e.name} wards itself for ${e.mech.ward} Block.`); }
      if (e.mech.regen) {
        const healed = Math.min(e.mech.regen, e.maxHp - e.hp);
        if (healed > 0) { e.hp += healed; this.say(`${e.name} knits itself back together for ${healed}.`); }
      }
      if (e.mech.decay && this.ember > 0) {
        const drained = Math.min(e.mech.decay, this.ember);
        this.ember -= drained;
        this.say(`${e.name} dims the lantern: -${drained} Ember.`);
      }
    }
    for (const e of c.enemies) {
      if (e.hp <= 0 || this.screen !== "combat") continue;
      const it = e.intent;
      if (!it) continue;
      if (it.kind === "block") { e.block += it.amt; this.say(`${e.name} guards for ${it.amt}.`); }
      else if (it.kind === "buff") { e.str += it.amt; this.say(`${e.name} grows stronger.`); }
      else {
        const times = it.hits || 1;
        for (let i = 0; i < times; i++) {
          const dealt = this.damagePlayer(it.amt);
          if (c.buffs.thorns > 0 && e.hp > 0) e.hp -= c.buffs.thorns;
          this.say(`${e.name} hits you for ${dealt}.`);
          if (this.screen !== "combat") return;
          if (dealt > 0 && e.mech?.emberSteal && this.ember > 0) {
            const stolen = Math.min(e.mech.emberSteal, this.ember);
            this.ember -= stolen;
            this.say(`${e.name} snuffs ${stolen} Ember from the lantern.`);
          }
          if (dealt > 0 && e.mech?.goldSteal && this.gold > 0) {
            const taxed = Math.min(e.mech.goldSteal, this.gold);
            this.gold -= taxed;
            this.say(`${e.name} taxes ${taxed} gold from the ledger.`);
          }
        }
        if (it.kind === "drain") e.hp = Math.min(e.maxHp, e.hp + it.amt);
      }
      if (e.weak > 0) e.weak--;
      if (e.vuln > 0) e.vuln--;
    }
    if (this.checkCombatEnd()) return;
    this.startTurn();
  }

  checkCombatEnd() {
    const c = this.combat;
    if (!c || c.enemies.some((e) => e.hp > 0)) return false;
    c.over = true;
    this.stats.fights++;
    const gold = (c.kind === "boss" ? 120 : c.kind === "elite" ? 55 : 18 + this.ri(18))
      + this.talismanBonus("gold") + (this.keeper === 3 ? 15 : 0)
      + (c.kind === "elite" ? this.talismanBonus("eliteGold") : 0);
    this.gold += gold; this.stats.goldEarned += gold;
    const heal = this.talismanBonus("healAfter");
    if (heal) this.hp = Math.min(this.maxHp, this.hp + heal);
    if (c.kind === "boss") { this.endRun(true); return true; }
    this.reward = {
      gold,
      cards: [this.randomCard(), this.randomCard(c.kind === "elite" ? 1 : 0), this.randomCard()],
      talisman: c.kind === "elite" ? this.randomTalisman() : null,
    };
    this.screen = "reward";
    this.say(`Room cleared. +${gold} gold. Choose a card for the ledger.`);
    return true;
  }

  randomTalisman() {
    const owned = new Set(this.talismans);
    const pool = TALISMAN_POOL.filter((t) => !owned.has(t.id));
    return pool.length ? this.pick(pool).id : null;
  }
  takeReward(index) {
    if (index >= 0 && this.reward?.cards[index]) this.deck.push(this.reward.cards[index]);
    if (this.reward?.talisman != null) this.gainTalisman(this.reward.talisman);
    this.reward = null; this.screen = "map";
  }
  gainTalisman(id) {
    this.talismans.push(id);
    const t = TALISMAN_POOL[id];
    if (t.key === "maxHp") { this.maxHp += t.amt; this.hp += t.amt; }
    this.say(`Talisman gained: ${t.name}.`);
  }

  openShop() {
    const discount = this.talismanBonus("discount");
    const price = (base) => Math.max(5, Math.round(base * (100 - discount) / 100));
    this.shop = {
      cards: [0, 1, 2].map(() => ({ card: this.randomCard(), price: price(45 + this.ri(40)), sold: false })),
      talisman: { id: this.randomTalisman(), price: price(140), sold: false },
      removePrice: price(75), healPrice: price(40),
    };
    this.screen = "shop";
  }
  buyCard(i) {
    const item = this.shop?.cards[i];
    if (!item || item.sold || this.gold < item.price) return false;
    this.gold -= item.price; item.sold = true; this.deck.push(item.card);
    return true;
  }
  buyTalisman() {
    const item = this.shop?.talisman;
    if (!item || item.sold || item.id == null || this.gold < item.price) return false;
    this.gold -= item.price; item.sold = true; this.gainTalisman(item.id);
    return true;
  }
  buyService(kind) {
    if (kind === "heal" && this.gold >= this.shop.healPrice && this.hp < this.maxHp) {
      this.gold -= this.shop.healPrice;
      this.hp = Math.min(this.maxHp, this.hp + Math.round(this.maxHp * 0.35));
      return true;
    }
    if (kind === "remove" && this.gold >= this.shop.removePrice && this.deck.length > 5) {
      this.gold -= this.shop.removePrice;
      this.screen = "remove";
      return true;
    }
    return false;
  }

  restHeal() {
    const bonus = this.talismanBonus("restHeal");
    this.hp = Math.min(this.maxHp, this.hp + Math.round(this.maxHp * 0.3) + bonus);
    this.screen = "map";
    this.say(bonus
      ? `You rest by the lantern and mend. The Hearth Bookmark adds ${bonus} more.`
      : "You rest by the lantern and mend.");
  }
  upgradeCard(uid) {
    const card = this.deck.find((d) => d.uid === uid);
    if (card && !card.up) card.up = true;
    this.screen = "map";
  }
  removeCard(uid) {
    this.deck = this.deck.filter((d) => d.uid !== uid);
    this.screen = "map";
  }

  openTreasure() {
    this.reward = { gold: 40 + this.ri(40), cards: [], talisman: this.randomTalisman(), treasure: true };
    this.gold += this.reward.gold; this.stats.goldEarned += this.reward.gold;
    this.screen = "reward";
  }

  openEvent() {
    const ev = this.pick(EVENT_POOL);
    this.event = { ...ev, twistDef: EVENT_TWISTS[ev.twist], resolved: "" };
    this.screen = "event";
  }
  // Twist decides the stakes; the scene is the flavour. Both choices bite.
  chooseEvent(side) {
    const ev = this.event;
    if (!ev || ev.resolved) return;
    const t = ev.twist;
    let text = "";
    if (side === "a") {
      if (t === 0) { this.hp = Math.max(1, this.hp - 8); const id = this.randomTalisman(); if (id != null) this.gainTalisman(id); text = "You leave 8 HP of blood-warm wax. A talisman waits in exchange."; }
      if (t === 1) { this.gold = Math.max(0, this.gold - 60); this.deck.push(this.randomCard(2)); text = "60 gold changes hands. A rare page joins your deck."; }
      if (t === 2) { this.hp = Math.max(1, this.hp - 12); this.gainEmber(10); text = "The trial scorches you for 12, and the lantern drinks deep: +10 Ember."; }
      if (t === 3) { const c = this.pick(this.deck.filter((d) => !d.up)); if (c) c.up = true; this.hp = Math.max(1, this.hp - 5); text = "The secret rewrites a card stronger. It costs 5 HP to read."; }
      if (t === 4) {
        this.gold = Math.max(0, this.gold - 40);
        const plain = this.shuffle(this.deck.filter((d) => !d.up));
        plain.slice(0, 2).forEach((c) => { c.up = true; });
        text = "40 gold settles the debt, and two cards are rewritten stronger in the margin.";
      }
      if (t === 5) {
        if (this.rng() < 0.5) { this.deck.push(this.randomCard(2)); text = "The flame leans your way: a rare page joins your deck."; }
        else { this.hp = Math.max(1, this.hp - 10); this.gainEmber(4); text = "The flame leans in: scorched for 10, but +4 Ember from the flare."; }
      }
      if (t === 6) {
        if (this.deck.length > 6) this.deck.splice(this.ri(this.deck.length), 1);
        const id = this.randomTalisman(); if (id != null) this.gainTalisman(id);
        text = "A card goes into the fire and a talisman comes out of the ash.";
      }
      if (t === 7) { this.hp = Math.max(1, this.hp - 6); this.gold += 55; this.stats.goldEarned += 55; this.gainEmber(6); text = "The oath is sworn in ember: -6 HP, +55 gold, +6 Ember."; }
    } else {
      if (t === 0) { this.gold += 70; this.stats.goldEarned += 70; text = "You pocket 70 gold. The candles stay unlit behind you."; }
      if (t === 1) { this.gainEmber(5); text = "You walk away. Caution itself is fuel: +5 Ember."; }
      if (t === 2) { this.hp = Math.min(this.maxHp, this.hp + Math.round(this.maxHp * 0.25)); text = "You rest in the quiet and recover a quarter of your health."; }
      if (t === 3) { this.gainEmber(8); if (this.deck.length > 6) this.deck.splice(this.ri(this.deck.length), 1); text = "The page burns unread: +8 Ember, and a card is lost to the sparks."; }
      if (t === 4) {
        this.gold += 50; this.stats.goldEarned += 50;
        this.maxHp = Math.max(20, this.maxHp - 4); this.hp = Math.min(this.hp, this.maxHp);
        text = "You default and pocket 50 gold. The ledger takes 4 max HP as interest.";
      }
      if (t === 5) { this.hp = Math.min(this.maxHp, this.hp + 8); this.gainEmber(4); text = "Sure warmth: heal 8 and +4 Ember, no wager lost."; }
      if (t === 6) { this.deck.push(this.randomCard(1)); this.ember = Math.max(0, this.ember - 4); text = "The deck stays whole and gains an uncommon card, but the lantern dims: -4 Ember."; }
      if (t === 7) {
        this.gold = Math.max(0, this.gold - 45);
        this.hp = Math.min(this.maxHp, this.hp + Math.round(this.maxHp * 0.4));
        text = "45 gold buys a proper mending: heal 40% of max HP.";
      }
    }
    ev.resolved = text;
    this.say(text);
  }

  endRun(won) {
    this.won = won;
    this.screen = "summary";
    this.say(won ? "The road ends lit. The ledger balances." : "The lantern goes out on floor " + this.floor + ".");
  }
  nextRoomPreview() {
    const next = this.reachable();
    if (!next.length) return "the road ends";
    if (this.ember < 4) return "dark — bank Energy for Ember to see";
    return next.map((n) => n.kind).join(" / ");
  }
}
