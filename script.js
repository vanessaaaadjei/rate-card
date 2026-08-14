const pricing = {
  landing: {
    label: "Landing / marketing",
    short: "Landing",
    note: {
      small: "One page or a short site: hero, sections, form/CTA. Clear brief, little custom logic.",
      medium: "Multi-page marketing site or template system — blog/CMS, light animation, a few form flows.",
      large: "Full site system: many templates, content tooling, richer motion, campaigns, and ongoing structure.",
    },
    weeks: { small: [1, 3], medium: [2, 4], large: [4, 8] },
    ranges: {
      small: [6000, 12000],
      medium: [12000, 22000],
      large: [22000, 40000],
    },
  },
  mvp: {
    label: "MVP / web app",
    short: "MVP",
    note: {
      small: "One core loop only. Few screens. Auth optional. Built to validate, not scale forever.",
      medium: "Real usable product: accounts, several flows, solid data model, polished UI for early customers.",
      large: "Multi-role product with complex rules, admin tools, and room to grow — usually phased.",
    },
    weeks: { small: [3, 5], medium: [5, 8], large: [8, 12] },
    ranges: {
      small: [15000, 28000],
      medium: [28000, 55000],
      large: [55000, 120000],
    },
  },
  mobile: {
    label: "Mobile app",
    short: "Mobile",
    note: {
      small: "Few core screens, one main journey. Feature set stays tight.",
      medium: "Full everyday app: auth, several features, notifications, both platforms.",
      large: "Complex app: many roles/features, payments, deep device/API work, store release support.",
    },
    weeks: { small: [4, 6], medium: [6, 10], large: [10, 16] },
    ranges: {
      small: [18000, 35000],
      medium: [35000, 70000],
      large: [70000, 150000],
    },
  },
  api: {
    label: "API / backend",
    short: "API",
    note: {
      small: "Thin backend for one client: auth + a small set of endpoints and clean models.",
      medium: "Broader API: permissions, validations, a few integrations, docs, production basics.",
      large: "Platform backend: multiple consumers, complex domains, jobs/queues, monitoring.",
    },
    weeks: { small: [2, 4], medium: [4, 7], large: [7, 12] },
    ranges: {
      small: [12000, 22000],
      medium: [22000, 45000],
      large: [45000, 90000],
    },
  },
  redesign: {
    label: "Redesign / refactor",
    short: "Redesign",
    note: {
      small: "Refresh or clean up one screen/module. Same product shape — better UI or clearer code.",
      medium: "Redesign + refactor across key areas: navigation, main flows, structure improvements.",
      large: "Deep modernization of a mature codebase: architecture, UX, performance.",
    },
    weeks: { small: [2, 3], medium: [4, 7], large: [8, 12] },
    ranges: {
      small: [10000, 18000],
      medium: [18000, 40000],
      large: [40000, 80000],
    },
  },
  integration: {
    label: "Integrations",
    short: "Integrations",
    note: {
      small: "Wire 1–2 services (payments, SMS, email, maps) with errors handled and basic docs.",
      medium: "Several systems: webhooks, sync jobs, retries, and operational visibility.",
      large: "Integration hub across many vendors — reliability, mapping, and scale.",
    },
    weeks: { small: [1, 3], medium: [3, 6], large: [6, 10] },
    ranges: {
      small: [8000, 15000],
      medium: [15000, 32000],
      large: [32000, 65000],
    },
  },
};

const sizeLabels = { small: "Small", medium: "Medium", large: "Large" };
const sizeKeys = ["small", "medium", "large"];
const typeOrder = ["landing", "mvp", "mobile", "api", "redesign", "integration"];
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const MAX_TIMELINE_WEEKS = 16;

let selectedTypes = new Set(["landing"]);
let selectedSize = "small";
let displayMin = 6000;
let displayMax = 12000;
let minFrame = null;
let maxFrame = null;

const quoteLinesEl = document.getElementById("quote-lines");
const labelEl = document.getElementById("estimate-label");
const totalLabelEl = document.getElementById("estimate-total-label");
const minEl = document.getElementById("estimate-min");
const maxEl = document.getElementById("estimate-max");
const plusEl = document.getElementById("estimate-plus");
const breakdownEl = document.getElementById("estimate-breakdown");
const noteEl = document.getElementById("estimate-note");
const metaEl = document.getElementById("estimate-meta");
const caveatEl = document.getElementById("estimate-caveat");
const estimator = document.getElementById("estimator");
const sizeRange = document.getElementById("size-range");
const timelineFill = document.getElementById("timeline-fill");
const timelineLabel = document.getElementById("timeline-label");
const stickyEstimate = document.getElementById("sticky-estimate");
const stickyLabel = document.getElementById("sticky-label");
const stickyPrice = document.getElementById("sticky-price");
const loader = document.getElementById("loader");
const nav = document.getElementById("nav");
const navMenu = document.getElementById("nav-menu");
const mobileNav = document.getElementById("mobile-nav");

function formatMoney(value) {
  return `GH¢${Math.round(value).toLocaleString("en-GH")}`;
}

function formatRange(min, max, openEnded) {
  return `${formatMoney(min)} – ${formatMoney(max)}${openEnded ? "+" : ""}`;
}

function engagementHint(count, size) {
  if (count > 1 || size === "large") return "Phased build or monthly retainer";
  if (size === "medium") return "Fixed project or weekly sprints";
  return "Often billed as a fixed project";
}

function weekText(weekMin, weekMax) {
  return weekMax > 12 ? `${weekMin}–${weekMax}+ weeks` : `${weekMin}–${weekMax} weeks`;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function animateMoney(el, from, to, openEnded, isMax) {
  if (!el) return;

  if (prefersReducedMotion) {
    el.textContent = formatMoney(to);
    if (isMax) {
      displayMax = to;
      if (plusEl) plusEl.hidden = !openEnded;
    } else {
      displayMin = to;
    }
    return;
  }

  if (isMax && maxFrame) cancelAnimationFrame(maxFrame);
  if (!isMax && minFrame) cancelAnimationFrame(minFrame);

  const duration = 450;
  const start = performance.now();

  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    const value = from + (to - from) * easeOutCubic(t);
    el.textContent = formatMoney(value);

    if (isMax) {
      displayMax = value;
      if (plusEl) plusEl.hidden = !openEnded;
    } else {
      displayMin = value;
    }

    if (t < 1) {
      const id = requestAnimationFrame(tick);
      if (isMax) maxFrame = id;
      else minFrame = id;
    } else if (isMax) {
      maxFrame = null;
      displayMax = to;
    } else {
      minFrame = null;
      displayMin = to;
    }
  }

  const id = requestAnimationFrame(tick);
  if (isMax) maxFrame = id;
  else minFrame = id;
}

function calcTotals(size) {
  const types = typeOrder.filter((key) => selectedTypes.has(key));
  const packs = types.map((key) => pricing[key]);
  let min = 0;
  let max = 0;
  let weekMin = 0;
  let weekMax = 0;
  const lines = [];

  packs.forEach((pack) => {
    const [lo, hi] = pack.ranges[size];
    const [wLo, wHi] = pack.weeks[size];
    min += lo;
    max += hi;
    weekMin += wLo;
    weekMax += wHi;
    lines.push(`${pack.short}: ${formatRange(lo, hi, size === "large")}`);
  });

  return {
    types,
    packs,
    min,
    max,
    weekMin,
    weekMax,
    lines,
    openEnded: size === "large",
    labels: packs.map((pack) => pack.label),
    shorts: packs.map((pack) => pack.short),
  };
}

function setTypeActive(key, active) {
  document.querySelectorAll(`[data-type="${key}"]`).forEach((button) => {
    button.classList.toggle("is-active", active);
    if (button.hasAttribute("aria-pressed")) {
      button.setAttribute("aria-pressed", active ? "true" : "false");
    }
  });
}

function toggleType(key) {
  if (!key || !pricing[key]) return;

  if (selectedTypes.has(key)) {
    if (selectedTypes.size === 1) return;
    selectedTypes.delete(key);
    setTypeActive(key, false);
  } else {
    selectedTypes.add(key);
    setTypeActive(key, true);
  }

  updateEstimate();
}

function syncSizeButtons() {
  document.querySelectorAll("[data-size]").forEach((button) => {
    const active = button.getAttribute("data-size") === selectedSize;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });
}

function syncMatrix() {
  document.querySelectorAll("[data-matrix]").forEach((row) => {
    const key = row.getAttribute("data-matrix");
    row.classList.toggle("is-active", selectedTypes.has(key));
    row.querySelectorAll("[data-size-col]").forEach((cell) => {
      cell.classList.toggle(
        "is-size-active",
        selectedTypes.has(key) && cell.getAttribute("data-size-col") === selectedSize
      );
    });
  });
}

function syncSizeSlider() {
  if (!sizeRange) return;
  sizeRange.value = String(sizeKeys.indexOf(selectedSize));
  sizeRange.setAttribute("aria-valuetext", sizeLabels[selectedSize]);
}

function syncTimeline(weekMin, weekMax) {
  if (!timelineFill || !timelineLabel) return;
  timelineLabel.textContent = weekText(weekMin, weekMax);
  timelineFill.style.width = `${Math.min(100, Math.max(8, (weekMax / MAX_TIMELINE_WEEKS) * 100))}%`;
}

function syncCompare() {
  sizeKeys.forEach((size) => {
    const totals = calcTotals(size);
    const priceNode = document.getElementById(`compare-${size}`);
    const weeksEl = document.getElementById(`compare-${size}-weeks`);
    const card = document.querySelector(`[data-compare="${size}"]`);
    if (priceNode) priceNode.textContent = formatRange(totals.min, totals.max, totals.openEnded);
    if (weeksEl) weeksEl.textContent = weekText(totals.weekMin, totals.weekMax);
    if (card) card.classList.toggle("is-current", size === selectedSize);
  });
}

function syncSticky(label, totalText) {
  if (stickyLabel) stickyLabel.textContent = label;
  if (stickyPrice) stickyPrice.textContent = totalText;
}

function syncQuoteLines(totals) {
  if (!quoteLinesEl) return;
  quoteLinesEl.innerHTML = totals.packs
    .map((pack) => {
      const [lo, hi] = pack.ranges[selectedSize];
      return `<div class="invoice-line"><span>${pack.label}</span><span>${formatRange(lo, hi, totals.openEnded)}</span></div>`;
    })
    .join("");
}

function updateEstimate() {
  const totals = calcTotals(selectedSize);
  if (!totals.types.length || !labelEl || !noteEl || !metaEl) return;

  const totalText = formatRange(totals.min, totals.max, totals.openEnded);
  const shortLabel = `${totals.shorts.join(" + ")} · ${sizeLabels[selectedSize]}`;

  labelEl.textContent = `${totals.labels.join(" + ")} · ${sizeLabels[selectedSize]}`;
  if (totalLabelEl) {
    totalLabelEl.textContent =
      totals.types.length > 1 ? "Estimated total (before overlap)" : "Estimated range";
  }

  animateMoney(minEl, displayMin, totals.min, totals.openEnded, false);
  animateMoney(maxEl, displayMax, totals.max, totals.openEnded, true);

  syncQuoteLines(totals);

  if (breakdownEl) {
    breakdownEl.hidden = true;
    breakdownEl.textContent = "";
  }

  if (caveatEl) caveatEl.hidden = totals.types.length < 2;

  noteEl.textContent =
    totals.types.length === 1
      ? totals.packs[0].note[selectedSize]
      : `Stacked starting total for ${totals.types.length} types at ${sizeLabels[selectedSize].toLowerCase()} size.`;

  metaEl.textContent = engagementHint(totals.types.length, selectedSize);

  syncSizeButtons();
  syncTimeline(totals.weekMin, totals.weekMax);
  syncCompare();
  syncSticky(shortLabel, totalText);
  syncMatrix();
  syncSizeSlider();
}

document.querySelectorAll("[data-type]").forEach((button) => {
  button.addEventListener("click", () => toggleType(button.getAttribute("data-type")));
});

document.querySelectorAll("[data-jump-type]").forEach((link) => {
  link.addEventListener("click", () => {
    const key = link.getAttribute("data-jump-type");
    if (!key || !pricing[key]) return;
    selectedTypes = new Set([key]);
    typeOrder.forEach((type) => setTypeActive(type, selectedTypes.has(type)));
    updateEstimate();
  });
});

if (sizeRange) {
  sizeRange.addEventListener("input", () => {
    selectedSize = sizeKeys[Number(sizeRange.value)] || "small";
    updateEstimate();
  });
}

document.querySelectorAll("[data-size]").forEach((button) => {
  button.addEventListener("click", () => {
    selectedSize = button.getAttribute("data-size") || "small";
    updateEstimate();
  });
});

document.querySelectorAll("[data-compare]").forEach((card) => {
  card.addEventListener("click", () => {
    selectedSize = card.getAttribute("data-compare") || "small";
    updateEstimate();
  });
});

function setupLoader() {
  document.body.classList.add("is-loading");
  const finish = () => {
    loader?.classList.add("is-done");
    document.body.classList.remove("is-loading");
    nav?.classList.add("is-ready");
  };
  window.setTimeout(finish, prefersReducedMotion ? 0 : 1100);
}

function setupNav() {
  if (!nav) return;
  const update = () => nav.classList.toggle("is-scrolled", window.scrollY > 24);
  window.addEventListener("scroll", update, { passive: true });
  update();

  if (navMenu && mobileNav) {
    navMenu.addEventListener("click", () => {
      const open = mobileNav.hasAttribute("hidden");
      if (open) mobileNav.removeAttribute("hidden");
      else mobileNav.setAttribute("hidden", "");
      navMenu.setAttribute("aria-expanded", open ? "true" : "false");
    });
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileNav.setAttribute("hidden", "");
        navMenu.setAttribute("aria-expanded", "false");
      });
    });
  }
}

function setupReveals() {
  const nodes = document.querySelectorAll(".reveal");
  if (prefersReducedMotion) {
    nodes.forEach((node) => node.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );
  nodes.forEach((node) => io.observe(node));
}

function setupStickyEstimate() {
  if (!stickyEstimate || !estimator) return;

  new IntersectionObserver(
    ([entry]) => {
      const past = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      stickyEstimate.classList.toggle("is-visible", past);
    },
    { threshold: 0 }
  ).observe(estimator);

  const contact = document.getElementById("contact");
  if (contact) {
    new IntersectionObserver(
      ([entry]) => {
        stickyEstimate.classList.toggle("is-hidden-by-contact", entry.isIntersecting);
      },
      { threshold: 0.2 }
    ).observe(contact);
  }
}

function setupScrollCue() {
  const cue = document.querySelector(".scroll-cue");
  if (!cue) return;
  const update = () => {
    cue.style.opacity = window.scrollY > 120 ? "0" : "1";
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
}

function setupQuotes() {
  const section = document.getElementById("quotes");
  const stage = document.getElementById("quotes-stage");
  const textEl = document.getElementById("quotes-text");
  const avatarEl = document.getElementById("quotes-avatar");
  const nameEl = document.getElementById("quotes-name");
  const roleEl = document.getElementById("quotes-role");
  if (!section || !stage || !textEl || !avatarEl || !nameEl || !roleEl) return;

  const dots = [...stage.querySelectorAll(".quotes__dot")];
  const notes = [
    {
      text: "Ernest Chemists Ltd — ecommerce app on Google Play for pharmacy products, prescription uploads, and doorstep delivery. Built for fast, often-repeat orders.",
      initials: "01",
      name: "Ernest Chemists",
      role: "Google Play · live",
    },
    {
      text: "Ahenfie Natural Spices — brand website at lynpens.com with product story and catalog, built mobile-first because most traffic arrives from a phone.",
      initials: "02",
      name: "Ahenfie Natural Spices",
      role: "lynpens.com",
    },
    {
      text: "CommerceTrail — store manager overview so operators stop chasing numbers by hand: top stores, paid vs pending, and daily totals across 22 locations.",
      initials: "03",
      name: "CommerceTrail",
      role: "Mobile · monitoring",
    },
    {
      text: "ECL Rider App — dispatch, live tracking, and delivery-code verification, built to stay legible when a rider is one-handed on a bike.",
      initials: "04",
      name: "ECL Rider App",
      role: "Mobile · logistics",
    },
  ];

  let index = 0;
  let timer = 0;
  let running = false;
  let paused = false;
  let swapTimer = 0;

  function show(i, animate) {
    const note = notes[i];
    const apply = () => {
      textEl.textContent = note.text;
      avatarEl.textContent = note.initials;
      nameEl.textContent = note.name;
      roleEl.textContent = note.role;
      dots.forEach((dot, n) => {
        const on = n === i;
        dot.classList.toggle("is-active", on);
        dot.setAttribute("aria-selected", on ? "true" : "false");
      });
      stage.classList.remove("is-swap");
    };

    if (!animate || prefersReducedMotion) {
      apply();
      return;
    }

    stage.classList.add("is-swap");
    window.clearTimeout(swapTimer);
    swapTimer = window.setTimeout(apply, 220);
  }

  function start() {
    if (running) return;
    running = true;
    show(index, false);
    if (prefersReducedMotion) return;
    timer = window.setInterval(() => {
      if (paused) return;
      index = (index + 1) % notes.length;
      show(index, true);
    }, 5200);
  }

  function stop() {
    running = false;
    window.clearInterval(timer);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => {
      index = i;
      show(i, true);
    });
  });

  stage.addEventListener("mouseenter", () => {
    paused = true;
  });
  stage.addEventListener("mouseleave", () => {
    paused = false;
  });
  stage.addEventListener("focusin", () => {
    paused = true;
  });
  stage.addEventListener("focusout", () => {
    paused = false;
  });

  const io = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) start();
      else stop();
    },
    { threshold: 0.3 }
  );
  io.observe(section);
}

function setupStackMotion() {
  const stage = document.getElementById("stack-stage");
  const section = document.getElementById("stack");
  const linesEl = document.getElementById("term-lines");
  const typedEl = document.getElementById("term-typed");
  if (!stage || !section || !linesEl || !typedEl) return;

  const sessions = [
    {
      cmd: "stack list --group web",
      lines: [
        { text: "# web", cls: "term__line--dim" },
        { text: "react          next.js", cls: "term__line--out" },
        { text: "typescript     ui systems", cls: "term__line--out" },
        { text: "ok — lean frontends that stay maintainable", cls: "term__line--ok" },
      ],
    },
    {
      cmd: "stack list --group mobile",
      lines: [
        { text: "# mobile", cls: "term__line--dim" },
        { text: "flutter        dart", cls: "term__line--out" },
        { text: "push           app stores", cls: "term__line--out" },
        { text: "ok — one codebase, ship to both platforms", cls: "term__line--ok" },
      ],
    },
    {
      cmd: "stack list --group backend",
      lines: [
        { text: "# backend", cls: "term__line--dim" },
        { text: "node           python", cls: "term__line--out" },
        { text: "postgres       firebase", cls: "term__line--out" },
        { text: "ok — APIs and data without the bloat", cls: "term__line--ok" },
      ],
    },
    {
      cmd: "stack list --group ship",
      lines: [
        { text: "# ship", cls: "term__line--dim" },
        { text: "rest           auth", cls: "term__line--out" },
        { text: "handoff        monitoring", cls: "term__line--out" },
        { text: "ok — deployed with a clean trail", cls: "term__line--ok" },
      ],
    },
  ];

  let session = 0;
  let running = false;
  let aborted = false;
  const timers = [];

  function later(fn, ms) {
    const id = window.setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function clearTimers() {
    while (timers.length) window.clearTimeout(timers.pop());
  }

  function addLine(text, cls) {
    const p = document.createElement("p");
    p.className = `term__line ${cls || ""}`.trim();
    p.textContent = text;
    linesEl.appendChild(p);
    return p;
  }

  function paintStatic(i) {
    const s = sessions[i];
    linesEl.innerHTML = "";
    addLine(`$ ${s.cmd}`, "term__line--cmd");
    s.lines.forEach((line) => addLine(line.text, line.cls));
    typedEl.textContent = "";
  }

  function typeCommand(text, done) {
    typedEl.textContent = "";
    let i = 0;
    const tick = () => {
      if (aborted) return;
      if (i >= text.length) {
        later(done, 280);
        return;
      }
      typedEl.textContent += text[i];
      i += 1;
      later(tick, 28 + Math.random() * 36);
    };
    tick();
  }

  function revealOutputs(lines, done) {
    let i = 0;
    const next = () => {
      if (aborted) return;
      if (i >= lines.length) {
        later(done, 1600);
        return;
      }
      addLine(lines[i].text, lines[i].cls);
      i += 1;
      later(next, 220);
    };
    next();
  }

  function playSession(i) {
    if (aborted) return;
    const s = sessions[i];
    linesEl.innerHTML = "";
    typedEl.textContent = "";

    typeCommand(s.cmd, () => {
      if (aborted) return;
      addLine(`$ ${s.cmd}`, "term__line--cmd");
      typedEl.textContent = "";
      revealOutputs(s.lines, () => {
        if (aborted) return;
        session = (i + 1) % sessions.length;
        playSession(session);
      });
    });
  }

  function start() {
    if (running) return;
    running = true;
    aborted = false;
    if (prefersReducedMotion) {
      paintStatic(0);
      return;
    }
    playSession(session);
  }

  function stop() {
    running = false;
    aborted = true;
    clearTimers();
  }

  const io = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        aborted = false;
        start();
      } else {
        stop();
      }
    },
    { threshold: 0.25 }
  );
  io.observe(section);
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function setupHighlighters() {
  const nodes = document.querySelectorAll("[data-hl]");
  if (!nodes.length) return;

  nodes.forEach((node) => {
    const type = node.getAttribute("data-hl");
    const color = node.getAttribute("data-hl-color") || "#00BFFF";
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 100 40");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("stroke", color);
    path.setAttribute("pathLength", "1");
    if (type === "circle") {
      path.setAttribute(
        "d",
        "M8 22 C12 6, 88 4, 92 20 C96 34, 18 38, 10 24 C6 18, 20 10, 48 8"
      );
    } else {
      path.setAttribute("d", "M4 34 C28 30, 70 36, 96 30");
    }
    svg.appendChild(path);
    node.appendChild(svg);
  });

  const arm = () => {
    nodes.forEach((node) => node.classList.add("is-on"));
  };

  const section = document.getElementById("people");
  if (!section || prefersReducedMotion) {
    arm();
    return;
  }

  const io = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        arm();
        io.disconnect();
      }
    },
    { threshold: 0.35 }
  );
  io.observe(section);
}

function setupCommitStream() {
  const section = document.getElementById("people");
  const rail = document.getElementById("commit-rail");
  if (!section || !rail) return;

  const commits = [
    { hash: "a3f91c2", type: "feat", msg: "ernest-chemists: product catalog v1", meta: "Accra · 09:14" },
    { hash: "c81e04b", type: "fix", msg: "ernest-chemists: checkout flow edge case", meta: "Accra · 11:02" },
    { hash: "9d2bb17", type: "feat", msg: "lynpens: ship brand homepage", meta: "Accra · 13:40" },
    { hash: "e4c70aa", type: "chore", msg: "lynpens: mobile layout polish", meta: "Accra · 15:18" },
    { hash: "12af8de", type: "feat", msg: "commercetrail: order monitor home screen", meta: "Accra · 16:05" },
    { hash: "77b0c31", type: "fix", msg: "commercetrail: alert threshold tuning", meta: "Accra · 17:22" },
    { hash: "b9e156f", type: "feat", msg: "ecl-rider: rider dispatch screen", meta: "Accra · 18:01" },
    { hash: "5f3ad90", type: "feat", msg: "ecl-rider: live tracking map", meta: "Accra · 19:44" },
    { hash: "0c8d2e1", type: "chore", msg: "ci: green build before handoff", meta: "Accra · 20:10" },
    { hash: "d61a4fc", type: "feat", msg: "ernest-chemists: cart persistence", meta: "Accra · 21:03" },
    { hash: "8a7e29b", type: "fix", msg: "ecl-rider: handoff status sync", meta: "Accra · 21:47" },
    { hash: "f02c15a", type: "docs", msg: "commercetrail: launch runbook", meta: "Accra · 22:16" },
  ];

  // Duplicate for seamless vertical loop
  const feed = [...commits, ...commits];
  rail.innerHTML = feed
    .map(
      (c) => `
      <div class="commit-stream__line">
        <span class="commit-stream__hash">${c.hash}</span>
        <span class="commit-stream__msg"><span class="tag tag--${c.type}">${c.type}:</span> ${c.msg}</span>
        <span class="commit-stream__meta">${c.meta}</span>
      </div>`
    )
    .join("");

  const lines = [...rail.querySelectorAll(".commit-stream__line")];
  let offset = 0;
  let running = false;
  let raf = 0;
  let last = 0;
  let half = 0;

  function measure() {
    half = rail.scrollHeight / 2;
  }

  function markHot() {
    const sectionRect = section.getBoundingClientRect();
    const focusY = sectionRect.top + sectionRect.height * 0.58;
    let best = null;
    let bestDist = Infinity;
    lines.forEach((line) => {
      const r = line.getBoundingClientRect();
      const mid = r.top + r.height / 2;
      const dist = Math.abs(mid - focusY);
      line.classList.toggle("is-hot", false);
      if (dist < bestDist) {
        bestDist = dist;
        best = line;
      }
    });
    if (best) best.classList.add("is-hot");
  }

  function tick(now) {
    if (!running) return;
    const dt = Math.min(0.05, (last ? now - last : 16) / 1000);
    last = now;
    offset += dt * 38;
    if (half > 0 && offset >= half) offset -= half;
    rail.style.transform = `translate(-50%, ${-offset}px)`;
    markHot();
    raf = requestAnimationFrame(tick);
  }

  function start() {
    if (running) return;
    if (prefersReducedMotion) {
      rail.style.transform = "translate(-50%, 0)";
      if (lines[2]) lines[2].classList.add("is-hot");
      return;
    }
    running = true;
    last = 0;
    raf = requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  measure();
  start();

  window.addEventListener("resize", () => {
    measure();
  });

  const io = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) start();
      else stop();
    },
    { threshold: 0.08 }
  );
  io.observe(section);
}

setupLoader();
setupNav();
setupReveals();
setupScrollCue();
setupStackMotion();
setupQuotes();
setupHighlighters();
setupCommitStream();
updateEstimate();
setupStickyEstimate();

const footerYear = document.getElementById("footer-year");
if (footerYear) footerYear.textContent = String(new Date().getFullYear());
