"use strict";

// Campus Athlete Success Hub - Recovery & Resources

// CONFIGURATION

const SLEEP_STORAGE_KEY = "campusAthleteSleep";
const SLEEP_GOAL_KEY = "campusAthleteSleepGoal";

const SLEEP_QUALITY_OPTIONS = [
    "",
    "Excellent",
    "Good",
    "Fair",
    "Poor",
    "Very Poor"
];

let sleepRecords = [];
let sleepGoal = 0;
let sleepStorageAvailable = true;
let goalStorageAvailable = true;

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

// Format saved dates for display.
function formatDate(dateString) {
    return new Date(`${dateString}T12:00:00`).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

// Validate dates before saving records.
function isValidDate(value) {
    if (typeof value !== "string") return false;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    const date = new Date(`${value}T12:00:00`);

    return !Number.isNaN(date.getTime()) &&
        getLocalDate(date) === value;
}

// Generate a unique sleep record identifier.
function createSleepId() {
    if (typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// Format hours without unnecessary decimal places.
function formatHours(hours) {
    return `${Number(hours.toFixed(2))} ${
        hours === 1 ? "hour" : "hours"
    }`;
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

// Validate a previously saved sleep record.
function isValidSleepRecord(record) {
    return (
        record &&
        typeof record.id === "string" &&
        isValidDate(record.date) &&
        typeof record.hours === "number" &&
        Number.isFinite(record.hours) &&
        record.hours >= 0 &&
        record.hours <= 24 &&
        SLEEP_QUALITY_OPTIONS.includes(record.quality) &&
        typeof record.notes === "string"
    );
}

// Retrieve previously saved sleep records.
function loadSleepRecords() {
    try {
        const savedData = localStorage.getItem(SLEEP_STORAGE_KEY);
        const parsedData = JSON.parse(savedData || "[]");

        if (
            !Array.isArray(parsedData) ||
            !parsedData.every(isValidSleepRecord)
        ) {
            throw new Error("Invalid sleep storage format.");
        }

        sleepStorageAvailable = true;

        return parsedData;

    } catch (error) {
        console.error("Unable to load sleep records:", error);

        sleepStorageAvailable = false;

        showMessage(
            "sleepMessage",
            "Unable to access saved sleep records. Existing data has not been overwritten.",
            "error"
        );

        return [];
    }
}

// Save updated sleep records.
function saveSleepRecords(updatedRecords) {
    if (!sleepStorageAvailable) return false;

    try {
        localStorage.setItem(
            SLEEP_STORAGE_KEY,
            JSON.stringify(updatedRecords)
        );

        return true;

    } catch (error) {
        console.error("Unable to save sleep records:", error);

        return false;
    }
}

// Retrieve the user's personal sleep goal.
function loadSleepGoal() {
    try {
        const storedGoal = localStorage.getItem(SLEEP_GOAL_KEY);
        const goal = storedGoal === null ? 0 : JSON.parse(storedGoal);

        if (
            typeof goal !== "number" ||
            !Number.isFinite(goal) ||
            goal < 0 ||
            goal > 24
        ) {
            throw new Error("Invalid sleep goal.");
        }

        goalStorageAvailable = true;

        return goal;

    } catch (error) {
        console.error("Unable to load sleep goal:", error);

        goalStorageAvailable = false;

        showMessage(
            "sleepGoalMessage",
            "Unable to access your saved sleep goal.",
            "error"
        );

        return 0;
    }
}

// Save the user's personal sleep goal.
function saveSleepGoal(goal) {
    if (!goalStorageAvailable) return false;

    try {
        localStorage.setItem(
            SLEEP_GOAL_KEY,
            JSON.stringify(goal)
        );

        return true;

    } catch (error) {
        console.error("Unable to save sleep goal:", error);

        return false;
    }
}

// SLEEP FORM

// Reset the sleep form and exit editing mode.
function resetSleepForm() {
    getElement("sleepForm").reset();

    getElement("editingSleepId").value = "";
    getElement("sleepDate").value = getLocalDate();
    getElement("sleepDate").max = getLocalDate();

    getElement("saveSleepButton").textContent = "Log Sleep";
    getElement("cancelSleepEdit").hidden = true;
}

// Validate and save a new or edited sleep record.
function handleSleepSubmit(event) {
    event.preventDefault();

    const form = getElement("sleepForm");

    if (!form.reportValidity()) return;

    const editingId = getElement("editingSleepId").value;
    const date = getElement("sleepDate").value;
    const hoursInput = getElement("sleepHours").value;
    const hours = Number(hoursInput);
    const quality = getElement("sleepQuality").value;
    const notes = getElement("sleepNotes").value.trim();

    // Validate all required sleep information.
    if (
        !isValidDate(date) ||
        date > getLocalDate() ||
        hoursInput === "" ||
        !Number.isFinite(hours) ||
        hours < 0 ||
        hours > 24 ||
        !SLEEP_QUALITY_OPTIONS.includes(quality)
    ) {
        showMessage(
            "sleepMessage",
            "Enter a valid date and sleep duration between 0 and 24 hours.",
            "error"
        );

        return;
    }

    // Prevent multiple sleep records for the same date.
    const duplicateRecord = sleepRecords.find(function (record) {
        return (
            record.date === date &&
            record.id !== editingId
        );
    });

    if (duplicateRecord) {
        showMessage(
            "sleepMessage",
            "A sleep record already exists for this date. Edit the existing record instead.",
            "error"
        );

        return;
    }

    const record = {
        id: editingId || createSleepId(),
        date: date,
        hours: hours,
        quality: quality,
        notes: notes
    };

    let updatedRecords;

    if (editingId) {
        if (!sleepRecords.some(item => item.id === editingId)) {
            showMessage(
                "sleepMessage",
                "The selected sleep record could not be found.",
                "error"
            );

            return;
        }

        updatedRecords = sleepRecords.map(function (item) {
            return item.id === editingId ? record : item;
        });

    } else {
        updatedRecords = [...sleepRecords, record];
    }

    if (!saveSleepRecords(updatedRecords)) {
        showMessage(
            "sleepMessage",
            "Unable to save your sleep record. Please check your browser storage.",
            "error"
        );

        return;
    }

    sleepRecords = updatedRecords;

    resetSleepForm();
    refreshSleepDisplay();

    showMessage(
        "sleepMessage",
        editingId
            ? "Sleep record updated successfully!"
            : "Sleep recorded successfully!",
        "success"
    );
}

// EDIT SLEEP RECORDS

// Populate the form with an existing sleep record.
function editSleepRecord(id) {
    const record = sleepRecords.find(item => item.id === id);

    if (!record) return;

    getElement("editingSleepId").value = record.id;
    getElement("sleepDate").value = record.date;
    getElement("sleepHours").value = record.hours;
    getElement("sleepQuality").value = record.quality;
    getElement("sleepNotes").value = record.notes;

    getElement("saveSleepButton").textContent = "Update Sleep";
    getElement("cancelSleepEdit").hidden = false;

    showMessage(
        "sleepMessage",
        `Editing sleep record for ${formatDate(record.date)}.`
    );

    getElement("sleepHours").focus();
}

// DELETE SLEEP RECORDS

// Confirm deletion before removing a sleep record.
function deleteSleepRecord(id) {
    const record = sleepRecords.find(item => item.id === id);

    if (!record) return;

    const confirmed = window.confirm(
        `Delete the sleep record for ${formatDate(record.date)}?`
    );

    if (!confirmed) return;

    const updatedRecords = sleepRecords.filter(
        item => item.id !== id
    );

    if (!saveSleepRecords(updatedRecords)) {
        showMessage(
            "sleepHistoryMessage",
            "Unable to delete the sleep record.",
            "error"
        );

        return;
    }

    sleepRecords = updatedRecords;

    if (getElement("editingSleepId").value === id) {
        resetSleepForm();
        showMessage("sleepMessage", "");
    }

    refreshSleepDisplay();

    showMessage(
        "sleepHistoryMessage",
        "Sleep record deleted successfully.",
        "success"
    );

    const historyHeading = getElement("sleepHistoryHeading");

    historyHeading.setAttribute("tabindex", "-1");
    historyHeading.focus();
}

// SLEEP HISTORY

// Create an accessible action button.
function createActionButton(text, className, label, callback) {
    const button = createElement("button", className, text);

    button.type = "button";
    button.setAttribute("aria-label", label);
    button.addEventListener("click", callback);

    return button;
}

// Create an individual sleep history entry.
function createSleepEntry(record) {
    const entry = createElement("article", "sleep-entry");
    const header = createElement("div", "entry-header");
    const details = createElement("div", "entry-details");
    const actions = createElement("div", "entry-actions");

    const title = createElement(
        "h3",
        "h5",
        formatDate(record.date)
    );

    const duration = createElement(
        "p",
        "entry-meta",
        formatHours(record.hours)
    );

    details.append(title, duration);

    const editButton = createActionButton(
        "Edit",
        "btn btn-outline-primary btn-sm",
        `Edit sleep record for ${formatDate(record.date)}`,
        function () {
            editSleepRecord(record.id);
        }
    );

    const deleteButton = createActionButton(
        "Delete",
        "btn btn-outline-danger btn-sm",
        `Delete sleep record for ${formatDate(record.date)}`,
        function () {
            deleteSleepRecord(record.id);
        }
    );

    actions.append(editButton, deleteButton);
    header.append(details, actions);
    entry.appendChild(header);

    // Display the optional sleep quality rating.
    if (record.quality) {
        entry.appendChild(
            createElement(
                "p",
                "mb-2",
                `Sleep Quality: ${record.quality}`
            )
        );
    }

    // Compare the recorded duration with the current goal.
    if (sleepGoal > 0) {
        const goalMet = record.hours >= sleepGoal;

        entry.appendChild(
            createElement(
                "p",
                goalMet
                    ? "text-success fw-semibold mb-2"
                    : "text-muted mb-2",
                goalMet
                    ? "Current personal goal met"
                    : `${formatHours(sleepGoal - record.hours)} below current goal`
            )
        );
    }

    if (record.notes) {
        entry.appendChild(
            createElement(
                "p",
                "entry-notes text-muted",
                `Notes: ${record.notes}`
            )
        );
    }

    return entry;
}

// Display sleep records from newest to oldest.
function displaySleepHistory() {
    const container = getElement("sleepHistory");

    container.replaceChildren();

    const sortedRecords = [...sleepRecords].sort(
        function (first, second) {
            return second.date.localeCompare(first.date);
        }
    );

    getElement("sleepHistoryCount").textContent =
        `${sortedRecords.length} ${
            sortedRecords.length === 1
                ? "sleep record"
                : "sleep records"
        }.`;

    if (sortedRecords.length === 0) {
        container.appendChild(
            createElement(
                "p",
                "text-muted",
                "No sleep records logged yet."
            )
        );

        return;
    }

    sortedRecords.forEach(function (record) {
        container.appendChild(createSleepEntry(record));
    });
}

// SLEEP GOALS

// Validate and update the user's personal sleep goal.
function handleSleepGoal(event) {
    event.preventDefault();

    const form = getElement("sleepGoalForm");

    if (!form.reportValidity()) return;

    const goal = Number(getElement("sleepGoal").value);

    if (
        !Number.isFinite(goal) ||
        goal <= 0 ||
        goal > 24
    ) {
        showMessage(
            "sleepGoalMessage",
            "Enter a valid sleep goal greater than zero and no more than 24 hours.",
            "error"
        );

        return;
    }

    if (!saveSleepGoal(goal)) {
        showMessage(
            "sleepGoalMessage",
            "Unable to save your sleep goal.",
            "error"
        );

        return;
    }

    sleepGoal = goal;

    refreshSleepDisplay();

    showMessage(
        "sleepGoalMessage",
        `Personal sleep goal set to ${formatHours(goal)}.`,
        "success"
    );
}

// SLEEP STATISTICS

// Retrieve sleep records from the last seven days.
function getWeeklySleepRecords() {
    const today = getLocalDate();
    const startDate = new Date();

    startDate.setDate(startDate.getDate() - 6);

    const weekStart = getLocalDate(startDate);

    return sleepRecords.filter(function (record) {
        return (
            record.date >= weekStart &&
            record.date <= today
        );
    });
}

// Retrieve the most recent recorded sleep entry.
function getLatestSleepRecord() {
    const today = getLocalDate();

    const sortedRecords = sleepRecords
        .filter(record => record.date <= today)
        .sort(function (first, second) {
            return second.date.localeCompare(first.date);
        });

    return sortedRecords[0] || null;
}

// Calculate the weekly sleep average.
function calculateWeeklyAverage(records) {
    if (records.length === 0) return null;

    const totalHours = records.reduce(
        function (total, record) {
            return total + record.hours;
        },
        0
    );

    return totalHours / records.length;
}

// Count days meeting the current personal sleep goal.
function calculateGoalDays(records) {
    if (sleepGoal <= 0) return 0;

    return records.filter(function (record) {
        return record.hours >= sleepGoal;
    }).length;
}

// Display the latest sleep and weekly statistics.
function displaySleepStatistics() {
    const weeklyRecords = getWeeklySleepRecords();
    const latestRecord = getLatestSleepRecord();
    const weeklyAverage = calculateWeeklyAverage(weeklyRecords);
    const goalDays = calculateGoalDays(weeklyRecords);

    getElement("latestSleep").textContent =
        latestRecord
            ? formatHours(latestRecord.hours)
            : "No data";

    getElement("weeklySleepAverage").textContent =
        weeklyAverage !== null
            ? formatHours(weeklyAverage)
            : "No data";

    getElement("sleepDaysLogged").textContent =
        `${weeklyRecords.length}/7`;

    getElement("sleepGoalDays").textContent =
        sleepGoal > 0
            ? `${goalDays} ${goalDays === 1 ? "day" : "days"}`
            : "Not set";
}

// SLEEP PROGRESS

// Update the accessible sleep progress bar.
function updateSleepProgress() {
    const progress = getElement("sleepProgress");
    const progressBar = getElement("sleepProgressBar");
    const progressText = getElement("sleepProgressText");
    const latestRecord = getLatestSleepRecord();

    if (sleepGoal <= 0 || !latestRecord) {
        progressBar.style.width = "0%";
        progressBar.textContent = "";

        progress.setAttribute("aria-valuenow", "0");
        progress.setAttribute(
            "aria-valuetext",
            "Sleep goal or record not available"
        );

        if (sleepGoal <= 0) {
            progressText.textContent =
                "Set a personal sleep goal to begin tracking progress.";
        } else {
            progressText.textContent =
                "Log your sleep to view your goal progress.";
        }

        return;
    }

    const hours = latestRecord.hours;

    const percentage = Math.round(
        (hours / sleepGoal) * 100
    );

    const barPercentage = Math.min(100, percentage);

    progressBar.style.width = `${barPercentage}%`;

    progressBar.textContent =
        barPercentage >= 15
            ? `${barPercentage}%`
            : "";

    progress.setAttribute(
        "aria-valuenow",
        String(barPercentage)
    );

    progress.setAttribute(
        "aria-valuetext",
        `${hours} of ${sleepGoal} hours`
    );

    if (hours >= sleepGoal) {
        progressText.textContent =
            `Personal sleep goal met! ` +
            `${formatHours(hours)} recorded on ` +
            `${formatDate(latestRecord.date)}.`;

    } else {
        const remaining = sleepGoal - hours;

        progressText.textContent =
            `${percentage}% of your personal goal recorded. ` +
            `${formatHours(remaining)} below your goal on ` +
            `${formatDate(latestRecord.date)}.`;
    }
}

// DISPLAY UPDATES

// Refresh all sleep statistics, history, and progress.
function refreshSleepDisplay() {
    displaySleepHistory();
    displaySleepStatistics();
    updateSleepProgress();
}

// EXPANDABLE RESOURCES

// Update button labels when Bootstrap sections open or close.
function configureResourceButtons() {
    const recoveryTips = getElement("additionalRecoveryTips");
    const recoveryButton = getElement("recoveryTipsButton");

    const studyResources = getElement("additionalStudyResources");
    const studyButton = getElement("studyResourcesButton");

    recoveryTips.addEventListener(
        "shown.bs.collapse",
        function () {
            recoveryButton.textContent = "View Fewer Tips";
        }
    );

    recoveryTips.addEventListener(
        "hidden.bs.collapse",
        function () {
            recoveryButton.textContent = "View More Tips";
        }
    );

    studyResources.addEventListener(
        "shown.bs.collapse",
        function () {
            studyButton.textContent = "Close Study Resources";
        }
    );

    studyResources.addEventListener(
        "hidden.bs.collapse",
        function () {
            studyButton.textContent = "Open Study Resources";
        }
    );
}

// INITIALIZATION

// Connect sleep tracker controls and load saved information.
function initializeRecoveryPage() {
    const sleepForm = getElement("sleepForm");

    if (!sleepForm) return;

    sleepRecords = loadSleepRecords();
    sleepGoal = loadSleepGoal();

    resetSleepForm();

    if (sleepGoal > 0) {
        getElement("sleepGoal").value = sleepGoal;
    }

    sleepForm.addEventListener(
        "submit",
        handleSleepSubmit
    );

    getElement("sleepGoalForm").addEventListener(
        "submit",
        handleSleepGoal
    );

    getElement("cancelSleepEdit").addEventListener(
        "click",
        function () {
            resetSleepForm();

            showMessage(
                "sleepMessage",
                "Sleep record editing canceled."
            );
        }
    );

    configureResourceButtons();
    refreshSleepDisplay();

    // Synchronize sleep information across browser tabs.
    window.addEventListener("storage", function (event) {
        if (
            event.key === SLEEP_STORAGE_KEY ||
            event.key === null
        ) {
            sleepRecords = loadSleepRecords();

            resetSleepForm();
            refreshSleepDisplay();
        }

        if (
            event.key === SLEEP_GOAL_KEY ||
            event.key === null
        ) {
            sleepGoal = loadSleepGoal();

            getElement("sleepGoal").value = sleepGoal || "";

            refreshSleepDisplay();
        }
    });

    // Update weekly statistics when the local date changes.
    let displayedDate = getLocalDate();

    setInterval(function () {
        const currentDate = getLocalDate();

        if (displayedDate !== currentDate) {
            displayedDate = currentDate;

            getElement("sleepDate").max = currentDate;

            refreshSleepDisplay();
        }
    }, 60000);

    // Refresh statistics when returning to the page.
    window.addEventListener("pageshow", function () {
        getElement("sleepDate").max = getLocalDate();

        refreshSleepDisplay();
    });
}

document.addEventListener(
    "DOMContentLoaded",
    initializeRecoveryPage
);