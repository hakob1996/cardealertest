/* Builds the Kestrel Lot website from data/cars.json.
   Run:  node build.mjs
   Writes index.html, buying.html, visit.html and one page per car in cars/. The pages are plain HTML; nothing runs on a server. */
import fs from "node:fs";

const cars = JSON.parse(fs.readFileSync("data/cars.json", "utf8"));
const DEALER = {
  name: "Kestrel Lot",
  phone: "(818) 555-0162",
  tel: "+18185550162",
  email: "hello@kestrellot.example",
  street: "4100 Example Boulevard",
  city: "Van Nuys, CA 91401",
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const money = (n) => "$" + n.toLocaleString("en-US");
const miles = (n) => n.toLocaleString("en-US") + " miles";
const title = (c) => `${c.year} ${c.make} ${c.model}`;
const slug = (c) => `${c.year}-${c.make}-${c.model}-${c.stock}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const BODY_NAMES = { sedan: "Sedan", suv: "SUV", truck: "Truck", wagon: "Wagon", hatch: "Hatchback", minivan: "Minivan", coupe: "Coupe" };

/* A side view of each kind of car, drawn in the car's own paint color. The front is on the right. */
const SHAPES = {
  sedan: {
    body: "M18,118 L16,98 Q18,84 40,82 L92,80 Q120,52 160,50 L232,50 Q262,52 292,80 L352,86 Q382,90 386,104 L386,118 Z",
    glass: ["M104,80 Q126,58 160,57 L196,57 L196,80 Z", "M204,57 L230,57 Q254,59 278,80 L204,80 Z"],
    doors: ["M200,56 L200,114", "M126,80 L122,114"],
    wheels: [92, 308],
  },
  coupe: {
    body: "M18,118 L16,100 Q18,88 44,86 L110,82 Q140,58 180,56 L228,56 Q256,58 290,84 L354,90 Q384,94 386,106 L386,118 Z",
    glass: ["M124,82 Q146,64 180,63 L226,63 Q248,65 274,84 Z"],
    doors: ["M168,82 L166,114", "M262,84 L262,114"],
    wheels: [90, 310],
  },
  hatch: {
    body: "M30,118 L28,92 Q30,70 60,56 Q80,48 110,48 L226,48 Q256,50 286,80 L350,86 Q378,90 382,104 L382,118 Z",
    glass: ["M66,64 Q84,56 112,55 L140,55 L140,80 L56,80 Q58,70 66,64 Z", "M148,55 L196,55 L196,80 L148,80 Z", "M204,55 L226,55 Q250,57 272,80 L204,80 Z"],
    doors: ["M144,54 L144,114", "M200,54 L200,114"],
    wheels: [94, 306],
  },
  wagon: {
    body: "M18,118 L16,90 Q18,62 44,54 L60,50 L236,50 Q264,52 294,80 L354,86 Q382,90 386,104 L386,118 Z",
    glass: ["M54,58 L120,57 L120,80 L44,80 Q46,64 54,58 Z", "M128,57 L196,57 L196,80 L128,80 Z", "M204,57 L234,57 Q256,59 280,80 L204,80 Z"],
    doors: ["M124,56 L124,114", "M200,56 L200,114"],
    wheels: [92, 308],
    rails: "M62,47 L232,47",
  },
  suv: {
    body: "M18,118 L16,84 Q18,60 40,56 L60,44 L250,44 Q272,46 296,74 L356,80 Q384,84 386,100 L386,118 Z",
    glass: ["M68,52 L130,52 L130,76 L62,76 Z", "M138,52 L196,52 L196,76 L138,76 Z", "M204,52 L246,52 Q262,54 282,76 L204,76 Z"],
    doors: ["M134,50 L134,114", "M200,50 L200,114"],
    wheels: [92, 308],
    rails: "M66,41 L244,41",
  },
  minivan: {
    body: "M18,118 L16,74 Q18,48 44,44 L240,44 Q268,46 300,78 L358,84 Q384,88 386,102 L386,118 Z",
    glass: ["M30,52 L96,52 L96,78 L26,78 Z", "M104,52 L172,52 L172,78 L104,78 Z", "M180,52 L236,52 Q258,54 284,78 L180,78 Z"],
    doors: ["M100,50 L100,114", "M176,50 L176,114", "M104,84 L172,84"],
    wheels: [90, 310],
  },
  truck: {
    body: "M14,118 L14,78 L150,78 L150,76 L162,44 L250,44 Q270,46 288,74 L360,80 Q386,84 388,100 L388,118 Z",
    glass: ["M170,52 L206,52 L206,74 L164,74 Z", "M214,52 L248,52 Q262,54 276,74 L214,74 Z"],
    doors: ["M150,78 L150,114", "M210,50 L210,114", "M14,86 L150,86"],
    wheels: [82, 314],
  },
};
const isLight = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 150;
};
function picture(c) {
  const s = SHAPES[c.body],
    edge = isLight(c.paint) ? "#8d949b" : "#0d0f12",
    wheel = (x) =>
      `<circle cx="${x}" cy="118" r="30" fill="#e7eae6"/><circle cx="${x}" cy="118" r="25" fill="#1b1e22"/><circle cx="${x}" cy="118" r="14" fill="#c9ced2"/><circle cx="${x}" cy="118" r="4" fill="#6b7279"/>`;
  return `<svg viewBox="0 0 400 160" role="img" aria-label="${esc(c.color)} ${esc(title(c))}, side view" xmlns="http://www.w3.org/2000/svg">
<ellipse cx="200" cy="145" rx="184" ry="6" fill="#c9cfca"/>
<path d="${s.body}" fill="${c.paint}" stroke="${edge}" stroke-width="1.5" stroke-linejoin="round"/>
${s.glass.map((d) => `<path d="${d}" fill="#27323d"/>`).join("")}
${s.doors.map((d) => `<path d="${d}" fill="none" stroke="${edge}" stroke-width="1.2" opacity=".55"/>`).join("")}
${s.rails ? `<path d="${s.rails}" fill="none" stroke="#3a4048" stroke-width="3" stroke-linecap="round"/>` : ""}
<path d="M384,96 l-16,-3 v9 h16 z" fill="#f5e9b8"/><path d="M16,92 h10 v10 h-10 z" fill="#b3261e"/>
${s.wheels.map(wheel).join("")}
</svg>`;
}

function page({ path, heading, description, body, depth = 0 }) {
  const up = "../".repeat(depth);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(heading)} | ${DEALER.name}</title>
<meta name="description" content="${esc(description)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600&family=Barlow+Condensed:wght@500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${up}assets/style.css">
</head>
<body>
<p class="testnote">A made-up dealership for testing. None of these cars are for sale and nothing you send here goes anywhere.</p>
<header class="top">
  <a class="brand" href="${up}index.html"><span class="keytag" aria-hidden="true"></span>${DEALER.name}</a>
  <nav aria-label="Main">
    <a href="${up}index.html"${path === "index" ? ' aria-current="page"' : ""}>Cars</a>
    <a href="${up}buying.html"${path === "buying" ? ' aria-current="page"' : ""}>How buying works</a>
    <a href="${up}visit.html"${path === "visit" ? ' aria-current="page"' : ""}>Visit and test drive</a>
  </nav>
  <a class="phone" href="tel:${DEALER.tel}">${DEALER.phone}</a>
</header>
<main>
${body}
</main>
<footer>
  <div>
    <strong>${DEALER.name}</strong>
    <p>${DEALER.street}<br>${DEALER.city}</p>
  </div>
  <div>
    <strong>Open</strong>
    <p>Monday to Saturday, 9 AM to 7 PM<br>Sunday, 10 AM to 5 PM</p>
  </div>
  <div>
    <strong>Reach us</strong>
    <p><a href="tel:${DEALER.tel}">${DEALER.phone}</a><br><a href="mailto:${DEALER.email}">${DEALER.email}</a></p>
  </div>
  <p class="small">Prices do not include tax, title, registration or the $85 documentation fee. ${DEALER.name} is not a real business.</p>
</footer>
<script src="${up}assets/site.js" defer></script>
<script src="https://heyzib.com/zib.js" data-site="z-dd6fd1d6c03949f8" async></script>
</body>
</html>
`;
}

const tag = (c) => `<span class="stock"><span class="hole" aria-hidden="true"></span>${c.stock}</span>`;
const card = (c) => `<li class="car" data-body="${c.body}" data-price="${c.price}" data-miles="${c.miles}" data-year="${c.year}">
  <a class="pic" href="cars/${slug(c)}.html" tabindex="-1" aria-hidden="true">${picture(c)}</a>
  ${tag(c)}
  <h3><a href="cars/${slug(c)}.html">${esc(title(c))}</a></h3>
  <p class="trim">${esc(c.trim)}, ${esc(c.color)}</p>
  <p class="price">${money(c.price)}</p>
  <ul class="facts">
    <li>${miles(c.miles)}</li>
    <li>${esc(c.drive)}</li>
    <li>${esc(c.fuel.split(",")[0])}</li>
    <li>${c.seats} seats</li>
  </ul>
</li>`;

const kinds = [...new Set(cars.map((c) => c.body))];
const index = page({
  path: "index",
  heading: "Used cars in Van Nuys",
  description: `${cars.length} used cars at ${DEALER.name} in Van Nuys, each inspected and priced on the tag.`,
  body: `<section class="lead">
  <h1>${cars.length} cars on the lot this week.</h1>
  <p>Every one has been through our 120-point inspection and comes with its history report. The price on the tag is the price you pay for the car.</p>
</section>
<section aria-labelledby="lot">
  <h2 id="lot" class="visually-hidden">Cars for sale</h2>
  <div class="sorter">
    <div class="kinds" role="group" aria-label="Kind of car">
      <button type="button" data-kind="all" aria-pressed="true">All ${cars.length}</button>
      ${kinds.map((k) => `<button type="button" data-kind="${k}" aria-pressed="false">${BODY_NAMES[k]}s</button>`).join("\n      ")}
    </div>
    <label>Sort by
      <select id="sort">
        <option value="price-up">Price, low to high</option>
        <option value="price-down">Price, high to low</option>
        <option value="miles-up">Fewest miles</option>
        <option value="year-down">Newest</option>
      </select>
    </label>
  </div>
  <ul class="lot" id="cars">
${[...cars].sort((a, b) => a.price - b.price).map(card).join("\n")}
  </ul>
  <p class="none" id="none" hidden>No cars of that kind on the lot right now.</p>
</section>`,
});

const row = (k, v) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`;
const carPage = (c) =>
  page({
    path: "car",
    depth: 1,
    heading: `${title(c)} ${c.trim}`,
    description: `${title(c)} ${c.trim}, ${miles(c.miles)}, ${money(c.price)} at ${DEALER.name}.`,
    body: `<p class="back"><a href="../index.html">All cars</a></p>
<article class="detail">
  <div class="show">
    <div class="pic big">${picture(c)}</div>
    ${tag(c)}
  </div>
  <div class="offer">
    <h1>${esc(title(c))}</h1>
    <p class="trim">${esc(c.trim)}, ${esc(c.color)}</p>
    <p class="price">${money(c.price)}</p>
    <p class="plus">${miles(c.miles)}. Tax, title, registration and the $85 documentation fee are extra.</p>
    <a class="button" href="../visit.html?car=${encodeURIComponent(c.stock)}">Book a test drive</a>
    <p class="or">or call <a href="tel:${DEALER.tel}">${DEALER.phone}</a> and ask for stock number ${c.stock}</p>
  </div>
  <section class="about" aria-labelledby="about">
    <h2 id="about">About this car</h2>
    <p>${esc(c.about)}</p>
    <h2>What it has</h2>
    <ul class="has">
      ${c.features.map((f) => `<li>${esc(f)}</li>`).join("\n      ")}
    </ul>
  </section>
  <section class="sticker" aria-labelledby="specs">
    <h2 id="specs">Details</h2>
    <dl>
      ${[
        row("Stock number", c.stock),
        row("Year", c.year),
        row("Make and model", `${c.make} ${c.model}`),
        row("Trim", c.trim),
        row("Kind of car", BODY_NAMES[c.body]),
        row("Mileage", miles(c.miles)),
        row("Exterior color", c.color),
        row("Interior", c.interior),
        row("Engine", c.engine),
        row("Transmission", c.transmission),
        row("Drive", c.drive),
        row("Fuel", c.fuel),
        row(c.fuel === "Electric" ? "Range" : "Fuel economy", c.economy),
        row("Seats", c.seats),
        c.towing ? row("Towing", "Up to " + c.towing) : "",
        row("Owners", c.owners === 1 ? "One owner" : c.owners + " owners"),
        row("History", c.history),
        row("Warranty", c.miles < 100000 ? "90 days or 3,000 miles on engine and transmission" : "Sold as is"),
      ]
        .filter(Boolean)
        .join("\n      ")}
    </dl>
  </section>
</article>`,
  });

const buying = page({
  path: "buying",
  heading: "How buying works",
  description: `Prices, warranty, returns, financing and trade-ins at ${DEALER.name}.`,
  body: `<section class="lead">
  <h1>How buying works here.</h1>
  <p>No haggling, no add-ons at the desk. Here is everything that happens between liking a car and driving it home.</p>
</section>
<div class="plain">
  <section>
    <h2>The price</h2>
    <p>The price on the tag is the price of the car. We do not negotiate it, up or down. On top of it you pay sales tax, title and registration, and an $85 documentation fee. Nothing else is added.</p>
  </section>
  <section>
    <h2>Inspection and history</h2>
    <p>Every car goes through a 120-point inspection in our own workshop before it is listed. You get the inspection sheet and a vehicle history report with the car, and you can read both before you decide.</p>
  </section>
  <section>
    <h2>Warranty</h2>
    <p>Cars under 100,000 miles come with a limited warranty on the engine and transmission for 90 days or 3,000 miles, whichever comes first. Cars over 100,000 miles are sold as is. If a car still has factory warranty left, it passes to you.</p>
  </section>
  <section>
    <h2>Changing your mind</h2>
    <p>You have 5 days or 250 miles to bring the car back and swap it for another car on the lot. We do not give cash refunds.</p>
  </section>
  <section>
    <h2>Paying and financing</h2>
    <p>You can pay by cashier's check, debit card or bank transfer. We also arrange loans through two local credit unions. You apply at the lot with your driver's license and proof of income, and most people have an answer the same day. We do not quote rates online, because the rate depends on your credit.</p>
  </section>
  <section>
    <h2>Trading in your car</h2>
    <p>Bring your car and its title or loan statement. We look it over and make a written offer in about 20 minutes, and the offer is good for 7 days. We do not value cars online or by phone.</p>
  </section>
  <section>
    <h2>Delivery</h2>
    <p>We deliver within 50 miles of Van Nuys for $149. Further than that, you collect the car from the lot.</p>
  </section>
</div>`,
});

const visit = page({
  path: "visit",
  heading: "Visit and test drive",
  description: `Opening hours, address and test drive booking for ${DEALER.name} in Van Nuys.`,
  body: `<section class="lead">
  <h1>Come and drive one.</h1>
  <p>Walk in any time we are open, or book a time and we will have the car out front with the keys ready. Bring your driver's license. A test drive takes about 30 minutes.</p>
</section>
<div class="visit">
  <section aria-labelledby="where">
    <h2 id="where">Where and when</h2>
    <p>${DEALER.street}<br>${DEALER.city}</p>
    <p>Monday to Saturday, 9 AM to 7 PM<br>Sunday, 10 AM to 5 PM</p>
    <p><a href="tel:${DEALER.tel}">${DEALER.phone}</a><br><a href="mailto:${DEALER.email}">${DEALER.email}</a></p>
    <p>Free parking for visitors is behind the building, off Example Boulevard.</p>
  </section>
  <form id="drive" novalidate>
    <h2>Book a test drive</h2>
    <label>Your name <input name="name" autocomplete="name" required></label>
    <label>Phone <input name="phone" type="tel" autocomplete="tel" required></label>
    <label>Email <input name="email" type="email" autocomplete="email"></label>
    <label>Which car
      <select name="car" required>
        <option value="">Choose a car</option>
        ${cars.map((c) => `<option value="${c.stock}">${esc(title(c))} ${esc(c.trim)} (${c.stock})</option>`).join("\n        ")}
      </select>
    </label>
    <div class="pair">
      <label>Day <input name="day" type="date" required></label>
      <label>Time
        <select name="time" required>
          <option value="">Choose a time</option>
          ${["9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM"].map((t) => `<option>${t}</option>`).join("")}
        </select>
      </label>
    </div>
    <label>Anything we should know <textarea name="notes" rows="3"></textarea></label>
    <button class="button" type="submit">Request this test drive</button>
    <p class="status" id="status" role="status"></p>
  </form>
</div>`,
});

fs.rmSync("cars", { recursive: true, force: true });
fs.mkdirSync("cars");
fs.writeFileSync("index.html", index);
fs.writeFileSync("buying.html", buying);
fs.writeFileSync("visit.html", visit);
for (const c of cars) fs.writeFileSync(`cars/${slug(c)}.html`, carPage(c));
console.log(`built ${cars.length} car pages, index.html, buying.html, visit.html`);
