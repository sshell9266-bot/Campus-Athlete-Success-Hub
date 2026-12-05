"use strict";

// Campus Athlete Success Hub - Nutrition and Hydration

// CONFIGURATION

const MEAL_API = "https://www.themealdb.com/api/json/v1/1/";
const FAVORITES_KEY = "campusAthleteFavoriteMeals";
const HYDRATION_KEY = "campusAthleteHydration";
const API_TIMEOUT = 10000;

let favoriteMeals = [];
let selectedMeal = null;
let searchLoading = false;
let recipeRequestId = 0;
let searchRequestId = 0;

let hydrationData = {
    goal: 0,
    records: {}
};

// GENERAL UTILITIES

// Retrieve an HTML element by its ID.
function getElement(id) {
    return document.getElementById(id);
}

// Create elements without inserting unsafe HTML.
function createElement(tag, className = "", content = "") {
    const element = document.createElement(tag);

    if (className) element.className = className;

    element.textContent = content;

    return element;
}

// Format a local date as YYYY-MM-DD.
function getLocalDate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Display informational, success, or error messages.
function showMessage(id, message, type = "info") {
    const element = getElement(id);

    if (!element) return;

    element.classList.remove(
        "text-success",
        "text-danger",
        "text-muted"
    );

    if (type === "success") {
        element.classList.add("text-success");
    } else if (type === "error") {
        element.classList.add("text-danger");
    } else {
        element.classList.add("text-muted");
    }

    element.textContent = message;
}

// LOCAL STORAGE

// Retrieve saved information with error handling.
function loadStorage(key, defaultValue) {
    try {
        const storedData = localStorage.getItem(key);

        return storedData
            ? JSON.parse(storedData)
            : defaultValue;

    } catch (error) {
        console.error("Storage loading error:", error);
        return defaultValue;
    }
}

// Save information to localStorage.
function saveStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));

        return true;

    } catch (error) {
        console.error("Storage saving error:", error);
        return false;
    }
}

// API REQUESTS

// Fetch JSON with a timeout and HTTP error checking.
async function fetchJSON(url) {
    const controller = new AbortController();

    const timeout = setTimeout(function () {
        controller.abort();
    }, API_TIMEOUT);

    try {
        const response = await fetch(url, {
            signal: controller.signal
        });

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        return await response.json();

    } finally {
        clearTimeout(timeout);
    }
}

// Retrieve meal data from TheMealDB.
async function fetchMeals(endpoint) {
    const data = await fetchJSON(MEAL_API + endpoint);

    return Array.isArray(data.meals)
        ? data.meals
        : [];
}

// Validate basic meal information.
function isValidMeal(meal) {
    return (
        meal &&
        typeof meal.idMeal === "string" &&
        typeof meal.strMeal === "string" &&
        meal.strMeal.trim() !== ""
    );
}

// Validate external image URLs.
function getSafeImageURL(url) {
    try {
        const parsedURL = new URL(url);

        if (parsedURL.protocol === "https:") {
            return parsedURL.href;
        }

    } catch (error) {
        return "";
    }

    return "";
}

// MEAL CATEGORIES

// Populate the category dropdown using TheMealDB.
async function loadMealCategories() {
    const categorySelect = getElement("mealCategory");

    try {
        const categories = await fetchMeals("list.php?c=list");

        categories
            .filter(item => typeof item.strCategory === "string")
            .sort((first, second) =>
                first.strCategory.localeCompare(second.strCategory)
            )
            .forEach(function (category) {
                const option = createElement(
                    "option",
                    "",
                    category.strCategory
                );

                option.value = category.strCategory;

                categorySelect.appendChild(option);
            });

    } catch (error) {
        console.error("Unable to load categories:", error);

        // Provide common categories if the category request fails.
        const fallbackCategories = [
            "Beef",
            "Breakfast",
            "Chicken",
            "Dessert",
            "Lamb",
            "Miscellaneous",
            "Pasta",
            "Pork",
            "Seafood",
            "Side",
            "Starter",
            "Vegan",
            "Vegetarian"
        ];

        fallbackCategories.forEach(function (category) {
            const option = createElement("option", "", category);

            option.value = category;
            categorySelect.appendChild(option);
        });
    }
}

// MEAL SEARCH

// Search meals by name, ingredient, or category.
async function handleMealSearch(event) {
    event.preventDefault();

    if (searchLoading) return;

    const query = getElement("mealSearchInput").value.trim();
    const searchType = getElement("mealSearchType").value;
    const category = getElement("mealCategory").value;
    const searchButton = getElement("searchMealButton");

    if (!query && category === "All") {
        showMessage(
            "mealSearchMessage",
            "Enter a meal name, ingredient, or select a category.",
            "error"
        );

        return;
    }

    searchLoading = true;

    const requestId = ++searchRequestId;

    searchButton.disabled = true;
    searchButton.textContent = "Searching...";

    getElement("mealSearchResults").replaceChildren();

    showMessage(
        "mealSearchMessage",
        "Searching for meals..."
    );

    try {
        let meals = [];

        if (query) {
            if (searchType === "ingredient") {
                const ingredient = query.toLowerCase().replace(/\s+/g, "_");

                meals = await fetchMeals(
                    `filter.php?i=${encodeURIComponent(ingredient)}`
                );

            } else {
                meals = await fetchMeals(
                    `search.php?s=${encodeURIComponent(query)}`
                );
            }
        }

        // Apply category filtering using matching meal IDs.
        if (category !== "All") {
            const categoryMeals = await fetchMeals(
                `filter.php?c=${encodeURIComponent(category)}`
            );

            if (!query) {
                meals = categoryMeals;

            } else {
                const categoryIds = new Set(
                    categoryMeals.map(meal => meal.idMeal)
                );

                meals = meals.filter(function (meal) {
                    return categoryIds.has(meal.idMeal);
                });
            }
        }

        if (requestId !== searchRequestId) return;

        meals = meals.filter(isValidMeal);

        meals.sort(function (first, second) {
            return first.strMeal.localeCompare(second.strMeal);
        });

        displayMealResults(meals);

    } catch (error) {
        if (requestId !== searchRequestId) return;

        console.error("Meal search error:", error);

        showMessage(
            "mealSearchMessage",
            error.name === "AbortError"
                ? "The search timed out. Please try again."
                : "Unable to retrieve meals. Please try again.",
            "error"
        );

    } finally {
        if (requestId === searchRequestId) {
            searchLoading = false;

            searchButton.disabled = false;
            searchButton.textContent = "Search Meals";
        }
    }
}

// Display meal search results.
function displayMealResults(meals) {
    const container = getElement("mealSearchResults");

    container.replaceChildren();

    if (meals.length === 0) {
        showMessage(
            "mealSearchMessage",
            "No meals found. Try a different search or category."
        );

        return;
    }

    showMessage(
        "mealSearchMessage",
        `${meals.length} ${meals.length === 1 ? "meal" : "meals"} found.`,
        "success"
    );

    meals.forEach(function (meal) {
        container.appendChild(createMealCard(meal));
    });
}

// Create an individual meal result card.
function createMealCard(meal) {
    const card = createElement("article", "meal-result");
    const imageURL = getSafeImageURL(meal.strMealThumb);

    if (imageURL) {
        const image = document.createElement("img");

        image.src = imageURL;
        image.alt = meal.strMeal;
        image.loading = "lazy";

        image.addEventListener("error", function () {
            image.remove();
        });

        card.appendChild(image);
    }

    const title = createElement(
        "h3",
        "h5",
        meal.strMeal
    );

    const button = createElement(
        "button",
        "btn btn-primary",
        "View Recipe"
    );

    button.type = "button";

    button.setAttribute(
        "aria-label",
        `View recipe for ${meal.strMeal}`
    );

    button.addEventListener("click", function () {
        loadMealDetails(meal.idMeal);
    });

    card.append(title, button);

    return card;
}

// Reset search controls and invalidate pending searches.
function clearMealSearch() {
    searchRequestId++;
    recipeRequestId++;

    searchLoading = false;

    getElement("mealSearchForm").reset();
    getElement("mealSearchResults").replaceChildren();

    getElement("searchMealButton").disabled = false;
    getElement("searchMealButton").textContent = "Search Meals";

    getElement("mealDetails").hidden = true;

    selectedMeal = null;

    showMessage(
        "mealSearchMessage",
        "Search for a meal to get started."
    );

    showMessage(
        "mealDetailsMessage",
        "Select a meal from your search results to view its recipe."
    );

    getElement("mealSearchInput").focus();
}

// MEAL DETAILS

// Retrieve the complete recipe for a selected meal.
async function loadMealDetails(mealId) {
    const requestId = ++recipeRequestId;

    selectedMeal = null;

    getElement("mealDetails").hidden = true;

    showMessage(
        "mealDetailsMessage",
        "Loading recipe..."
    );

    try {
        const meals = await fetchMeals(
            `lookup.php?i=${encodeURIComponent(mealId)}`
        );

        if (requestId !== recipeRequestId) return;

        if (meals.length === 0 || !isValidMeal(meals[0])) {
            throw new Error("Recipe not found.");
        }

        selectedMeal = meals[0];

        displayMealDetails(selectedMeal);

    } catch (error) {
        if (requestId !== recipeRequestId) return;

        console.error("Recipe loading error:", error);

        showMessage(
            "mealDetailsMessage",
            "Unable to retrieve this recipe. Please try again.",
            "error"
        );
    }
}

// Display recipe information and ingredients.
function displayMealDetails(meal) {
    const image = getElement("mealDetailImage");
    const ingredientList = getElement("mealIngredients");
    const imageURL = getSafeImageURL(meal.strMealThumb);

    selectedMeal = meal;

    if (imageURL) {
        image.hidden = false;
        image.alt = meal.strMeal;
        image.src = imageURL;

    } else {
        image.hidden = true;
        image.alt = "";
    }

    getElement("mealDetailName").textContent = meal.strMeal;

    const details = [
        meal.strCategory,
        meal.strArea
    ].filter(Boolean);

    getElement("mealDetailCategory").textContent =
        details.join(" | ");

    ingredientList.replaceChildren();

    // TheMealDB provides up to 20 ingredient and measurement fields.
    for (let index = 1; index <= 20; index++) {
        const ingredient = String(
            meal[`strIngredient${index}`] || ""
        ).trim();

        const measurement = String(
            meal[`strMeasure${index}`] || ""
        ).trim();

        if (ingredient) {
            const text = measurement
                ? `${measurement} ${ingredient}`
                : ingredient;

            ingredientList.appendChild(
                createElement("li", "", text)
            );
        }
    }

    if (ingredientList.children.length === 0) {
        ingredientList.appendChild(
            createElement(
                "li",
                "",
                "Ingredient information unavailable."
            )
        );
    }

    getElement("mealInstructions").textContent =
        meal.strInstructions || "Cooking instructions unavailable.";

    getElement("mealDetails").hidden = false;

    showMessage(
        "mealDetailsMessage",
        `Recipe loaded: ${meal.strMeal}`,
        "success"
    );

    updateFavoriteButton();

    // Move keyboard focus to the loaded recipe.
    const heading = getElement("mealDetailName");

    heading.setAttribute("tabindex", "-1");
    heading.focus();
}

// FAVORITE MEALS

// Retrieve previously saved favorite meals.
function loadFavoriteMeals() {
    const savedMeals = loadStorage(FAVORITES_KEY, []);

    favoriteMeals = Array.isArray(savedMeals)
        ? savedMeals.filter(isValidMeal)
        : [];
}

// Update the favorite button for the selected meal.
function updateFavoriteButton() {
    const button = getElement("saveFavoriteMeal");

    const alreadySaved = selectedMeal &&
        favoriteMeals.some(function (meal) {
            return meal.idMeal === selectedMeal.idMeal;
        });

    button.disabled = !selectedMeal || alreadySaved;

    button.textContent = alreadySaved
        ? "Already in Favorites"
        : "Save to Favorites";
}

// Save the selected recipe without creating duplicates.
function saveFavoriteMeal() {
    if (!selectedMeal) return;

    const alreadySaved = favoriteMeals.some(function (meal) {
        return meal.idMeal === selectedMeal.idMeal;
    });

    if (alreadySaved) {
        showMessage(
            "favoriteMealMessage",
            "This meal is already saved."
        );

        return;
    }

    const updatedFavorites = [
        ...favoriteMeals,
        selectedMeal
    ];

    if (!saveStorage(FAVORITES_KEY, updatedFavorites)) {
        showMessage(
            "favoriteMealMessage",
            "Unable to save your favorite meal.",
            "error"
        );

        return;
    }

    favoriteMeals = updatedFavorites;

    displayFavoriteMeals();
    updateFavoriteButton();

    showMessage(
        "favoriteMealMessage",
        "Meal added to favorites!",
        "success"
    );
}

// Remove a favorite meal after confirmation.
function removeFavoriteMeal(mealId) {
    const meal = favoriteMeals.find(
        item => item.idMeal === mealId
    );

    if (!meal) return;

    if (!window.confirm(`Remove "${meal.strMeal}" from favorites?`)) {
        return;
    }

    const updatedFavorites = favoriteMeals.filter(
        item => item.idMeal !== mealId
    );

    if (!saveStorage(FAVORITES_KEY, updatedFavorites)) {
        showMessage(
            "favoriteMealMessage",
            "Unable to remove this favorite meal.",
            "error"
        );

        return;
    }

    favoriteMeals = updatedFavorites;

    displayFavoriteMeals();
    updateFavoriteButton();

    showMessage(
        "favoriteMealMessage",
        "Meal removed from favorites.",
        "success"
    );
}

// Display saved meals and their available actions.
function displayFavoriteMeals() {
    const container = getElement("favoriteMeals");

    container.replaceChildren();

    getElement("favoriteMealCount").textContent =
        `${favoriteMeals.length} saved ${
            favoriteMeals.length === 1 ? "meal" : "meals"
        }.`;

    if (favoriteMeals.length === 0) {
        container.appendChild(
            createElement(
                "p",
                "text-muted",
                "No favorite meals saved yet."
            )
        );

        return;
    }

    favoriteMeals.forEach(function (meal) {
        const entry = createElement("article", "favorite-entry");
        const header = createElement("div", "entry-header");
        const details = createElement("div", "entry-details");
        const actions = createElement("div", "entry-actions");

        const title = createElement(
            "h4",
            "h6",
            meal.strMeal
        );

        details.appendChild(title);

        const viewButton = createElement(
            "button",
            "btn btn-outline-primary btn-sm",
            "View Recipe"
        );

        viewButton.type = "button";

        viewButton.setAttribute(
            "aria-label",
            `View saved recipe for ${meal.strMeal}`
        );

        // Saved recipes remain readable without another API request.
        viewButton.addEventListener("click", function () {
            recipeRequestId++;
            displayMealDetails(meal);
        });

        const removeButton = createElement(
            "button",
            "btn btn-outline-danger btn-sm",
            "Remove"
        );

        removeButton.type = "button";

        removeButton.setAttribute(
            "aria-label",
            `Remove ${meal.strMeal} from favorites`
        );

        removeButton.addEventListener("click", function () {
            removeFavoriteMeal(meal.idMeal);
        });

        actions.append(viewButton, removeButton);
        header.append(details, actions);
        entry.appendChild(header);

        container.appendChild(entry);
    });
}

// HYDRATION STORAGE

// Retrieve the user's hydration goal and daily records.
function loadHydrationData() {
    const savedData = loadStorage(HYDRATION_KEY, {
        goal: 0,
        records: {}
    });

    if (!savedData || typeof savedData !== "object") {
        return;
    }

    const goal = Number(savedData.goal);

    hydrationData.goal =
        Number.isFinite(goal) && goal >= 0
            ? goal
            : 0;

    if (
        savedData.records &&
        typeof savedData.records === "object" &&
        !Array.isArray(savedData.records)
    ) {
        hydrationData.records = {};

        Object.entries(savedData.records).forEach(
            function ([date, amount]) {
                const intake = Number(amount);

                if (
                    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
                    Number.isFinite(intake) &&
                    intake >= 0
                ) {
                    hydrationData.records[date] = intake;
                }
            }
        );
    }
}

// Retrieve water intake for the current local date.
function getTodayWaterIntake() {
    return hydrationData.records[getLocalDate()] || 0;
}

// Save updated hydration information.
function saveHydrationData(updatedData) {
    if (!saveStorage(HYDRATION_KEY, updatedData)) {
        showMessage(
            "hydrationMessage",
            "Unable to save hydration information.",
            "error"
        );

        return false;
    }

    hydrationData = updatedData;

    updateHydrationDisplay();

    return true;
}

// HYDRATION GOALS

// Save the user's personal daily water goal.
function handleHydrationGoal(event) {
    event.preventDefault();

    const form = getElement("hydrationGoalForm");

    if (!form.reportValidity()) return;

    const goal = Number(getElement("waterGoal").value);

    if (!Number.isFinite(goal) || goal <= 0) {
        showMessage(
            "hydrationMessage",
            "Enter a valid hydration goal greater than zero.",
            "error"
        );

        return;
    }

    const updatedData = {
        ...hydrationData,
        goal: goal
    };

    if (saveHydrationData(updatedData)) {
        showMessage(
            "hydrationMessage",
            `Daily water goal set to ${goal} fl oz.`,
            "success"
        );
    }
}

// WATER INTAKE

// Update today's water intake without allowing negative totals.
function changeWaterIntake(amount) {
    if (!Number.isFinite(amount) || amount === 0) {
        showMessage(
            "hydrationMessage",
            "Enter a valid water amount.",
            "error"
        );

        return;
    }

    const today = getLocalDate();
    const previousIntake = getTodayWaterIntake();

    const newIntake = Math.max(
        0,
        previousIntake + amount
    );

    if (!Number.isFinite(newIntake)) {
        showMessage(
            "hydrationMessage",
            "The entered amount is too large.",
            "error"
        );

        return;
    }

    const roundedIntake = Math.round(newIntake * 100) / 100;

    const updatedData = {
        ...hydrationData,
        records: {
            ...hydrationData.records,
            [today]: roundedIntake
        }
    };

    if (saveHydrationData(updatedData)) {
        const actualChange = Math.abs(
            roundedIntake - previousIntake
        );

        const message = amount > 0
            ? `${actualChange} fl oz added.`
            : actualChange === 0
                ? "There is no water intake to subtract."
                : `${actualChange} fl oz subtracted.`;

        showMessage(
            "hydrationMessage",
            message,
            "success"
        );
    }
}

// Add a manually entered water amount.
function handleAddWater(event) {
    event.preventDefault();

    const form = getElement("waterIntakeForm");

    if (!form.reportValidity()) return;

    const amount = Number(getElement("waterAmount").value);

    if (!Number.isFinite(amount) || amount <= 0) {
        showMessage(
            "hydrationMessage",
            "Enter a water amount greater than zero.",
            "error"
        );

        return;
    }

    changeWaterIntake(amount);
}

// Subtract a manually entered water amount.
function handleSubtractWater() {
    const form = getElement("waterIntakeForm");

    if (!form.reportValidity()) return;

    const amount = Number(getElement("waterAmount").value);

    if (!Number.isFinite(amount) || amount <= 0) {
        showMessage(
            "hydrationMessage",
            "Enter a water amount greater than zero.",
            "error"
        );

        return;
    }

    changeWaterIntake(-amount);
}

// Reset only the current day's water intake.
function resetWaterIntake() {
    if (!window.confirm("Reset today's recorded water intake?")) {
        return;
    }

    const updatedData = {
        ...hydrationData,
        records: {
            ...hydrationData.records,
            [getLocalDate()]: 0
        }
    };

    if (saveHydrationData(updatedData)) {
        showMessage(
            "hydrationMessage",
            "Today's water intake has been reset.",
            "success"
        );
    }
}

// HYDRATION DISPLAY

// Format water amounts without unnecessary decimal places.
function formatWaterAmount(amount) {
    return Number(amount.toFixed(2)).toLocaleString("en-US");
}

// Update water statistics and accessible progress indicators.
function updateHydrationDisplay() {
    const goal = hydrationData.goal;
    const intake = getTodayWaterIntake();

    getElement("hydrationDate").textContent =
        new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        });

    getElement("currentWaterIntake").textContent =
        `${formatWaterAmount(intake)} fl oz`;

    const progress = getElement("hydrationProgress");
    const progressBar = getElement("hydrationProgressBar");
    const progressText = getElement("hydrationProgressText");

    if (goal <= 0) {
        getElement("remainingWater").textContent = "Not set";

        progressBar.style.width = "0%";
        progressBar.textContent = "";

        progress.setAttribute("aria-valuenow", "0");
        progress.setAttribute("aria-valuetext", "No goal set");

        progressText.textContent =
            "Set a personal hydration goal to begin.";

        return;
    }

    const remaining = Math.max(0, goal - intake);
    const percentage = Math.round((intake / goal) * 100);
    const barPercentage = Math.min(100, percentage);

    getElement("remainingWater").textContent =
        `${formatWaterAmount(remaining)} fl oz`;

    progressBar.style.width = `${barPercentage}%`;

    progressBar.textContent =
        barPercentage >= 15 ? `${barPercentage}%` : "";

    progress.setAttribute(
        "aria-valuenow",
        String(barPercentage)
    );

    progress.setAttribute(
        "aria-valuetext",
        `${formatWaterAmount(intake)} of ${goal} fluid ounces`
    );

    if (intake >= goal) {
        progressText.textContent =
            `Personal hydration goal reached. ` +
            `${formatWaterAmount(intake)} of ${goal} fl oz recorded.`;

    } else {
        progressText.textContent =
            `${percentage}% of your personal goal completed. ` +
            `${formatWaterAmount(remaining)} fl oz remaining.`;
    }
}

// INITIALIZATION

// Connect nutrition and hydration controls.
function initializeNutritionPage() {
    const mealForm = getElement("mealSearchForm");

    if (!mealForm) return;

    loadFavoriteMeals();
    loadHydrationData();

    displayFavoriteMeals();
    updateHydrationDisplay();
    loadMealCategories();

    if (hydrationData.goal > 0) {
        getElement("waterGoal").value = hydrationData.goal;
    }

    mealForm.addEventListener(
        "submit",
        handleMealSearch
    );

    getElement("clearMealSearch").addEventListener(
        "click",
        clearMealSearch
    );

    getElement("saveFavoriteMeal").addEventListener(
        "click",
        saveFavoriteMeal
    );

    getElement("mealDetailImage").addEventListener(
        "error",
        function () {
            this.hidden = true;
        }
    );

    getElement("hydrationGoalForm").addEventListener(
        "submit",
        handleHydrationGoal
    );

    getElement("waterIntakeForm").addEventListener(
        "submit",
        handleAddWater
    );

    getElement("subtractWaterButton").addEventListener(
        "click",
        handleSubtractWater
    );

    getElement("resetWaterButton").addEventListener(
        "click",
        resetWaterIntake
    );

    // Connect all quick-add water buttons.
    document.querySelectorAll(".quick-water").forEach(
        function (button) {
            button.addEventListener("click", function () {
                changeWaterIntake(Number(button.dataset.amount));
            });
        }
    );

    // Update daily records when the date changes.
    let displayedDate = getLocalDate();

    setInterval(function () {
        const currentDate = getLocalDate();

        if (displayedDate !== currentDate) {
            displayedDate = currentDate;
            updateHydrationDisplay();
        }
    }, 60000);

    // Synchronize saved information across browser tabs.
    window.addEventListener("storage", function (event) {
        if (event.key === FAVORITES_KEY || event.key === null) {
            loadFavoriteMeals();
            displayFavoriteMeals();
            updateFavoriteButton();
        }

        if (event.key === HYDRATION_KEY || event.key === null) {
            hydrationData = {
                goal: 0,
                records: {}
            };

            loadHydrationData();

            getElement("waterGoal").value =
                hydrationData.goal || "";

            updateHydrationDisplay();
        }
    });

    // Refresh daily information when returning to the page.
    window.addEventListener("pageshow", function () {
        updateHydrationDisplay();
    });
}

document.addEventListener(
    "DOMContentLoaded",
    initializeNutritionPage
);