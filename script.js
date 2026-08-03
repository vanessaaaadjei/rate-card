const pricing = {
  landing: {
    label: "Landing / marketing",
    note: {
      small: "A focused page or short site with clear copy and one primary conversion path.",
      medium: "Multi-section marketing site, a few templates, light animation, basic CMS or form flows.",
      large: "Larger site system, many pages/templates, richer motion, and content tooling.",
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
      small: "Core user flow, auth optional, essential screens only — enough to validate the idea.",
      medium: "Multi-flow product with accounts, data models, and a polished UI ready for real users.",
      large: "Multi-role product surface, complex business logic, and room to grow after launch.",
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
      small: "A focused iOS/Android app with a few core screens — often Flutter or React Native.",
      medium: "Full feature set, auth, offline-friendly flows, and polished UI for both platforms.",
      large: "Complex multi-role app with push, payments, deep integrations, and store release support.",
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
      small: "A tight set of endpoints, solid auth, and clean data models for one client.",
      medium: "Broader service layer, integrations, permissions, and production hardening.",
      large: "Platform-style backend: multiple consumers, complex domains, observability.",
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
      small: "Targeted UI refresh or cleanup of a contained module without rewriting everything.",
      medium: "Meaningful redesign plus structural refactors across key product areas.",
      large: "Deep modernization — architecture, UX, and performance across a mature codebase.",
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
      small: "One or two third-party services wired cleanly with error handling and docs.",
      medium: "Several systems, webhooks, sync jobs, and operational monitoring.",
      large: "Integration hub across many vendors with reliability and scale requirements.",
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
let compareMode = false;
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
const codePlane = document.getElementById("code-plane");
const codeTypes = document.getElementById("code-types");
const codeSize = document.getElementById("code-size");
const codeTotal = document.getElementById("code-total");
const progressBar = document.querySelector(".scroll-progress__bar");
const sizeRange = document.getElementById("size-range");
const compareToggle = document.getElementById("compare-toggle");
const comparePanel = document.getElementById("compare-panel");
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
    const min = fromMin + (toMin - fromMin) * e;
    const max = fromMax + (toMax - fromMax) * e;
    minEl.textContent = formatMoney(min);
    maxEl.textContent = formatMoney(max);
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

function syncCodePlane(totalText) {
  if (!codeTypes || !codeSize || !codeTotal) return;
  const types = typeOrder.filter((key) => selectedTypes.has(key));
  codeTypes.textContent = types.map((key) => `"${key}"`).join(", ");
  codeSize.textContent = `"${selectedSize}"`;
  codeTotal.textContent = `"${totalText}"`;
  pulse(codePlane, "is-live");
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
  const weekLabel =
    weekMax > 12 ? `${weekMin}–${weekMax}+ weeks` : `${weekMin}–${weekMax} weeks`;
  timelineLabel.textContent = weekLabel;
  const pct = Math.min(100, Math.max(8, (weekMax / MAX_TIMELINE_WEEKS) * 100));
  timelineFill.style.width = `${pct}%`;
}

function syncCompare() {
  if (!comparePanel) return;
  comparePanel.hidden = !compareMode;

  sizeKeys.forEach((size) => {
    const totals = calcTotals(size);
    const priceEl = document.getElementById(`compare-${size}`);
    const weeksEl = document.getElementById(`compare-${size}-weeks`);
    const card = document.querySelector(`[data-compare="${size}"]`);
    if (priceEl) {
      priceEl.textContent = formatRange(totals.min, totals.max, totals.openEnded);
    }
    if (weeksEl) {
      weeksEl.textContent =
        totals.weekMax > 12
          ? `${totals.weekMin}–${totals.weekMax}+ weeks`
          : `${totals.weekMin}–${totals.weekMax} weeks`;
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
    noteEl.textContent = `Stacked starting total for ${totals.types.length} types at ${sizeLabels[selectedSize].toLowerCase()} size. Final scoped quote accounts for shared work.`;
  }

  const weekLabel =
    totals.weekMax > 12
      ? `${totals.weekMin}–${totals.weekMax}+ weeks`
      : `${totals.weekMin}–${totals.weekMax} weeks`;

  metaEl.textContent = `Typical timeline: ${weekLabel} · ${engagementHint(
    totals.types.length,
    selectedSize
  )}`;

  syncTimeline(totals.weekMin, totals.weekMax);
  syncCompare();
  syncSticky(shortLabel, totalText);
  syncMatrix();
  syncCodePlane(totalText);
  syncSizeSlider();
}

document.querySelectorAll("[data-type]").forEach((button) => {
  button.addEventListener("click", () => {
    const value = button.getAttribute("data-type");
    const isActive = selectedTypes.has(value);

    if (isActive) {
      if (selectedTypes.size === 1) return;
      selectedTypes.delete(value);
      button.classList.remove("is-active");
      button.setAttribute("aria-pressed", "false");
    } else {
      selectedTypes.add(value);
      button.classList.add("is-active");
      button.setAttribute("aria-pressed", "true");
    }

    updateEstimate();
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

if (compareToggle) {
  compareToggle.addEventListener("change", () => {
    compareMode = compareToggle.checked;
    updateEstimate();
  });
}

document.querySelectorAll("[data-compare]").forEach((card) => {
  card.addEventListener("click", () => {
    selectedSize = card.getAttribute("data-compare") || "small";
    updateEstimate();
  });
});

function setupTheme() {
  if (!themeToggle) return;
  const saved = localStorage.getItem("ratecard-theme");
  applyTheme(saved === "dark" ? "dark" : "light");

  themeToggle.addEventListener("click", () => {
    const next =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "light"
        : "dark";
    applyTheme(next);
    localStorage.setItem("ratecard-theme", next);
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  if (!themeToggle) return;
  const isDark = theme === "dark";
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Switch to light theme" : "Switch to dark theme"
  );
  themeToggle.classList.toggle("is-dark", isDark);
}

function observeReveals() {
  const targets = [
    ...document.querySelectorAll(".rate-row"),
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
    { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

function setupParallax() {
  if (prefersReducedMotion) return;

  const orbs = [...document.querySelectorAll("[data-parallax]")];
  const plane = codePlane;
  let pointerX = 0;
  let pointerY = 0;
  let currentX = 0;
  let currentY = 0;
  let start = performance.now();

  orbs.forEach((orb) => {
    orb.style.animation = "none";
  });

  window.addEventListener(
    "pointermove",
    (event) => {
      pointerX = event.clientX / window.innerWidth - 0.5;
      pointerY = event.clientY / window.innerHeight - 0.5;
    },
    { passive: true }
  );

  function render(now) {
    currentX += (pointerX - currentX) * 0.08;
    currentY += (pointerY - currentY) * 0.08;
    const t = (now - start) / 1000;

    orbs.forEach((orb, index) => {
      const strength = Number(orb.getAttribute("data-parallax")) || 0.03;
      const floatX = Math.sin(t * 0.35 + index) * 1.2;
      const floatY = Math.cos(t * 0.28 + index * 1.4) * 1.6;
      const x = currentX * strength * 100 + floatX;
      const y = currentY * strength * 100 + floatY;
      orb.style.transform = `translate3d(${x}vw, ${y}vh, 0)`;
    });

    if (plane) {
      const tiltX = currentY * -6;
      const tiltY = currentX * 8;
      plane.style.transform = `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    }

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}

function setupScrollProgress() {
  if (!progressBar) return;

  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? (window.scrollY / max) * 100 : 0;
    progressBar.style.width = `${value}%`;
  };

  window.addEventListener("scroll", update, { passive: true });
  update();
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

  // Hide near contact so it doesn't cover the CTA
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
updateEstimate();
observeReveals();
setupParallax();
setupScrollProgress();
setupStickyEstimate();
