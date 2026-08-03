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

const typeOrder = ["landing", "mvp", "mobile", "api", "redesign", "integration"];
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let selectedTypes = new Set(["landing"]);
let selectedSize = "small";

const labelEl = document.getElementById("estimate-label");
const totalLabelEl = document.getElementById("estimate-total-label");
const rangeEl = document.getElementById("estimate-range");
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

function updateEstimate() {
  const types = typeOrder.filter((key) => selectedTypes.has(key));
  if (!types.length || !labelEl || !rangeEl || !noteEl || !metaEl) return;

  const packs = types.map((key) => pricing[key]);
  const labels = packs.map((pack) => pack.label);
  const lines = [];

  let min = 0;
  let max = 0;
  let weekMin = 0;
  let weekMax = 0;

  packs.forEach((pack) => {
    const [lo, hi] = pack.ranges[selectedSize];
    const [wLo, wHi] = pack.weeks[selectedSize];
    min += lo;
    max += hi;
    weekMin += wLo;
    weekMax += wHi;
    lines.push(`${pack.label}: ${formatRange(lo, hi, selectedSize === "large")}`);
  });

  const openEnded = selectedSize === "large";
  const totalText = formatRange(min, max, openEnded);

  labelEl.textContent = `${labels.join(" + ")} · ${sizeLabels[selectedSize]}`;
  if (totalLabelEl) {
    totalLabelEl.textContent =
      types.length > 1 ? "Starting total (before overlap)" : "Starting range";
  }

  rangeEl.textContent = totalText;
  pulse(rangeEl, "is-ticking");
  pulse(resultEl, "is-updating");

  if (breakdownEl) {
    if (types.length > 1) {
      breakdownEl.hidden = false;
      breakdownEl.textContent = lines.join(" · ");
    } else {
      breakdownEl.hidden = true;
      breakdownEl.textContent = "";
    }
  }

  if (caveatEl) {
    caveatEl.hidden = types.length < 2;
  }

  if (types.length === 1) {
    noteEl.textContent = packs[0].note[selectedSize];
  } else {
    noteEl.textContent = `Stacked starting total for ${types.length} types at ${sizeLabels[selectedSize].toLowerCase()} size. Final scoped quote accounts for shared work.`;
  }

  const weekLabel =
    weekMax > 12
      ? `${weekMin}–${weekMax}+ weeks`
      : `${weekMin}–${weekMax} weeks`;

  metaEl.textContent = `Typical timeline: ${weekLabel} · ${engagementHint(types.length, selectedSize)}`;

  syncMatrix();
  syncCodePlane(totalText);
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

document.querySelectorAll("[data-size]").forEach((button) => {
  button.addEventListener("click", () => {
    const group = button.parentElement;
    group.querySelectorAll(".choice").forEach((peer) => {
      peer.classList.remove("is-active");
      peer.setAttribute("aria-pressed", "false");
    });
    button.classList.add("is-active");
    button.setAttribute("aria-pressed", "true");
    selectedSize = button.getAttribute("data-size");
    updateEstimate();
  });
});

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

  // JS drives orb motion so pointer parallax and float can combine.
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

updateEstimate();
observeReveals();
setupParallax();
setupScrollProgress();
