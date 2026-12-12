// EMBERLEDGER rendering: every screen as DOM, art drawn as inline SVG.
// Screens: title/keepers, lit-road map, combat, reward, shop, rest, event,
// upgrade/remove pickers and the final ledger summary.
import { KEEPERS, TALISMAN_POOL, CONTENT_COUNTS, cardDef } from "./data.js";

export const TITLE_LINE = "EMBERLEDGER — every card you burn lights the next room: unspent energy becomes fire";
export const COUNT_LINE = `${CONTENT_COUNTS.cards} cards (${CONTENT_COUNTS.forms} forms) · ${CONTENT_COUNTS.talismans} talismans · ${CONTENT_COUNTS.foes} foes · ${CONTENT_COUNTS.bosses} bosses · ${CONTENT_COUNTS.events} events · ${CONTENT_COUNTS.keepers} keepers`;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const RARITY = ["common", "uncommon", "rare"];

export function cardHtml(inst, opts = {}) {
  const def = cardDef(inst);
  const motif = def.type === "attack" ? "M20 78 L50 18 L80 78 L50 60 Z"
    : def.type === "power" ? "M50 12 L62 42 L92 42 L68 60 L76 90 L50 72 L24 90 L32 60 L8 42 L38 42 Z"
    : "M50 10 L84 24 L84 54 Q84 82 50 94 Q16 82 16 54 L16 24 Z";
  return `<button class="card ${def.type} rarity${def.rarity} ${opts.cls || ""}"
      ${opts.act ? `data-act="${opts.act}" data-arg="${opts.arg}"` : ""}
      style="--tint:${def.form.tint}" title="${esc(def.name)} — ${esc(def.text)}">
    <span class="cost">${def.cost}</span>
    <span class="card-name">${esc(def.name)}</span>
    <span class="card-art"><svg viewBox="0 0 100 100"><path d="${motif}"/></svg></span>
    <span class="card-type">${def.type} · ${def.form.prefix} form · ${RARITY[def.rarity]}</span>
    <span class="card-text">${esc(def.text)}</span>
    <span class="burn-hint">BURN ×2 · gone for the run</span>
  </button>`;
}

export function foePortrait(foe, big = false) {
  const horns = foe.horns === 2
    ? `<path d="M28 34 Q10 8 26 2 Q30 20 40 28Z"/><path d="M72 34 Q90 8 74 2 Q70 20 60 28Z"/>`
    : foe.horns === 1 ? `<path d="M50 26 Q44 4 58 0 Q58 18 60 28Z"/>` : "";
  const crown = foe.crown
    ? `<path d="M32 24 L36 8 L45 18 L50 5 L55 18 L64 8 L68 24 Z" fill="#f2c14e" stroke="#8a6428" stroke-width="1.6"/>` : "";
  const halo = foe.halo
    ? `<ellipse cx="50" cy="10" rx="17" ry="5" fill="none" stroke="#ffe29a" stroke-width="3" opacity="0.9"/>` : "";
  const wings = foe.wings
    ? `<path d="M18 52 Q-6 30 2 62 Q8 78 20 74Z" fill="hsl(${foe.hue} 60% 18%)"/>
       <path d="M82 52 Q106 30 98 62 Q92 78 80 74Z" fill="hsl(${foe.hue} 60% 18%)"/>` : "";
  const eyes = Array.from({ length: foe.eyes }, (_, i) => {
    const x = foe.eyes === 1 ? 50 : 34 + i * (32 / Math.max(1, foe.eyes - 1));
    return `<circle class="eye" cx="${x}" cy="46" r="4.5"/>`;
  }).join("");
  return `<svg class="portrait ${big ? "big" : ""}" viewBox="0 0 100 110" aria-label="${esc(foe.name)}">
    <ellipse class="glow" cx="50" cy="58" rx="46" ry="48"/>
    ${wings}
    <g fill="hsl(${foe.hue} 55% 26%)">${horns}
    <path d="M50 22 Q82 30 84 66 Q86 98 62 104 L38 104 Q14 98 16 66 Q18 30 50 22Z"/></g>
    ${crown}${halo}
    <path d="M30 78 Q50 66 70 78 Q60 92 50 88 Q40 92 30 78Z" fill="hsl(${foe.hue} 70% 14%)"/>
    ${eyes}
    <path d="M36 84 l5 8 5-8 5 8 5-8 5 8 5-8" stroke="#f5e6c8" stroke-width="2.4" fill="none"/>
  </svg>`;
}

export function hudHtml(run) {
  const keeper = run.keeper != null ? KEEPERS[run.keeper] : null;
  return `<header class="hud">
    <div class="hud-title">EMBERLEDGER</div>
    <div class="hud-stats">
      <span class="stat hp">♥ ${run.hp}/${run.maxHp}</span>
      <span class="stat gold">◉ ${run.gold} gold</span>
      <span class="stat ember">🔥 ${run.ember} Ember</span>
      <span class="stat">Floor ${run.floor}/13</span>
      <span class="stat">Deck ${run.deck.length}</span>
      <span class="stat">Talismans ${run.talismans.length}</span>
      ${keeper ? `<span class="stat keeper">${esc(keeper.name)}</span>` : ""}
    </div>
    <div class="hud-rule">Unspent Energy → Ember · Burn a card for ×2, gone for the run · Ember lights the road</div>
  </header>`;
}

function talismanRow(run) {
  if (!run.talismans.length) return "";
  return `<div class="talismans">${run.talismans.map((id) => {
    const t = TALISMAN_POOL[id];
    return `<span class="talisman" title="${esc(t.text)}">✦ ${esc(t.name)} (+${t.amt})</span>`;
  }).join("")}</div>`;
}

function logHtml(run) {
  return `<div class="log">${run.log.slice(0, 4).map((l) => `<div>${esc(l)}</div>`).join("")}</div>`;
}

export function renderTitle(run) {
  const keepers = KEEPERS.map((k, i) => `
    <button class="keeper-card" data-act="keeper" data-arg="${i}">
      <span class="keeper-name" style="color:hsl(${k.hue} 85% 72%)">${esc(k.name)}</span>
      <span>♥ ${k.hp} HP · 10-card deck · ${esc(TALISMAN_POOL[k.talisman].name)}</span>
      <span class="keeper-passive">${esc(k.passive)}</span>
      <span class="keeper-start">Begin the road →</span>
    </button>`).join("");
  return `<main class="screen title-screen">
    <h1>EMBERLEDGER</h1>
    <p class="tagline">Every card you burn lights the next room.<br>Unspent energy becomes fire.</p>
    <p class="counts">${COUNT_LINE}</p>
    <p class="how">Play cards with Energy. End a turn holding Energy and it banks as Ember:
      Ember makes every attack hit harder and lights more of the map.
      Right-click (or press B, then click) to <b>BURN</b> a card: double effect,
      +2 Ember, and it leaves your deck for the whole run. Spend 3 Ember to Stoke for +1 Energy.
      Climb 13 floors. Kill the boss. Balance the ledger.</p>
    <div class="keepers">${keepers}</div>
    <div class="burn-strip">
      <span><b>END TURN</b> holding Energy → +2 Ember each</span>
      <span class="burn-chip">🔥 <b>BURN</b> a card → ×2 effect, gone for the run</span>
      <span><b>STOKE</b> 3 Ember → +1 Energy</span>
    </div>
    <p class="keys">Mouse: click cards and rooms · Keys: 1–5 play · B burn-mode · S stoke · E end turn</p>
  </main>`;
}

const NODE_ICON = { fight: "⚔", elite: "☠", boss: "♛", shop: "◉", rest: "☾", event: "?", treasure: "✦" };
const NODE_LABEL = { fight: "Fight", elite: "Elite", boss: "BOSS", shop: "Shop", rest: "Rest", event: "Event", treasure: "Treasure" };

export function renderMap(run) {
  const reachable = new Set(run.reachable().map((n) => n.id));
  const W = 820, H = 600;
  const pos = (n) => {
    const row = run.map[n.floor - 1];
    const x = W / 2 + (n.col - (row.length - 1) / 2) * 195;
    const y = H - 30 - ((n.floor - 1) * (H - 60)) / 12;
    return { x, y };
  };
  let lines = "", nodes = "";
  for (const row of run.map) for (const n of row) {
    const a = pos(n);
    for (const nextId of n.next) {
      const b = pos(run.nodeById(nextId));
      const lit = run.nodeRevealed(run.nodeById(nextId));
      lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="road ${lit ? "lit" : "dark"}"/>`;
    }
  }
  for (const row of run.map) for (const n of row) {
    const p = pos(n);
    const revealed = run.nodeRevealed(n);
    const can = reachable.has(n.id);
    const here = run.nodeId === n.id;
    nodes += `<g class="node ${n.kind} ${can ? "can" : ""} ${n.done ? "done" : ""} ${here ? "here" : ""}"
        ${can ? `data-act="node" data-arg="${n.id}"` : ""} transform="translate(${p.x},${p.y})">
      <circle r="${n.kind === "boss" ? 23 : 16}"/>
      <text class="node-icon" y="6">${revealed ? NODE_ICON[n.kind] : "·"}</text>
      ${revealed ? `<text class="node-label" x="${n.kind === "boss" ? 28 : 21}" y="4">${NODE_LABEL[n.kind]}</text>` : ""}
    </g>`;
  }
  return `${hudHtml(run)}<main class="screen map-screen">
    <section class="map-wrap">
      <h2>The road of 13 rooms</h2>
      <svg class="map" viewBox="0 0 ${W} ${H}">${lines}${nodes}</svg>
    </section>
    <aside class="side-panel">
      <h3>🔥 Lantern: ${run.ember} Ember</h3>
      <p>Your light reveals <b>${run.litFloors()} floor${run.litFloors() > 1 ? "s" : ""}</b> ahead.
      Rooms beyond are dark. Bank unspent Energy in fights to see further,
      and every 4 Ember adds +1 damage to your attacks.</p>
      <p class="preview">Next rooms: <b>${esc(run.nextRoomPreview())}</b></p>
      ${talismanRow(run)}
      ${logHtml(run)}
      <p class="hint">Click a glowing room to enter it.</p>
    </aside>
  </main>`;
}

export function renderCombat(run, ui) {
  const c = run.combat;
  const enemies = c.enemies.map((e, i) => {
    if (e.hp <= 0) return `<div class="enemy dead">${foePortrait(e, e.boss)}<div class="enemy-name">${esc(e.name)} — ash</div></div>`;
    const status = [
      e.burn ? `🔥 Burn ${e.burn}` : "", e.weak ? `Weak ${e.weak}` : "",
      e.vuln ? `Vulnerable ${e.vuln}` : "", e.str ? `Str +${e.str}` : "",
      e.block ? `🛡 ${e.block}` : "",
    ].filter(Boolean).join(" · ");
    return `<button class="enemy ${e.boss ? "boss" : ""} ${c.target === i ? "targeted" : ""}"
        data-act="target" data-arg="${i}">
      <div class="intent">${esc(e.intent ? e.intent.label : "…")}</div>
      ${foePortrait(e, e.boss)}
      <div class="enemy-name">${esc(e.name)}${e.title ? `<span>${esc(e.title)}</span>` : ""}</div>
      ${e.mechText ? `<div class="boss-mech">♛ ${esc(e.mechText)} Enrages at half HP.</div>` : ""}
      <div class="hpbar"><i style="width:${Math.max(0, (e.hp / e.maxHp) * 100)}%"></i>
        <b>${e.hp} / ${e.maxHp} HP</b></div>
      <div class="status">${status || "&nbsp;"}</div>
    </button>`;
  }).join("");
  const hand = c.hand.map((inst, i) => {
    const def = cardDef(inst);
    return cardHtml(inst, {
      act: "card", arg: i,
      cls: `${def.cost > c.energy && !(ui.burnMode && run.keeper === 2 && c.burnedThisFight === 0) ? "unplayable" : ""} ${ui.burnMode ? "burn-armed" : ""}`,
    });
  }).join("");
  const buffs = Object.entries(c.buffs).filter(([, v]) => v > 0)
    .map(([k, v]) => `${k} +${v}`).join(" · ");
  const banked = c.energy * 2;
  return `${hudHtml(run)}<main class="screen combat-screen">
    <section class="arena">
      <div class="player-panel">
        <div class="player-name">${esc(KEEPERS[run.keeper].name)}</div>
        <div class="hpbar player"><i style="width:${(run.hp / run.maxHp) * 100}%"></i>
          <b>♥ ${run.hp} / ${run.maxHp}</b></div>
        <div class="block-line">🛡 Block ${c.block}${buffs ? ` · ${esc(buffs)}` : ""}</div>
        <div class="ember-line">🔥 Ember ${run.ember}
          <span>attacks +${run.lanternDamage()} lantern damage</span></div>
        <div class="preview">Lantern reveals next: <b>${esc(run.nextRoomPreview())}</b></div>
        ${talismanRow(run)}
      </div>
      <div class="enemies">${enemies}</div>
    </section>
    ${run.message ? `<div class="message">${esc(run.message)}</div>` : ""}
    <section class="hand-row">
      <div class="piles">
        <div class="pile">Draw<br><b>${c.drawPile.length}</b></div>
        <div class="pile">Discard<br><b>${c.discard.length}</b></div>
        <div class="pile ash">Ash<br><b>${c.exhausted.length}</b></div>
      </div>
      <div class="hand">${hand || `<div class="empty-hand">Hand empty — end the turn and bank the Energy.</div>`}</div>
      <div class="turn-box">
        <div class="energy" title="Energy">${"●".repeat(c.energy)}${"○".repeat(Math.max(0, c.maxEnergy - c.energy))}
          <b>${c.energy}/${c.maxEnergy} Energy</b></div>
        <button class="stoke" data-act="stoke">Stoke: 3🔥 → +1 Energy (S)</button>
        <button class="burn-toggle ${ui.burnMode ? "on" : ""}" data-act="burnmode">
          ${ui.burnMode ? "🔥 BURN MODE: click a card" : "Burn a card ×2 (B)"}</button>
        <button class="end-turn" data-act="endturn">END TURN${banked ? ` → +${banked} 🔥` : ""} (E)</button>
        <div class="turn-no">Turn ${c.turn} · Floor ${run.floor} ${c.kind === "boss" ? "· BOSS" : c.kind === "elite" ? "· ELITE" : ""}</div>
      </div>
    </section>
    ${logHtml(run)}
  </main>`;
}

export function renderReward(run) {
  const r = run.reward;
  const cards = r.cards.map((inst, i) => cardHtml(inst, { act: "reward", arg: i, cls: "big-card" })).join("");
  const tal = r.talisman != null ? TALISMAN_POOL[r.talisman] : null;
  return `${hudHtml(run)}<main class="screen reward-screen">
    <h2>${r.treasure ? "✦ Treasure room" : "Room cleared"} — +${r.gold} gold</h2>
    ${tal ? `<p class="talisman-gain">✦ Talisman gained: <b>${esc(tal.name)}</b> — ${esc(tal.text)} (+${tal.amt})<br>
      <span class="talisman-count">Talismans: ${run.talismans.length} owned + 1 incoming = ${run.talismans.length + 1} after this reward</span></p>` : ""}
    ${cards ? `<p class="sub">Choose 1 card for the ledger, or skip and keep the deck lean.</p>
      <div class="choice-row">${cards}</div>` : ""}
    <button class="primary" data-act="reward" data-arg="-1">${cards ? "Skip the card" : "Take it and walk on"}</button>
    ${talismanRow(run)}
    <p class="sub">Your ledger so far: ${run.deck.length} cards · 🔥 ${run.ember} Ember lights ${run.litFloors()} floors ahead · next rooms: ${esc(run.nextRoomPreview())}</p>
    <div class="deck-chips">${run.deck.map((inst) =>
      `<span class="deck-chip">${esc(cardDef(inst).name)}</span>`).join("")}</div>
    ${logHtml(run)}
  </main>`;
}

export function renderShop(run) {
  const s = run.shop;
  const cards = s.cards.map((item, i) => `
    <div class="shop-item">${cardHtml(item.card, { cls: "big-card" })}
      <button class="primary" data-act="buycard" data-arg="${i}" ${item.sold || run.gold < item.price ? "disabled" : ""}>
        ${item.sold ? "Sold" : `Buy · ${item.price} gold`}</button></div>`).join("");
  const tal = s.talisman.id != null ? TALISMAN_POOL[s.talisman.id] : null;
  return `${hudHtml(run)}<main class="screen shop-screen">
    <h2>◉ The Margin Trader's shop</h2>
    <p class="sub">You carry ${run.gold} gold. Every price is written sideways, but it is honest.</p>
    <div class="choice-row">${cards}</div>
    <div class="shop-services">
      ${tal ? `<button class="service" data-act="buytalisman" ${s.talisman.sold || run.gold < s.talisman.price ? "disabled" : ""}>
        ✦ ${esc(tal.name)} (+${tal.amt})<span>${esc(tal.text)}</span><b>${s.talisman.sold ? "Sold" : `${s.talisman.price} gold`}</b></button>` : ""}
      <button class="service" data-act="buyheal" ${run.gold < s.healPrice ? "disabled" : ""}>
        ♥ Warm meal<span>Heal 35% of max HP</span><b>${s.healPrice} gold</b></button>
      <button class="service" data-act="buyremove" ${run.gold < s.removePrice ? "disabled" : ""}>
        ✂ Strike a card<span>Remove one card from your deck</span><b>${s.removePrice} gold</b></button>
    </div>
    <button class="primary" data-act="leaveshop">Leave the shop →</button>
  </main>`;
}

export function renderRest(run) {
  const upgradable = run.deck.filter((d) => !d.up);
  const restBonus = run.talismans.reduce((sum, id) => {
    const t = TALISMAN_POOL[id];
    return sum + (t.key === "restHeal" ? t.amt : 0);
  }, 0);
  return `${hudHtml(run)}<main class="screen rest-screen">
    <h2>☾ A quiet room, a low flame</h2>
    <div class="choice-row">
      <button class="service big" data-act="restheal">♥ Rest<span>Heal 30% of max HP${restBonus ? ` + ${restBonus} Hearth Bookmark` : ""} (${run.hp}/${run.maxHp})</span></button>
      <div class="service big static">✒ Rewrite a card<span>Upgrade one card below, permanently</span></div>
    </div>
    <div class="deck-grid">${upgradable.map((inst) =>
      cardHtml(inst, { act: "upgrade", arg: inst.uid, cls: "small-card" })).join("")}</div>
  </main>`;
}

export function renderRemove(run) {
  return `${hudHtml(run)}<main class="screen rest-screen">
    <h2>✂ Strike one card from the ledger</h2>
    <div class="deck-grid">${run.deck.map((inst) =>
      cardHtml(inst, { act: "removecard", arg: inst.uid, cls: "small-card" })).join("")}</div>
  </main>`;
}

export function renderEvent(run) {
  const ev = run.event;
  return `${hudHtml(run)}<main class="screen event-screen">
    <div class="event-card">
      <div class="event-kicker">? Event · floor ${run.floor} · the ${esc(ev.twistDef.name)} twist</div>
      <h2>${esc(ev.title)}</h2>
      <p>${esc(ev.body)}</p>
      ${ev.resolved ? `<p class="resolved">${esc(ev.resolved)}</p>
        <button class="primary" data-act="leaveevent">Walk on →</button>`
      : `<div class="choice-row">
          <button class="service big" data-act="event" data-arg="a">${esc(ev.twistDef.a)}</button>
          <button class="service big" data-act="event" data-arg="b">${esc(ev.twistDef.b)}</button>
        </div>`}
    </div>
    ${logHtml(run)}
  </main>`;
}

export function renderSummary(run) {
  const s = run.stats;
  const deck = run.deck.map((inst) => `<span class="deck-chip">${esc(cardDef(inst).name)}</span>`).join("");
  return `${hudHtml(run)}<main class="screen summary-screen">
    <h1 class="${run.won ? "won" : "lost"}">${run.won ? "THE LEDGER BALANCES" : "THE LANTERN GOES OUT"}</h1>
    <p class="tagline">${run.won
      ? "Boss ash on your boots, every debt written in fire and paid."
      : `Floor ${run.floor} keeps your name. The road stays dark for the next keeper.`}</p>
    <div class="summary-grid">
      <div><b>${run.floor}</b><span>floor reached</span></div>
      <div><b>${s.fights}</b><span>rooms cleared</span></div>
      <div><b>${s.burned}</b><span>cards burned</span></div>
      <div><b>${s.cardsPlayed}</b><span>cards played</span></div>
      <div><b>${s.emberMade}</b><span>Ember made</span></div>
      <div><b>${run.deck.length}</b><span>cards left</span></div>
      <div><b>${run.talismans.length}</b><span>talismans</span></div>
      <div><b>${run.gold}</b><span>gold unspent</span></div>
    </div>
    ${talismanRow(run)}
    <p class="sub">Final deck</p>
    <div class="deck-chips">${deck}</div>
    <button class="primary" data-act="again">Light a new lantern →</button>
  </main>`;
}

export function render(run, ui) {
  switch (run.screen) {
    case "title": return renderTitle(run);
    case "map": return renderMap(run);
    case "combat": return renderCombat(run, ui);
    case "reward": return renderReward(run);
    case "shop": return renderShop(run);
    case "rest": return renderRest(run);
    case "remove": return renderRemove(run);
    case "event": return renderEvent(run);
    case "summary": return renderSummary(run);
    default: return renderTitle(run);
  }
}
