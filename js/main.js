(() => {
  const S = window.SITE;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const waLink = (text) => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(text)}`;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lenis = null;

  /* ---------- content from config ---------- */
  $$("[data-brand]").forEach((el) => (el.textContent = S.brand));
  document.title = document.title.replace("Cardora", S.brand);
  $$("[data-email]").forEach((el) => { el.href = `mailto:${S.email}`; el.textContent = S.email; });
  $$("[data-call]").forEach((el) => (el.href = `tel:${S.phone}`));

  $("#prodGrid").innerHTML = S.products.map((p) => {
    return `<li class="prod" data-group="${p.group}">
      <div class="prod-art"><img src="${p.image}" alt="" width="640" height="480" loading="lazy"></div>
      <h3>${p.name}</h3><p>${p.spec}</p>
      <a href="${waLink(`Hello, I would like a quote for ${p.name}.`)}" target="_blank" rel="noopener" aria-label="Ask for a quote on ${p.name}">Ask for a quote</a>
    </li>`;
  }).join("");

  $("#fProduct").insertAdjacentHTML("afterbegin", S.products.map((p) => `<option>${p.name}</option>`).join(""));
  $("#fProduct").selectedIndex = 0;

  // styled product list: the real <select> stays (hidden) so the form and preview keep working
  (() => {
    const sel = $("#fProduct"), wrap = document.createElement("div");
    wrap.className = "pick";
    wrap.innerHTML = `<button type="button" class="pick-btn field" aria-haspopup="listbox" aria-expanded="false"><span></span></button><ul class="pick-list" role="listbox" tabindex="-1"></ul>`;
    sel.after(wrap);
    sel.classList.add("pick-native");
    sel.tabIndex = -1;
    const btn = wrap.firstChild, list = wrap.lastChild, label = btn.firstChild;
    list.innerHTML = [...sel.options].map((o, i) => `<li role="option" data-i="${i}">${o.text}</li>`).join("");
    const items = [...list.children];
    let hot = 0;
    const mark = () => items.forEach((li, i) => { li.setAttribute("aria-selected", i === sel.selectedIndex); li.classList.toggle("hot", i === hot); });
    const show = () => { label.textContent = sel.options[sel.selectedIndex].text; mark(); };
    const open = (on) => {
      wrap.classList.toggle("open", on);
      btn.setAttribute("aria-expanded", on);
      if (on) { hot = sel.selectedIndex; mark(); items[hot].scrollIntoView({ block: "nearest" }); }
    };
    const choose = (i) => {
      sel.selectedIndex = i;
      sel.dispatchEvent(new Event("input", { bubbles: true }));
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      show(); open(false); btn.focus();
    };
    btn.addEventListener("click", () => open(!wrap.classList.contains("open")));
    list.addEventListener("click", (e) => { const li = e.target.closest("li"); if (li) choose(+li.dataset.i); });
    list.addEventListener("pointermove", (e) => { const li = e.target.closest("li"); if (li) { hot = +li.dataset.i; mark(); } });
    btn.addEventListener("keydown", (e) => {
      const isOpen = wrap.classList.contains("open");
      if (e.key === "Escape") { open(false); return; }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!isOpen) { open(true); return; }
        hot = Math.max(0, Math.min(items.length - 1, hot + (e.key === "ArrowDown" ? 1 : -1)));
        mark(); items[hot].scrollIntoView({ block: "nearest" });
      } else if ((e.key === "Enter" || e.key === " ") && isOpen) { e.preventDefault(); choose(hot); }
    });
    document.addEventListener("pointerdown", (e) => { if (!wrap.contains(e.target)) open(false); });
    sel.form && sel.form.addEventListener("reset", () => setTimeout(show));
    show();
  })();

  /* ---------- product filter ---------- */
  const press = (group, btn) => $$(".chip-btn", group).forEach((b) => b.setAttribute("aria-pressed", b === btn));
  $$("[data-filter]").forEach((btn) => btn.addEventListener("click", () => {
    press(btn.parentElement, btn);
    const f = btn.dataset.filter;
    $$(".prod").forEach((p) => (p.hidden = f !== "all" && p.dataset.group !== f));
    window.ScrollTrigger?.refresh();
  }));

  /* ---------- name + finish preview ---------- */
  const notes = {
    gloss: "Bright colour with a mirror-like shine.",
    matte: "Soft, glare-free surface that hides fingerprints.",
    frost: "A fine textured surface you can feel.",
    uv: "A raised gloss on chosen shapes, such as your logo."
  };
  $("#nameIn").addEventListener("input", (e) => $$("[data-name]").forEach((n) => (n.textContent = e.target.value.trim() || "Anjali Menon")));
  $$(".chip-btn[data-finish]").forEach((btn) => btn.addEventListener("click", () => {
    press(btn.parentElement, btn);
    $$(".preview").forEach((p) => (p.dataset.finish = btn.dataset.finish));
    $("#finNote").textContent = notes[btn.dataset.finish];
  }));

  /* ---------- quote form ---------- */
  const form = $("#quoteForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fields = $$("[required]", form);
    fields.forEach((f) => f.classList.toggle("is-invalid", !f.value.trim() || !f.checkValidity()));
    const bad = fields.find((f) => f.classList.contains("is-invalid"));
    if (bad) return bad.focus();

    const d = Object.fromEntries(new FormData(form));
    const lines = [`Hello ${S.brand}, I would like a quote.`, `Product: ${d.product}`, `Quantity: ${d.qty}`,
      d.date && `Needed by: ${d.date}`, `Name: ${d.name}`, d.org && `Organisation: ${d.org}`, d.note && `Note: ${d.note}`];
    window.open(waLink(lines.filter(Boolean).join("\n")), "_blank", "noopener");
  });
  form.addEventListener("input", (e) => e.target.classList.remove("is-invalid"));

  /* ---------- navbar, menu, mobile bar ---------- */
  const nav = $("#nav"), burger = $("#burger"), links = $("#navLinks"), bar = $(".mobile-bar");
  const setMenu = (open) => {
    links.classList.toggle("open", open);
    nav.classList.toggle("menu-open", open);
    // on phones the menu covers the screen, so hold the page still behind it
    document.documentElement.classList.toggle("menu-lock", open);
    open ? lenis?.stop() : lenis?.start();
        burger.setAttribute("aria-expanded", open);
  };
  burger.addEventListener("click", () => setMenu(!links.classList.contains("open")));
  addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

  matchMedia("(min-width: 992px)").addEventListener("change", () => setMenu(false));

  // phone quote bar: only after the first screen, and not while the form is on screen
  let formSeen = false;
  const paintBar = () => bar.classList.toggle("away", formSeen || scrollY < innerHeight * 0.6);

  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle("compact", y > 200);
    if (Math.abs(y - lastY) > 40) setMenu(false);
    lastY = y;
    paintBar();
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // hide the sticky quote bar while the form is on screen
  new IntersectionObserver(([e]) => { formSeen = e.isIntersecting; paintBar(); }, { threshold: 0.15 }).observe($("#contact"));

  /* ---------- in-page links ---------- */
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const target = $(a.getAttribute("href"));
    if (!target) return;
    setMenu(false);
    if (!lenis) return;
    e.preventDefault();
    // on phones, stop a little early so the floating nav doesn't cover the section title
    const offset = innerWidth < 992 && target.id !== "story" && target.id !== "top" ? -30 : 0;
    // the pinned section has to be reached by its scroll position, not by where it sits on screen
    const dest = target.id === "industries" && pin ? pin.start : target;
    lenis.scrollTo(dest, { duration: 1.4, offset: dest === target ? offset : 0 });
    history.pushState(null, "", a.getAttribute("href"));
  }));

  /* ---------- quote card fills in as you type ---------- */
  const paintTicket = () => {
    const d = Object.fromEntries(new FormData(form));
    $("#tProduct").textContent = d.product;
    $("#tQty").textContent = d.qty || "Not set";
    $("#tDate").textContent = d.date ? d.date.split("-").reverse().join("/") : "Any date";
    $("#tName").textContent = d.name.trim() || "Your name";
  };
  form.addEventListener("input", paintTicket);
  paintTicket();
  $("[data-wa]").href = waLink(`Hello ${S.brand}, I have a question about cards.`);

  /* ---------- hero cards: choose which one is on top ---------- */
  const fan = $$(".fan-card");
  const bringFront = (card) => {
    const pos = +card.dataset.pos;
    if (!pos) return;
    fan.forEach((c) => { if (+c.dataset.pos < pos) c.dataset.pos = +c.dataset.pos + 1; });
    card.dataset.pos = 0;
    // lift the chosen card clear of the stack while it changes place
    if (window.gsap && !reduced) gsap.fromTo($(".tilt", card), { y: 0 }, { y: -46, duration: 0.25, ease: "power2.out", yoyo: true, repeat: 1, overwrite: "auto" });
  };
  fan.forEach((card) => {
    card.addEventListener("click", () => bringFront(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); bringFront(card); }
    });
  });

  /* ---------- industries: arrow buttons (swiping and trackpads work too) ---------- */
  const view = $("#workView"), prev = $("#workPrev"), next = $("#workNext");
  let pin = null; // set on large screens, where scrolling the page moves the cards
  const distance = () => Math.max(0, $("#workTrack").scrollWidth - view.clientWidth);
  const slide = (dir) => {
    const tile = $(".tile", view);
    const gap = parseFloat(getComputedStyle(tile.parentElement).columnGap) || 0;
    const step = dir * (tile.offsetWidth + gap);
    if (!pin) return view.scrollBy({ left: step, behavior: reduced ? "auto" : "smooth" });
    const to = pin.start + Math.min(distance(), Math.max(0, pin.progress * distance() + step));
    lenis ? lenis.scrollTo(to, { duration: 0.8 }) : scrollTo({ top: to, behavior: "smooth" });
  };
  const paintArrows = () => {
    if (pin) {
      prev.disabled = pin.progress < 0.005;
      next.disabled = pin.progress > 0.995;
      return;
    }
    prev.disabled = view.scrollLeft < 4;
    next.disabled = view.scrollLeft > view.scrollWidth - view.clientWidth - 4;
  };
  prev.addEventListener("click", () => slide(-1));
  next.addEventListener("click", () => slide(1));
  view.addEventListener("scroll", paintArrows, { passive: true });
  addEventListener("resize", paintArrows);
  paintArrows();

  // Without GSAP, or with reduced motion, the page stays as a normal static layout.
  if (reduced || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll ---------- */
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.12 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- hero ---------- */
  const intro = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } })
    .from(".hero-title .line > span", { yPercent: 110, duration: 1.1, stagger: 0.12 })
    .from(".hero-fade", { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.1 }, "-=0.6")
    .from(".fan-card .tilt", { y: innerWidth < 992 ? 36 : 90, scale: 0.96, duration: 1.3, ease: "power3.out", stagger: 0.14, force3D: true }, 0);

  const playIntro = () => Promise.all($$(".fan img").map((img) => img.decode().catch(() => {}))).then(() => requestAnimationFrame(() => intro.play()));
  if (window.pageReady) playIntro();
  else addEventListener("page:ready", playIntro, { once: true });

  // pointer tilt
  const tilt = (zone, card, max) => {
    gsap.set(card, { transformPerspective: 1200 });
    const rx = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3" });
    const ry = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3" });
    const shine = $(".shine", card);
    zone.addEventListener("pointermove", (e) => {
      const r = zone.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      rx(-y * max); ry(x * max);
      shine?.style.setProperty("--shine", `${x * 110}%`);
    });
    zone.addEventListener("pointerleave", () => { rx(0); ry(0); shine?.style.setProperty("--shine", "-38%"); });
  };
  $$(".fan-card").forEach((card) => tilt(card, $(".tilt", card), 22));

  /* ---------- ticker: faster while scrolling ---------- */
  const loop = gsap.to("#ticker", { xPercent: -50, duration: 30, ease: "none", repeat: -1 });
  ScrollTrigger.create({
    onUpdate: (self) => {
      const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 400, 5);
      gsap.fromTo(loop, { timeScale: boost }, { timeScale: 1, duration: 0.8, overwrite: true });
    }
  });

  /* ---------- card story: CSS sticky holds it, each step plays on its own ---------- */
  const story = $("#story"), steps = $$(".step"), rail = $$(".rail button"), shine = $(".rig .shine");
  story.classList.add("story-live");
  let current = 0;
  const show = (i) => {
    if (i === current) return;
    current = i;
    story.dataset.step = i;
    steps.forEach((el, n) => el.classList.toggle("active", n === i));
    rail.forEach((el, n) => (n === i ? el.setAttribute("aria-current", "step") : el.removeAttribute("aria-current")));
  };
  const drift = gsap.quickSetter("#drift", "rotationY", "deg");
  const storyST = ScrollTrigger.create({
    trigger: story, start: "top top", end: "bottom bottom",
    onUpdate: (self) => {
      show(Math.min(steps.length - 1, Math.floor(self.progress * steps.length)));
      // small movement on every scroll, so the card always responds
      const local = (self.progress * steps.length) % 1;
      drift((local - 0.5) * 14);
      shine.style.setProperty("--shine", `${(local - 0.5) * 120}%`);
    }
  });
  rail.forEach((btn, i) => btn.addEventListener("click", () => {
    const y = storyST.start + ((i + 0.5) / steps.length) * (storyST.end - storyST.start);
    lenis ? lenis.scrollTo(y) : scrollTo(0, y);
  }));

  /* ---------- horizontal industries (large screens) ---------- */
  gsap.matchMedia().add("(min-width: 992px) and (min-height: 600px)", () => {
    const work = $("#industries"), track = $("#workTrack");
    work.classList.add("work-pinned");
    view.scrollLeft = 0;
    const tween = gsap.to(track, {
      x: () => -distance(), ease: "none",
      scrollTrigger: {
        trigger: work, start: "top top", end: () => "+=" + distance(), pin: true, scrub: true, invalidateOnRefresh: true,
        onUpdate: paintArrows, onRefresh: (self) => { pin = self; paintArrows(); }
      }
    });
    pin = tween.scrollTrigger;
    paintArrows();
    return () => { pin = null; work.classList.remove("work-pinned"); paintArrows(); };
  });

  /* ---------- badge reel: cord length shows scroll position; pull it and it springs back ---------- */
  const reel = $("#reel"), cord = $(".reel-cord"), pull = $(".reel-pull"), reelCard = $(".reel-card");
  reel.classList.add("on");
  const state = { progress: 0, tug: 0 };
  const drawCord = () => (cord.style.height = `${Math.max(40, 40 + state.progress * Math.max(0, innerHeight - 290) + state.tug)}px`);
  const swingTo = gsap.quickTo(pull, "rotation", { duration: 0.35, ease: "power2" });
  const rest = gsap.delayedCall(0.15, () => gsap.to(pull, { rotation: 0, duration: 1.8, ease: "elastic.out(1, 0.3)", overwrite: true })).pause();
  ScrollTrigger.create({
    start: 0, end: "max",
    onRefresh: (self) => { state.progress = self.progress; drawCord(); },
    onUpdate: (self) => {
      state.progress = self.progress;
      drawCord();
      if (grab) return;
      swingTo(gsap.utils.clamp(-9, 9, self.getVelocity() / 220));
      rest.restart(true);
    }
  });

  // drag in any direction: the cord points at the pointer and stretches to reach it, then springs back
  const disc = $(".reel-disc");
  let grab = null, dragged = false;
  const anchor = () => { const r = disc.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom - 6 }; };
  const baseLen = () => 40 + state.progress * Math.max(0, innerHeight - 290);
  reelCard.addEventListener("pointerdown", (e) => {
    const a = anchor();
    grab = { x: e.clientX, y: e.clientY, offset: Math.hypot(e.clientX - a.x, e.clientY - a.y) - cord.offsetHeight };
    dragged = false;
    reelCard.setPointerCapture(e.pointerId);
    gsap.killTweensOf(state); gsap.killTweensOf(pull); rest.pause();
  });
  reelCard.addEventListener("pointermove", (e) => {
    if (!grab) return;
    if (Math.hypot(e.clientX - grab.x, e.clientY - grab.y) > 6) dragged = true;
    const a = anchor(), dx = e.clientX - a.x, dy = e.clientY - a.y;
    state.tug = Math.max(40, Math.hypot(dx, dy) - grab.offset) - baseLen();
    gsap.set(pull, { rotation: Math.atan2(-dx, dy) * 180 / Math.PI });
    drawCord();
  });
  const letGo = () => {
    if (!grab) return;
    grab = null;
    gsap.to(state, { tug: 0, duration: 1.3, ease: "elastic.out(1, 0.35)", onUpdate: drawCord });
    gsap.to(pull, { rotation: 0, duration: 1.6, ease: "elastic.out(1, 0.3)" });
  };
  reelCard.addEventListener("pointerup", letGo);
  reelCard.addEventListener("pointercancel", letGo);
  // a pull is not a click
  reel.addEventListener("click", (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);

  /* ---------- industry cards: tilt towards the pointer ---------- */
  $$(".tile").forEach((tile) => {
    const shot = $(".shot", tile);
    gsap.set(shot, { transformPerspective: 900, rotation: -3 });
    const rx = gsap.quickTo(shot, "rotationX", { duration: 0.4 });
    const ry = gsap.quickTo(shot, "rotationY", { duration: 0.4 });
    tile.addEventListener("pointermove", (e) => {
      const r = tile.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      rx((0.5 - y) * 18); ry((x - 0.5) * 18);
      shot.style.setProperty("--gx", `${x * 100}%`);
      shot.style.setProperty("--gy", `${y * 100}%`);
    });
    tile.addEventListener("pointerleave", () => { rx(0); ry(0); });
  });

  /* ---------- counters + checklist ---------- */
  $$("[data-count]").forEach((el) => {
    const n = { v: 0 };
    gsap.to(n, {
      v: +el.dataset.count, duration: 1.8, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
      onStart: () => (el.textContent = "0" + el.dataset.suffix),
      onUpdate: () => (el.textContent = Math.round(n.v) + el.dataset.suffix)
    });
  });

  const checks = $("#checks");
  checks.classList.add("waiting");
  ScrollTrigger.create({
    trigger: checks, start: "top 75%", once: true,
    onEnter: () => $$("li", checks).forEach((li, i) => setTimeout(() => li.classList.add("done"), i * 250))
  });

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener("load", () => ScrollTrigger.refresh());
  document.addEventListener("shown.bs.collapse", () => ScrollTrigger.refresh());
  document.addEventListener("hidden.bs.collapse", () => ScrollTrigger.refresh());
})();
