/* ==========================================================================
   Savorly — Storage layer
   Every read/write to persisted state goes through this file. Swapping
   localStorage for a real backend later means only touching this module —
   every page calls Store.* rather than localStorage directly.
   ========================================================================== */

const Store = (() => {
  const KEYS = {
    favorites: "savorly.favorites",
    planner: "savorly.planner",
    shopping: "savorly.shopping",
    profile: "savorly.profile",
    recent: "savorly.recent",
    theme: "savorly.theme",
    stats: "savorly.stats",
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      console.warn("Savorly storage read failed for", key, e);
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn("Savorly storage write failed for", key, e);
    }
  }

  /* ---------------- Favorites ---------------- */
  function getFavorites() { return read(KEYS.favorites, []); }
  function isFavorite(id) { return getFavorites().includes(id); }
  function toggleFavorite(id) {
    const favs = getFavorites();
    const idx = favs.indexOf(id);
    if (idx === -1) { favs.push(id); } else { favs.splice(idx, 1); }
    write(KEYS.favorites, favs);
    return favs.includes(id);
  }

  /* ---------------- Recently viewed ---------------- */
  function getRecent() { return read(KEYS.recent, []); }
  function addRecent(id) {
    let recent = getRecent().filter((r) => r !== id);
    recent.unshift(id);
    recent = recent.slice(0, 8);
    write(KEYS.recent, recent);
  }

  /* ---------------- Meal planner ---------------- */
  // Shape: { Monday: { Breakfast: recipeId|null, Lunch: ..., Dinner: ... }, ... }
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const MEALS = ["Breakfast", "Lunch", "Dinner"];
  function emptyPlanner() {
    const plan = {};
    DAYS.forEach((d) => { plan[d] = { Breakfast: null, Lunch: null, Dinner: null }; });
    return plan;
  }
  function getPlanner() {
    const plan = read(KEYS.planner, null);
    return plan || emptyPlanner();
  }
  function setMeal(day, meal, recipeId) {
    const plan = getPlanner();
    if (!plan[day]) plan[day] = { Breakfast: null, Lunch: null, Dinner: null };
    plan[day][meal] = recipeId;
    write(KEYS.planner, plan);
    return plan;
  }
  function clearMeal(day, meal) { return setMeal(day, meal, null); }

  /* ---------------- Shopping list ---------------- */
  // Shape: [{ id, name, category, purchased }]
  function getShopping() { return read(KEYS.shopping, []); }
  function saveShopping(list) { write(KEYS.shopping, list); }
  function addShoppingItem(name, category) {
    const list = getShopping();
    const existing = list.find((i) => i.name.toLowerCase() === name.toLowerCase());
    if (existing) return list;
    list.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name, category: category || "Other", purchased: false });
    saveShopping(list);
    return list;
  }
  function addManyShoppingItems(items) {
    const list = getShopping();
    items.forEach(({ name, category }) => {
      const exists = list.some((i) => i.name.toLowerCase() === name.toLowerCase());
      if (!exists) list.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name, category: category || "Other", purchased: false });
    });
    saveShopping(list);
    return list;
  }
  function removeShoppingItem(id) {
    const list = getShopping().filter((i) => i.id !== id);
    saveShopping(list);
    return list;
  }
  function togglePurchased(id) {
    const list = getShopping();
    const item = list.find((i) => i.id === id);
    if (item) item.purchased = !item.purchased;
    saveShopping(list);
    return list;
  }
  function clearPurchased() {
    const list = getShopping().filter((i) => !i.purchased);
    saveShopping(list);
    return list;
  }

  /* ---------------- Profile / preferences ---------------- */
  function defaultProfile() {
    return {
      name: "Guest Cook",
      favoriteCuisines: ["Italian", "Indian"],
      dietaryPreferences: [],
      cookingPreference: "Medium",
      recipesCooked: 0,
    };
  }
  function getProfile() { return { ...defaultProfile(), ...read(KEYS.profile, {}) }; }
  function saveProfile(profile) { write(KEYS.profile, profile); }

  function incrementCooked() {
    const profile = getProfile();
    profile.recipesCooked = (profile.recipesCooked || 0) + 1;
    saveProfile(profile);
    return profile;
  }

  /* ---------------- Theme ---------------- */
  function getTheme() { return read(KEYS.theme, "light"); }
  function setTheme(t) { write(KEYS.theme, t); }

  return {
    DAYS, MEALS,
    getFavorites, isFavorite, toggleFavorite,
    getRecent, addRecent,
    getPlanner, setMeal, clearMeal, emptyPlanner,
    getShopping, saveShopping, addShoppingItem, addManyShoppingItems, removeShoppingItem, togglePurchased, clearPurchased,
    getProfile, saveProfile, incrementCooked,
    getTheme, setTheme,
  };
})();
