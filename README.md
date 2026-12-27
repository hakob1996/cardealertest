# cardealertest

A made-up used car dealership, "Kestrel Lot", with 20 cars. It exists only as a website to test things on. None of the cars are for sale and the test drive form sends nothing.

Plain HTML, CSS and a little JavaScript. No framework and no server.

| Path | What it is |
| --- | --- |
| `data/cars.json` | The 20 cars and all their details. Change a car here. |
| `build.mjs` | Makes the pages from the data: `node build.mjs` |
| `index.html` | The cars page, with a filter by kind of car and a sorter |
| `cars/` | One page per car (made by the build) |
| `buying.html` | Prices, warranty, returns, financing, trade-ins, delivery |
| `visit.html` | Hours, address and the test drive form |
| `assets/` | The stylesheet and the script for the sorter and the form |

After changing `data/cars.json` or `build.mjs`, run `node build.mjs` and commit the pages it makes.

To put a script on every page (for example a helper to test), add it to the `page()` function in `build.mjs`, just before `</body>`, and build again.
