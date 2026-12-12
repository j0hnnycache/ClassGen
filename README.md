# ClassGen

ClassGen rolls classes and killstreaks for the original Modern Warfare 2 (2009) multiplayer. Lock the slots you want to keep and reroll the rest. Bling fairness fills the available attachment slots on Bling Pro rolls, and killstreaks roll separately with three different kill requirements. You can run the hosted version at [https://amburn.org/mw2gen/](https://amburn.org/mw2gen/).

## Run it

Open `index.html` in a browser, or run `python3 -m http.server 3000` from this folder and visit `http://localhost:3000`. To host it on your own site, put `index.html`, `styles.css`, `loadout.js`, `app.js`, and the entire `assets/` folder in the same directory on your web host. The generator runs entirely in the browser.

The loadout library lists attachment compatibility and base kill requirements. Game artwork credits are in [assets/sources.json](assets/sources.json).
