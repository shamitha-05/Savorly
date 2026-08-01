/* Savorly — Weekly meal planner */

let pickTarget = null; // { day, meal }

function recipeById(id) { return RECIPES.find((r) => r.id === id); }

function renderPlanner() {
  const plan = Store.getPlanner();
  const grid = document.getElementById("planner-grid");
  grid.innerHTML = Store.DAYS.map((day) => `
    <div class="planner-day">
      <h3>${day}</h3>
      ${Store.MEALS.map((meal) => {
        const recipeId = plan[day]?.[meal];
        const recipe = recipeId ? recipeById(recipeId) : null;
        if (recipe) {
          return `
          <div class="meal-slot has-meal">
            <span class="meal-label">${meal}</span>
            <div class="meal-slot-recipe">
              <img src="${recipe.image}" alt="" onerror="this.src='https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=200&q=60'" />
              <span>${recipe.name}</span>
            </div>
            <div class="meal-slot-actions">
              <button type="button" data-replace="${day}|${meal}">Replace</button>
              <button type="button" data-remove="${day}|${meal}">Remove</button>
            </div>
          </div>`;
        }
        return `
          <div class="meal-slot">
            <span class="meal-label">${meal}</span>
            <button type="button" class="add-meal-btn" data-add="${day}|${meal}">＋ Add meal</button>
          </div>`;
      }).join("")}
    </div>
  `).join("");
}

function openPicker(day, meal) {
  pickTarget = { day, meal };
  document.getElementById("pick-modal-title").textContent = `${day} · ${meal}`;
  document.getElementById("pick-modal-search").value = "";
  renderPickList("");
  document.getElementById("pick-modal").hidden = false;
  document.getElementById("pick-modal-search").focus();
}
function closePicker() { document.getElementById("pick-modal").hidden = true; pickTarget = null; }

function renderPickList(q) {
  const body = document.getElementById("pick-modal-body");
  const list = RECIPES.filter((r) => r.name.toLowerCase().includes(q.toLowerCase()));
  if (!list.length) { body.innerHTML = `<p style="padding:16px; color:var(--ink-soft); font-size:.88rem;">No recipes match “${q}”.</p>`; return; }
  body.innerHTML = list.map((r) => `
    <button type="button" class="modal-pick" data-pick="${r.id}">
      <img src="${r.image}" alt="" onerror="this.src='https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=200&q=60'" />
      <span>
        <strong>${r.name}</strong>
        <small>${r.cuisine} · ${r.cookTime + r.prepTime} min</small>
      </span>
    </button>
  `).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  renderPlanner();

  document.getElementById("planner-grid").addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    const replace = e.target.closest("[data-replace]");
    const remove = e.target.closest("[data-remove]");
    if (add) { const [day, meal] = add.dataset.add.split("|"); openPicker(day, meal); }
    if (replace) { const [day, meal] = replace.dataset.replace.split("|"); openPicker(day, meal); }
    if (remove) {
      const [day, meal] = remove.dataset.remove.split("|");
      Store.clearMeal(day, meal);
      renderPlanner();
      toast(`Removed ${meal.toLowerCase()} from ${day}`, { icon: "🗑" });
    }
  });

  document.getElementById("pick-modal-close").addEventListener("click", closePicker);
  document.getElementById("pick-modal").addEventListener("click", (e) => { if (e.target.id === "pick-modal") closePicker(); });
  document.getElementById("pick-modal-search").addEventListener("input", (e) => renderPickList(e.target.value));
  document.getElementById("pick-modal-body").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pick]");
    if (!btn || !pickTarget) return;
    Store.setMeal(pickTarget.day, pickTarget.meal, btn.dataset.pick);
    renderPlanner();
    toast(`Added to ${pickTarget.day} ${pickTarget.meal.toLowerCase()}`, { icon: "📅" });
    closePicker();
  });

  document.getElementById("plan-shopping-btn").addEventListener("click", () => {
    const plan = Store.getPlanner();
    const items = [];
    Store.DAYS.forEach((day) => Store.MEALS.forEach((meal) => {
      const id = plan[day]?.[meal];
      if (!id) return;
      const recipe = recipeById(id);
      recipe?.ingredients.forEach((ing) => items.push({ name: ing.name, category: categoryFor(ing.name) }));
    }));
    if (!items.length) { toast("Add a few meals to your plan first", { tone: "warn", icon: "⚠" }); return; }
    Store.addManyShoppingItems(items);
    toast(`Added ingredients from this week's plan to your shopping list`, { icon: "🛒" });
  });

  document.getElementById("plan-clear-btn").addEventListener("click", () => {
    Store.DAYS.forEach((day) => Store.MEALS.forEach((meal) => Store.clearMeal(day, meal)));
    renderPlanner();
    toast("Cleared the whole week", { icon: "🧹" });
  });
});
