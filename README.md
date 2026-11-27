# Ralph Lauren — Inventory Atelier (Independent Concept)

Independent, local-only hypothetical Ralph Lauren inventory concept by Rishabh Jain. All data is synthetic. Not affiliated with or endorsed by Ralph Lauren. The original cable-knit bear is an illustrative concept mascot, not an official brand asset.

## Important links

- [Open the live interactive demo](https://rj151207.github.io/inventory-atelier/)
- [View the source repository](https://github.com/rj151207/inventory-atelier)
- [Open the numerical model checks](https://rj151207.github.io/inventory-atelier/tests/)

## Explore the demo

A hypothetical retail stockroom with an animated Asia Pacific distribution network, isometric inventory visualisation, demand and delivery scenarios, SKU-level analysis, and a controlled comparison of replenishment policies.

**Independent demonstration only.** All data is synthetic. Ralph Lauren does not sponsor, endorse or operate this project. The bear is an original concept illustration, not an official brand asset.

Built with HTML, CSS, JavaScript modules and SVG; the optional local server uses Python's standard library. The EOQ calculation is adapted from Stockpyl with its MIT notice retained.

## Run locally

Double-click **Start_Atelier.command**. Keep its Terminal window open and visit **http://127.0.0.1:8787**.

Or run in this folder:

```sh
/usr/bin/python3 serve.py --open
```

If the port is busy, use `python3 serve.py --port 8788 --open`.

**No-install fallback:** double-click `Atelier_Inventory_Studio.html`. This standalone file embeds all simulation code and styling. No internet, Node, npm, packages, account or API key is needed. It may also be opened from the local server.

## A 90-second presentation

1. Open **Live network**. Pause replay at day 30. Explain that 12 products flow to 6 retail locations; network routes are illustrative.
2. Click **Winter disruption**. Switch **Weekly review / Adaptive EOQ** and point out that stock and service come from the simulation. Try **Stock floor** for an isometric view of all 72 stock positions; column height follows stock, capped at 117 units.
3. Select a store to reveal product-level inventory. Explain how aggregate stock can hide a missing product.
4. Open **Inventory lens**. Show segmentation, search a product and inspect its policy calculations.
5. Open **Decision lab**. Compare service, average capital and modelled economic impact. Explain why more stock can protect service while tying up capital.
6. Mention the open-source foundation accurately: “I adapted Stockpyl’s EOQ calculation into a browser-based simulator and built the interactive interface around it.”

The **A guided look** button guides this story. Space toggles replay outside controls; Escape closes a dialog. Reduced-motion preferences disable autoplay and moving cargo dots. CSV export saves the current synthetic inventory snapshot.

## Model

Two policies share seeded initial stock and realised requested demand. Campaign: days 12–31. Supply disruption: orders dispatched days 18–37. The adaptive planner sees up to seven observed days of requested demand and responds to supply changes after three days. Standard lead time: 5 days. Horizon: 60 days. Each SKU-store order costs HK$38; pack size: 6; annual carrying rate: 24%.

Weekly review uses a fixed expected demand, a seven-day review cycle and a 90% safety-stock target. Adaptive EOQ reviews daily and orders up to reorder point + EOQ. The service slider controls a normal-approximation safety-stock target; it is not a guaranteed realised unit fill rate.

Economic impact = carrying cost + ordering cost + lost gross margin. It excludes purchasing and terminal inventory costs, markdowns, transport capacity, DC stock, supplier capacity, transfers and tax. The model assumes all requested demand is observable, including lost sales. The full model dialog explains boundaries. No model policy is claimed globally optimal.

## Open-source attribution

`vendor/stockpyl-eoq.mjs` is a JavaScript adaptation of `economic_order_quantity` from [Stockpyl](https://github.com/LarrySnyder/stockpyl), Copyright (c) 2025 Lawrence V. Snyder, MIT. Its source calculation is [documented here](https://stockpyl.readthedocs.io/en/latest/_modules/stockpyl/eoq.html). The licence is retained in `vendor/STOCKPYL_LICENSE.txt`. The full Stockpyl Python package is not bundled or executed. The seeded simulation and UI are custom code.

## Validation and build

Visit the [published model checks](https://rj151207.github.io/inventory-atelier/tests/) or `http://127.0.0.1:8787/tests/` for numerical EOQ checks, stock conservation, demand reconciliation, causal input checks, cost reconciliation and boundary scenarios. This is a browser-run test page, not part of the presentation.

On macOS, run `python3 tests/run_checks.py` to execute the same numerical checks using the system JavaScriptCore engine. See `tests/verification.json` for recorded results. The published site was checked in desktop and mobile-sized browser views. Network playback, isometric stock floor, the bear scenario note, product search, and policy comparison were exercised; no browser console errors were observed. The published numerical test page passes all 15 checks. Reduced-motion styles are implemented; the operating-system preference was not changed for this verification.

Rebuild the standalone fallback after changing sources:

```sh
python3 build.py
```

Source files: `index.html`, `style.css`, `heritage.css`, `app.mjs`, `engine.mjs`, `vendor/stockpyl-eoq.mjs`. The mascot and cable-knit pattern live in `assets/` and are embedded into the portable HTML by `build.py`. Click the bear for a rules-based stockroom note using the current scenario. All visual assets are local or embedded. No external APIs, analytics, accounts or credentials are required.
