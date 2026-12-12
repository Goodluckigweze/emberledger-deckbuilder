# EMBERLEDGER — every card you burn lights the next room

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Goodluckigweze/emberledger-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Goodluckigweze/emberledger-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

EMBERLEDGER: every card you burn lights the next room, unspent energy becomes fire. A complete roguelike deckbuilder in the browser: 480 cards (960 forms), 160 talismans, 120 foes, 12 bosses, 96 events, 4 keepers, and a 13 room road that ends with a boss.

The one rule: Energy you do not spend banks as Ember at the end of your turn. Ember makes every attack hit harder, lights more of the map ahead, and can be stoked back into Energy. Any card can be burned for double effect plus Ember, but a burned card leaves your deck for the rest of the run. Every turn is a spend, save, or burn decision.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

No build step and no network: plain static files under game/.

## How to play

Pick one of 4 keepers, each with its own deck, talisman and passive. Click a glowing room on the map to enter it: fights, elites, shops, rests, events, treasure, and the boss on floor 13. In combat you draw 5 cards a turn with 3 Energy. Enemy intents are shown before they act, so plan around the hit. Win rooms to choose 1 of 3 cards, buy talismans and card removal at shops, heal or upgrade at rests, and gamble at events. Die and the lantern goes out; kill the boss and the ledger balances.

Controls: click cards to play them, click an enemy to target it, right click a card (or press B, then click) to burn it, S to stoke 3 Ember into 1 Energy, E to end the turn, number keys 1 to 5 to play from hand, and C (or the Ledger button on the title screen) to open the compendium of all 480 cards, 160 talismans, 120 foes, 12 bosses and 96 events.

Content, all generated from tables in game/src/data.js and used by the engine in game/src/engine.js: 60 card cores in 8 forms (Ember, Ashen, Waxen, Flint, Gilded, Ironbound, Glass, Sootblack) make 480 cards, each with an upgraded form for 960 forms in total. Every form changes how the card plays: Gilded pays gold, Ironbound armours, Glass draws then exhausts, Sootblack hits harder and costs HP. 20 talisman bases in 8 materials make 160 talismans, with hooks for burning, opening Weak and Vulnerable, Ember each turn, resting and elite gold. 20 foe species at 6 depths make 120 foes, plus 12 named bosses, each with its own move set, passive mechanic (wards, regrowth, Ember theft, gold tax, reflect, lantern decay), enrage phase and portrait. 12 event scenes with 8 twists make 96 events. Statuses include Burn, Weak and Vulnerable, alongside Block, Strength, Dexterity, Thorns and lantern damage. Every card form carries its own illustrated art panel (flame, ash, wax, flint, gilded vault, iron shield, glass prism, soot), rarity frames and cost gems; keepers and foes are layered SVG portraits, and a burning card catches fire on screen as it leaves the deck.

---

<sub>Entered on [make.fun](https://make.fun/?ref=goodluck-igweze&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
