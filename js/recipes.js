/* Savorly — Recipe search page logic */

const state = {
  q: "", time: null, difficulty: [], cuisine: [], category: [], dietary: [], rating: null, sort: "popular",
};

function totalTimeR(r) { return r.cookTime + r.prepTime; }

function buildFilterLists() {
  const cuisineBox = document.getElementById("filter-cuisine");
  cuisineBox.innerHTML = CUISINES.map((c) => `<label class="checkline"><input type="checkbox" value="${c.name}" data-group="cuisine" /> ${c.name}</label>`).join("");

  const categoryBox = document.getElementById("filter-category");
  categoryBox.innerHTML = ["Breakfast", "Lunch", "Dinner", "Snacks", "Desserts", "Drinks"].map((c) => `<label class="checkline"><input type="checkbox" value="${c}" data-group="category" /> ${c}</label>`).join("");
}

function readQueryParams() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("q")) state.q = params.get("q");
  if (params.get("time")) state.time = Number(params.get("time"));
  if (params.get("sort")) state.sort = params.get("sort");
  if (params.get("category")) state.category = [params.get("category")];
  if (params.get("cuisine")) state.cuisine = [params.get("cuisine")];
}

function syncControlsToState() {
  document.getElementById("search-input").value = state.q;
  document.getElementById("sort-by").value = state.sort;
  document.querySelectorAll("#filter-time [data-time]").forEach((b) => b.classList.toggle("is-active", Number(b.dataset.time) === state.time));
  document.querySelectorAll("#filter-rating [data-rating]").forEach((b) => b.classList.toggle("is-active", Number(b.dataset.rating) === state.rating));
  document.querySelectorAll('#filter-difficulty input').forEach((cb) => { cb.checked = state.difficulty.includes(cb.value); });
  document.querySelectorAll('#filter-cuisine input').forEach((cb) => { cb.checked = state.cuisine.includes(cb.value); });
  document.querySelectorAll('#filter-category input').forEach((cb) => { cb.checked = state.category.includes(cb.value); });
  document.querySelectorAll('#filter-dietary input').forEach((cb) => { cb.checked = state.dietary.includes(cb.value); });
}

function matches(r) {
  if (state.q) {
    const q = state.q.toLowerCase();
    const inName = r.name.toLowerCase().includes(q);
    const inCuisine = r.cuisine.toLowerCase().includes(q);
    const inCategory = r.category.toLowerCase().includes(q);
    const inIngredients = r.ingredients.some((i) => i.name.toLowerCase().includes(q));
    if (!inName && !inCuisine && !inCategory && !inIngredients) return false;
  }
  if (state.time && totalTimeR(r) > state.time) return false;
  if (state.difficulty.length && !state.difficulty.includes(r.difficulty)) return false;
  if (state.cuisine.length && !state.cuisine.includes(r.cuisine)) return false;
  if (state.category.length && !state.category.includes(r.category)) return false;
  if (state.dietary.length && !state.dietary.every((d) => r.dietary.includes(d))) return false;
  if (state.rating && r.rating < state.rating) return false;
  return true;
}

function sortResults(list) {
  const copy = [...list];
  if (state.sort === "popular") copy.sort((a, b) => b.popularity - a.popularity);
  if (state.sort === "rated") copy.sort((a, b) => b.rating - a.rating);
  if (state.sort === "quick") copy.sort((a, b) => totalTimeR(a) - totalTimeR(b));
  if (state.sort === "newest") copy.sort((a, b) => a.createdDaysAgo - b.createdDaysAgo);
  return copy;
}

function renderActiveFilters() {
  const box = document.getElementById("active-filters");
  const chips = [];
  if (state.q) chips.push({ label: `"${state.q}"`, clear: () => { state.q = ""; } });
  if (state.time) chips.push({ label: `Under ${state.time} min`, clear: () => { state.time = null; } });
  if (state.rating) chips.push({ label: `${state.rating}+ ★`, clear: () => { state.rating = null; } });
  state.difficulty.forEach((d) => chips.push({ label: d, clear: () => { state.difficulty = state.difficulty.filter((x) => x !== d); } }));
  state.cuisine.forEach((c) => chips.push({ label: c, clear: () => { state.cuisine = state.cuisine.filter((x) => x !== c); } }));
  state.category.forEach((c) => chips.push({ label: c, clear: () => { state.category = state.category.filter((x) => x !== c); } }));
  state.dietary.forEach((d) => chips.push({ label: d, clear: () => { state.dietary = state.dietary.filter((x) => x !== d); } }));

  box.innerHTML = chips.map((c, i) => `<span class="active-filter-chip" data-idx="${i}">${c.label} <button type="button" aria-label="Remove filter ${c.label}">✕</button></span>`).join("");
  box.querySelectorAll("button").forEach((btn, i) => btn.addEventListener("click", () => { chips[i].clear(); update(); }));
}

function renderResults() {
  const filtered = sortResults(RECIPES.filter(matches));
  const grid = document.getElementById("results-grid");
  document.getElementById("results-count").textContent = `${filtered.length} recipe${filtered.length === 1 ? "" : "s"} found`;

  if (!filtered.length) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1;">
        <div class="glyph">🔍</div>
        <h3>No recipes match yet</h3>
        <p>Try loosening a filter or searching a different ingredient — Savorly has 40 recipes waiting to be found.</p>
        <button class="btn btn-outline" id="empty-clear" type="button">Clear all filters</button>
      </div>`;
    document.getElementById("empty-clear")?.addEventListener("click", clearAll);
    return;
  }
  grid.innerHTML = filtered.map(recipeCard).join("");
  wireFavButtons(grid);
}

function update() {
  renderActiveFilters();
  renderResults();
  syncControlsToState();
}

function clearAll() {
  state.q = ""; state.time = null; state.difficulty = []; state.cuisine = []; state.category = []; state.dietary = []; state.rating = null;
  update();
}

document.addEventListener("DOMContentLoaded", () => {
  buildFilterLists();
  readQueryParams();
  syncControlsToState();
  update();

  document.getElementById("search-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.q = document.getElementById("search-input").value.trim();
    update();
  });

  document.getElementById("sort-by").addEventListener("change", (e) => { state.sort = e.target.value; update(); });

  document.querySelectorAll("#filter-time [data-time]").forEach((btn) => btn.addEventListener("click", () => {
    const val = Number(btn.dataset.time);
    state.time = state.time === val ? null : val;
    update();
  }));

  document.querySelectorAll("#filter-rating [data-rating]").forEach((btn) => btn.addEventListener("click", () => {
    const val = Number(btn.dataset.rating);
    state.rating = state.rating === val ? null : val;
    update();
  }));

  document.getElementById("filter-difficulty").addEventListener("change", (e) => {
    const checked = [...document.querySelectorAll('#filter-difficulty input:checked')].map((c) => c.value);
    state.difficulty = checked; update();
  });
  document.getElementById("filter-cuisine").addEventListener("change", () => {
    state.cuisine = [...document.querySelectorAll('#filter-cuisine input:checked')].map((c) => c.value); update();
  });
  document.getElementById("filter-category").addEventListener("change", () => {
    state.category = [...document.querySelectorAll('#filter-category input:checked')].map((c) => c.value); update();
  });
  document.getElementById("filter-dietary").addEventListener("change", () => {
    state.dietary = [...document.querySelectorAll('#filter-dietary input:checked')].map((c) => c.value); update();
  });

  document.getElementById("clear-filters").addEventListener("click", clearAll);
});
