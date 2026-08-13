const pricing = {
  landing: {
    label: "Landing / marketing",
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

const sizeLabels = {
  small: "Small",
  medium: "Medium",
  large: "Large",
};

const sizeKeys = ["small", "medium", "large"];
const typeOrder = ["landing", "mvp", "mobile", "api", "redesign", "integration"];
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const MAX_TIMELINE_WEEKS = 16;

let selectedTypes = new Set(["landing"]);
let selectedSize = "small";
let currentMin = 6000;
let currentMax = 12000;
let animFrame = null;

const labelEl = document.getElementById("estimate-label");
const totalLabelEl = document.getElementById("estimate-total-label");
const rangeEl = document.getElementById("estimate-range");
const minEl = document.getElementById("estimate-min");
const maxEl = document.getElementById("estimate-max");
const plusEl = document.getElementById("estimate-plus");
const breakdownEl = document.getElementById("estimate-breakdown");
const noteEl = document.getElementById("estimate-note");
const metaEl = document.getElementById("estimate-meta");
const caveatEl = document.getElementById("estimate-caveat");
const resultEl = document.querySelector(".estimator__result");
const sizeRange = document.getElementById("size-range");
const timelineFill = document.getElementById("timeline-fill");
const timelineLabel = document.getElementById("timeline-label");
const stickyEstimate = document.getElementById("sticky-estimate");
const stickyLabel = document.getElementById("sticky-label");
const stickyPrice = document.getElementById("sticky-price");
const themeToggle = document.getElementById("theme-toggle");
const estimator = document.getElementById("estimator");

function formatMoney(value) {
  return `GH¢${Math.round(value).toLocaleString("en-GH")}`;
}

function formatRange(min, max, openEnded) {
  const suffix = openEnded ? "+" : "";
  return `${formatMoney(min)} – ${formatMoney(max)}${suffix}`;
}

function engagementHint(count, size) {
  if (count > 1 || size === "large") return "Phased build or monthly retainer";
  if (size === "medium") return "Fixed project or weekly sprints";
  return "Often billed as a fixed project";
}

function weekText(weekMin, weekMax) {
  return weekMax > 12
    ? `${weekMin}–${weekMax}+ weeks`
    : `${weekMin}–${weekMax} weeks`;
}

function pulse(el, className) {
  if (!el || prefersReducedMotion) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function animateMoney(fromMin, fromMax, toMin, toMax, openEnded) {
  if (!minEl || !maxEl) return;

  if (prefersReducedMotion) {
    minEl.textContent = formatMoney(toMin);
    maxEl.textContent = formatMoney(toMax);
    if (plusEl) plusEl.hidden = !openEnded;
    currentMin = toMin;
    currentMax = toMax;
    return;
  }

  if (animFrame) cancelAnimationFrame(animFrame);
  const duration = 420;
  const start = performance.now();

  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    const e = easeOutCubic(t);
    minEl.textContent = formatMoney(fromMin + (toMin - fromMin) * e);
    maxEl.textContent = formatMoney(fromMax + (toMax - fromMax) * e);
    if (plusEl) plusEl.hidden = !openEnded;

    if (t < 1) {
      animFrame = requestAnimationFrame(tick);
    } else {
      currentMin = toMin;
      currentMax = toMax;
      animFrame = null;
    }
  }

  animFrame = requestAnimationFrame(tick);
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
    lines.push(`${pack.label}: ${formatRange(lo, hi, size === "large")}`);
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
  const index = sizeKeys.indexOf(selectedSize);
  sizeRange.value = String(index);
  sizeRange.setAttribute("aria-valuetext", sizeLabels[selectedSize]);
  document.querySelectorAll("[data-size-label]").forEach((label) => {
    label.classList.toggle(
      "is-active",
      label.getAttribute("data-size-label") === selectedSize
    );
  });
}

function syncTimeline(weekMin, weekMax) {
  if (!timelineFill || !timelineLabel) return;
  timelineLabel.textContent = weekText(weekMin, weekMax);
  const pct = Math.min(100, Math.max(8, (weekMax / MAX_TIMELINE_WEEKS) * 100));
  timelineFill.style.width = `${pct}%`;
}

function syncCompare() {
  sizeKeys.forEach((size) => {
    const totals = calcTotals(size);
    const priceEl = document.getElementById(`compare-${size}`);
    const weeksEl = document.getElementById(`compare-${size}-weeks`);
    const card = document.querySelector(`[data-compare="${size}"]`);
    if (priceEl) {
      priceEl.textContent = formatRange(totals.min, totals.max, totals.openEnded);
    }
    if (weeksEl) {
      weeksEl.textContent = weekText(totals.weekMin, totals.weekMax);
    }
    if (card) {
      card.classList.toggle("is-current", size === selectedSize);
    }
  });
}

function syncSticky(label, totalText) {
  if (stickyLabel) stickyLabel.textContent = label;
  if (stickyPrice) stickyPrice.textContent = totalText;
}

function updateEstimate() {
  const totals = calcTotals(selectedSize);
  if (!totals.types.length || !labelEl || !noteEl || !metaEl) return;

  const totalText = formatRange(totals.min, totals.max, totals.openEnded);
  const shortLabel = `${totals.labels
    .map((label) => label.split(" / ")[0])
    .join(" + ")} · ${sizeLabels[selectedSize]}`;

  labelEl.textContent = `${totals.labels.join(" + ")} · ${sizeLabels[selectedSize]}`;
  if (totalLabelEl) {
    totalLabelEl.textContent =
      totals.types.length > 1 ? "Starting total (before overlap)" : "Starting range";
  }

  animateMoney(currentMin, currentMax, totals.min, totals.max, totals.openEnded);
  pulse(rangeEl, "is-ticking");
  pulse(resultEl, "is-updating");

  if (breakdownEl) {
    if (totals.types.length > 1) {
      breakdownEl.hidden = false;
      breakdownEl.textContent = totals.lines.join(" · ");
    } else {
      breakdownEl.hidden = true;
      breakdownEl.textContent = "";
    }
  }

  if (caveatEl) caveatEl.hidden = totals.types.length < 2;

  if (totals.types.length === 1) {
    noteEl.textContent = totals.packs[0].note[selectedSize];
  } else {
    noteEl.textContent = `Stacked starting total for ${totals.types.length} types at ${sizeLabels[selectedSize].toLowerCase()} size.`;
  }

  metaEl.textContent = `Typical timeline: ${weekText(
    totals.weekMin,
    totals.weekMax
  )} · ${engagementHint(totals.types.length, selectedSize)}`;

  syncTimeline(totals.weekMin, totals.weekMax);
  syncCompare();
  syncSticky(shortLabel, totalText);
  syncMatrix();
  syncSizeSlider();
}

document.querySelectorAll("[data-type]").forEach((button) => {
  button.addEventListener("click", () => {
    const key = button.getAttribute("data-type");
    if (button.classList.contains("type-card")) {
      [...selectedTypes].forEach((existing) => {
        selectedTypes.delete(existing);
        setTypeActive(existing, false);
      });
      selectedTypes.add(key);
      setTypeActive(key, true);
      updateEstimate();
      document.getElementById("rates")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    toggleType(key);
  });
});

if (sizeRange) {
  sizeRange.addEventListener("input", () => {
    selectedSize = sizeKeys[Number(sizeRange.value)] || "small";
    updateEstimate();
  });
}

document.querySelectorAll("[data-size-label]").forEach((label) => {
  label.addEventListener("click", () => {
    selectedSize = label.getAttribute("data-size-label") || "small";
    updateEstimate();
  });
});

document.querySelectorAll("[data-compare]").forEach((card) => {
  card.addEventListener("click", () => {
    selectedSize = card.getAttribute("data-compare") || "small";
    updateEstimate();
  });
});

function syncThemeColor() {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;
  const dark = document.documentElement.getAttribute("data-theme") === "dark";
  meta.setAttribute("content", dark ? "#151311" : "#f3efe6");
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  syncThemeColor();
  if (!themeToggle) return;
  const isDark = theme === "dark";
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Switch to light theme" : "Switch to dark theme"
  );
  themeToggle.classList.toggle("is-dark", isDark);
}

function setupTheme() {
  const saved = localStorage.getItem("ratecard-theme");
  applyTheme(saved === "dark" ? "dark" : "light");

  if (!themeToggle) return;
  themeToggle.addEventListener("click", () => {
    const next =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "light"
        : "dark";
    applyTheme(next);
    localStorage.setItem("ratecard-theme", next);
  });
}

function setupHeader() {
  const header = document.getElementById("site-header");
  if (!header) return;

  const update = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  window.addEventListener("scroll", update, { passive: true });
  update();
}

function setupScrollProgress() {
  const bar = document.querySelector(".scroll-progress__bar");
  if (!bar) return;

  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  };

  window.addEventListener("scroll", update, { passive: true });
  update();
}

function setupFloat() {
  if (prefersReducedMotion) return;

  const orbs = [...document.querySelectorAll("[data-float]")];
  if (!orbs.length) return;

  let pointerX = 0;
  let pointerY = 0;
  let currentX = 0;
  let currentY = 0;
  const start = performance.now();

  window.addEventListener(
    "pointermove",
    (event) => {
      pointerX = event.clientX / window.innerWidth - 0.5;
      pointerY = event.clientY / window.innerHeight - 0.5;
    },
    { passive: true }
  );

  function render(now) {
    currentX += (pointerX - currentX) * 0.06;
    currentY += (pointerY - currentY) * 0.06;
    const t = (now - start) / 1000;

    orbs.forEach((orb, index) => {
      const strength = Number(orb.getAttribute("data-float")) || 0.03;
      const x = currentX * strength * 100 + Math.sin(t * 0.4 + index) * 1.4;
      const y = currentY * strength * 100 + Math.cos(t * 0.32 + index) * 1.8;
      orb.style.transform = `translate3d(${x}vw, ${y}vh, 0)`;
    });

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}

function setupCardTilt() {
  if (prefersReducedMotion) return;

  document.querySelectorAll(".type-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `translateY(-4px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}

function observeReveals() {
  const targets = [
    ...document.querySelectorAll(".reveal"),
    ...document.querySelectorAll(".reveal-child"),
  ];

  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -4% 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

function setupStickyEstimate() {
  if (!stickyEstimate || !estimator) return;

  const observer = new IntersectionObserver(
    ([entry]) => {
      const pastEstimator = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      stickyEstimate.classList.toggle("is-visible", pastEstimator);
    },
    { threshold: 0 }
  );

  observer.observe(estimator);

  const contact = document.getElementById("contact");
  if (contact) {
    const contactObserver = new IntersectionObserver(
      ([entry]) => {
        stickyEstimate.classList.toggle("is-hidden-by-contact", entry.isIntersecting);
      },
      { threshold: 0.2 }
    );
    contactObserver.observe(contact);
  }
}

setupTheme();
setupHeader();
setupScrollProgress();
setupFloat();
setupCardTilt();
updateEstimate();
observeReveals();
setupStickyEstimate();
