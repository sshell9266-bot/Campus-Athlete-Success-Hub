"use strict";

// Campus Athlete Success Hub - Dashboard

// CONFIGURATION
const WORKOUT_STORAGE_KEY = "campusAthleteWorkouts";
const API_TIMEOUT = 10000;

const WEATHER_URL =
    "https://api.open-meteo.com/v1/forecast" +
    "?latitude=34.2746&longitude=-81.6187" +
    "&current=temperature_2m,weather_code,is_day" +
    "&temperature_unit=fahrenheit" +
    "&timezone=America%2FNew_York";

const QUOTE_URL = "https://dummyjson.com/quotes/random";

// DATE AND TIME

// Display the current local date and time.
function updateDateTime() {
    const dateElement = document.getElementById("currentDateTime");

    if (!dateElement) return;

    const now = new Date();

    dateElement.textContent = now.toLocaleString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit"
    });
}

// Format a local date as YYYY-MM-DD.
function getLocalDate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// API REQUEST HELPER

// Fetch JSON with error checking and a timeout.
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

// WEATHER CONDITIONS

// Convert Open-Meteo weather codes into descriptions and icons.
const WEATHER_CONDITIONS = {
    0: ["Clear skies", "☀️"],
    1: ["Mostly clear", "🌤️"],
    2: ["Partly cloudy", "⛅"],
    3: ["Overcast", "☁️"],

    45: ["Foggy", "🌫️"],
    48: ["Freezing fog", "🌫️"],

    51: ["Light drizzle", "🌦️"],
    53: ["Moderate drizzle", "🌦️"],
    55: ["Heavy drizzle", "🌧️"],

    56: ["Light freezing drizzle", "🌧️"],
    57: ["Heavy freezing drizzle", "🌧️"],

    61: ["Light rain", "🌧️"],
    63: ["Moderate rain", "🌧️"],
    65: ["Heavy rain", "🌧️"],

    66: ["Light freezing rain", "🌧️"],
    67: ["Heavy freezing rain", "🌧️"],

    71: ["Light snowfall", "🌨️"],
    73: ["Moderate snowfall", "🌨️"],
    75: ["Heavy snowfall", "❄️"],
    77: ["Snow grains", "❄️"],

    80: ["Light rain showers", "🌦️"],
    81: ["Moderate rain showers", "🌧️"],
    82: ["Heavy rain showers", "🌧️"],

    85: ["Light snow showers", "🌨️"],
    86: ["Heavy snow showers", "❄️"],

    95: ["Thunderstorms", "⛈️"],
    96: ["Thunderstorms with light hail", "⛈️"],
    99: ["Thunderstorms with heavy hail", "⛈️"]
};

// Return the appropriate weather description and icon.
function getWeatherCondition(code, isDay) {
    const condition = WEATHER_CONDITIONS[code];

    if (!condition) {
        return {
            description: "Conditions unavailable",
            icon: ""
        };
    }

    let icon = condition[1];

    // Adjust icons for nighttime conditions.
    if (isDay === 0 && (code === 0 || code === 1)) {
        icon = "🌙";
    }

    if (isDay === 0 && code === 2) {
        icon = "☁️";
    }

    return {
        description: condition[0],
        icon: icon
    };
}

// WEATHER API

let weatherLoading = false;

// Retrieve current weather for Newberry, SC.
async function fetchWeather() {
    const temperature = document.getElementById("weatherTemperature");
    const conditions = document.getElementById("weatherConditions");
    const location = document.getElementById("weatherLocation");
    const refreshButton = document.getElementById("refreshWeather");

    if (!temperature || !conditions || !location) return;

    if (weatherLoading) return;

    weatherLoading = true;

    if (refreshButton) {
        refreshButton.disabled = true;
        refreshButton.textContent = "Refreshing...";
    }

    temperature.textContent = "Loading temperature...";
    conditions.textContent = "Retrieving weather conditions...";
    location.textContent = "Location: Newberry, SC";

    try {
        const data = await fetchJSON(WEATHER_URL);
        const current = data.current;

        // Validate the API response.
        if (
            !current ||
            !Number.isFinite(current.temperature_2m) ||
            !Number.isInteger(current.weather_code)
        ) {
            throw new Error("Invalid weather data.");
        }

        const weather = getWeatherCondition(
            current.weather_code,
            current.is_day
        );

        // Create a decorative weather icon.
        const weatherIcon = document.createElement("span");
        weatherIcon.className = "weather-icon";
        weatherIcon.setAttribute("aria-hidden", "true");
        weatherIcon.textContent = weather.icon;

        temperature.textContent =
            `${Math.round(current.temperature_2m)}°F`;

        conditions.replaceChildren();

        if (weather.icon) {
            conditions.appendChild(weatherIcon);
        }

        conditions.appendChild(
            document.createTextNode(weather.description)
        );

        location.textContent = "Location: Newberry, SC";

    } catch (error) {
        console.error("Weather API error:", error);

        temperature.textContent = "Weather unavailable";

        conditions.textContent =
            error.name === "AbortError"
                ? "The weather request timed out. Please try again."
                : "Unable to load weather. Please try again.";

    } finally {
        weatherLoading = false;

        if (refreshButton) {
            refreshButton.disabled = false;
            refreshButton.textContent = "Refresh Weather";
        }
    }
}

// MOTIVATIONAL QUOTES API

let quoteLoading = false;

// Retrieve a random quote and author from DummyJSON.
async function fetchMotivationalQuote() {
    const quoteElement = document.getElementById("motivationalQuote");
    const authorElement = document.getElementById("quoteAuthor");
    const refreshButton = document.getElementById("refreshQuote");

    if (!quoteElement || !authorElement) return;

    if (quoteLoading) return;

    quoteLoading = true;

    if (refreshButton) {
        refreshButton.disabled = true;
        refreshButton.textContent = "Refreshing...";
    }

    quoteElement.textContent = "Loading motivational quote...";
    authorElement.textContent = "";

    try {
        const data = await fetchJSON(QUOTE_URL);

        // Validate quote and author information.
        if (
            typeof data.quote !== "string" ||
            !data.quote.trim() ||
            typeof data.author !== "string" ||
            !data.author.trim()
        ) {
            throw new Error("Invalid quote data.");
        }

        quoteElement.textContent = `"${data.quote.trim()}"`;
        authorElement.textContent = data.author.trim();

    } catch (error) {
        console.error("Quote API error:", error);

        // Display a fallback quote if the API fails.
        quoteElement.textContent =
            "Keep working toward your goals!";

        authorElement.textContent =
            "Campus Athlete Success Hub (fallback quote)";

    } finally {
        quoteLoading = false;

        if (refreshButton) {
            refreshButton.disabled = false;
            refreshButton.textContent = "Refresh Quote";
        }
    }
}

// WORKOUT LOCAL STORAGE

// Retrieve and validate saved workouts.
function getSavedWorkouts() {
    try {
        const savedData = localStorage.getItem(WORKOUT_STORAGE_KEY);

        const workouts = JSON.parse(savedData || "[]");

        if (!Array.isArray(workouts)) {
            return [];
        }

        return workouts.filter(function (workout) {
            return (
                workout &&
                typeof workout.exercise === "string" &&
                workout.exercise.trim() !== "" &&
                typeof workout.date === "string" &&
                /^\d{4}-\d{2}-\d{2}$/.test(workout.date)
            );
        });

    } catch (error) {
        console.error("Unable to load workouts:", error);
        return [];
    }
}

// WORKOUT STREAKS

// Count consecutive workout days without counting duplicate dates.
function calculateCurrentStreak(workouts) {
    const today = getLocalDate();

    const workoutDates = new Set(
        workouts
            .map(function (workout) {
                return workout.date;
            })
            .filter(function (date) {
                return date <= today;
            })
    );

    const currentDate = new Date();
    currentDate.setHours(12, 0, 0, 0);

    let streak = 0;

    // Start with yesterday if no workout was logged today.
    if (!workoutDates.has(getLocalDate(currentDate))) {
        currentDate.setDate(currentDate.getDate() - 1);
    }

    while (workoutDates.has(getLocalDate(currentDate))) {
        streak++;

        currentDate.setDate(currentDate.getDate() - 1);
    }

    return streak;
}

// Format workout dates for display.
function formatWorkoutDate(dateString) {
    const date = new Date(`${dateString}T12:00:00`);

    if (Number.isNaN(date.getTime())) {
        return dateString;
    }

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

// DASHBOARD WORKOUT SUMMARY

// Display the latest workout, current streak, and total workouts.
function updateDashboardWorkoutSummary() {
    const recentElement = document.getElementById("recentWorkout");
    const streakElement = document.getElementById("dashboardWorkoutStreak");
    const totalElement = document.getElementById("dashboardTotalWorkouts");

    const workouts = getSavedWorkouts();
    const today = getLocalDate();

    // Sort workouts from newest to oldest.
    const sortedWorkouts = workouts
        .filter(function (workout) {
            return workout.date <= today;
        })
        .reverse()
        .sort(function (first, second) {
            return second.date.localeCompare(first.date);
        });

    if (recentElement) {
        if (sortedWorkouts.length === 0) {
            recentElement.textContent =
                "Recent Workout: No workouts logged yet.";

        } else {
            const latest = sortedWorkouts[0];

            recentElement.textContent =
                `Recent Workout: ${latest.exercise} ` +
                `(${formatWorkoutDate(latest.date)})`;
        }
    }

    if (streakElement) {
        const streak = calculateCurrentStreak(workouts);
        const unit = streak === 1 ? "day" : "days";

        streakElement.textContent =
            `Current Workout Streak: ${streak} ${unit}`;
    }

    if (totalElement) {
        totalElement.textContent =
            `Total Workouts: ${workouts.length}`;
    }
}

// INITIALIZATION

// Initialize dashboard features and event listeners.
function initializeDashboard() {
    updateDateTime();

    setInterval(updateDateTime, 60000);

    const weatherButton = document.getElementById("refreshWeather");
    const quoteButton = document.getElementById("refreshQuote");

    if (weatherButton) {
        weatherButton.addEventListener("click", fetchWeather);
    }

    if (quoteButton) {
        quoteButton.addEventListener("click", fetchMotivationalQuote);
    }

    fetchWeather();
    fetchMotivationalQuote();
    updateDashboardWorkoutSummary();

    // Update statistics when another tab changes workout data.
    window.addEventListener("storage", function (event) {
        if (
            event.key === WORKOUT_STORAGE_KEY ||
            event.key === null
        ) {
            updateDashboardWorkoutSummary();
        }
    });

    // Refresh the dashboard when returning to the page.
    window.addEventListener("pageshow", function () {
        updateDateTime();
        updateDashboardWorkoutSummary();
    });
}

document.addEventListener(
    "DOMContentLoaded",
    initializeDashboard
);