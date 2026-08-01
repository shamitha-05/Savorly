[README.md](https://github.com/user-attachments/files/30619727/README.md)
# Savorly 🍽️

**Discover what to cook next.**

Savorly is a recipe discovery web app — search recipes, cook with ingredients you already have, plan your week, and build a smart shopping list. Built with plain HTML, CSS, and JavaScript, with all data persisted locally in the browser (no backend required).

![Savorly](https://img.shields.io/badge/status-demo-orange) ![No dependencies](https://img.shields.io/badge/dependencies-none-brightgreen) ![License](https://img.shields.io/badge/license-MIT-blue)

---

## ✨ Features

- **Recipe discovery** — browse 40 recipes across 9 cuisines (Indian, Italian, Mexican, Japanese, Korean, Chinese, Thai, Mediterranean, American)
- **Powerful search & filters** — filter by cooking time, difficulty, cuisine, category, dietary preference, and rating; sort by popularity, rating, speed, or newest
- **Cook With What I Have** — enter ingredients you already own and get matched recipes, ranked by percentage match, with missing ingredients addable straight to your shopping list
- **Recipe detail pages** — adjustable serving sizes with live ingredient scaling, step-by-step instructions, print support
- **Favorites** — save recipes with one tap
- **Weekly meal planner** — assign recipes to breakfast/lunch/dinner across all 7 days, then push the week's ingredients to your shopping list
- **Shopping list** — categorized (vegetables, dairy, meat, grains, spices...), with checkboxes and bulk-clear
- **Profile & dashboard** — set cuisine/dietary preferences, see cooking stats and personalized recommendations
- **Light & dark mode**, fully responsive, keyboard-accessible

All data (favorites, meal plans, shopping list, profile, recently viewed) is saved in **localStorage**, so it survives page refreshes.

---

## 📁 Project structure

```
Savorly/
├── index.html              # Homepage
├── css/
│   └── style.css           # Full design system + all page styles
├── js/
│   ├── data.js              # Demo recipe & cuisine data (40 recipes)
│   ├── storage.js           # localStorage layer (Store.* API)
│   ├── app.js                # Shared header/footer, theme, toasts, search, recipe cards
│   ├── home.js                # Homepage rendering
│   ├── recipes.js             # Recipe search & filters page
│   ├── recipe-detail.js       # Recipe detail page
│   ├── cook.js                 # "Cook With What I Have" page
│   ├── planner.js              # Meal planner page
│   └── shopping.js             # Shopping list page
├── pages/
│   ├── recipes.html
│   ├── recipe.html
│   ├── cook.html
│   ├── cuisines.html
│   ├── favorites.html
│   ├── planner.html
│   ├── shopping.html
│   ├── profile.html
│   └── dashboard.html
└── assets/                   # (reserved for local images, if you add any)
```

---

## 🚀 Run it locally

No build step, no npm install — it's plain static files.

**Option A — just open it**
Double-click `index.html` and it'll open in your browser.

**Option B — local server (recommended)**
```bash
cd Savorly
python3 -m http.server 8000
```
Then visit `http://localhost:8000`.

Or with Node:
```bash
npx serve
```

---

## 🌐 Deploy to GitHub Pages

1. Create a new repository on GitHub (e.g. `savorly`).
2. Push this project to it:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Savorly"
   git branch -M main
   git remote add origin https://github.com/<your-username>/savorly.git
   git push -u origin main
   ```
3. In your repo, go to **Settings → Pages**.
4. Under **Source**, select the `main` branch and `/ (root)` folder, then **Save**.
5. GitHub will publish it at:
   ```
   https://<your-username>.github.io/savorly/
   ```
   (This can take a minute or two to go live.)

---

## 🧠 How the main features work

- **Storage layer (`js/storage.js`)** — every read/write to persisted data goes through the `Store` object. This is the only file that touches `localStorage` directly, so swapping in a real backend later means changing this one file.
- **Recipe data (`js/data.js`)** — a single `RECIPES` array is the source of truth for every page. Swap this for an API response later without touching the rest of the app.
- **Cook With What I Have (`js/cook.js`)** — matches your entered ingredients against each recipe's ingredient list, scores by percentage matched, and lets you add missing items to your shopping list in one click.
- **Meal planner (`js/planner.js`)** — stores a 7-day × 3-meal grid in `localStorage`; "Add week to shopping list" walks the grid and bulk-adds every planned recipe's ingredients.
- **Shopping list (`js/shopping.js`)** — items are auto-categorized (vegetables, dairy, meat, etc.) using a keyword map in `js/app.js`.

---

## 🔌 Adding a real backend later

The app is structured so this is a drop-in swap:

1. Replace the contents of `js/data.js` with an API call (e.g. `fetch('/api/recipes')`) that returns the same recipe shape.
2. Replace the internals of `js/storage.js` functions (`getFavorites`, `saveProfile`, etc.) with calls to your backend/database instead of `localStorage`. Every other file calls `Store.*` — none of them touch storage directly — so this is the only file you need to change.
3. Add user authentication and swap the demo profile for a real logged-in user.
4. Consider a lightweight backend (Node/Express, Supabase, Firebase) since there's no heavy server logic — just CRUD on recipes, favorites, meal plans, and shopping items.

---

## 🛠️ Tech

Plain HTML, CSS, and JavaScript. No frameworks, no build tools, no dependencies. Fonts loaded from Google Fonts (Fraunces, Manrope, JetBrains Mono). Recipe images from Unsplash with emoji fallbacks if an image fails to load.

---

## 📄 License

MIT — free to use, modify, and build on for your own projects or portfolio.
