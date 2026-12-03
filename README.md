# 🏰 Emberfall Colony

[![make.fun bounty](https://make.fun/badge/best-colony-sim-game-20261203-0200.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200)
[![make.fun rank](https://make.fun/badge/best-colony-sim-game-20261203-0200/funfunin/best-colony-sim-game-20261203-0200/rank.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200)
[![make.fun reward](https://make.fun/badge/best-colony-sim-game-20261203-0200/funfunin/best-colony-sim-game-20261203-0200/reward.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200)

A colony sim game built for the [make.fun](https://make.fun/bounty/best-colony-sim-game-20261203-0200) bounty **"Make the best colony sim game"**.

Found the settlement of Emberfall with fourteen colonists, a patch of pinewood and a river. Build farms, lumber camps, mines, schools and markets; research new technologies; trade with passing caravans; keep everyone fed and happy — and survive the winter, when farms grow nothing and every mouth eats more.

## Features

- Top-down tile settlement with named colonists who visibly walk to work
- 16 building types: House, Farm, Lumber Camp, Quarry, Iron Mine, Sawmill, Granary, Workshop, Market, Infirmary, Well, Watchtower, School, Tavern, Herb Garden, Weaver Hut
- 10 resources with live counts: wood, stone, food, water, gold, iron, herbs, tools, planks, cloth
- Research tree with 10 technologies in 3 tiers
- Seasons (Spring / Summer / Autumn / Winter) with a day counter — winter stops farming
- Random events: blizzard, fire, plague, raiders, drought, bountiful harvest, traveling merchant, wolves, new arrivals
- Trade with the traveling merchant (or any time once you build a Market)
- Population, happiness, health, food and research indicators, objectives and a score — reach 5000 to win
- Pause, 1×/2×/4× speed, save/load via localStorage

## How to play

Open the build menu (**B**), pick a building, click a tile to place it. Farms need meadow or rich soil, lumber camps need pinewood, quarries and mines need rocky ground. Colonists walk to the building matching their job — change jobs in the Colonists panel. Schools earn research points; spend them in Research (**R**). Trade with **T**. Stockpile food in autumn: winter is coming.

Keyboard: **Space** pause · **1** speed · **B** build menu · **R** research · **T** trade · **Esc** close.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests — everything is static files under `game/`.
