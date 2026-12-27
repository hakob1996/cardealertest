/* Kestrel Lot: the sorter on the cars page and the test drive form. The pages work without it; this only adds comfort. */
(() => {
  const list = document.getElementById("cars");
  if (list) {
    const cars = [...list.children],
      buttons = [...document.querySelectorAll(".kinds button")],
      sort = document.getElementById("sort"),
      none = document.getElementById("none");
    const show = (kind) => {
      let seen = 0;
      for (const car of cars) {
        car.hidden = kind !== "all" && car.dataset.body !== kind;
        if (!car.hidden) seen++;
      }
      for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.kind === kind));
      none.hidden = seen > 0;
    };
    const order = () => {
      const [key, way] = sort.value.split("-");
      cars.sort((a, b) => (Number(a.dataset[key]) - Number(b.dataset[key])) * (way === "up" ? 1 : -1));
      list.append(...cars);
    };
    for (const b of buttons) b.addEventListener("click", () => show(b.dataset.kind));
    sort.addEventListener("change", order);
  }

  const form = document.getElementById("drive");
  if (form) {
    const status = document.getElementById("status"),
      wanted = new URLSearchParams(location.search).get("car");
    if (wanted && [...form.car.options].some((o) => o.value === wanted)) form.car.value = wanted;
    form.day.min = new Date().toISOString().slice(0, 10);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const missing = ["name", "phone", "car", "day", "time"].filter((n) => !form[n].value.trim());
      status.classList.toggle("bad", missing.length > 0);
      if (missing.length) {
        status.textContent = "Still needed: " + missing.map((n) => ({ name: "your name", phone: "phone", car: "which car", day: "day", time: "time" })[n]).join(", ") + ".";
        form[missing[0]].focus();
        return;
      }
      status.textContent = "Request noted for " + form.car.selectedOptions[0].textContent + ". This is a test site, so nothing was sent.";
    });
  }
})();
