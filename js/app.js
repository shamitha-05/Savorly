/* ==========================================================================
   Savorly — App shell
   Renders header/nav/footer into every page, wires dark mode, toasts,
   global search-with-suggestions, and shared recipe-card markup.
   ========================================================================== */

const ROOT = document.body.dataset.root || ""; // "" on index.html, "../" on /pages/*.html

/* ---------------- Ingredient → shopping category map ---------------- */
const INGREDIENT_CATEGORY = {
  tomato: "Vegetables", onion: "Vegetables", garlic: "Vegetables", potato: "Vegetables",
  spinach: "Vegetables", carrot: "Vegetables", "bell pepper": "Vegetables", broccoli: "Vegetables",
  cucumber: "Vegetables", "green onion": "Vegetables", "red onion": "Vegetables", eggplant: "Vegetables",
  mushrooms: "Vegetables", "bean sprouts": "Vegetables", peas: "Vegetables", corn: "Vegetables",
  "green chili": "Vegetables", "dried chili": "Spices", lemongrass: "Vegetables", parsley: "Vegetables",
  cilantro: "Vegetables", basil: "Vegetables", mint: "Vegetables", ginger: "Vegetables",
  lemon: "Fruits", lime: "Fruits", mango: "Fruits", avocado: "Fruits", pineapple: "Fruits",
  yogurt: "Dairy", cream: "Dairy", butter: "Dairy", milk: "Dairy", buttermilk: "Dairy",
  "mascarpone cheese": "Dairy", "mozzarella cheese": "Dairy", "cheddar cheese": "Dairy",
  "parmesan cheese": "Dairy", "feta cheese": "Dairy", paneer: "Dairy", egg: "Dairy",
  chicken: "Meat", "chicken breast": "Meat", "chicken wings": "Meat", beef: "Meat",
  "ground beef": "Meat", pork: "Meat", bacon: "Meat", shrimp: "Meat", salmon: "Meat", tofu: "Meat",
  rice: "Grains", "basmati rice": "Grains", "sushi rice": "Grains", "arborio rice": "Grains",
  "rice noodles": "Grains", spaghetti: "Grains", macaroni: "Grains", flour: "Grains",
  "wheat flour": "Grains", "pizza dough": "Grains", "taco shells": "Grains", tortilla: "Grains",
  "burger buns": "Grains", "sourdough bread": "Grains", "pita bread": "Grains", flatbread: "Grains",
  ladyfingers: "Grains", panko: "Grains", "panko breadcrumbs": "Grains", breadcrumbs: "Grains",
  nori: "Grains", chickpeas: "Grains", "black beans": "Grains", "red lentils": "Grains",
  cumin: "Spices", "cumin seeds": "Spices", turmeric: "Spices", "garam masala": "Spices",
  "biryani masala": "Spices", "chana masala powder": "Spices", "taco seasoning": "Spices",
  cinnamon: "Spices", saffron: "Spices", "black pepper": "Spices", cardamom: "Spices",
  "curry roux": "Spices", "green curry paste": "Spices", "chili paste": "Spices", gochujang: "Spices",
  "chili flakes": "Spices", oregano: "Spices",
};
function categoryFor(name) {
  const key = name.toLowerCase().trim();
  return INGREDIENT_CATEGORY[key] || "Other";
}

/* ---------------- Image fallback ---------------- */
function imgTag(src, alt, cuisine, cls) {
  const emoji = (typeof CUISINE_EMOJI !== "undefined" && CUISINE_EMOJI[cuisine]) || "🍽️";
  return `<img src="${src}" alt="${alt}" class="${cls || ""}" loading="lazy"
    onerror="this.onerror=null;this.closest('[data-imgwrap]')?.classList.add('img-fallback');this.style.display='none';let f=document.createElement('div');f.className='img-fallback-emoji';f.textContent='${emoji}';this.parentElement.appendChild(f);" />`;
}

/* ---------------- Toasts ---------------- */
function toast(message, opts = {}) {
  let region = document.getElementById("toast-region");
  if (!region) {
    region = document.createElement("div");
    region.id = "toast-region";
    region.className = "toast-region";
    region.setAttribute("role", "status");
    region.setAttribute("aria-live", "polite");
    document.body.appendChild(region);
  }
  const el = document.createElement("div");
  el.className = `toast${opts.tone ? " toast--" + opts.tone : ""}`;
  el.innerHTML = `<span class="toast__icon">${opts.icon || "✓"}</span><span>${message}</span>`;
  region.appendChild(el);
  requestAnimationFrame(() => el.classList.add("is-visible"));
  setTimeout(() => {
    el.classList.remove("is-visible");
    setTimeout(() => el.remove(), 250);
  }, opts.duration || 2600);
}

/* ---------------- Theme ---------------- */
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const toggles = document.querySelectorAll("[data-theme-toggle]");
  toggles.forEach((t) => t.setAttribute("aria-pressed", theme === "dark"));
}
function initTheme() {
  applyTheme(Store.getTheme());
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-theme-toggle]");
    if (!btn) return;
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    Store.setTheme(next);
    applyTheme(next);
  });
}

/* ---------------- Header / Nav ---------------- */
const NAV_LINKS = [
  { href: "index.html", label: "Home" },
  { href: "pages/recipes.html", label: "Recipes" },
  { href: "pages/cook.html", label: "Cook With What I Have" },
  { href: "pages/cuisines.html", label: "Cuisines" },
  { href: "pages/planner.html", label: "Meal Planner" },
  { href: "pages/shopping.html", label: "Shopping List" },
  { href: "pages/favorites.html", label: "Favorites" },
];

function currentPageId() {
  return document.body.dataset.page || "";
}

function renderHeader() {
  const mount = document.getElementById("site-header");
  if (!mount) return;
  const page = currentPageId();
  const links = NAV_LINKS.map((l) => {
    const href = ROOT + l.href;
    const id = l.href.replace(/(pages\/|\.html)/g, "") || "home";
    const active = id === page ? ' aria-current="page" class="is-active"' : "";
    return `<a href="${href}"${active}>${l.label}</a>`;
  }).join("");

  mount.innerHTML = `
    <div class="header-inner">
      <a href="${ROOT}index.html" class="logo" aria-label="Savorly home">
        <span class="logo-mark" aria-hidden="true">
          <svg viewBox="0 0 40 40" width="34" height="34">
            <circle cx="20" cy="20" r="19" fill="none" stroke="currentColor" stroke-width="2"/>
            <path d="M12 15c0-3 2-5 4-5s2 2 2 4-1 3-1 5 1 3 1 5c0 3-2 5-4 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <path d="M24 10v10a3 3 0 0 0 3 3v9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <line x1="24" y1="10" x2="24" y2="17" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <line x1="27" y1="10" x2="27" y2="17" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </span>
        <span class="logo-word">Savor<em>ly</em></span>
      </a>

      <nav class="site-nav" aria-label="Primary">
        ${links}
      </nav>

      <div class="header-actions">
        <div class="header-search">
          <label for="header-search-input" class="visually-hidden">Search recipes</label>
          <input id="header-search-input" type="search" placeholder="Search recipes, ingredients..." autocomplete="off" />
          <div class="search-suggestions" id="header-suggestions" hidden></div>
        </div>
        <button class="icon-btn" type="button" data-theme-toggle aria-pressed="false" aria-label="Toggle dark mode" title="Toggle dark mode">
          <svg class="icon-sun" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8L6 18M18 6l1.8-1.8" stroke-linecap="round"/></svg>
          <svg class="icon-moon" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" stroke-linejoin="round"/></svg>
        </button>
        <a class="icon-btn" href="${ROOT}pages/dashboard.html" aria-label="Dashboard" title="Dashboard">
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>
        </a>
        <button class="icon-btn nav-toggle" type="button" data-nav-toggle aria-expanded="false" aria-controls="mobile-nav" aria-label="Open menu">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
        </button>
      </div>
    </div>
    <div class="mobile-nav" id="mobile-nav" hidden>
      ${links}
      <a href="${ROOT}pages/profile.html">Profile</a>
    </div>
  `;

  const navToggle = mount.querySelector("[data-nav-toggle]");
  const mobileNav = mount.querySelector("#mobile-nav");
  navToggle.addEventListener("click", () => {
    const open = mobileNav.hasAttribute("hidden");
    if (open) { mobileNav.removeAttribute("hidden"); navToggle.setAttribute("aria-expanded", "true"); }
    else { mobileNav.setAttribute("hidden", ""); navToggle.setAttribute("aria-expanded", "false"); }
  });

  wireHeaderSearch(mount);
}

function renderFooter() {
  const mount = document.getElementById("site-footer");
  if (!mount) return;
  mount.innerHTML = `
    <div class="footer-inner">
      <div class="footer-brand">
        <span class="logo-word">Savor<em>ly</em></span>
        <p>Discover what to cook next.</p>
      </div>
      <div class="footer-links">
        <div>
          <h4>Explore</h4>
          <a href="${ROOT}pages/recipes.html">All Recipes</a>
          <a href="${ROOT}pages/cuisines.html">Cuisines</a>
          <a href="${ROOT}pages/cook.html">Cook With What I Have</a>
        </div>
        <div>
          <h4>Your Kitchen</h4>
          <a href="${ROOT}pages/planner.html">Meal Planner</a>
          <a href="${ROOT}pages/shopping.html">Shopping List</a>
          <a href="${ROOT}pages/favorites.html">Favorites</a>
        </div>
        <div>
          <h4>Account</h4>
          <a href="${ROOT}pages/dashboard.html">Dashboard</a>
          <a href="${ROOT}pages/profile.html">Profile</a>
        </div>
      </div>
    </div>
    <div class="footer-bottom">© ${new Date().getFullYear()} Savorly. A demo product for portfolio purposes.</div>
  `;
}

/* ---------------- Header search + suggestions ---------------- */
function wireHeaderSearch(scope) {
  const input = scope.querySelector("#header-search-input");
  const box = scope.querySelector("#header-suggestions");
  if (!input) return;

  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 1) { box.hidden = true; box.innerHTML = ""; return; }
    const results = suggestFor(q);
    if (!results.length) { box.hidden = true; return; }
    box.innerHTML = results.map((r) => `<button type="button" data-q="${r.value}">${r.icon} <span>${r.label}</span><em>${r.type}</em></button>`).join("");
    box.hidden = false;
  });

  box.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-q]");
    if (!btn) return;
    goToSearch(btn.dataset.q);
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); goToSearch(input.value.trim()); }
    if (e.key === "Escape") { box.hidden = true; input.blur(); }
  });

  document.addEventListener("click", (e) => {
    if (!scope.contains(e.target)) box.hidden = true;
  });
}

function suggestFor(q) {
  const out = [];
  RECIPES.forEach((r) => { if (r.name.toLowerCase().includes(q)) out.push({ value: r.name, label: r.name, type: "Recipe", icon: "🍽️" }); });
  const ingredientSet = new Set();
  RECIPES.forEach((r) => r.ingredients.forEach((i) => ingredientSet.add(i.name)));
  ingredientSet.forEach((i) => { if (i.toLowerCase().includes(q)) out.push({ value: i, label: i, type: "Ingredient", icon: "🥕" }); });
  CUISINES.forEach((c) => { if (c.name.toLowerCase().includes(q)) out.push({ value: c.name, label: c.name, type: "Cuisine", icon: "🌍" }); });
  return out.slice(0, 8);
}

function goToSearch(q) {
  if (!q) return;
  window.location.href = `${ROOT}pages/recipes.html?q=${encodeURIComponent(q)}`;
}

/* ---------------- Recipe card markup (shared) ---------------- */
function difficultyClass(d) { return `diff diff--${d.toLowerCase()}`; }

function recipeCard(r) {
  const fav = Store.isFavorite(r.id) ? "is-active" : "";
  return `
  <article class="recipe-card">
    <a href="${ROOT}pages/recipe.html?id=${r.id}" class="recipe-card__media" data-imgwrap>
      ${imgTag(r.image, r.name, r.cuisine, "recipe-card__img")}
      <button type="button" class="fav-btn ${fav}" data-fav="${r.id}" aria-pressed="${fav ? "true" : "false"}" aria-label="Save ${r.name} to favorites">
        <svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 21s-7.2-4.6-10-9.3C.4 8.4 2 4.8 5.6 4c2.1-.5 4.2.5 6.4 3 2.2-2.5 4.3-3.5 6.4-3 3.6.8 5.2 4.4 3.6 7.7C19.2 16.4 12 21 12 21z"/></svg>
      </button>
      <span class="chip chip--time">${r.cookTime + r.prepTime} min</span>
    </a>
    <div class="recipe-card__body">
      <div class="recipe-card__top">
        <span class="eyebrow">${r.cuisine}</span>
        <span class="rating">★ ${r.rating.toFixed(1)}</span>
      </div>
      <a href="${ROOT}pages/recipe.html?id=${r.id}"><h3>${r.name}</h3></a>
      <p class="recipe-card__desc">${r.description}</p>
      <div class="recipe-card__meta">
        <span class="${difficultyClass(r.difficulty)}">${r.difficulty}</span>
        <span class="dot">•</span>
        <span>${r.category}</span>
      </div>
    </div>
  </article>`;
}

function wireFavButtons(scope) {
  (scope || document).addEventListener("click", (e) => {
    const btn = e.target.closest("[data-fav]");
    if (!btn) return;
    e.preventDefault();
    const id = btn.dataset.fav;
    const now = Store.toggleFavorite(id);
    btn.classList.toggle("is-active", now);
    btn.setAttribute("aria-pressed", now ? "true" : "false");
    const recipe = RECIPES.find((r) => r.id === id);
    toast(now ? `Saved “${recipe?.name}” to favorites` : `Removed “${recipe?.name}” from favorites`, { icon: now ? "❤" : "🤍" });
  });
}

/* ---------------- App init ---------------- */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderHeader();
  renderFooter();
  wireFavButtons(document);
});
