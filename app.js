/* ============================================================
   A/B Test Showcase — rendering, tabs and image lightbox
   ============================================================ */

const VIEWS = [
  { key: "control", label: "Control" },
  { key: "variation", label: "Variation" },
  { key: "figma", label: "Figma" }
];

let lightboxState = null; // { testIndex, viewIndex }
let lastFocusedElement = null;

/* ---------- Helpers ---------- */

/* Escape user-provided strings before inserting them into HTML. */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* Build an inline SVG placeholder used when an image is missing. */
function buildFallbackImage(label) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900">' +
    '<rect width="1200" height="900" fill="#151b26"/>' +
    '<rect x="1" y="1" width="1198" height="898" fill="none" stroke="#283349" stroke-width="2"/>' +
    '<text x="600" y="448" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="52" font-weight="600" fill="#7d8da8">' +
    label +
    "</text>" +
    '<text x="600" y="502" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" fill="#4f5f7a">image not found</text>' +
    "</svg>";
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

/* Turn an image key into a tab label ("page1" → "Page 1"). */
function labelForViewKey(key) {
  const known = { control: "Control", variation: "Variation", figma: "Figma" };
  if (known[key]) return known[key];

  return String(key)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([a-zA-Z])(\d)/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, function (char) { return char.toUpperCase(); });
}

/* Resolve the image URL for one view, falling back to a placeholder. */
function imageUrlFor(test, viewKey) {
  const images = test.images || {};
  return images[viewKey] ? images[viewKey] : buildFallbackImage(labelForViewKey(viewKey));
}

/* Views (key + label) that actually have an image for this test. */
function availableViewsFor(test) {
  const images = test.images || {};
  const available = Object.keys(images)
    .filter(function (key) { return Boolean(images[key]); })
    .map(function (key) { return { key: key, label: labelForViewKey(key) }; });

  return available.length ? available : VIEWS;
}

/* Turn a status label into a CSS-safe class key. */
function statusClassFor(status) {
  const known = { live: "live", won: "won", lost: "lost", draft: "draft" };
  const key = String(status || "").toLowerCase();
  return known[key] ? "status-" + known[key] : "";
}

/* ---------- Card rendering ---------- */

function renderCardMarkup(test, index) {
  const meta = [test.client, test.date].filter(Boolean).join(" · ");
  const statusVisible = typeof SHOW_STATUS_BADGES !== "undefined" && SHOW_STATUS_BADGES;
  const statusBadge = statusVisible && test.status
    ? '<span class="status-badge ' + statusClassFor(test.status) + '">' + escapeHtml(test.status) + "</span>"
    : "";
  const description = test.description
    ? '<p class="card-desc">' + escapeHtml(test.description) + "</p>"
    : "";

  const views = availableViewsFor(test);
  const initialView = views[0];

  const tabs = views.map(function (view, viewIndex) {
    return (
      '<button type="button" class="view-tab' + (viewIndex === 0 ? " is-active" : "") + '" ' +
      'data-view="' + view.key + '" aria-pressed="' + (viewIndex === 0) + '">' +
      view.label +
      "</button>"
    );
  }).join("");

  return (
    '<article class="test-card" data-test-index="' + index + '">' +
      '<div class="card-media">' +
        '<img class="card-image" src="' + escapeHtml(imageUrlFor(test, initialView.key)) + '" ' +
          'alt="' + escapeHtml(test.name) + " — " + initialView.label + '" loading="lazy" ' +
          'data-test-index="' + index + '" data-view="' + initialView.key + '" data-view-label="' + initialView.label + '" />' +
        '<span class="card-open-hint">Click to enlarge</span>' +
      "</div>" +
      '<div class="card-body">' +
        '<div class="card-top">' +
          '<h2 class="card-title">' + escapeHtml(test.name) + "</h2>" +
          statusBadge +
        "</div>" +
        (meta ? '<p class="card-meta">' + escapeHtml(meta) + "</p>" : "") +
        description +
        '<div class="view-tabs" role="group" aria-label="Preview image">' + tabs + "</div>" +
      "</div>" +
    "</article>"
  );
}

function renderCards() {
  const grid = document.getElementById("test-grid");
  const count = document.getElementById("test-count");

  if (!Array.isArray(TESTS) || TESTS.length === 0) {
    grid.innerHTML =
      '<div class="empty-state">' +
        "<strong>No tests yet</strong>" +
        "Add your first test entry in data.js and refresh the page." +
      "</div>";
    count.textContent = "0 tests";
    return;
  }

  count.textContent = TESTS.length + (TESTS.length === 1 ? " test" : " tests");
  grid.innerHTML = TESTS.map(renderCardMarkup).join("");
}

/* ---------- Card interactions ---------- */

function switchCardView(button) {
  const card = button.closest(".test-card");
  const testIndex = Number(card.dataset.testIndex);
  const test = TESTS[testIndex];
  const viewKey = button.dataset.view;
  const viewLabel = labelForViewKey(viewKey);

  card.querySelectorAll(".view-tab").forEach(function (tab) {
    const isActive = tab === button;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-pressed", String(isActive));
  });

  const image = card.querySelector(".card-image");
  image.src = imageUrlFor(test, viewKey);
  image.alt = test.name + " — " + viewLabel;
  image.dataset.view = viewKey;
  image.dataset.viewLabel = viewLabel;

  const media = card.querySelector(".card-media");
  media.classList.remove("media-fade");
  void media.offsetWidth; // restart the fade animation
  media.classList.add("media-fade");
}

function handleGridClick(event) {
  const tab = event.target.closest(".view-tab");
  if (tab) {
    switchCardView(tab);
    return;
  }

  const image = event.target.closest(".card-image");
  if (image) {
    openLightbox(Number(image.dataset.testIndex), image.dataset.view);
  }
}

/* ---------- Lightbox ---------- */

function updateLightbox() {
  const test = TESTS[lightboxState.testIndex];
  const views = lightboxState.views;
  const view = views[lightboxState.viewIndex];

  const image = document.getElementById("lightbox-img");
  image.src = imageUrlFor(test, view.key);
  image.alt = test.name + " — " + view.label;
  image.dataset.viewLabel = view.label;

  document.getElementById("lightbox-test").textContent = test.name;
  document.getElementById("lightbox-view").textContent =
    view.label + " — " + (lightboxState.viewIndex + 1) + " of " + views.length;
  document.getElementById("lightbox-scroll").scrollTop = 0;
}

function openLightbox(testIndex, viewKey) {
  const views = availableViewsFor(TESTS[testIndex]);
  const viewIndex = views.findIndex(function (view) { return view.key === viewKey; });

  lightboxState = {
    testIndex: testIndex,
    views: views,
    viewIndex: viewIndex === -1 ? 0 : viewIndex
  };
  lastFocusedElement = document.activeElement;

  const lightbox = document.getElementById("lightbox");
  lightbox.hidden = false;
  document.body.classList.add("no-scroll");

  const showNav = views.length > 1;
  document.getElementById("lightbox-prev").hidden = !showNav;
  document.getElementById("lightbox-next").hidden = !showNav;

  updateLightbox();
  document.getElementById("lightbox-close").focus();
}

function closeLightbox() {
  const lightbox = document.getElementById("lightbox");
  lightbox.hidden = true;
  document.body.classList.remove("no-scroll");
  lightboxState = null;

  if (lastFocusedElement) {
    lastFocusedElement.focus();
    lastFocusedElement = null;
  }
}

function stepLightbox(direction) {
  if (!lightboxState) return;
  const viewCount = lightboxState.views.length;
  lightboxState.viewIndex = (lightboxState.viewIndex + direction + viewCount) % viewCount;
  updateLightbox();
}

function handleKeydown(event) {
  if (!lightboxState) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") stepLightbox(-1);
  if (event.key === "ArrowRight") stepLightbox(1);
}

/* ---------- Broken image fallback ---------- */

function handleImageError(event) {
  const image = event.target;
  if (!(image instanceof HTMLImageElement)) return;
  if (image.dataset.fallbackApplied) return;

  image.dataset.fallbackApplied = "true";
  image.src = buildFallbackImage(image.dataset.viewLabel || "Image");
}

/* ---------- Init ---------- */

function init() {
  renderCards();

  document.getElementById("test-grid").addEventListener("click", handleGridClick);
  document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
  document.getElementById("lightbox-prev").addEventListener("click", function () {
    stepLightbox(-1);
  });
  document.getElementById("lightbox-next").addEventListener("click", function () {
    stepLightbox(1);
  });
  document.querySelector(".lightbox-backdrop").addEventListener("click", closeLightbox);
  document.addEventListener("keydown", handleKeydown);
  document.addEventListener("error", handleImageError, true);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
