# 🥕 PantryPal: cook what you have, waste less

**Milestone 2: Full Stack Frontend & AI-Powered Application**

## The problem

Households throw away a large share of the food they buy, mostly because items are forgotten at the back of the fridge until they expire. Students in hostels and PGs, young professionals and small families feel this most: money is wasted, and "what can I cook with what I have?" is a daily question.

**Target users:** students, working professionals and families who cook at home.

## The solution

PantryPal is a kitchen inventory that knows what's about to expire and uses AI to turn those items into recipes.

| Feature | What it does |
| --- | --- |
| Pantry tracker (CRUD) | Add, view, edit and delete items with quantity, storage place and expiry date. Items are colour-coded Fresh / Use soon / Expired. |
| Expiry dashboard | Stats, an alert badge in the navbar, and a "Use these first" list. Tracks used vs wasted items to show a food-saved rate. |
| ✨ AI Chef (Gemini) | Pick ingredients (expiring ones are pre-selected). Gemini creates 3 recipes that prioritise what expires first, respecting diet, time and servings, with a waste-saving tip. |
| ✨ AI-assisted form fill (Gemini) | Type an item name ("Paneer") and click **AI fill details**: Gemini fills category, best storage, unit, expiry date and gives a storage tip. |
| Recipe finder (REST API) | Searches TheMealDB by ingredient, with one-click chips from your pantry. Detail page shows which ingredients you already have. |
| Saved recipes | Save AI or TheMealDB recipes to your cookbook and remove them later. |
| Settings | Name, household size, diet, cuisine and dark mode, shared app-wide via Context. |

## Tech stack

Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · Context API · Fetch API · Google Gemini API · TheMealDB REST API · localStorage

## How the requirements are covered

**A. React & Next.js**: functional components and JSX throughout; component folders (`components/ui`, `components/pantry`, `components/recipes`, `components/layout`); props destructuring (e.g. `ItemCard({ item, onUsed, onWasted, compact })`); reusable `Button`, `Card`, `Badge`, `FormField`, `StatCard`, `EmptyState`, `Spinner`, `ErrorMessage`; conditional rendering (loading / error / empty / success states) and `.map()` list rendering; file-based routing with dynamic routes `/pantry/[id]` and `/recipes/[id]`, `Link`, `useRouter`, `usePathname`, `useParams`.

**B. State & communication**: `useState` and `useEffect` everywhere; state holding objects (form values, filters, preferences) and arrays (items, selected ingredients, recipes); event handlers; parent → child via props and child → parent via callbacks (`onSubmit`, `onChange`, `onUsed`); controlled inputs, selects and radios; validation with field-level errors (`lib/utils.js → validateItem`).
**Context API**: `context/PantryContext.js` and `context/SettingsContext.js` use `createContext`, a Provider (`components/Providers.js` wraps the app in `layout.js`) and `useContext` via `usePantry()` / `useSettings()`. The Navbar alert badge, dashboard, AI Chef and recipe pages all read the same pantry without prop drilling.

**C. Tailwind CSS**: utility-first styling, Flexbox and Grid responsive layouts (`sm:` / `md:` / `lg:`), mobile hamburger menu, class-based dark mode.

**D. API integration**: Fetch API with loading spinners, error messages with retry, and `AbortController` to cancel stale searches. Next.js Route Handlers act as the app's REST API:

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/recipes?ingredient=` | Search TheMealDB |
| GET | `/api/recipes/[id]` | Recipe details (normalised) |
| POST | `/api/ai/recipes` | Gemini recipe generation |
| POST | `/api/ai/item-info` | Gemini item details for form auto-fill |

CRUD: create / read / update / delete pantry items and saved recipes (persisted in localStorage).

**E. AI integration (Google Gemini)**: two features that solve the core problem rather than a generic chatbot. The API key is only read on the server (`lib/gemini.js`, marked `server-only`), so it never reaches the browser or GitHub.

## Run locally

```bash
npm install
cp .env.example .env.local   # then paste your Gemini key into .env.local
npm run dev                  # http://localhost:3000
```

Get a free Gemini API key at https://aistudio.google.com/apikey. Click **Load sample pantry** on the dashboard to try the app with demo data.

## Deploy on Vercel

1. Push this project to GitHub (`.env.local` is git-ignored, so your key stays private).
2. On https://vercel.com, choose **Add New → Project** and import the repository.
3. Under **Environment Variables**, add `GEMINI_API_KEY` with your key.
4. Click **Deploy**.

## Project structure

```
src/
  app/
    page.js                 Dashboard
    pantry/                 List, /new, /[id] edit
    ai-chef/                AI recipe generator
    recipes/                Recipe search, /[id] details
    saved/  settings/
    api/                    Route handlers (REST + AI)
  components/
    ui/                     Button, Card, Badge, FormField, Spinner, ...
    pantry/                 ItemCard, ItemForm, PantryFilters
    recipes/                RecipeCard, AiRecipeCard
    layout/                 Navbar, Footer
  context/                  PantryContext, SettingsContext
  lib/                      constants, utils, gemini, mealdb
```

## Screenshots

| Dashboard | Pantry |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Pantry](docs/screenshots/pantry.png) |
| Form validation | Mobile, dark mode |
| ![Validation](docs/screenshots/add-item-validation.png) | ![Mobile](docs/screenshots/mobile-dark.png) |
| ✨ AI Chef (Gemini recipes) | ✨ AI fill details (Gemini) |
| ![AI Chef](docs/screenshots/ai-chef.png) | ![AI fill](docs/screenshots/ai-fill.png) |
| Recipe search (TheMealDB) | Recipe details |
| ![Recipe search](docs/screenshots/recipe-search.png) | ![Recipe detail](docs/screenshots/recipe-detail.png) |
