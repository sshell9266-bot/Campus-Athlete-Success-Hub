"use strict";

// Campus Athlete Success Hub - Workouts

// CONFIGURATION

const WORKOUT_STORAGE_KEY = "campusAthleteWorkouts";

const WORKOUT_FIELDS = {
    setsField: "workoutSets",
    repsField: "workoutReps",
    weightField: "workoutWeight",
    durationField: "workoutDuration",
    distanceField: "workoutDistance",
    notesField: "workoutNotes"
};

const WORKOUT_TYPES = {
    Strength: ["setsField", "repsField", "weightField", "notesField"],
    Cardio: ["durationField", "distanceField", "notesField"],
    Wrestling: ["durationField", "notesField"],
    Mobility: ["durationField", "notesField"],
    Other: ["durationField", "notesField"]
};

const CHART_METRICS = {
    weight: "Weight (lbs)",
    reps: "Repetitions",
    sets: "Sets",
    duration: "Duration (minutes)",
    distance: "Distance (miles)"
};

let workouts = [];
let workoutChart = null;
let storageAvailable = true;

// GENERAL UTILITIES

// Retrieve an HTML element by its ID.
function getElement(id) {
    return document.getElementById(id);
}

// Format a local date as YYYY-MM-DD.
function getLocalDate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Format dates for display.
function formatDate(dateString) {
    return new Date(`${dateString}T12:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

// Validate stored and submitted dates.
function isValidDate(value) {
    if (typeof value !== "string") return false;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    const date = new Date(`${value}T12:00:00`);

    return !Number.isNaN(date.getTime()) &&
        getLocalDate(date) === value;
}

// Generate a unique workout identifier.
function createWorkoutId() {
    if (typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// Create elements without inserting unsafe HTML.
function createElement(tag, className = "", content = "") {
    const element = document.createElement(tag);

    if (className) element.className = className;

    element.textContent = content;

    return element;
}

// Display success, error, or informational messages.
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

// Normalize exercise names for searching and statistics.
function normalizeExercise(name) {
    return name.trim().replace(/\s+/g, " ").toLowerCase();
}

// LOCAL STORAGE

// Retrieve workouts and assign IDs to older MVP records.
function getSavedWorkouts() {
    try {
        const savedData = localStorage.getItem(WORKOUT_STORAGE_KEY);
        const parsedData = JSON.parse(savedData || "[]");

        if (!Array.isArray(parsedData)) {
            throw new Error("Invalid workout storage format.");
        }

        const validRecords = parsedData.every(function (workout) {
            return (
                workout &&
                typeof workout.exercise === "string" &&
                workout.exercise.trim() !== "" &&
                isValidDate(workout.date)
            );
        });

        if (!validRecords) {
            throw new Error("Invalid workout records.");
        }

        const usedIds = new Set();
        let migrationNeeded = false;

        const savedWorkouts = parsedData.map(function (workout) {
            let id = workout.id;

            if (
                typeof id !== "string" ||
                !id ||
                usedIds.has(id)
            ) {
                id = createWorkoutId();
                migrationNeeded = true;
            }

            usedIds.add(id);

            return {
                ...workout,
                id: id
            };
        });

        if (migrationNeeded) {
            saveWorkouts(savedWorkouts);
        }

        return savedWorkouts;

    } catch (error) {
        console.error("Unable to load workouts:", error);

        storageAvailable = false;

        showMessage(
            "workoutMessage",
            "Unable to access saved workouts. Existing data has not been overwritten.",
            "error"
        );

        return [];
    }
}

// Save workouts without replacing data if storage fails.
function saveWorkouts(updatedWorkouts) {
    if (!storageAvailable) return false;

    try {
        localStorage.setItem(
            WORKOUT_STORAGE_KEY,
            JSON.stringify(updatedWorkouts)
        );

        return true;

    } catch (error) {
        console.error("Unable to save workouts:", error);

        return false;
    }
}

// DYNAMIC WORKOUT FORM

// Show and enable fields appropriate for the selected workout type.
function updateWorkoutFields() {
    const workoutType = getElement("workoutType").value;
    const visibleFields = WORKOUT_TYPES[workoutType] || [];

    Object.entries(WORKOUT_FIELDS).forEach(function ([wrapperId, inputId]) {
        const wrapper = getElement(wrapperId);
        const input = getElement(inputId);
        const visible = visibleFields.includes(wrapperId);

        wrapper.hidden = !visible;
        input.disabled = !visible;
        input.required = false;
    });

    // Strength workouts require sets and repetitions.
    if (workoutType === "Strength") {
        getElement("workoutSets").required = true;
        getElement("workoutReps").required = true;
    }

    // Other workout types require duration.
    if (workoutType && workoutType !== "Strength") {
        getElement("workoutDuration").required = true;
    }
}

// Read only enabled workout fields.
function getWorkoutFieldValue(id) {
    const input = getElement(id);

    if (!input || input.disabled) return "";

    return input.value.trim();
}

// Reset the workout form and exit editing mode.
function resetWorkoutForm() {
    getElement("workoutForm").reset();
    getElement("editingWorkoutId").value = "";
    getElement("workoutDate").value = getLocalDate();
    getElement("workoutDate").max = getLocalDate();

    getElement("saveWorkoutButton").textContent = "Save Workout";
    getElement("cancelWorkoutEdit").hidden = true;

    updateWorkoutFields();
}

// ADD AND UPDATE WORKOUTS

// Validate and save new or edited workout records.
function handleWorkoutSubmit(event) {
    event.preventDefault();

    const form = getElement("workoutForm");

    if (!form.reportValidity()) return;

    const editingId = getElement("editingWorkoutId").value;
    const date = getElement("workoutDate").value;
    const type = getElement("workoutType").value;
    const exercise = getElement("exerciseName").value.trim();

    if (
        !isValidDate(date) ||
        date > getLocalDate() ||
        !Object.hasOwn(WORKOUT_TYPES, type) ||
        !exercise
    ) {
        showMessage(
            "workoutMessage",
            "Enter a valid date, workout type, and exercise name.",
            "error"
        );

        return;
    }

    const workout = {
        id: editingId || createWorkoutId(),
        date: date,
        type: type,
        exercise: exercise,
        sets: getWorkoutFieldValue("workoutSets"),
        reps: getWorkoutFieldValue("workoutReps"),
        weight: getWorkoutFieldValue("workoutWeight"),
        duration: getWorkoutFieldValue("workoutDuration"),
        distance: getWorkoutFieldValue("workoutDistance"),
        notes: getWorkoutFieldValue("workoutNotes")
    };

    let updatedWorkouts;

    if (editingId) {
        if (!workouts.some(item => item.id === editingId)) {
            showMessage(
                "workoutMessage",
                "The selected workout could not be found.",
                "error"
            );

            return;
        }

        updatedWorkouts = workouts.map(function (item) {
            return item.id === editingId ? workout : item;
        });

    } else {
        updatedWorkouts = [...workouts, workout];
    }

    if (!saveWorkouts(updatedWorkouts)) {
        showMessage(
            "workoutMessage",
            "Unable to save the workout. Please check your browser storage.",
            "error"
        );

        return;
    }

    workouts = updatedWorkouts;

    resetWorkoutForm();
    refreshWorkoutDisplay();

    showMessage(
        "workoutMessage",
        editingId
            ? "Workout updated successfully!"
            : "Workout saved successfully!",
        "success"
    );
}

// EDIT WORKOUTS

// Populate the form with a previously saved workout.
function editWorkout(id) {
    const workout = workouts.find(item => item.id === id);

    if (!workout) return;

    getElement("editingWorkoutId").value = workout.id;
    getElement("workoutDate").value = workout.date;
    getElement("workoutType").value = workout.type;
    getElement("exerciseName").value = workout.exercise;

    updateWorkoutFields();

    getElement("workoutSets").value = workout.sets ?? "";
    getElement("workoutReps").value = workout.reps ?? "";
    getElement("workoutWeight").value = workout.weight ?? "";
    getElement("workoutDuration").value = workout.duration ?? "";
    getElement("workoutDistance").value = workout.distance ?? "";
    getElement("workoutNotes").value = workout.notes ?? "";

    getElement("saveWorkoutButton").textContent = "Update Workout";
    getElement("cancelWorkoutEdit").hidden = false;

    showMessage(
        "workoutMessage",
        `Editing workout: ${workout.exercise}`
    );

    getElement("exerciseName").focus();
}

// DELETE WORKOUTS

// Confirm deletion before removing a workout.
function deleteWorkout(id) {
    const workout = workouts.find(item => item.id === id);

    if (!workout) return;

    const confirmed = window.confirm(
        `Delete "${workout.exercise}" from your workout history?`
    );

    if (!confirmed) return;

    const updatedWorkouts = workouts.filter(item => item.id !== id);

    if (!saveWorkouts(updatedWorkouts)) {
        showMessage(
            "workoutHistoryMessage",
            "Unable to delete the workout.",
            "error"
        );

        return;
    }

    workouts = updatedWorkouts;

    if (getElement("editingWorkoutId").value === id) {
        resetWorkoutForm();
        showMessage("workoutMessage", "");
    }

    refreshWorkoutDisplay();

    showMessage(
        "workoutHistoryMessage",
        "Workout deleted successfully.",
        "success"
    );

    getElement("workoutSearch").focus();
}

// WORKOUT HISTORY

// Create a labeled action button for a saved workout.
function createActionButton(text, className, label, callback) {
    const button = createElement("button", className, text);

    button.type = "button";
    button.setAttribute("aria-label", label);
    button.addEventListener("click", callback);

    return button;
}

// Check whether a stored workout metric contains a valid number.
function hasNumericValue(value) {
    return (
        value !== "" &&
        value !== null &&
        value !== undefined &&
        Number.isFinite(Number(value)) &&
        Number(value) >= 0
    );
}

// Create a workout history entry.
function createWorkoutEntry(workout) {
    const entry = createElement("article", "workout-entry");
    const header = createElement("div", "entry-header");
    const details = createElement("div", "entry-details");
    const actions = createElement("div", "entry-actions");

    const title = createElement(
        "h3",
        "h5",
        workout.exercise
    );

    const meta = createElement(
        "p",
        "entry-meta",
        `${formatDate(workout.date)} | ${workout.type}`
    );

    details.append(title, meta);

    const editButton = createActionButton(
        "Edit",
        "btn btn-outline-primary btn-sm",
        `Edit ${workout.exercise} on ${formatDate(workout.date)}`,
        function () {
            editWorkout(workout.id);
        }
    );

    const deleteButton = createActionButton(
        "Delete",
        "btn btn-outline-danger btn-sm",
        `Delete ${workout.exercise} on ${formatDate(workout.date)}`,
        function () {
            deleteWorkout(workout.id);
        }
    );

    actions.append(editButton, deleteButton);
    header.append(details, actions);
    entry.appendChild(header);

    const metrics = [];

    if (hasNumericValue(workout.sets)) {
        metrics.push(`${workout.sets} sets`);
    }

    if (hasNumericValue(workout.reps)) {
        metrics.push(`${workout.reps} reps`);
    }

    if (hasNumericValue(workout.weight)) {
        metrics.push(`${workout.weight} lbs`);
    }

    if (hasNumericValue(workout.duration)) {
        metrics.push(`${workout.duration} minutes`);
    }

    if (hasNumericValue(workout.distance)) {
        metrics.push(`${workout.distance} miles`);
    }

    if (metrics.length > 0) {
        entry.appendChild(
            createElement("p", "mb-2", metrics.join(" | "))
        );
    }

    if (workout.notes) {
        entry.appendChild(
            createElement(
                "p",
                "entry-notes text-muted",
                `Notes: ${workout.notes}`
            )
        );
    }

    return entry;
}

// Display workouts that match the selected filter and search.
function displayWorkoutHistory() {
    const history = getElement("workoutHistory");
    const filter = getElement("workoutFilter").value;
    const search = normalizeExercise(
        getElement("workoutSearch").value
    );

    history.replaceChildren();

    const filteredWorkouts = workouts
        .filter(function (workout) {
            const matchesType =
                filter === "All" || workout.type === filter;

            const searchableText = [
                workout.exercise,
                workout.type,
                workout.notes || ""
            ].join(" ").replace(/\s+/g, " ").toLowerCase();

            const matchesSearch = searchableText.includes(search);

            return matchesType && matchesSearch;
        })
        .reverse()
        .sort(function (first, second) {
            return second.date.localeCompare(first.date);
        });

    getElement("workoutHistoryCount").textContent =
        `${filteredWorkouts.length} of ${workouts.length} workouts displayed.`;

    if (filteredWorkouts.length === 0) {
        const message = workouts.length === 0
            ? "No workouts logged yet."
            : "No workouts match your search or filter.";

        history.appendChild(
            createElement("p", "text-muted", message)
        );

        return;
    }

    filteredWorkouts.forEach(function (workout) {
        history.appendChild(createWorkoutEntry(workout));
    });
}

// WORKOUT STATISTICS

// Retrieve unique workout dates without future entries.
function getWorkoutDates() {
    const today = getLocalDate();

    return [...new Set(
        workouts
            .map(workout => workout.date)
            .filter(date => date <= today)
    )].sort();
}

// Calculate the current consecutive-day workout streak.
function calculateCurrentStreak() {
    const dates = new Set(getWorkoutDates());
    const currentDate = new Date();

    currentDate.setHours(12, 0, 0, 0);

    let streak = 0;

    if (!dates.has(getLocalDate(currentDate))) {
        currentDate.setDate(currentDate.getDate() - 1);
    }

    while (dates.has(getLocalDate(currentDate))) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
    }

    return streak;
}

// Calculate the longest recorded workout streak.
function calculateLongestStreak() {
    const dates = getWorkoutDates();

    let longestStreak = 0;
    let currentStreak = 0;
    let previousDate = null;

    dates.forEach(function (dateString) {
        if (!previousDate) {
            currentStreak = 1;
        } else {
            const nextDate = new Date(
                `${previousDate}T12:00:00`
            );

            nextDate.setDate(nextDate.getDate() + 1);

            if (getLocalDate(nextDate) === dateString) {
                currentStreak++;
            } else {
                currentStreak = 1;
            }
        }

        longestStreak = Math.max(
            longestStreak,
            currentStreak
        );

        previousDate = dateString;
    });

    return longestStreak;
}

// Count workouts recorded during the last seven days.
function calculateWeeklyWorkouts() {
    const today = getLocalDate();
    const weekStart = new Date();

    weekStart.setDate(weekStart.getDate() - 6);

    const startDate = getLocalDate(weekStart);

    return workouts.filter(function (workout) {
        return (
            workout.date >= startDate &&
            workout.date <= today
        );
    }).length;
}

// Format streak lengths using singular or plural units.
function formatStreak(streak) {
    return `${streak} ${streak === 1 ? "day" : "days"}`;
}

// Update all workout statistics.
function displayWorkoutStatistics() {
    getElement("totalWorkouts").textContent = workouts.length;

    getElement("currentStreak").textContent =
        formatStreak(calculateCurrentStreak());

    getElement("longestStreak").textContent =
        formatStreak(calculateLongestStreak());

    getElement("weeklyWorkouts").textContent =
        calculateWeeklyWorkouts();
}

// PERSONAL RECORDS

// Identify the highest recorded weight for each strength exercise.
function calculatePersonalRecords() {
    const records = new Map();

    workouts.forEach(function (workout) {
        if (
            workout.type !== "Strength" ||
            !hasNumericValue(workout.weight)
        ) {
            return;
        }

        const key = normalizeExercise(workout.exercise);
        const weight = Number(workout.weight);

        if (
            !records.has(key) ||
            weight > records.get(key).weight
        ) {
            records.set(key, {
                exercise: workout.exercise,
                weight: weight
            });
        }
    });

    return [...records.values()].sort(function (first, second) {
        return first.exercise.localeCompare(second.exercise);
    });
}

// Display personal records by exercise.
function displayPersonalRecords() {
    const container = getElement("personalRecords");
    const records = calculatePersonalRecords();

    container.replaceChildren();

    if (records.length === 0) {
        container.appendChild(
            createElement(
                "p",
                "text-muted",
                "Log a strength workout with a weight to begin tracking personal records."
            )
        );

        return;
    }

    records.forEach(function (record) {
        const row = createElement("div", "personal-record");

        const name = createElement(
            "span",
            "record-name",
            record.exercise
        );

        const weight = createElement(
            "span",
            "record-value",
            `${record.weight} lbs`
        );

        row.append(name, weight);
        container.appendChild(row);
    });
}

// WORKOUT PROGRESS CHART

// Populate the chart selector with recorded exercises.
function updateChartExercises() {
    const selector = getElement("chartExercise");
    const previousSelection = selector.value;
    const exercises = new Map();

    workouts.forEach(function (workout) {
        const key = normalizeExercise(workout.exercise);

        if (!exercises.has(key)) {
            exercises.set(key, workout.exercise);
        }
    });

    selector.replaceChildren();

    const placeholder = createElement(
        "option",
        "",
        "Select an exercise"
    );

    placeholder.value = "";
    selector.appendChild(placeholder);

    const sortedExercises = [...exercises.entries()].sort(
        function (first, second) {
            return first[1].localeCompare(second[1]);
        }
    );

    sortedExercises.forEach(function ([key, name]) {
        const option = createElement("option", "", name);

        option.value = key;
        selector.appendChild(option);
    });

    if (exercises.has(previousSelection)) {
        selector.value = previousSelection;
    } else if (sortedExercises.length > 0) {
        selector.value = sortedExercises[0][0];
    }
}

// Update the chart using the selected exercise and metric.
function updateWorkoutChart() {
    const exercise = getElement("chartExercise").value;
    const metric = getElement("chartMetric").value;
    const canvas = getElement("workoutChart");
    const summary = getElement("chartSummary");

    if (workoutChart) {
        workoutChart.destroy();
        workoutChart = null;
    }

    if (!exercise) {
        canvas.hidden = true;
        summary.textContent = "Log workouts to view your progress.";
        return;
    }

    if (!Object.hasOwn(CHART_METRICS, metric)) return;

    const matchingWorkouts = workouts
        .filter(function (workout) {
            return (
                normalizeExercise(workout.exercise) === exercise &&
                hasNumericValue(workout[metric])
            );
        })
        .sort(function (first, second) {
            return first.date.localeCompare(second.date);
        });

    if (matchingWorkouts.length === 0) {
        canvas.hidden = true;

        summary.textContent =
            "No recorded data is available for this exercise and metric.";

        return;
    }

    const labels = matchingWorkouts.map(function (workout) {
        return formatDate(workout.date);
    });

    const values = matchingWorkouts.map(function (workout) {
        return Number(workout[metric]);
    });

    const exerciseName = matchingWorkouts[0].exercise;
    const metricName = CHART_METRICS[metric];
    const latestValue = values[values.length - 1];
    const highestValue = values.reduce(
        (highest, value) => Math.max(highest, value),
        values[0]
    );

    // Provide a readable alternative to the visual chart.
    const dataSummary = labels.map(function (label, index) {
        return `${label}: ${values[index]}`;
    }).join("; ");

    summary.textContent =
        `${exerciseName} — ${metricName}. ` +
        `${values.length} recorded workouts. ` +
        `Latest: ${latestValue}. Highest: ${highestValue}. ` +
        `Recorded values: ${dataSummary}.`;

    if (typeof Chart === "undefined") {
        canvas.hidden = true;

        summary.textContent +=
            " The visual chart is currently unavailable.";

        return;
    }

    canvas.hidden = false;

    canvas.setAttribute(
        "aria-label",
        `${exerciseName} progress chart for ${metricName}`
    );

    // Respect the user's reduced-motion preference.
    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    workoutChart = new Chart(canvas, {
        type: "line",

        data: {
            labels: labels,
            datasets: [{
                label: metricName,
                data: values,
                borderColor: "#C8102E",
                backgroundColor: "rgba(200, 16, 46, 0.12)",
                pointBackgroundColor: "#C8102E",
                pointRadius: 5,
                pointHoverRadius: 7,
                borderWidth: 3,
                tension: 0.2,
                fill: true
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: reduceMotion ? false : {
                duration: 400
            },

            plugins: {
                legend: {
                    display: true
                },

                tooltip: {
                    enabled: true
                }
            },

            scales: {
                x: {
                    title: {
                        display: true,
                        text: "Workout Date"
                    },

                    ticks: {
                        autoSkip: true,
                        maxTicksLimit: 8
                    }
                },

                y: {
                    beginAtZero: true,

                    title: {
                        display: true,
                        text: metricName
                    }
                }
            }
        }
    });
}

// DISPLAY UPDATES

// Refresh all workout information after a data change.
function refreshWorkoutDisplay() {
    displayWorkoutHistory();
    displayWorkoutStatistics();
    displayPersonalRecords();
    updateChartExercises();
    updateWorkoutChart();
}

// INITIALIZATION

// Connect workout controls and load previously saved data.
function initializeWorkoutTracker() {
    const form = getElement("workoutForm");

    if (!form) return;

    workouts = getSavedWorkouts();

    getElement("workoutDate").value = getLocalDate();
    getElement("workoutDate").max = getLocalDate();

    getElement("workoutType").addEventListener(
        "change",
        updateWorkoutFields
    );

    form.addEventListener(
        "submit",
        handleWorkoutSubmit
    );

    getElement("cancelWorkoutEdit").addEventListener(
        "click",
        function () {
            resetWorkoutForm();

            showMessage(
                "workoutMessage",
                "Workout editing canceled."
            );
        }
    );

    getElement("workoutFilter").addEventListener(
        "change",
        displayWorkoutHistory
    );

    getElement("workoutSearch").addEventListener(
        "input",
        displayWorkoutHistory
    );

    getElement("chartExercise").addEventListener(
        "change",
        updateWorkoutChart
    );

    getElement("chartMetric").addEventListener(
        "change",
        updateWorkoutChart
    );

    updateWorkoutFields();
    refreshWorkoutDisplay();

    // Synchronize workout records when another browser tab changes them.
    window.addEventListener("storage", function (event) {
        if (
            event.key === WORKOUT_STORAGE_KEY ||
            event.key === null
        ) {
            workouts = getSavedWorkouts();

            resetWorkoutForm();
            refreshWorkoutDisplay();
        }
    });
}

document.addEventListener(
    "DOMContentLoaded",
    initializeWorkoutTracker
);