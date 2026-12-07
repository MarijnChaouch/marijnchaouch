(() => {
  const R = window.RINGS.filter(r => r.cut);
  const $ = (s, el = document) => el.querySelector(s);
  const IG = "https://www.instagram.com/ravinagarkar_/";

  /* ---------- gedeelde onderdelen: logo, menu, dock ---------- */
  function chrome({ filter }) {
    document.body.insertAdjacentHTML("beforeend", `
      <a class="logo mark" href="index.html">Ravinagarkar</a>
      <div class="menu" id="menu">
        <span></span>
        <nav>
          <a href="index.html">Rings</a>
          <a href="index.html?view=grid">Collection</a>
          <a href="${IG}" target="_blank" rel="noopener">Instagram</a>
          <a href="mailto:hello@ravinagarkar.com">Contact</a>
        </nav>
        <div class="about">
          <p>Ravi Nagarkar makes one of a kind rings by hand. Silver and gold are cast, carved and left to flow, then set with stones chosen one by one.</p>
          <p>Every piece is made to order in the studio. For commissions, sizes and availability, send a message on Instagram or by email.</p>
        </div>
      </div>
      <div class="dock">
        <button class="pill dark" id="menuBtn"><span class="ic"><svg width="14" height="10" viewBox="0 0 14 10"><path d="M0 1h14M0 5h14M0 9h14" stroke="currentColor" stroke-width="1.3"/></svg></span><span class="lb">menu</span></button>
        ${filter ? `<button class="pill light" id="filterBtn"><span class="ic"><svg width="14" height="12" viewBox="0 0 14 12"><path d="M0 2h14M0 6h14M0 10h14" stroke="currentColor" stroke-width="1.2"/><circle cx="4" cy="2" r="1.6" fill="var(--card)" stroke="currentColor"/><circle cx="10" cy="6" r="1.6" fill="var(--card)" stroke="currentColor"/><circle cx="6" cy="10" r="1.6" fill="var(--card)" stroke="currentColor"/></svg></span><span class="lb">filter</span></button>` : ""}
      </div>`);
    const menu = $("#menu"), btn = $("#menuBtn");
    btn.onclick = () => {
      const open = menu.classList.toggle("open");
      document.body.classList.toggle("menu-open", open);
      btn.querySelector(".lb").textContent = open ? "close" : "menu";
    };
  }

  /* ---------- filter (metaal en steen) ---------- */
  const state = { metal: null, stone: null };
  const listeners = [];
  const match = r => (!state.metal || r.metal === state.metal) && (!state.stone || r.stone === state.stone);
  function filterPanel() {
    const metals = [...new Set(R.map(r => r.metal))];
    const stones = [...new Set(R.map(r => r.stone))];
    const chips = (k, arr) => arr.map(v => `<button class="chip" data-k="${k}" data-v="${v}">${v}</button>`).join("");
    document.body.insertAdjacentHTML("beforeend", `
      <div class="panel" id="panel">
        <h4>Metal</h4><div class="chips">${chips("metal", metals)}</div>
        <h4>Stone</h4><div class="chips">${chips("stone", stones)}</div>
        <button class="reset" id="reset">reset</button>
      </div>`);
    const panel = $("#panel");
    $("#filterBtn").onclick = e => { e.stopPropagation(); panel.classList.toggle("open"); };
    document.addEventListener("pointerdown", e => { if (!panel.contains(e.target) && !e.target.closest("#filterBtn")) panel.classList.remove("open"); });
    panel.addEventListener("click", e => {
      const c = e.target.closest(".chip");
      if (e.target.id === "reset") { state.metal = state.stone = null; }
      else if (c) { const k = c.dataset.k; state[k] = state[k] === c.dataset.v ? null : c.dataset.v; }
      else return;
      panel.querySelectorAll(".chip").forEach(ch => ch.classList.toggle("on", state[ch.dataset.k] === ch.dataset.v));
      listeners.forEach(f => f());
    });
  }

  /* ---------- HOME: canvas met ringen die je rondsleept ---------- */
  function home() {
    chrome({ filter: true });
    filterPanel();
    const main = $("#home");
    const q = new URLSearchParams(location.search).get("view");
    let mode = q || (() => { try { return localStorage.getItem("rn-view"); } catch (e) { return null; } })() || "canvas";
    const setMode = m => {
      mode = m;
      document.body.classList.toggle("mode-grid", m === "grid");
      $("#toggle").innerHTML = m === "grid"
        ? `<svg viewBox="0 0 18 18"><g fill="currentColor"><circle cx="9" cy="3" r="1.3"/><circle cx="4" cy="7" r="1.3"/><circle cx="13" cy="6" r="1.3"/><circle cx="7" cy="12" r="1.3"/><circle cx="12" cy="11" r="1.3"/><circle cx="9" cy="16" r="1.3"/></g></svg>`
        : `<svg viewBox="0 0 18 18"><g fill="currentColor">${[3, 9, 15].flatMap(y => [3, 9, 15].map(x => `<circle cx="${x}" cy="${y}" r="1.3"/>`)).join("")}</g></svg>`;
      try { localStorage.setItem("rn-view", m); } catch (e) {}
      window.scrollTo(0, 0);
    };
    $("#toggle").onclick = () => setMode(mode === "grid" ? "canvas" : "grid");

    /* raster */
    $("#cards").innerHTML = R.map((r, i) => `
      <a class="card" href="ring.html#${r.slug}" data-i="${i}">
        <div class="box">
          <div class="full"><img src="${r.img}" alt="" loading="lazy" style="object-position:${r.focus}"></div>
          <div class="disc"><img src="${r.cut}" alt="${r.name}" loading="lazy"></div>
          <div class="go"><span>explore</span><span>→</span></div>
        </div>
        <div class="meta"><span>${r.name}</span><span class="s">${r.metal}${r.stone !== "None" ? " · " + r.stone : ""}</span></div>
      </a>`).join("");

    /* canvas: elke ring krijgt een vaste plek in een wereld die zich eindeloos herhaalt */
    const canvas = $("#canvas");
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // rustig vast patroon: gelijke afstanden, elke tweede rij half verschoven (zoals een metselverband)
    const COLS = 3, GAP_X = 420, GAP_Y = 460, SIZE = 230;
    const ROWS = Math.ceil(R.length / COLS) * 2;          // twee keer zo veel rijen zodat de volgorde wisselt
    const W = COLS * GAP_X, H = ROWS * GAP_Y;
    const items = [];
    for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
      const i = (row * COLS + col + (row % 2) * 2) % R.length;
      items.push({ r: R[i], i: items.length, x: col * GAP_X + (row % 2) * GAP_X / 2, y: row * GAP_Y, size: SIZE, els: [] });
    }
    const make = it => {
      const a = document.createElement("a");
      a.className = "ring in";
      a.href = `ring.html#${it.r.slug}`;
      a.style.width = it.size + "px"; a.style.height = it.size * 4 / 3 + "px";
      a.innerHTML = `<div class="disc" style="animation-delay:${(it.i * 70)}ms"><img src="${it.r.cut}" alt="${it.r.name}" draggable="false"></div>
        <div class="tag"><span class="nm">${it.r.name}</span><span class="go">explore →</span></div>`;
      canvas.appendChild(a);
      // het inspring-effect maar één keer, anders begint het opnieuw als een ring terugkomt in beeld
      a.querySelector(".disc").addEventListener("animationend", () => a.classList.remove("in"), { once: true });
      if (introDone) a.classList.remove("in");
      return a;
    };

    let introDone = false;
    setTimeout(() => { introDone = true; canvas.querySelectorAll(".ring.in").forEach(el => el.classList.remove("in")); }, 1800);
    let px = 0, py = 0, z = innerWidth < 600 ? .6 : .85, tz = z, vx = 0, vy = 0, drag = null, moved = 0;
    // begin zo dat de eerste ringen mooi in beeld staan
    px = innerWidth * .5 - (W * .5) * z; py = innerHeight * .5 - (H * .42) * z;
    const mod = (a, n) => ((a % n) + n) % n;

    function render() {
      const vw = innerWidth, vh = innerHeight, ww = W * z, wh = H * z;
      for (const it of items) {
        const s = it.size * 4 / 3 * z;
        const bx = mod(it.x * z + px + s, ww) - s, by = mod(it.y * z + py + s, wh) - s;
        let n = 0;
        for (let ox = bx; ox < vw; ox += ww) for (let oy = by; oy < vh; oy += wh) {
          const el = it.els[n] || (it.els[n] = make(it));
          el.style.display = "";
          el.style.transform = `translate3d(${ox}px,${oy}px,0) scale(${z})`;
          n++;
        }
        for (let k = n; k < it.els.length; k++) it.els[k].style.display = "none";
      }
    }
    function applyFilter() {
      for (const it of items) it.els.forEach(el => el.classList.toggle("off", !match(it.r)));
      document.querySelectorAll(".card").forEach(c => c.classList.toggle("off", !match(R[+c.dataset.i])));
    }
    listeners.push(applyFilter);

    function loop() {
      if (!drag) { px += vx; py += vy; vx *= .93; vy *= .93; if (Math.abs(vx) < .05) vx = 0; if (Math.abs(vy) < .05) vy = 0; }
      if (Math.abs(tz - z) > .001) { // zoom rond het midden van het scherm
        const cx = innerWidth / 2, cy = innerHeight / 2, nz = z + (tz - z) * .16;
        px = cx - (cx - px) * (nz / z); py = cy - (cy - py) * (nz / z); z = nz;
      }
      if (mode === "canvas") render();
      requestAnimationFrame(loop);
    }

    canvas.addEventListener("pointerdown", e => {
      drag = { x: e.clientX, y: e.clientY, t: performance.now() }; moved = 0; vx = vy = 0;
      canvas.setPointerCapture(e.pointerId); canvas.classList.add("dragging");
    });
    canvas.addEventListener("pointermove", e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      px += dx; py += dy; vx = dx; vy = dy; moved += Math.abs(dx) + Math.abs(dy);
      drag.x = e.clientX; drag.y = e.clientY;
    });
    const end = e => {
      if (!drag) return;
      drag = null; canvas.classList.remove("dragging");
      // korte tik = ring openen
      if (moved < 6) { const a = document.elementsFromPoint(e.clientX, e.clientY).find(el => el.classList && el.classList.contains("ring")); if (a) location.href = a.href; }
    };
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", () => { drag = null; canvas.classList.remove("dragging"); });
    canvas.addEventListener("click", e => e.preventDefault());
    canvas.addEventListener("wheel", e => {
      e.preventDefault();
      if (e.ctrlKey) { tz = Math.min(1.8, Math.max(.4, tz * (1 - e.deltaY * .01))); return; }
      px -= e.deltaX; py -= e.deltaY;
    }, { passive: false });
    $("#zin").onclick = () => tz = Math.min(1.8, tz * 1.25);
    $("#zout").onclick = () => tz = Math.max(.4, tz / 1.25);

    setMode(mode);
    render(); applyFilter(); loop();
  }

  /* ---------- DETAILPAGINA ---------- */
  function ring() {
    chrome({ filter: false });
    const slug = location.hash.slice(1) || new URLSearchParams(location.search).get("r");
    addEventListener("hashchange", () => location.reload());
    const i = Math.max(0, R.findIndex(r => r.slug === slug));
    const r = R[i], prev = R[(i - 1 + R.length) % R.length], next = R[(i + 1) % R.length];
    document.title = `${r.name} · Ravi Nagarkar`;
    const d = $("#detail");
    d.style.setProperty("--tint", r.tint);
    d.style.setProperty("--focus", r.focus);
    document.body.style.background = r.tint;
    const others = R.filter(x => x !== r).slice(0, 5);
    d.innerHTML = `
      <div class="left">
        <img src="${r.img}" alt="${r.name}" id="bigimg">
        <div class="count" id="count">1 / ${r.gallery.length}</div>
        <div class="arrows"><a href="ring.html#${prev.slug}" aria-label="Previous">←</a><a href="ring.html#${next.slug}" aria-label="Next">→</a></div>
      </div>
      <div class="right">
        <h1>${r.name}</h1>
        <p class="txt">${r.text}</p>
        ${r.cut ? `<div class="zoomimg cutout"><img src="${r.cut}" alt=""></div>` : `<div class="zoomimg"><img src="${r.gallery[1] || r.img}" alt=""></div>`}
        <div class="specs">
          <h3>Specifications</h3>
          <div class="row"><span>Metal</span><span>${r.metal}</span></div>
          <div class="row"><span>Stone</span><span>${r.stone}</span></div>
          <div class="row"><span>Made</span><span>By hand, one of a kind</span></div>
          <div class="row"><span>Sizes</span><span>Made to order</span></div>
          <div class="row"><span>Enquire</span><span><a href="https://www.instagram.com/ravinagarkar_/p/${r.ig}/" target="_blank" rel="noopener" style="text-decoration:underline">See on Instagram</a></span></div>
        </div>
        <div class="angles">
          <h3>Every angle <span>${r.gallery.length} photos</span></h3>
          <div class="collage">${r.gallery.map((g, k) => `<button class="shot s${k % 5}" data-k="${k}"><img src="${g}" alt="${r.name}, photo ${k + 1}" loading="lazy"></button>`).join("")}</div>
        </div>
        <div class="more">
          <h3>More rings</h3>
          <div class="strip">${others.map(o => `<a href="ring.html#${o.slug}" title="${o.name}"><img src="${o.cut || o.img}" alt="${o.name}"></a>`).join("")}</div>
        </div>
      </div>`;
    document.body.insertAdjacentHTML("beforeend", `<a class="back" href="index.html">All rings</a>`);
    // klik op een pose: die foto komt groot links in beeld
    const big = $("#bigimg");
    d.querySelectorAll(".shot").forEach(b => b.onclick = () => {
      const k = +b.dataset.k;
      big.classList.add("swap");
      setTimeout(() => { big.src = r.gallery[k]; big.onload = () => big.classList.remove("swap"); }, 180);
      $("#count").textContent = `${k + 1} / ${r.gallery.length}`;
      d.querySelectorAll(".shot").forEach(x => x.classList.toggle("on", x === b));
      if (innerWidth < 900) scrollTo({ top: 0, behavior: "smooth" });
    });
    d.querySelector(".shot")?.classList.add("on");
    addEventListener("keydown", e => {
      if (e.key === "ArrowLeft") location.href = `ring.html#${prev.slug}`;
      if (e.key === "ArrowRight") location.href = `ring.html#${next.slug}`;
    });
  }

  if (!document.body.dataset.page) document.body.dataset.page = "home";
  document.body.dataset.page === "ring" ? ring() : home();
})();
