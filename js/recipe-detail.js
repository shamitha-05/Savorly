/* Savorly — Recipe detail page */

function fmtAmount(n) {
  if (Number.isInteger(n)) return String(n);
  // show simple fractions for common cooking amounts
  const fracs = { 0.25: "¼", 0.5: "½", 0.75: "¾", 0.33: "⅓", 0.67: "⅔" };
  const rounded = Math.round(n * 100) / 100;
  const whole = Math.floor(rounded);
  const frac = Math.round((rounded - whole) * 100) / 100;
  if (fracs[frac]) return whole ? `${whole}${fracs[frac]}` : fracs[frac];
  return String(rounded);
}

let currentRecipe = null;
let currentServings = 1;

function getRecipeId() {
  return new URLSearchParams(window.location.search).get("id");
}

function renderNotFound() {
  document.getElementById("recipe-main").innerHTML = `
    <div class="container">
      <div class="empty-state">
        <div class="glyph">🍽️</div>
        <h3>We couldn't find that recipe</h3>
        <p>It may have been removed, or the link might be off. Try exploring the full collection instead.</p>
        <a class="btn btn-primary" href="recipes.html">Browse recipes</a>
      </div>
    </div>`;
}

function renderRecipe(r) {
  currentRecipe = r;
  currentServings = r.servings;
  const fav = Store.isFavorite(r.id);

  document.getElementById("recipe-main").innerHTML = `
    <div class="container">
      <p class="breadcrumb" style="margin-top:20px;"><a href="recipes.html">Recipes</a> / <a href="cuisines.html?cuisine=${encodeURIComponent(r.cuisine)}">${r.cuisine}</a> / ${r.name}</p>

      <div class="recipe-hero">
        <div class="recipe-hero__img" data-imgwrap>
          ${imgTag(r.image, r.name, r.cuisine, "")}
        </div>
        <div>
          <div class="recipe-title-row">
            <div>
              <span class="eyebrow">${r.cuisine} · ${r.category}</span>
              <h1>${r.name}</h1>
            </div>
            <button type="button" class="fav-btn ${fav ? "is-active" : ""}" style="position:static;" data-fav="${r.id}" aria-pressed="${fav}" aria-label="Save to favorites">
              <svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 21s-7.2-4.6-10-9.3C.4 8.4 2 4.8 5.6 4c2.1-.5 4.2.5 6.4 3 2.2-2.5 4.3-3.5 6.4-3 3.6.8 5.2 4.4 3.6 7.7C19.2 16.4 12 21 12 21z"/></svg>
            </button>
          </div>
          <p class="recipe-desc">${r.description}</p>

          <div class="recipe-stats">
            <div class="stat-box"><strong>★ ${r.rating.toFixed(1)}</strong><span>Rating</span></div>
            <div class="stat-box"><strong>${r.prepTime}m</strong><span>Prep time</span></div>
            <div class="stat-box"><strong>${r.cookTime}m</strong><span>Cook time</span></div>
            <div class="stat-box"><strong>${r.difficulty}</strong><span>Difficulty</span></div>
          </div>

          <div class="recipe-actions">
            <button class="btn btn-accent" id="add-to-planner-btn" type="button">＋ Add to meal planner</button>
            <button class="btn btn-outline" id="add-ingredients-btn" type="button">🛒 Add ingredients to shopping list</button>
            <button class="btn btn-outline" id="mark-cooked-btn" type="button">✓ Mark as cooked</button>
            <button class="btn btn-ghost" id="print-btn" type="button">🖨 Print recipe</button>
          </div>

          <div class="recipe-tags">
            ${r.dietary.map((d) => `<span class="tag">${d}</span>`).join("")}
            <span class="tag" style="background:var(--saffron-soft); color:var(--saffron-ink);">Total: ${r.prepTime + r.cookTime} min</span>
          </div>
        </div>
      </div>

      <div class="recipe-body">
        <div>
          <h2 style="font-size:1.3rem; margin-bottom:16px;">Ingredients</h2>
          <div class="servings-control">
            <span style="font-weight:700; font-size:.88rem;">Servings</span>
            <div class="stepper">
              <button type="button" id="servings-minus" aria-label="Decrease servings">−</button>
              <span id="servings-count">${currentServings}</span>
              <button type="button" id="servings-plus" aria-label="Increase servings">＋</button>
            </div>
          </div>
          <ul class="ingredient-list" id="ingredient-list"></ul>
        </div>

        <div>
          <h2 style="font-size:1.3rem; margin-bottom:16px;">Preparation</h2>
          <ol class="steps-list">
            ${r.instructions.map((step) => `<li><div>${step}</div></li>`).join("")}
          </ol>
        </div>
      </div>

      <section aria-labelledby="related-heading" style="padding-bottom:60px;">
        <div class="section-heading">
          <h2 id="related-heading" style="font-size:1.4rem;">You might also like</h2>
        </div>
        <div class="recipe-grid" id="related-grid"></div>
      </section>
    </div>
  `;

  renderIngredients();
  wireFavButtons(document.getElementById("recipe-main"));
  wireRecipeActions();

  const related = RECIPES.filter((x) => x.id !== r.id && (x.cuisine === r.cuisine || x.category === r.category)).slice(0, 4);
  document.getElementById("related-grid").innerHTML = related.map(recipeCard).join("");
  wireFavButtons(document.getElementById("related-grid"));

  Store.addRecent(r.id);
}

function renderIngredients() {
  const scale = currentServings / currentRecipe.servings;
  const list = document.getElementById("ingredient-list");
  list.innerHTML = currentRecipe.ingredients.map((ing) => {
    const scaled = ing.amount * scale;
    const qty = ing.unit ? `${fmtAmount(scaled)} ${ing.unit}` : fmtAmount(scaled);
    return `<li><span class="qty">${qty}</span><span>${ing.name}</span></li>`;
  }).join("");
}

function wireRecipeActions() {
  document.getElementById("servings-minus").addEventListener("click", () => {
    if (currentServings <= 1) return;
    currentServings -= 1;
    document.getElementById("servings-count").textContent = currentServings;
    renderIngredients();
  });
  document.getElementById("servings-plus").addEventListener("click", () => {
    currentServings += 1;
    document.getElementById("servings-count").textContent = currentServings;
    renderIngredients();
  });

  document.getElementById("add-ingredients-btn").addEventListener("click", () => {
    const scale = currentServings / currentRecipe.servings;
    const items = currentRecipe.ingredients.map((ing) => ({ name: ing.name, category: categoryFor(ing.name) }));
    Store.addManyShoppingItems(items);
    toast(`Added ${items.length} ingredients to your shopping list`, { icon: "🛒" });
  });

  document.getElementById("mark-cooked-btn").addEventListener("click", (e) => {
    Store.incrementCooked();
    e.target.textContent = "✓ Cooked!";
    e.target.disabled = true;
    toast(`Nice! Logged “${currentRecipe.name}” as cooked`, { icon: "👏" });
  });

  document.getElementById("print-btn").addEventListener("click", () => window.print());

  document.getElementById("add-to-planner-btn").addEventListener("click", openPlannerModal);
  document.getElementById("planner-modal-close").addEventListener("click", closePlannerModal);
  document.getElementById("planner-modal").addEventListener("click", (e) => { if (e.target.id === "planner-modal") closePlannerModal(); });
  document.getElementById("planner-confirm").addEventListener("click", () => {
    const day = document.getElementById("planner-day").value;
    const meal = document.getElementById("planner-meal").value;
    Store.setMeal(day, meal, currentRecipe.id);
    toast(`Added to ${day} ${meal.toLowerCase()}`, { icon: "📅" });
    closePlannerModal();
  });
}

function openPlannerModal() {
  const daySelect = document.getElementById("planner-day");
  daySelect.innerHTML = Store.DAYS.map((d) => `<option value="${d}">${d}</option>`).join("");
  document.getElementById("planner-modal").hidden = false;
}
function closePlannerModal() { document.getElementById("planner-modal").hidden = true; }

document.addEventListener("DOMContentLoaded", () => {
  const id = getRecipeId();
  const recipe = RECIPES.find((r) => r.id === id);
  if (!recipe) { renderNotFound(); return; }
  renderRecipe(recipe);
});
