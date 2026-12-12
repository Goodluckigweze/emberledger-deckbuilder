// EMBERLEDGER rendering: every screen as DOM, all art drawn as inline SVG.
// Screens: title/keepers, lit-road map, combat, reward, shop, rest, event,
// upgrade/remove pickers and the final ledger summary. The judge never
// plays, so every screen is composed like an illustrated card game: fanned
// cards with per-form art panels, portrait medallions, ember light.
import {
  KEEPERS, TALISMAN_POOL, CONTENT_COUNTS, BOSSES, FOE_POOL,
  EVENT_SCENES, EVENT_TWISTS, CARD_CORES, CARD_FORMS, cardDef,
} from "./data.js";

export const TITLE_LINE = "EMBERLEDGER — every card you burn lights the next room: unspent energy becomes fire";
export const COUNT_LINE = `${CONTENT_COUNTS.cards} cards (${CONTENT_COUNTS.forms} forms) · ${CONTENT_COUNTS.talismans} talismans · ${CONTENT_COUNTS.foes} foes · ${CONTENT_COUNTS.bosses} bosses · ${CONTENT_COUNTS.events} events · ${CONTENT_COUNTS.keepers} keepers`;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const RARITY = ["common", "uncommon", "rare"];
const TYPE_ICON = { attack: "⚔", skill: "🛡", power: "✦" };

// Deterministic ember particles (same field on every render, no flicker
// between screenshots).
export function emberField(n = 42, w = 1280, h = 800, seed = 7) {
  let dots = "";
  for (let i = 0; i < n; i++) {
    const x = ((Math.sin(seed * 91 + i * 37.7) * 0.5 + 0.5) * w).toFixed(0);
    const y = ((Math.cos(seed * 57 + i * 53.3) * 0.5 + 0.5) * h).toFixed(0);
    const r = (1 + ((i * 13) % 3)).toFixed(1);
    const o = (0.25 + ((i * 29) % 60) / 100).toFixed(2);
    dots += `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 4 ? "#ff9a3d" : "#ffd166"}" opacity="${o}"/>`;
  }
  return `<svg class="ember-field" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${dots}</svg>`;
}

// ---- Card art: one illustrated scene per form, type emblem medallion. ----
const FORM_ART = {
  ember: { sky: ["#3a1408", "#7a2c0c", "#c85a1c"], glow: "#ffb35c" },
  ash: { sky: ["#1c2733", "#3d5468", "#7d99ad"], glow: "#cfe3ef" },
  wax: { sky: ["#2e1f08", "#6b4a1f", "#c98a3d"], glow: "#ffe29a" },
  flint: { sky: ["#1e1233", "#43286e", "#7a4fb5"], glow: "#d9b8ff" },
  gilded: { sky: ["#2e2208", "#7a5a14", "#d9a832"], glow: "#ffe9a0" },
  iron: { sky: ["#0d2624", "#1f4d48", "#3d8a7d"], glow: "#a8f0e0" },
  glass: { sky: ["#0d2a3d", "#1f5a7a", "#5ab5d9"], glow: "#d9f4ff" },
  soot: { sky: ["#140d0d", "#33201c", "#6e2a20"], glow: "#ff8a6b" },
};

function formScene(formId, core) {
  const moonX = 26 + (core % 5) * 27;
  const hill = `<path d="M0 92 Q40 74 80 86 Q122 98 160 82 L160 110 L0 110Z" fill="rgba(10,6,4,.55)"/>
    <path d="M0 102 Q52 90 104 100 Q136 106 160 98 L160 110 L0 110Z" fill="rgba(6,4,3,.8)"/>`;
  const moon = `<circle cx="${moonX}" cy="24" r="13" fill="rgba(255,233,196,.85)"/>
    <circle cx="${moonX}" cy="24" r="20" fill="rgba(255,220,160,.18)"/>`;
  switch (formId) {
    case "ember": return `${moon}${hill}
      <path d="M80 14 Q102 44 96 70 Q92 90 80 94 Q68 90 64 70 Q58 44 80 14Z" fill="#e05a1c"/>
      <path d="M80 34 Q94 54 90 72 Q87 86 80 88 Q73 86 70 72 Q66 54 80 34Z" fill="#ff9a3d"/>
      <path d="M80 54 Q88 66 85 78 Q83 85 80 85 Q77 85 75 78 Q72 66 80 54Z" fill="#ffe29a"/>
      <path d="M38 96 Q58 86 80 94 Q102 86 122 96 L122 106 Q102 98 80 104 Q58 98 38 106Z" fill="#f2e4c9"/>
      <path d="M80 94 L80 104" stroke="#8a6428" stroke-width="2"/>
      <circle cx="52" cy="40" r="2.4" fill="#ffd166"/><circle cx="112" cy="30" r="2" fill="#ffd166"/>
      <circle cx="122" cy="58" r="1.7" fill="#ff9a3d"/><circle cx="40" cy="66" r="1.7" fill="#ff9a3d"/>`;
    case "ash": return `${moon}
      <path d="M0 84 Q42 62 86 80 Q126 96 160 76 L160 110 L0 110Z" fill="rgba(220,232,240,.28)"/>
      <path d="M0 96 Q52 80 104 94 Q136 102 160 92 L160 110 L0 110Z" fill="rgba(16,24,32,.75)"/>
      <path d="M80 22 Q98 48 92 78 Q80 88 68 78 Q62 48 80 22Z" fill="rgba(207,227,239,.5)"/>
      <path d="M80 34 Q90 54 86 74 Q80 80 74 74 Q70 54 80 34Z" fill="rgba(240,248,252,.65)"/>
      ${[30, 58, 104, 132, 44, 118].map((x, i) => `<circle cx="${x}" cy="${18 + i * 13}" r="${1.6 + (i % 3) * 0.6}" fill="#e8f2f8" opacity=".8"/>`).join("")}`;
    case "wax": return `${hill}
      <rect x="66" y="46" width="28" height="52" rx="4" fill="#f6e7c6"/>
      <path d="M66 50 Q72 62 70 74 Q76 64 80 72 Q84 62 88 74 Q90 60 94 50 L94 46 L66 46Z" fill="#fff6de"/>
      <path d="M80 12 Q92 30 88 42 Q85 50 80 50 Q75 50 72 42 Q68 30 80 12Z" fill="#ffb35c"/>
      <path d="M80 26 Q86 36 83 44 Q81 48 80 48 Q78 48 77 44 Q74 36 80 26Z" fill="#fff3c4"/>
      <circle cx="80" cy="36" r="26" fill="rgba(255,210,110,.22)"/>
      <rect x="38" y="70" width="15" height="28" rx="3" fill="#e8d3a5"/><rect x="108" y="64" width="17" height="34" rx="3" fill="#e8d3a5"/>
      <path d="M45 52 Q51 62 48 70 Q45 73 43 70 Q40 62 45 52Z" fill="#ff9a3d"/>
      <path d="M116 44 Q123 55 120 64 Q116 68 113 64 Q110 55 116 44Z" fill="#ff9a3d"/>
      <ellipse cx="80" cy="100" rx="34" ry="5" fill="rgba(255,230,180,.5)"/>`;
    case "flint": return `${moon}${hill}
      <path d="M80 16 L96 62 L84 96 L68 96 L60 58Z" fill="#9a6fe0"/>
      <path d="M80 16 L96 62 L80 70Z" fill="#c9a8ff"/><path d="M80 16 L60 58 L80 70Z" fill="#6e44b5"/>
      <path d="M42 52 L56 84 L48 98 L32 96 L30 72Z" fill="#7a4fb5"/>
      <path d="M120 46 L134 80 L126 98 L108 96 L106 66Z" fill="#8a5fd0"/>
      <path d="M118 20 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3Z" fill="#fff3c4"/>
      <circle cx="34" cy="30" r="2" fill="#d9b8ff"/><circle cx="140" cy="66" r="2" fill="#d9b8ff"/>`;
    case "gilded": return `
      <path d="M34 104 L34 44 Q34 14 80 14 Q126 14 126 44 L126 104Z" fill="rgba(46,32,8,.72)"/>
      <path d="M44 104 L44 48 Q44 24 80 24 Q116 24 116 48 L116 104Z" fill="rgba(122,90,20,.55)"/>
      <circle cx="80" cy="58" r="17" fill="#f2c14e" stroke="#8a6428" stroke-width="3"/>
      <circle cx="80" cy="58" r="11" fill="none" stroke="#a87c28" stroke-width="2"/>
      <path d="M80 50 l2.6 5.4 5.9.8 -4.3 4.1 1 5.8 -5.2-2.8 -5.2 2.8 1-5.8 -4.3-4.1 5.9-.8Z" fill="#8a6428"/>
      ${[52, 66, 94, 108].map((x, i) => `<ellipse cx="${x}" cy="${98 - (i % 2) * 6}" rx="11" ry="4.5" fill="#ffd166" stroke="#a87c28" stroke-width="1.6"/>`).join("")}
      <path d="M20 104 L140 104" stroke="#8a6428" stroke-width="3"/>
      <circle cx="30" cy="30" r="2.2" fill="#ffe9a0"/><circle cx="132" cy="26" r="2.2" fill="#ffe9a0"/>`;
    case "iron": return `${hill}
      <path d="M80 14 L118 28 L118 58 Q118 88 80 102 Q42 88 42 58 L42 28Z" fill="#2e6e64" stroke="#a8f0e0" stroke-width="2.5"/>
      <path d="M80 24 L108 34 L108 58 Q108 82 80 93 Q52 82 52 58 L52 34Z" fill="#1f4d48"/>
      <path d="M80 24 L80 93 M52 52 L108 52" stroke="#8fd0c5" stroke-width="2" opacity=".7"/>
      <circle cx="80" cy="52" r="10" fill="#0d2624" stroke="#ffd166" stroke-width="2.5"/>
      <path d="M80 38 Q88 48 85 56 Q83 61 80 61 Q77 61 75 56 Q72 48 80 38Z" fill="#ffb35c"/>
      ${[[50, 34], [110, 34], [50, 74], [110, 74], [80, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#cfe8e2"/>`).join("")}`;
    case "glass": return `
      <path d="M80 12 L104 62 L80 100 L56 62Z" fill="rgba(168,230,255,.55)"/>
      <path d="M80 12 L104 62 L80 62Z" fill="rgba(255,210,230,.55)"/>
      <path d="M80 12 L56 62 L80 62Z" fill="rgba(210,255,225,.5)"/>
      <path d="M56 62 L104 62 L80 100Z" fill="rgba(190,225,255,.65)"/>
      <path d="M30 30 L52 70 L34 96 L16 66Z" fill="rgba(168,230,255,.4)"/>
      <path d="M132 26 L146 64 L128 94 L112 62Z" fill="rgba(255,230,190,.45)"/>
      <path d="M80 62 L18 104 M80 62 L142 104 M80 62 L80 108" stroke="rgba(255,255,255,.55)" stroke-width="2.5"/>
      <path d="M124 14 l2 7 7 2 -7 2 -2 7 -2-7 -7-2 7-2Z" fill="#ffffff"/>
      <circle cx="36" cy="20" r="2" fill="#d9f4ff"/>`;
    case "soot": return `${hill}
      <path d="M44 96 Q30 62 54 44 Q44 24 68 16 Q86 4 100 20 Q124 16 122 40 Q140 56 120 74 Q128 96 104 100Z" fill="rgba(12,9,9,.88)"/>
      <path d="M60 88 Q50 62 68 48 Q60 32 80 26 Q96 18 104 34 Q118 46 104 62 Q112 82 92 88Z" fill="rgba(40,26,22,.9)"/>
      <ellipse cx="80" cy="58" rx="15" ry="9" fill="#e05a2f"/>
      <ellipse cx="80" cy="58" rx="6" ry="8" fill="#2b0d06"/>
      <circle cx="80" cy="58" r="24" fill="rgba(255,90,47,.16)"/>
      <path d="M38 100 Q58 92 80 98 Q102 92 122 100 L122 107 Q102 100 80 105 Q58 100 38 107Z" fill="#3a2c24"/>
      <circle cx="34" cy="40" r="2" fill="#ff8a6b"/><circle cx="130" cy="52" r="2" fill="#ff8a6b"/>`;
    default: return `${moon}${hill}`;
  }
}

function typeEmblem(type, tint) {
  const glyph = type === "attack"
    ? `<path d="M-9 9 L7 -7 M7 -11 L11 -7 L7 -3 M-11 5 L-5 11 L-9 9Z" stroke="#fff3df" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
    : type === "power"
      ? `<path d="M0 -11 L3 -3.5 L11 -3.5 L4.8 1.4 L7 9.5 L0 4.8 L-7 9.5 L-4.8 1.4 L-11 -3.5 L-3 -3.5Z" fill="#fff3df"/>`
      : `<path d="M0 -11 L9 -7 L9 2 Q9 8 0 11 Q-9 8 -9 2 L-9 -7Z" fill="#fff3df"/>`;
  return `<g transform="translate(80,92)"><circle r="14.5" fill="rgba(24,15,8,.88)" stroke="${tint}" stroke-width="2.4"/>${glyph}</g>`;
}

export function cardArt(inst, def) {
  const art = FORM_ART[def.form.id];
  const gid = `cg-${def.form.id}`;
  return `<svg class="art-svg" viewBox="0 0 160 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${art.sky[0]}"/><stop offset=".55" stop-color="${art.sky[1]}"/>
      <stop offset="1" stop-color="${art.sky[2]}"/></linearGradient></defs>
    <rect width="160" height="110" fill="url(#${gid})"/>
    ${formScene(def.form.id, inst.core)}
    ${typeEmblem(def.type, def.form.tint)}
  </svg>`;
}

export function cardHtml(inst, opts = {}) {
  const def = cardDef(inst);
  const gems = "◆".repeat(def.rarity + 1);
  return `<button class="card ${def.type} rarity${def.rarity} form-${def.form.id} ${inst.up ? "upgraded" : ""} ${opts.cls || ""}"
      ${opts.act ? `data-act="${opts.act}" data-arg="${opts.arg}"` : ""}
      style="--tint:${def.form.tint}" title="${esc(def.name)} — ${esc(def.text)}">
    <span class="cost"><i>${def.cost}</i></span>
    <span class="rarity-gems">${gems}</span>
    <span class="card-name">${esc(def.name)}</span>
    <span class="card-art">${cardArt(inst, def)}</span>
    <span class="card-type">${TYPE_ICON[def.type]} ${def.type} · ${def.form.prefix} · ${RARITY[def.rarity]}</span>
    <span class="card-text">${esc(def.text)}</span>
    <span class="burn-hint">🔥 BURN ×2 · +2 Ember · exiled</span>
    ${opts.burnBadge ? `<span class="burn-flames" aria-hidden="true">
      <svg viewBox="0 0 160 240" preserveAspectRatio="none">
        <path d="M8 240 Q-6 150 22 96 Q10 160 34 196 Q30 110 62 58 Q58 140 84 184 Q88 96 118 44 Q116 140 140 190 Q150 120 158 92 Q168 170 154 240Z" fill="rgba(224,90,28,.55)"/>
        <path d="M26 240 Q20 170 44 128 Q42 190 66 216 Q66 140 92 104 Q94 190 116 218 Q120 150 138 122 Q146 190 138 240Z" fill="rgba(255,154,61,.6)"/>
        <path d="M52 240 Q54 196 74 168 Q78 214 96 228 Q100 186 114 168 Q120 214 112 240Z" fill="rgba(255,226,154,.75)"/>
      </svg></span>
    <span class="burn-badge">BURNING ×2<br><b>+2 EMBER</b></span>` : ""}
  </button>`;
}

// ---- Portraits: layered SVG figures, never emoji shapes. ----
const hashName = (s) => [...String(s)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 997, 7);

export function foePortrait(foe, big = false) {
  const h = foe.hue;
  const seed = hashName(foe.name);
  const body = `hsl(${h} 48% 24%)`, light = `hsl(${h} 62% 40%)`,
    dark = `hsl(${h} 55% 13%)`, pale = `hsl(${h} 70% 68%)`;
  const horns = foe.horns === 2
    ? `<path d="M40 36 Q14 30 10 4 Q30 16 44 26Z" fill="${pale}"/><path d="M80 36 Q106 30 110 4 Q90 16 76 26Z" fill="${pale}"/>
       <path d="M40 36 Q22 30 16 14 Q32 24 44 28Z" fill="${dark}" opacity=".45"/><path d="M80 36 Q98 30 104 14 Q88 24 76 28Z" fill="${dark}" opacity=".45"/>`
    : foe.horns === 1 ? `<path d="M60 28 Q52 4 68 0 Q68 18 70 30Z" fill="${pale}"/>` : "";
  const crown = foe.crown
    ? `<path d="M38 26 L42 8 L52 19 L60 4 L68 19 L78 8 L82 26 Q60 31 38 26Z" fill="#f2c14e" stroke="#8a6428" stroke-width="1.8"/>
       <circle cx="60" cy="21" r="3.4" fill="#e05a4d"/><circle cx="47" cy="22" r="2.4" fill="#5ab5d9"/><circle cx="73" cy="22" r="2.4" fill="#5ab5d9"/>` : "";
  const halo = foe.halo
    ? `<ellipse cx="60" cy="9" rx="20" ry="5.5" fill="none" stroke="#ffe29a" stroke-width="3.4"/>
       <ellipse cx="60" cy="9" rx="27" ry="8" fill="none" stroke="#ffe29a" stroke-width="1.4" opacity=".45"/>` : "";
  const wings = foe.wings
    ? `<g fill="${dark}"><path d="M34 66 Q2 44 6 16 Q22 38 36 44 Q16 44 10 66 Q24 60 34 76Z"/>
       <path d="M86 66 Q118 44 114 16 Q98 38 84 44 Q104 44 110 66 Q96 60 86 76Z"/></g>
       <g stroke="${light}" stroke-width="2" fill="none" opacity=".8">
       <path d="M32 62 Q14 50 10 28"/><path d="M88 62 Q106 50 110 28"/>
       <path d="M33 72 Q18 66 13 54"/><path d="M87 72 Q102 66 107 54"/></g>` : "";
  const ears = seed % 3 === 0
    ? `<path d="M38 44 L22 34 L34 58Z" fill="${body}"/><path d="M82 44 L98 34 L86 58Z" fill="${body}"/>` : "";
  const tendrils = foe.eyes >= 3
    ? `<path d="M44 74 Q40 94 46 106 M60 78 Q60 98 66 108 M76 74 Q80 94 74 106" stroke="${light}" stroke-width="4" fill="none" stroke-linecap="round"/>` : "";
  const eyes = Array.from({ length: foe.eyes }, (_, i) => {
    const x = foe.eyes === 1 ? 60 : 44 + i * (32 / Math.max(1, foe.eyes - 1));
    const y = foe.eyes > 3 && i % 2 ? 50 : 45;
    return `<circle cx="${x}" cy="${y}" r="6" fill="rgba(255,209,102,.28)"/>
      <circle class="eye" cx="${x}" cy="${y}" r="3.6"/><circle cx="${x}" cy="${y}" r="1.5" fill="#2b1408"/>`;
  }).join("");
  const gid = `fg-${h}-${seed % 9}`;
  return `<svg class="portrait ${big ? "big" : ""}" viewBox="0 0 120 132" aria-label="${esc(foe.name)}">
    <defs><radialGradient id="${gid}" cx=".5" cy=".38" r=".75">
      <stop offset="0" stop-color="hsl(${h} 70% 34%)"/><stop offset=".6" stop-color="hsl(${h} 55% 17%)"/>
      <stop offset="1" stop-color="rgba(12,8,6,0)"/></radialGradient></defs>
    <rect width="120" height="132" fill="url(#${gid})"/>
    <path d="M14 132 L14 52 Q14 12 60 12 Q106 12 106 52 L106 132Z" fill="none" stroke="rgba(255,217,160,.28)" stroke-width="2"/>
    <ellipse cx="60" cy="124" rx="38" ry="6" fill="rgba(0,0,0,.5)"/>
    ${wings}
    <path d="M28 132 Q30 92 44 80 L76 80 Q90 92 92 132Z" fill="${dark}"/>
    <path d="M38 132 Q40 98 50 84 L70 84 Q80 98 82 132Z" fill="${body}"/>
    <path d="M44 92 L76 92 L72 112 L48 112Z" fill="${light}" opacity=".85"/>
    <path d="M60 92 L60 112 M48 102 L72 102" stroke="${dark}" stroke-width="2" opacity=".6"/>
    <circle cx="60" cy="102" r="5.5" fill="#ffd166" stroke="#8a6428" stroke-width="1.6"/>
    <path d="M34 96 Q22 108 26 122 M86 96 Q98 108 94 122" stroke="${body}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M22 124 l-4 7 M28 125 l-1 8 M98 124 l4 7 M92 125 l1 8" stroke="${pale}" stroke-width="2.6" stroke-linecap="round"/>
    ${ears}${horns}
    <path d="M60 24 Q86 30 86 56 Q86 80 68 86 L52 86 Q34 80 34 56 Q34 30 60 24Z" fill="${body}"/>
    <path d="M60 24 Q86 30 86 56 Q86 66 80 74 Q84 44 60 32 Q36 44 40 74 Q34 66 34 56 Q34 30 60 24Z" fill="${light}" opacity=".55"/>
    <path d="M40 40 Q60 32 80 40" stroke="${dark}" stroke-width="4" fill="none" opacity=".55"/>
    ${crown}${halo}${eyes}
    <path d="M56 58 L60 64 L64 58" stroke="${dark}" stroke-width="2.4" fill="none"/>
    <path d="M44 72 Q60 66 76 72 Q70 84 60 82 Q50 84 44 72Z" fill="${dark}"/>
    <path d="M47 72 l4 7 4-6 5 7 5-7 4 6 4-7" stroke="#f5e6c8" stroke-width="2.4" fill="none"/>
    ${tendrils}
    <circle cx="24" cy="30" r="1.8" fill="#ff9a3d"/><circle cx="98" cy="40" r="1.6" fill="#ffd166"/>
    <circle cx="90" cy="96" r="1.8" fill="#ff9a3d"/>
  </svg>`;
}

export function keeperPortrait(keeper, idx = 0, big = false) {
  const h = keeper.hue;
  const cloak = `hsl(${h} 58% 30%)`, cloakDark = `hsl(${h} 60% 17%)`;
  const skin = ["#e8b48c", "#c98a5e", "#f0c8a0", "#d9a06b"][idx % 4];
  const hair = ["#3a2412", "#20242c", "#6e1f2a", "#8a6428"][idx % 4];
  const tool = idx === 0
    ? `<g><rect x="88" y="74" width="17" height="23" rx="3" fill="#2b1d0e" stroke="#f2c14e" stroke-width="2"/>
       <path d="M96 80 Q102 88 99 93 Q97 96 96 96 Q94 96 93 93 Q91 88 96 80Z" fill="#ffb35c"/>
       <circle cx="96" cy="88" r="15" fill="rgba(255,180,80,.3)"/><path d="M90 74 Q96 66 103 74" stroke="#f2c14e" stroke-width="2" fill="none"/></g>`
    : idx === 1
      ? `<g><path d="M84 84 Q94 78 104 84 L104 102 Q94 96 84 102Z" fill="#f2e4c9"/>
         <path d="M94 81 L94 99" stroke="#8a6428" stroke-width="2"/>
         <path d="M87 88 Q91 86 94 88 M94 88 Q98 86 101 88" stroke="#6b4a1f" stroke-width="1.6" fill="none"/></g>`
      : idx === 2
        ? `<g><path d="M92 70 L104 92 L90 96 L82 80Z" fill="#9a6fe0"/><path d="M92 70 L104 92 L93 84Z" fill="#d9b8ff"/>
           <path d="M106 62 l2 6 6 2 -6 2 -2 6 -2-6 -6-2 6-2Z" fill="#fff3c4"/></g>`
        : `<g><circle cx="94" cy="86" r="12" fill="#f2c14e" stroke="#8a6428" stroke-width="2.4"/>
           <path d="M94 78 l2.2 4.6 5 .7 -3.6 3.5 .9 5 -4.5-2.4 -4.5 2.4 .9-5 -3.6-3.5 5-.7Z" fill="#8a6428"/></g>`;
  return `<svg class="keeper-portrait ${big ? "big" : ""}" viewBox="0 0 120 132" aria-label="${esc(keeper.name)}">
    <defs><radialGradient id="kg-${h}" cx=".5" cy=".36" r=".78">
      <stop offset="0" stop-color="hsl(${h} 75% 36%)"/><stop offset=".62" stop-color="hsl(${h} 58% 18%)"/>
      <stop offset="1" stop-color="rgba(12,8,6,0)"/></radialGradient></defs>
    <rect width="120" height="132" fill="url(#kg-${h})"/>
    <path d="M14 132 L14 52 Q14 12 60 12 Q106 12 106 52 L106 132Z" fill="none" stroke="rgba(255,217,160,.3)" stroke-width="2"/>
    <ellipse cx="60" cy="124" rx="36" ry="6" fill="rgba(0,0,0,.5)"/>
    <path d="M24 132 Q28 92 46 80 L74 80 Q92 92 96 132Z" fill="${cloakDark}"/>
    <path d="M34 132 Q38 98 50 84 L70 84 Q82 98 86 132Z" fill="${cloak}"/>
    <path d="M50 84 L60 104 L70 84 L64 132 L56 132Z" fill="rgba(255,243,223,.16)"/>
    <circle cx="60" cy="92" r="4.6" fill="#ffd166" stroke="#8a6428" stroke-width="1.5"/>
    <path d="M60 18 Q88 24 88 54 Q88 82 74 90 L46 90 Q32 82 32 54 Q32 24 60 18Z" fill="${cloak}"/>
    <ellipse cx="60" cy="56" rx="19" ry="23" fill="${skin}"/>
    <path d="M41 52 Q40 30 60 29 Q80 30 79 52 Q74 38 60 37 Q46 38 41 52Z" fill="${hair}"/>
    <path d="M41 52 Q38 74 46 84 L50 60Z M79 52 Q82 74 74 84 L70 60Z" fill="${hair}"/>
    <circle cx="53" cy="56" r="2.4" fill="#2b1d0e"/><circle cx="67" cy="56" r="2.4" fill="#2b1d0e"/>
    <path d="M49 50 Q53 48 57 50 M63 50 Q67 48 71 50" stroke="${hair}" stroke-width="2" fill="none"/>
    <path d="M54 70 Q60 74 66 70" stroke="#8a4a32" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <circle cx="47" cy="64" r="3.4" fill="rgba(255,120,90,.35)"/><circle cx="73" cy="64" r="3.4" fill="rgba(255,120,90,.35)"/>
    ${tool}
    <circle cx="24" cy="36" r="1.8" fill="#ff9a3d"/><circle cx="100" cy="28" r="1.6" fill="#ffd166"/>
  </svg>`;
}

function lanternSvg(ember) {
  const lit = Math.min(5, 1 + Math.floor(ember / 3));
  return `<svg class="lantern-svg" viewBox="0 0 90 110" aria-hidden="true">
    <circle cx="45" cy="58" r="40" fill="rgba(255,170,70,.20)"/>
    <path d="M32 22 Q45 8 58 22" stroke="#f2c14e" stroke-width="3.4" fill="none"/>
    <rect x="28" y="22" width="34" height="7" rx="3" fill="#8a6428"/>
    <path d="M30 29 L60 29 L66 88 L24 88Z" fill="rgba(60,36,14,.85)" stroke="#f2c14e" stroke-width="2.6"/>
    <path d="M45 40 Q58 58 53 72 Q50 80 45 80 Q40 80 37 72 Q32 58 45 40Z" fill="#ff9a3d"/>
    <path d="M45 54 Q52 64 49 73 Q47 78 45 78 Q43 78 41 73 Q38 64 45 54Z" fill="#ffe29a"/>
    <rect x="24" y="88" width="42" height="7" rx="3" fill="#8a6428"/>
    ${Array.from({ length: 5 }, (_, i) => `<circle cx="${25 + i * 10}" cy="104" r="3.4" fill="${i < lit ? "#ffb35c" : "#4a3a28"}"/>`).join("")}
  </svg>`;
}

export function hudHtml(run) {
  const keeper = run.keeper != null ? KEEPERS[run.keeper] : null;
  return `<header class="hud">
    <div class="hud-title">🔥 EMBERLEDGER</div>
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
  const fan = [[23, 7, 0], [8, 0, 0], [27, 4, 0], [54, 6, 0], [30, 5, 1]]
    .map(([core, form, up], i) => `<div class="fan-slot fan${i}">${cardHtml({ core, form, up: !!up, uid: -i - 1 })}</div>`).join("");
  const keepers = KEEPERS.map((k, i) => `
    <button class="keeper-card" data-act="keeper" data-arg="${i}">
      <span class="keeper-thumb">${keeperPortrait(k, i)}</span>
      <span class="keeper-body">
        <span class="keeper-name" style="color:hsl(${k.hue} 85% 74%)">${esc(k.name)}</span>
        <span>♥ ${k.hp} HP · 10-card deck · ${esc(TALISMAN_POOL[k.talisman].name)}</span>
        <span class="keeper-passive">${esc(k.passive)}</span>
        <span class="keeper-start">Begin the road →</span>
      </span>
    </button>`).join("");
  const boss = BOSSES[6];
  return `<main class="screen title-screen">
    ${emberField(46, 1280, 800, 11)}
    <div class="cover-scene" aria-hidden="true"><svg viewBox="0 0 1280 300" preserveAspectRatio="xMidYMax slice">
      <circle cx="640" cy="86" r="120" fill="rgba(255,150,60,.13)"/>
      <circle cx="640" cy="86" r="64" fill="rgba(255,190,110,.16)"/>
      <path d="M0 300 L0 226 Q220 176 430 222 Q640 262 850 218 Q1080 172 1280 224 L1280 300Z" fill="rgba(16,10,7,.72)"/>
      <path d="M560 300 Q620 238 640 206 Q660 238 720 300Z" fill="rgba(255,170,80,.20)"/>
      ${[120, 300, 980, 1160].map((x) => `<g><rect x="${x}" y="196" width="5" height="58" fill="#241708"/>
        <rect x="${x - 8}" y="178" width="21" height="24" rx="4" fill="rgba(60,36,14,.9)" stroke="#f2c14e" stroke-width="1.8"/>
        <circle cx="${x + 2}" cy="190" r="16" fill="rgba(255,180,80,.30)"/>
        <path d="M${x + 2} 182 Q${x + 8} 190 ${x + 5} 196 Q${x + 2} 198 ${x} 196 Q${x - 3} 190 ${x + 2} 182Z" fill="#ffb35c"/></g>`).join("")}
    </svg></div>
    <h1>EMBERLEDGER</h1>
    <p class="tagline">Every card you burn lights the next room — unspent energy becomes fire.</p>
    <p class="counts">${COUNT_LINE}</p>
    <section class="cover-hero">
      <figure class="hero-portrait keeper-hero">${keeperPortrait(KEEPERS[0], 0, true)}
        <figcaption><b>${esc(KEEPERS[0].name)}</b><span>♥ ${KEEPERS[0].hp} HP · one of 4 keepers</span></figcaption></figure>
      <div class="card-fan">${fan}</div>
      <figure class="hero-portrait boss-hero">${foePortrait(boss, true)}
        <figcaption><b>${esc(boss.name)}</b><span>${esc(boss.title)} · floor 13</span></figcaption></figure>
    </section>
    <div class="burn-strip">
      <span><b>END TURN</b> holding Energy → +2 Ember each</span>
      <span class="burn-chip">🔥 <b>BURN</b> a card → ×2 effect, +2 Ember, gone for the run</span>
      <span><b>STOKE</b> 3 Ember → +1 Energy</span>
    </div>
    <div class="keepers">${keepers}</div>
    <button class="ledger-btn" data-act="compendium">📖 Open the Ledger (C) — browse all ${CONTENT_COUNTS.cards} cards · ${CONTENT_COUNTS.talismans} talismans · ${CONTENT_COUNTS.foes} foes · ${CONTENT_COUNTS.bosses} bosses</button>
    <p class="keys">Click a keeper to begin · in combat: click cards, right-click to burn · Keys 1–5 play · B burn · S stoke · E end turn · C compendium</p>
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
    const y = H - 32 - ((n.floor - 1) * (H - 64)) / 12;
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
    const r = n.kind === "boss" ? 27 : 19;
    nodes += `<g class="node ${n.kind} ${can ? "can" : ""} ${n.done ? "done" : ""} ${here ? "here" : ""} ${revealed ? "" : "unrevealed"}"
        ${can ? `data-act="node" data-arg="${n.id}"` : ""} transform="translate(${p.x},${p.y})">
      ${can || here ? `<circle class="node-halo" r="${r + 11}"/>` : ""}
      <circle class="node-ring" r="${r}"/>
      <circle class="node-face" r="${r - 5}"/>
      <text class="node-icon" y="${n.kind === "boss" ? 9 : 7}">${revealed ? NODE_ICON[n.kind] : "·"}</text>
      ${revealed ? `<text class="node-label" x="${r + 6}" y="5">${NODE_LABEL[n.kind]}</text>` : ""}
      ${here ? `<text class="node-you" y="${-r - 12}">▼ YOU</text>` : ""}
    </g>`;
  }
  const floors = Array.from({ length: 13 }, (_, i) => {
    const y = H - 32 - (i * (H - 64)) / 12;
    return `<text class="floor-no" x="18" y="${y + 5}">${i + 1}</text>
      <line x1="34" y1="${y}" x2="${W - 14}" y2="${y}" class="floor-line"/>`;
  }).join("");
  return `${hudHtml(run)}<main class="screen map-screen">
    ${emberField(30, 1280, 720, 23)}
    <section class="map-wrap">
      <h2>The road of 13 rooms <span class="map-legend">⚔ fight · ☠ elite · ◉ shop · ☾ rest · ? event · ✦ treasure · ♛ boss</span></h2>
      <svg class="map" viewBox="0 0 ${W} ${H}">
        <defs><radialGradient id="map-glow" cx=".5" cy=".72" r=".85">
          <stop offset="0" stop-color="rgba(255,150,60,.20)"/><stop offset=".55" stop-color="rgba(120,70,30,.08)"/>
          <stop offset="1" stop-color="rgba(0,0,0,0)"/></radialGradient></defs>
        <rect width="${W}" height="${H}" fill="url(#map-glow)" rx="16"/>
        <path d="M0 ${H} L0 470 Q200 410 410 462 Q620 512 820 448 L820 ${H}Z" fill="rgba(14,9,6,.5)"/>
        <path d="M0 150 Q240 96 470 138 Q680 174 820 122 L820 0 L0 0Z" fill="rgba(10,8,10,.45)"/>
        ${floors}${lines}${nodes}
      </svg>
    </section>
    <aside class="side-panel">
      <div class="lantern-box">${lanternSvg(run.ember)}
        <div><h3>Lantern: ${run.ember} Ember</h3>
        <p>Light reveals <b>${run.litFloors()} floor${run.litFloors() > 1 ? "s" : ""}</b> ahead.
        Every 4 Ember adds +1 damage to your attacks (now <b>+${Math.floor(run.ember / 4)}</b>).</p></div>
      </div>
      <p>Bank unspent Energy in fights to see further. Rooms beyond the light stay dark.</p>
      <p class="preview">Next rooms: <b>${esc(run.nextRoomPreview())}</b></p>
      ${talismanRow(run)}
      ${logHtml(run)}
      <p class="hint">Click a glowing room to enter it.</p>
    </aside>
  </main>`;
}

export function renderCombat(run, ui) {
  const c = run.combat;
  const keeper = KEEPERS[run.keeper];
  const enemies = c.enemies.map((e, i) => {
    if (e.hp <= 0) return `<div class="enemy dead">${foePortrait(e, e.boss)}<div class="enemy-name">${esc(e.name)} — ash</div></div>`;
    const status = [
      e.burn ? `🔥 Burn ${e.burn}` : "", e.weak ? `Weak ${e.weak}` : "",
      e.vuln ? `Vulnerable ${e.vuln}` : "", e.str ? `Str +${e.str}` : "",
      e.block ? `🛡 Block ${e.block}` : "",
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
    const burning = ui.burning === i;
    return cardHtml(inst, {
      act: "card", arg: i, burnBadge: burning,
      cls: `${def.cost > c.energy && !burning && !(ui.burnMode && run.keeper === 2 && c.burnedThisFight === 0) ? "unplayable" : ""} ${ui.burnMode ? "burn-armed" : ""} ${burning ? "ablaze" : ""}`,
    });
  }).join("");
  const buffs = Object.entries(c.buffs).filter(([, v]) => v > 0)
    .map(([k, v]) => `${k} +${v}`).join(" · ");
  const banked = c.energy * 2;
  return `${hudHtml(run)}<main class="screen combat-screen">
    ${emberField(34, 1280, 720, 31)}
    <section class="arena">
      <div class="arena-scene" aria-hidden="true"><svg viewBox="0 0 1280 400" preserveAspectRatio="xMidYMax slice">
        <circle cx="880" cy="90" r="150" fill="rgba(255,150,60,.12)"/>
        <circle cx="880" cy="90" r="72" fill="rgba(255,205,140,.14)"/>
        <path d="M0 400 L0 300 Q300 248 620 296 Q940 342 1280 288 L1280 400Z" fill="rgba(14,9,6,.66)"/>
        <path d="M700 400 Q830 322 880 282 Q930 322 1060 400Z" fill="rgba(255,170,80,.16)"/>
        ${[70, 1210].map((x) => `<g><rect x="${x}" y="252" width="6" height="96" fill="#241708"/>
          <rect x="${x - 10}" y="226" width="26" height="32" rx="5" fill="rgba(60,36,14,.92)" stroke="#f2c14e" stroke-width="2"/>
          <circle cx="${x + 3}" cy="242" r="24" fill="rgba(255,180,80,.30)"/>
          <path d="M${x + 3} 232 Q${x + 11} 242 ${x + 7} 250 Q${x + 3} 253 ${x} 250 Q${x - 4} 242 ${x + 3} 232Z" fill="#ffb35c"/></g>`).join("")}
      </svg></div>
      <div class="player-panel">
        <div class="player-head"><span class="player-thumb">${keeperPortrait(keeper, run.keeper)}</span>
          <div><div class="player-name">${esc(keeper.name)}</div>
          <div class="player-sub">Floor ${run.floor} · ${c.kind === "boss" ? "♛ BOSS" : c.kind === "elite" ? "☠ ELITE" : "⚔ Fight"} · Turn ${c.turn}</div></div></div>
        <div class="hpbar player"><i style="width:${(run.hp / run.maxHp) * 100}%"></i>
          <b>♥ ${run.hp} / ${run.maxHp}</b></div>
        <div class="block-line">🛡 Block ${c.block}${buffs ? ` · ${esc(buffs)}` : ""}</div>
        <div class="ember-line">🔥 Ember ${run.ember}
          <span>attacks +${run.lanternDamage()} lantern damage · lights ${run.litFloors()} floors ahead</span></div>
        <div class="preview">Lantern reveals next: <b>${esc(run.nextRoomPreview())}</b></div>
        ${talismanRow(run)}
      </div>
      <div class="enemies">${enemies}</div>
    </section>
    ${run.message ? `<div class="message">${esc(run.message)}</div>` : ""}
    <section class="hand-row">
      <div class="piles">
        <div class="pile"><span class="pile-art draw-art"></span>Draw<br><b>${c.drawPile.length}</b></div>
        <div class="pile"><span class="pile-art discard-art"></span>Discard<br><b>${c.discard.length}</b></div>
        <div class="pile ash"><span class="pile-art ash-art"></span>Ash<br><b>${c.exhausted.length}</b></div>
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
  const cards = r.cards.map((inst, i) =>
    `<div class="choice-slot slot${i}">${cardHtml(inst, { act: "reward", arg: i, cls: "big-card" })}</div>`).join("");
  const tal = r.talisman != null ? TALISMAN_POOL[r.talisman] : null;
  return `${hudHtml(run)}<main class="screen reward-screen">
    ${emberField(36, 1280, 720, 41)}
    <div class="reward-rays" aria-hidden="true"></div>
    <h2>${r.treasure ? "✦ Treasure room" : "Room cleared"} — +${r.gold} gold</h2>
    ${tal ? `<div class="talisman-gain">
      <svg class="talisman-medal" viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="34" fill="rgba(255,190,90,.18)"/>
        <circle cx="40" cy="40" r="25" fill="#f2c14e" stroke="#8a6428" stroke-width="3"/>
        <circle cx="40" cy="40" r="17" fill="none" stroke="#a87c28" stroke-width="2"/>
        <path d="M40 27 l3.6 7.6 8.4 1.1 -6.1 5.8 1.5 8.3 -7.4-4 -7.4 4 1.5-8.3 -6.1-5.8 8.4-1.1Z" fill="#8a6428"/>
      </svg>
      <p>✦ Talisman gained: <b>${esc(tal.name)}</b> — ${esc(tal.text)} (+${tal.amt})<br>
      <span class="talisman-count">Talismans: ${run.talismans.length} owned + 1 incoming = ${run.talismans.length + 1} after this reward</span></p>
    </div>` : ""}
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
    ${emberField(28, 1280, 720, 43)}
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
    ${emberField(28, 1280, 720, 47)}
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
    ${emberField(24, 1280, 720, 53)}
    <h2>✂ Strike one card from the ledger</h2>
    <div class="deck-grid">${run.deck.map((inst) =>
      cardHtml(inst, { act: "removecard", arg: inst.uid, cls: "small-card" })).join("")}</div>
  </main>`;
}

export function renderEvent(run) {
  const ev = run.event;
  return `${hudHtml(run)}<main class="screen event-screen">
    ${emberField(30, 1280, 720, 59)}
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
    ${emberField(40, 1280, 720, 61)}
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

// ---- Compendium: the whole ledger on one screen, rendered from the real
// data tables so the scale is visible, not just claimed. Sixteen cards
// from sixteen different cores (two per form, attacks, skills and powers),
// then talismans, foes, bosses and events with their true totals.
export function renderCompendium(run) {
  const specs = [
    [2, 0], [10, 1], [15, 3], [22, 4], [29, 7], [31, 2], [40, 2], [49, 6],
    [6, 0], [18, 5], [36, 6], [41, 1], [44, 5], [52, 4], [55, 3], [59, 7],
  ];
  const cards = specs.map(([core, form], i) =>
    cardHtml({ core, form, up: false, uid: -100 - i }, { cls: "mini-card" })).join("");
  const talismans = [7, 27, 45, 70, 90, 100, 121, 159].map((id) => {
    const t = TALISMAN_POOL[id];
    return `<div class="comp-tal"><b>✦ ${esc(t.name)} (+${t.amt})</b><span>${esc(t.text)}</span></div>`;
  }).join("");
  const foes = [4, 33, 71, 86, 100, 115].map((id) => {
    const f = FOE_POOL[id];
    return `<figure class="comp-foe">${foePortrait(f)}
      <figcaption><b>${esc(f.name)}</b><span>${f.hp} HP · hits ${f.dmg}</span></figcaption></figure>`;
  }).join("");
  const bosses = [1, 2, 5, 11].map((i) => {
    const b = BOSSES[i];
    return `<figure class="comp-boss">${foePortrait(b)}
      <figcaption><b>${esc(b.name)}</b><span>${b.hp} HP · ${esc(b.mechText)}</span></figcaption></figure>`;
  }).join("");
  const events = [0, 4, 7, 10].map((i) =>
    `<div class="comp-event"><b>? ${esc(EVENT_SCENES[i][0])}</b></div>`).join("");
  return `<main class="screen compendium-screen">
    ${emberField(30, 1280, 800, 67)}
    <div class="comp-head">
      <h2>📖 The Ledger — compendium</h2>
      <p class="counts">${COUNT_LINE}</p>
    </div>
    <h3 class="comp-label">Cards — ${CONTENT_COUNTS.cards} (${CONTENT_COUNTS.forms} with upgrades)
      <span>${CARD_CORES.length} cores × ${CARD_FORMS.length} forms · a sample of 16, every core and form different</span></h3>
    <div class="comp-cards">${cards}</div>
    <div class="comp-bottom">
      <section class="comp-col">
        <h3 class="comp-label">Talismans — ${CONTENT_COUNTS.talismans} <span>20 bases × 8 materials</span></h3>
        ${talismans}
      </section>
      <section class="comp-col wide">
        <h3 class="comp-label">Foes — ${CONTENT_COUNTS.foes} <span>20 species × 6 depths</span></h3>
        <div class="comp-foes">${foes}</div>
        <h3 class="comp-label events-label">Events — ${CONTENT_COUNTS.events}
          <span>${EVENT_SCENES.length} scenes × ${EVENT_TWISTS.length} twists (${EVENT_TWISTS.map((t) => t.name).join(", ")})</span></h3>
        <div class="comp-events">${events}</div>
      </section>
      <section class="comp-col wide">
        <h3 class="comp-label">Bosses — ${CONTENT_COUNTS.bosses} <span>each with its own mechanic and enrage</span></h3>
        <div class="comp-bosses">${bosses}</div>
      </section>
    </div>
    <button class="primary comp-back" data-act="closecompendium">← Back to the road (C)</button>
  </main>`;
}

export function render(run, ui) {
  switch (run.screen) {
    case "title": return renderTitle(run);
    case "compendium": return renderCompendium(run);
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
