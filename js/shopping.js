/* Savorly — Shopping list */

const CATEGORY_ORDER = ["Vegetables", "Fruits", "Dairy", "Meat", "Grains", "Spices", "Other"];
const CATEGORY_ICON = { Vegetables: "🥕", Fruits: "🍎", Dairy: "🧀", Meat: "🥩", Grains: "🌾", Spices: "🧂", Other: "🧺" };

function renderShopping() {
  const items = Store.getShopping();
  const box = document.getElementById("shopping-categories");

  if (!items.length) {
    box.innerHTML = `
      <div class="empty-state">
        <div class="glyph">🛒</div>
        <h3>Your list is empty</h3>
        <p>Add ingredients from any recipe, your meal plan, or type them in above.</p>
        <a class="btn btn-primary" href="recipes.html">Find recipes</a>
      </div>`;
  } else {
    box.innerHTML = CATEGORY_ORDER.map((cat) => {
      const inCat = items.filter((i) => i.category === cat);
      if (!inCat.length) return "";
      return `
      <div class="shopping-category">
        <h3>${CATEGORY_ICON[cat]} ${cat} <span class="count">${inCat.filter((i) => !i.purchased).length}/${inCat.length}</span></h3>
        <div class="shopping-items">
          ${inCat.map((item) => `
            <label class="shopping-item ${item.purchased ? "purchased" : ""}">
              <input type="checkbox" data-toggle="${item.id}" ${item.purchased ? "checked" : ""} />
              <span>${item.name}</span>
              <button type="button" data-remove="${item.id}" aria-label="Remove ${item.name}">✕</button>
            </label>
          `).join("")}
        </div>
      </div>`;
    }).join("");
  }

  const total = items.length;
  const purchased = items.filter((i) => i.purchased).length;
  const remaining = total - purchased;
  document.getElementById("shopping-remaining").textContent = remaining;
  document.getElementById("shopping-progress").style.width = total ? `${(purchased / total) * 100}%` : "0%";
}

document.addEventListener("DOMContentLoaded", () => {
  renderShopping();

  document.getElementById("shopping-add-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("shopping-add-input");
    const val = input.value.trim();
    if (!val) return;
    Store.addShoppingItem(val, categoryFor(val));
    input.value = "";
    renderShopping();
    toast(`Added “${val}” to your list`, { icon: "🛒" });
  });

  document.getElementById("shopping-categories").addEventListener("change", (e) => {
    const cb = e.target.closest("[data-toggle]");
    if (!cb) return;
    Store.togglePurchased(cb.dataset.toggle);
    renderShopping();
  });

  document.getElementById("shopping-categories").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-remove]");
    if (!btn) return;
    Store.removeShoppingItem(btn.dataset.remove);
    renderShopping();
    toast("Item removed", { icon: "🗑" });
  });

  document.getElementById("clear-purchased-btn").addEventListener("click", () => {
    Store.clearPurchased();
    renderShopping();
    toast("Cleared purchased items", { icon: "🧹" });
  });
});
