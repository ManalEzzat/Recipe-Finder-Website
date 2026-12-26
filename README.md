# Recipe Finder (Recipe Hub)

A full-stack **Django** web application for discovering, searching, and saving recipes by name, ingredient, or course, with role-based accounts and recipe management.

Developed as **Project 1 (Phase 3 — Django Web Application)** for **IS231 Web Technology** at the **Faculty of Computing & Artificial Intelligence, Cairo University**.

---

## Project Information

| Field | Details |
| :--- | :--- |
| **University** | Cairo University — Faculty of Computing & Artificial Intelligence |
| **Department** | Department of Information Systems |
| **Course** | IS231 — Web Technology |
| **Project Name** | Recipe Finder (Project #1) |
| **Group Number** | 7 |
| **Teaching Assistant (TA)** | Ahmed Abdelaziz |
| **Academic Year** | 2026–2027, First Semester |

---

## Team Members

| # | Student Name | Student ID | Role |
| :-: | :--- | :---: | :--- |
| 1 | Manal Ezzat Ahmed | `20242450` | Team Leader |
| 2 | Sayed Mohamed Sayed | `20240255` | Member |
| 3 | Mohamed Ayman Mohamed | `20240480` | Member |
| 4 | Sara Samy Mohamed | `20242147` | Member |
| 5 | Yousef Khaled Hussain | `20243066` | Member |
| 6 | Sama Alaa Mohamed | `20242169` | Member |


---

## Key Features

### 1. Public Home Page
- Displays a landing hero section with role-based quick action links (`Browse Recipes` / `My Favorites` for signed-in regular users, and `Admin Dashboard` / `+ Add New Recipe` for signed-in administrators).
- Lists the latest recipes stored in the database (ordered newest first), showing each recipe's course tag, ingredient count, short description, and author.

### 2. Accounts & Role-Based Authentication (`accounts`)
- **Custom User Model (`accounts.User`):** Extends `AbstractUser` with a `role` field (`user` or `admin`), username format enforcement (`3–20` characters: letters, numbers, and underscores only), and case-insensitive uniqueness constraints on both `username` and `email`.
- **Sign Up (`/accounts/signup/`):**
  - Allows registering as either a **User** or an **Administrator** (without granting Django staff/superuser privileges automatically).
  - Enforces strong passwords via `RecipePasswordValidator` (at least 8 characters, including an uppercase letter, a lowercase letter, and a number).
  - Includes real-time, debounced client-side availability checks using `fetch` against JSON endpoints (`/accounts/check-username/` and `/accounts/check-email/`).
- **Log In (`/accounts/login/`):**
  - Role-aware post-login redirection (`user` → `/recipes/` Browse Recipes; `admin` → `/manage/recipes/` Admin Dashboard).
  - Unified error message for invalid credentials and client-side required-field validation.
- **Log Out (`/accounts/logout/`):** CSRF-protected `POST`-only logout.
- **Session & Role Security:** Sessions expire when the browser closes (`SESSION_EXPIRE_AT_BROWSER_CLOSE = True`), and protected views use the `@role_required` decorator to restrict access by role (`403 Forbidden` on role mismatch).

### 3. Browse & Search Recipes (`recipes`)
- Accessible to authenticated `user` accounts at `/recipes/`.
- Supports simultaneous filtering by:
  - **Recipe name** (case-insensitive substring match)
  - **Ingredient name** (case-insensitive match across related ingredients, deduplicated)
  - **Course** (`Appetizer`, `Main Course`, `Dessert`)
- Shows live result counts, active-filter empty states, and a one-click **Clear filters** action.

### 4. Recipe Details & Favorites Toggle (`recipes`)
- Accessible to authenticated `user` accounts at `/recipes/<pk>/`.
- Displays breadcrumb navigation, course badge, full description, dish image, structured ingredients list with quantities, and line-by-line numbered preparation instructions.
- Allows adding or removing the recipe from the user's favorites directly from the details page.

### 5. My Favorites (`recipes`)
- Accessible to authenticated `user` accounts at `/favorites/`.
- Displays all recipes saved by the current user, ordered alphabetically by recipe name.
- Supports `POST`-only add/remove endpoints with a JavaScript confirmation dialog before removing a saved recipe.

### 6. Admin Recipe Management & Django Admin
- **Custom Admin Dashboard (`/manage/recipes/` — `admin` role):**
  - Displays summary cards for total recipes and counts by course (`Appetizer`, `Main Course`, `Dessert`) alongside a full recipe management table.
  - Supports full **CRUD** operations (`Add`, `Edit`, `Delete`) using atomic database transactions with `RecipeForm` and `IngredientFormSet`.
  - Enforces minimum 1 ingredient, case-insensitive unique recipe names, and case-insensitive unique ingredient names per recipe, backed by dynamic JavaScript ingredient row management (`static/js/recipes/admin/recipe-form.js`).
  - Delete confirmation page displays cascaded ingredient and user favorite counts before permanently deleting a recipe.
- **Django Admin (`/admin/`):** Registered admin interfaces for `User` (with role display/filtering), `Recipe` (with `IngredientInline`), `Ingredient`, and `Favorite`.

---

## Tech Stack

- **Backend:** Python 3, Django 6.x
- **Database:** SQLite (`db.sqlite3`) via Django ORM
- **Frontend:** Django Templates (HTML5), Modular CSS (`static/css/`), Vanilla JavaScript (`static/js/`)
- **Timezone:** `Africa/Cairo`

---

## Database Schema

- **`accounts.User`** (`AbstractUser`):
  - `username` — `CharField(max_length=20, unique=True)`, regex `^[A-Za-z0-9_]{3,20}$`, case-insensitive unique constraint
  - `email` — `EmailField`, case-insensitive unique constraint
  - `role` — `CharField` choices: `user` (`User`), `admin` (`Administrator`)
- **`recipes.Recipe`**:
  - `name` — `CharField(max_length=60)`, min length `3`, case-insensitive unique constraint
  - `course` — `CharField` choices: `Appetizer`, `Main Course`, `Dessert`
  - `description` — `TextField`, min length `20`
  - `instructions` — `TextField`, min length `20`
  - `created_by` — `ForeignKey(User, on_delete=CASCADE, related_name="recipes")`
- **`recipes.Ingredient`**:
  - `recipe` — `ForeignKey(Recipe, on_delete=CASCADE, related_name="ingredients")`
  - `name` — `CharField(max_length=40)`, min length `2`
  - `quantity` — `CharField(max_length=100)`
- **`recipes.Favorite`**:
  - `user` — `ForeignKey(User, on_delete=CASCADE, related_name="favorites")`
  - `recipe` — `ForeignKey(Recipe, on_delete=CASCADE, related_name="favorited_by")`
  - Unique constraint on `(user, recipe)`

---

## URL Routes

| URL Pattern | Method(s) | Route Name | Access | Description |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `GET` | `recipes:home` | Public | Home page showing latest recipes |
| `/recipes/` | `GET` | `recipes:recipe_browse` | `user` | Browse and search recipes |
| `/recipes/<int:pk>/` | `GET`, `POST` | `recipes:recipe_details` | `user` | Recipe details & favorite toggle |
| `/favorites/` | `GET` | `recipes:favorites` | `user` | List current user's favorite recipes |
| `/favorites/<int:pk>/add/` | `POST` | `recipes:favorite_add` | `user` | Add recipe to favorites |
| `/favorites/<int:pk>/remove/` | `POST` | `recipes:favorite_remove` | `user` | Remove recipe from favorites |
| `/manage/recipes/` | `GET` | `recipes:admin_recipe_list` | `admin` | Admin dashboard & recipe catalogue table |
| `/manage/recipes/add/` | `GET`, `POST` | `recipes:admin_recipe_add` | `admin` | Create a new recipe with ingredients |
| `/manage/recipes/<int:pk>/edit/` | `GET`, `POST` | `recipes:admin_recipe_edit` | `admin` | Edit an existing recipe and its ingredients |
| `/manage/recipes/<int:pk>/delete/` | `GET`, `POST` | `recipes:admin_recipe_delete` | `admin` | Confirm and delete a recipe |
| `/accounts/signup/` | `GET`, `POST` | `accounts:signup` | Guest | Create a new account |
| `/accounts/login/` | `GET`, `POST` | `accounts:login` | Guest | Log in to an existing account |
| `/accounts/logout/` | `POST` | `accounts:logout` | Authenticated | Log out current user |
| `/accounts/check-username/` | `GET` | `accounts:check_username` | Public (JSON) | Check username availability |
| `/accounts/check-email/` | `GET` | `accounts:check_email` | Public (JSON) | Check email availability |
| `/admin/` | `GET`, `POST` | `admin:index` | Staff / Superuser | Django Admin panel |

---

## Project Structure

```text
Recipe-Finder-Website/
├── Config/                         # Django project settings, URLs, WSGI/ASGI
│   ├── settings.py
│   ├── urls.py
│   ├── wsgi.py
│   └── asgi.py
├── accounts/                       # Custom User model, auth views, forms & validators
│   ├── migrations/
│   ├── admin.py
│   ├── decorators.py               # @role_required access control
│   ├── forms.py                    # SignUpForm, LoginForm
│   ├── models.py                   # Custom User model with role & CI constraints
│   ├── tests.py                    # Account flow, live checks & role decorator tests
│   ├── urls.py
│   ├── validators.py               # RecipePasswordValidator
│   └── views.py
├── recipes/                        # Core recipe domain (browse, details, favorites, admin CRUD)
│   ├── forms/                      # RecipeForm, IngredientFormSet, RecipeSearchForm
│   ├── migrations/
│   ├── services/                   # search_recipes & favorites helper functions
│   ├── views/                      # home, browse, details, favorites, admin_recipes
│   ├── admin.py
│   ├── models.py                   # Recipe, Ingredient, Favorite
│   ├── tests.py                    # HomePageTests & AdminRecipeTests
│   └── urls.py
├── static/
│   ├── css/                        # style, accounts, browse, details, favorites, admin
│   ├── images/                     # hero, logo & recipe photos
│   └── js/
│       ├── accounts/               # validation.js, signup.js, login.js
│       └── recipes/                # favorites.js, admin/recipe-form.js
├── templates/
│   ├── base.html                   # Shared layout & flash messages
│   ├── _navbar.html                # Role-aware navigation bar
│   ├── home.html
│   ├── accounts/                   # login.html, signup.html
│   └── recipes/                    # browse, details, favorites & admin templates
├── cover_page.html                 # Printable project cover page
├── manage.py                       # Django management script
└── README.md
```

---

## Getting Started (Local Setup)

### Prerequisites
- Python **3.12+**
- `pip`

### 1. Clone the repository
```bash
git clone https://github.com/ManalEzzat/Recipe-Finder-Website.git
cd Recipe-Finder-Website
```

### 2. Create and activate a virtual environment

**Windows (PowerShell):**
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux:**
```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install Django
```bash
pip install django
```

### 4. Apply database migrations
```bash
python manage.py migrate
```

### 5. (Optional) Create a Django superuser for `/admin/`
```bash
python manage.py createsuperuser
```

### 6. Run the development server
```bash
python manage.py runserver
```

Then open [http://127.0.0.1:8000/](http://127.0.0.1:8000/) in your browser.

---

## Running Tests

Run the automated Django test suite (`accounts/tests.py` and `recipes/tests.py`):

```bash
python manage.py test
```

---

## Repository Branches

- `main` — Current Phase 3 Django web application with full project documentation.
- `phase-3-Django` — Original Phase 3 Django development branch (preserved intact).
- `phase2` — Phase 2 interactive front-end prototype.
- `Phase-1` — Phase 1 static HTML/CSS prototype.
