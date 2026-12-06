/* Set "img" on any product to use a real photo URL instead of the drawn placeholder. */
const SHAPES = {
  tee: "M70 40 L40 58 L50 88 L66 80 V190 H134 V80 L150 88 L160 58 L130 40 Q100 62 70 40Z",
  dress:
    "M80 35 L70 42 L78 98 L52 198 H148 L122 98 L130 42 L120 35 Q100 56 80 35Z",
  pants: "M68 40 H132 L140 200 H108 L100 100 L92 200 H60Z",
  coat: "M72 36 L36 60 L46 170 L66 166 L70 84 V204 H130 V84 L134 166 L154 170 L164 60 L128 36 L100 76Z",
  skirt: "M72 50 H128 L160 196 H40Z",
};
function art(t, f, b) {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250"><rect width="200" height="250" fill="${b}"/><path d="${SHAPES[t]}" fill="${f}"/><ellipse cx="100" cy="228" rx="46" ry="4" fill="#000" opacity=".08"/></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(s);
}
const P = [
  {
    name: "Linen Everyday Tee",
    price: 1800,
    cat: "Tops",
    t: "tee",
    c: "#efe9df",
    b: "#d8cfc0",
  },
  {
    name: "Black Boxy Tee",
    price: 2200,
    cat: "Tops",
    t: "tee",
    c: "#111",
    b: "#e6e6e6",
  },
  {
    name: "Rosewater Blouse",
    price: 3400,
    cat: "Tops",
    t: "tee",
    c: "#e5b8b0",
    b: "#f3e6e2",
  },
  {
    name: "Sage Slip Dress",
    price: 5600,
    cat: "Dresses",
    t: "dress",
    c: "#9aa88c",
    b: "#e7ebe1",
  },
  {
    name: "Midnight Evening Dress",
    price: 8900,
    cat: "Dresses",
    t: "dress",
    c: "#14213d",
    b: "#dfe2ea",
  },
  {
    name: "Ivory Day Dress",
    price: 4800,
    cat: "Dresses",
    t: "dress",
    c: "#f2ede4",
    b: "#cfc7b8",
  },
  {
    name: "Wide-Leg Trousers",
    price: 4200,
    cat: "Bottoms",
    t: "pants",
    c: "#2b2b2b",
    b: "#e9e9e9",
  },
  {
    name: "Sand Linen Pants",
    price: 3900,
    cat: "Bottoms",
    t: "pants",
    c: "#c9b79c",
    b: "#efe8dc",
  },
  {
    name: "Pleated Midi Skirt",
    price: 3600,
    cat: "Bottoms",
    t: "skirt",
    c: "#7a3b3b",
    b: "#eedcdc",
  },
  {
    name: "Olive Utility Skirt",
    price: 3100,
    cat: "Bottoms",
    t: "skirt",
    c: "#6b705c",
    b: "#e4e6dc",
  },
  {
    name: "Long Wool Coat",
    price: 12500,
    cat: "Outerwear",
    t: "coat",
    c: "#3a3a3a",
    b: "#e3e3e3",
  },
  {
    name: "Camel Trench",
    price: 10800,
    cat: "Outerwear",
    t: "coat",
    c: "#b98b5e",
    b: "#f0e4d6",
  },
].map((p, i) => ({ ...p, i, img: p.img || art(p.t, p.c, p.b) }));

const $ = (id) => document.getElementById(id);
const fmt = (n) => "Rs. " + n.toLocaleString("en-IN");
const cats = ["All", ...new Set(P.map((p) => p.cat))];
const st = {
  cat: "All",
  q: "",
  max: 13000,
  sort: "featured",
  saved: new Set(),
  onlySaved: false,
  open: null,
};

/* saved + theme persistence (guarded: storage can be unavailable) */
try {
  JSON.parse(localStorage.getItem("closette-saved") || "[]").forEach((i) =>
    st.saved.add(i),
  );
} catch (e) {}
const persist = () => {
  try {
    localStorage.setItem("closette-saved", JSON.stringify([...st.saved]));
  } catch (e) {}
};
try {
  const t = localStorage.getItem("closette-theme");
  if (t) document.documentElement.dataset.theme = t;
} catch (e) {}
$("theme").onclick = () => {
  const r = document.documentElement;
  const cur =
    r.dataset.theme ||
    (matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light");
  const next = cur === "dark" ? "light" : "dark";
  r.dataset.theme = next;
  const tb = $("theme");
  tb.classList.remove("spin");
  void tb.offsetWidth;
  tb.classList.add("spin");
  try {
    localStorage.setItem("closette-theme", next);
  } catch (e) {}
};

const heart =
  '<svg viewBox="0 0 24 24"><path d="M12 20.5s-8-4.6-8-10.4A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 8 2.5c0 5.8-8 10.4-8 10.4z"/></svg>';

function list() {
  let l = P.filter(
    (p) =>
      (st.cat === "All" || p.cat === st.cat) &&
      p.price <= st.max &&
      p.name.toLowerCase().includes(st.q) &&
      (!st.onlySaved || st.saved.has(p.i)),
  );
  const s = st.sort;
  if (s === "low") l.sort((a, b) => a.price - b.price);
  else if (s === "high") l.sort((a, b) => b.price - a.price);
  else if (s === "az") l.sort((a, b) => a.name.localeCompare(b.name));
  else l.sort((a, b) => a.i - b.i);
  return l;
}
function render(anim = true) {
  const l = list();
  $("grid").classList.toggle("still", !anim);
  const pop = st.pop;
  st.pop = null;
  $("count").textContent = l.length + (l.length === 1 ? " piece" : " pieces");
  const sc = $("sc");
  if (+sc.textContent !== st.saved.size) {
    sc.classList.remove("bump");
    void sc.offsetWidth;
    sc.classList.add("bump");
  }
  sc.textContent = st.saved.size;
  $("maxo").textContent = st.max >= 13000 ? "Any price" : fmt(st.max);
  $("grid").innerHTML = l.length
    ? l
        .map(
          (p, n) => `
    <article class="item" style="--n:${Math.min(n, 12)}">
      <div style="position:relative">
        <button class="heart${p.i === pop ? " pop" : ""}" data-h="${p.i}" aria-pressed="${st.saved.has(p.i)}" aria-label="Save ${p.name}">${heart}</button>
        <button class="shot" data-o="${p.i}" aria-label="Quick view ${p.name}"><img src="${p.img}" alt="${p.name}" loading="lazy"><span class="qv">Quick view</span></button>
      </div>
      <div class="meta"><h3>${p.name}</h3><p>${fmt(p.price)}</p></div>
    </article>`,
        )
        .join("")
    : `<div class="empty">Nothing here yet.<button class="ib" id="reset">Clear filters</button></div>`;
  if (st.open !== null) {
    const p = P[st.open];
    $("dh").setAttribute("aria-pressed", st.saved.has(p.i));
    $("dh").textContent = st.saved.has(p.i) ? "Saved" : "Save for later";
  }
}
function chips() {
  $("chips").innerHTML = cats
    .map(
      (c) =>
        `<button class="chip" aria-pressed="${c === st.cat}" data-c="${c}">${c}</button>`,
    )
    .join("");
}
function toggleSave(i) {
  if (st.saved.has(i)) st.saved.delete(i);
  else {
    st.saved.add(i);
    st.pop = i;
  }
  persist();
  render(false);
}

$("chips").onclick = (e) => {
  const b = e.target.closest("[data-c]");
  if (b) {
    st.cat = b.dataset.c;
    chips();
    render();
  }
};
$("q").oninput = (e) => {
  st.q = e.target.value.trim().toLowerCase();
  render();
};
$("max").oninput = (e) => {
  st.max = +e.target.value;
  render();
};
$("sort").onchange = (e) => {
  st.sort = e.target.value;
  render();
};
$("saved").onclick = () => {
  st.onlySaved = !st.onlySaved;
  $("saved").setAttribute("aria-pressed", st.onlySaved);
  render();
};
document.querySelector(".dens").onclick = (e) => {
  const b = e.target.closest("[data-d]");
  if (!b) return;
  document
    .querySelectorAll(".dens button")
    .forEach((x) => x.setAttribute("aria-pressed", x === b));
  $("grid").style.setProperty("--min", b.dataset.d + "px");
};
$("grid").onclick = (e) => {
  const h = e.target.closest("[data-h]");
  if (h) {
    toggleSave(+h.dataset.h);
    return;
  }
  const o = e.target.closest("[data-o]");
  if (o) {
    const p = P[+o.dataset.o];
    st.open = p.i;
    $("di").src = p.img;
    $("di").alt = p.name;
    $("dn").textContent = p.name;
    $("dp").textContent = fmt(p.price);
    render(false);
    $("dlg").showModal();
  }
  if (e.target.id === "reset") {
    Object.assign(st, { cat: "All", q: "", max: 13000, onlySaved: false });
    $("q").value = "";
    $("max").value = 13000;
    $("saved").setAttribute("aria-pressed", false);
    chips();
    render();
  }
};
$("dh").onclick = () => toggleSave(st.open);
$("dx").onclick = () => $("dlg").close();
$("dlg").onclick = (e) => {
  if (e.target === $("dlg")) $("dlg").close();
};
$("dlg").onclose = () => {
  st.open = null;
};

const nav = $("nav");
const prog = $("prog"),
  logoEl = document.querySelector(".logo");
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
function onScroll() {
  const y = scrollY,
    max = document.documentElement.scrollHeight - innerHeight;
  nav.classList.toggle("stuck", y > 260);
  $("top2").classList.toggle("on", y > 700);
  prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  if (!calm)
    logoEl.style.transform = `translateY(${Math.min(y, 420) * 0.18}px)`;
}
addEventListener("scroll", onScroll, { passive: true });

/* reveal filter bar + footer on scroll */
const io =
  "IntersectionObserver" in window
    ? new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("in");
              io.unobserve(e.target);
            }
          }),
        { threshold: 0.15 },
      )
    : null;
if (io)
  document.querySelectorAll(".bar,footer").forEach((el) => {
    el.classList.add("rv");
    io.observe(el);
  });
$("top2").onclick = () => scrollTo({ top: 0 });

chips();
render();
