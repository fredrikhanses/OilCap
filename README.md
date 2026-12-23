# Oil Cap

A pipe game for phones and tablets, in portrait and landscape, in English and Swedish.

**Play it: https://fredrikhanses.github.io/OilCap/**

Lay the pipes in the order you get them and lead the oil from the derrick to the tank before it runs out of pipe.

- **Caps**: up to three per level, for filling the tank, filling enough pipes and passing the gold barrels. Caps raise your rank and open new fields.
- **Barrels**: your score, and the currency for tool upgrades. Swapping a laid pipe takes 2.5 seconds; the Pipe swap upgrade cuts that to 0.8. Bonuses for gold barrels, crossing your own line and using no hints.
- **Hints**: Nudge, Route and Blueprint. Earn them every third level, for three wins in a row, in daily deliveries and after two failed tries.
- **Levels**: 60 in five fields (rocks, ice, twin wells, sinkholes) and 12 master levels.

Change language with the settings button on the map or in a level. Progress is saved in the browser.

## Run it locally

No build step. Serve the folder and open it in a browser:

```
python -m http.server 8000
```

`tests/index.html` checks that all three caps can be earned on every level, and that both languages have the same texts. Add `?from=1&to=36` to test some of the levels.

## Code

| File | What it does |
| --- | --- |
| `js/engine.js` | Pipe rules, oil tracing, route solver, dealing |
| `js/levels.js` | Fields and level boards |
| `js/store.js` | Saved progress, ranks, bonuses, upgrades |
| `js/play.js` | A level in play |
| `js/screens.js` | Map, career and bonuses |
| `js/i18n.js` | English and Swedish text |
| `js/art.js` | Drawings |

Fonts: Bungee and Rubik, under the SIL Open Font License (`fonts/OFL.txt`).
