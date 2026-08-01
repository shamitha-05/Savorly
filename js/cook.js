/* Savorly — Cook With What I Have */

const QUICK_ADD = ["Rice", "Tomato", "Onion", "Egg", "Garlic", "Chicken", "Potato", "Cheese", "Spinach", "Lemon"];

let haveList = [];

function normalize(s) { return s.trim().toLowerCase(); }

function renderQuickAdd() {
  document.getElementById("quick-add-pills").innerHTML = QUICK_ADD.map((i) => {
    const active = haveList.includes(normalize(i));
    return `<button type="button" class="pill-toggle ${active ? "is-active" : ""}" data-quick="${i}">${i}</button>`;
  }).join("");
}

function renderHaveList() {
  const box = document.getElementById("you-have-list");
  if (!haveList.length) {
    box.innerHTML = `<p style="color:var(--ink-soft); font-size:.87rem;">Nothing added yet — try “rice”, “tomato”, or use quick add above.</p>`;
  } else {
    box.innerHTML = haveList.map((i) => `
      <span class="ing-chip">${i} <button type="button" data-remove="${i}" aria-label="Remove ${i}">✕</button></span>
    `).join("");
  }
  renderQuickAdd();
}

function addIngredient(raw) {
  const val = normalize(raw);
  if (!val || haveList.includes(val)) return;
  haveList.push(val);
  renderHaveList();
  renderMatches();
}
function removeIngredient(val) {
  haveList = haveList.filter((i) => i !== val);
  renderHaveList();
  renderMatches();
}

function matchRecipe(r) {
  const have = [];
  const missing = [];
  r.ingredients.forEach((ing) => {
    const name = normalize(ing.name);
    const isMatch = haveList.some((h) => name.includes(h) || h.includes(name));
    if (isMatch) have.push(ing); else missing.push(ing);
  });
  return { recipe: r, have, missing, percent: Math.round((have.length / r.ingredients.length) * 100) };
}

function renderMatches() {
  const resultsHeading = document.getElementById("results-heading");
  const resultsSub = document.getElementById("results-sub");
  const box = document.getElementById("match-results");

  if (!haveList.length) {
    resultsHeading.textContent = "Recipes you can make";
    resultsSub.textContent = "Add a few ingredients above to see matching recipes appear here.";
    box.innerHTML = `
      <div class="empty-state">
        <div class="glyph">🥕</div>
        <h3>Your kitchen is empty (for now)</h3>
        <p>Add ingredients above — even two or three — and Savorly will surface recipes you're closest to being able to cook.</p>
      </div>`;
    return;
  }

  const scored = RECIPES.map(matchRecipe)
    .filter((m) => m.have.length > 0)
    .sort((a, b) => b.percent - a.percent || b.have.length - a.have.length);

  resultsHeading.textContent = "Recipes you can make";
  resultsSub.textContent = `${scored.length} recipe${scored.length === 1 ? "" : "s"} matched against ${haveList.length} ingredient${haveList.length === 1 ? "" : "s"}.`;

  if (!scored.length) {
    box.innerHTML = `
      <div class="empty-state">
        <div class="glyph">🔍</div>
        <h3>No matches yet</h3>
        <p>Try adding a core ingredient like rice, chicken, egg or tomato — most Savorly recipes build from one of these.</p>
      </div>`;
    return;
  }

  box.innerHTML = scored.map(({ recipe, have, missing, percent }) => `
    <article class="match-card">
      <div data-imgwrap>${imgTag(recipe.image, recipe.name, recipe.cuisine, "")}</div>
      <div class="match-card__body">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
          <div>
            <span class="eyebrow">${recipe.cuisine}</span>
            <h3 style="font-size:1.15rem; margin-top:2px;"><a href="recipe.html?id=${recipe.id}">${recipe.name}</a></h3>
          </div>
          <span class="match-percent">${percent}% match</span>
        </div>
        <div class="match-list">
          <span class="have">✓ ${have.length} you have</span>
          ${missing.length ? `<span class="missing">+ ${missing.length} missing</span>` : `<span class="have">Ready to cook!</span>`}
        </div>
        <p style="font-size:.83rem; color:var(--ink-soft);">
          ${missing.length ? `Missing: ${missing.map((m) => m.name).join(", ")}` : "You have everything for this one."}
        </p>
        <div class="match-card__actions">
          <a class="btn btn-accent btn-sm" href="recipe.html?id=${recipe.id}">View Recipe</a>
          ${missing.length ? `<button class="btn btn-outline btn-sm" data-addmissing="${recipe.id}">Add Missing Ingredients to Shopping List</button>` : ""}
          <span style="align-self:center; font-size:.78rem; color:var(--ink-soft);">⏱ ${recipe.cookTime + recipe.prepTime} min · ${recipe.difficulty}</span>
        </div>
      </div>
    </article>
  `).join("");

  box.querySelectorAll("[data-addmissing]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const recipe = RECIPES.find((r) => r.id === btn.dataset.addmissing);
      const missing = matchRecipe(recipe).missing.map((ing) => ({ name: ing.name, category: categoryFor(ing.name) }));
      Store.addManyShoppingItems(missing);
      toast(`Added ${missing.length} missing ingredients to your shopping list`, { icon: "🛒" });
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderHaveList();
  renderMatches();

  document.getElementById("ingredient-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("ingredient-text");
    addIngredient(input.value);
    input.value = "";
  });

  document.getElementById("quick-add-pills").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-quick]");
    if (!btn) return;
    const val = normalize(btn.dataset.quick);
    if (haveList.includes(val)) removeIngredient(val); else addIngredient(btn.dataset.quick);
  });

  document.getElementById("you-have-list").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-remove]");
    if (!btn) return;
    removeIngredient(btn.dataset.remove);
  });
});
