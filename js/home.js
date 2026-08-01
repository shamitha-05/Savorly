/* Savorly — Home page rendering */

const HOME_CATEGORIES = [
  { name: "Breakfast", emoji: "🍳" }, { name: "Lunch", emoji: "🥪" }, { name: "Dinner", emoji: "🍽️" },
  { name: "Snacks", emoji: "🍿" }, { name: "Desserts", emoji: "🍰" }, { name: "Drinks", emoji: "🥤" },
  { name: "Vegetarian", emoji: "🥦" }, { name: "Quick Meals", emoji: "⚡" },
];

function totalTime(r) { return r.cookTime + r.prepTime; }

document.addEventListener("DOMContentLoaded", () => {
  // Categories
  const catGrid = document.getElementById("category-grid");
  catGrid.innerHTML = HOME_CATEGORIES.map((c) => `
    <a class="cat-card" href="pages/recipes.html?category=${encodeURIComponent(c.name)}">
      <span class="emoji" aria-hidden="true">${c.emoji}</span>
      <span class="label">${c.name}</span>
    </a>`).join("");

  // Trending (highest popularity)
  const trending = [...RECIPES].sort((a, b) => b.popularity - a.popularity).slice(0, 8);
  document.getElementById("trending-grid").innerHTML = trending.map(recipeCard).join("");

  // Quick & easy (<=30 min total)
  const quick = RECIPES.filter((r) => totalTime(r) <= 30).sort((a, b) => b.rating - a.rating).slice(0, 8);
  const quickGrid = document.getElementById("quick-grid");
  quickGrid.innerHTML = quick.length ? quick.map(recipeCard).join("") : `
    <div class="empty-state" style="grid-column:1/-1;">
      <div class="glyph">⏱️</div><h3>No quick recipes yet</h3><p>Check back soon.</p>
    </div>`;

  // Cuisines with live recipe counts
  document.getElementById("cuisine-grid").innerHTML = CUISINES.map((c) => {
    const count = RECIPES.filter((r) => r.cuisine === c.name).length;
    return `
    <a class="cuisine-card" href="pages/cuisines.html?cuisine=${encodeURIComponent(c.name)}">
      <img src="${c.image}" alt="${c.name} cuisine" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=700&q=80'" />
      <div class="cuisine-card__scrim"></div>
      <div class="cuisine-card__label">
        <h3>${c.name}</h3>
        <p>${c.description}</p>
        <span class="cuisine-card__count">${count} recipes</span>
      </div>
    </a>`;
  }).join("");

  wireFavButtons(document);

  // Hero search
  const heroForm = document.getElementById("hero-search-form");
  heroForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = document.getElementById("hero-search-input").value.trim();
    window.location.href = `pages/recipes.html${q ? `?q=${encodeURIComponent(q)}` : ""}`;
  });

  // Surprise me
  document.getElementById("surprise-btn").addEventListener("click", () => {
    const dice = document.getElementById("surprise-dice");
    dice.classList.add("is-rolling");
    toast("Rolling the dice…", { icon: "🎲", duration: 550 });
    setTimeout(() => {
      const pick = RECIPES[Math.floor(Math.random() * RECIPES.length)];
      window.location.href = `pages/recipe.html?id=${pick.id}`;
    }, 650);
  });
});
