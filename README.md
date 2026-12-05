# Campus Athlete Success Hub

## Project Description

Campus Athlete Success Hub is a responsive, multi-page website designed to help college student-athletes balance their academic and athletic responsibilities. The website provides tools for tracking workouts, monitoring physical progress, exploring meal ideas, tracking hydration, recording sleep, and accessing recovery and academic resources.

As a college student-athlete, I understand how difficult it can be to manage classes, assignments, practices, competitions, nutrition, and recovery. I created this project to bring several useful tools together in one convenient location.

This project was developed for CSC 260: Web Development at Newberry College.

## Project Links

- GitHub Repository: https://github.com/sshell9266-bot/Campus-Athlete-Success-Hub
- GitHub Pages: https://sshell9266-bot.github.io/Campus-Athlete-Success-Hub/

## Technologies Used

- HTML5 - Semantic structure and page content
- CSS3 - Custom styling, responsive layouts, Flexbox, and CSS Grid
- Bootstrap 5.3.3 - Responsive navigation, forms, cards, buttons, and expandable sections
- JavaScript - Dynamic content, event handling, validation, and interactive features
- Chart.js - Workout progress visualization
- LocalStorage - Persistent browser-based data storage
- Open-Meteo API - Current weather information
- DummyJSON API - Motivational quotes
- TheMealDB API - Meal searches and recipe information
- Git and GitHub - Version control and project management
- GitHub Pages - Website hosting and deployment
- Visual Studio Code - Development environment

## Website Features

### Home Dashboard

The home page provides a summary of useful daily information for student-athletes.

Features include:

- Automatically updated date and time
- Current weather information for Newberry, South Carolina
- Readable weather descriptions and corresponding weather icons
- Weather refresh button
- Random motivational quotes with author information
- Motivational quote refresh button
- Most recent recorded workout
- Current workout streak
- Total number of recorded workouts
- Quick navigation to other website features

### Workout Tracker

The workout tracker allows users to record and monitor different types of physical activity.

Supported workout types include:

- Strength
- Cardio
- Wrestling
- Mobility
- Other

Features include:

- Dynamic workout form based on the selected workout type
- Workout dates, exercise names, sets, repetitions, weight, duration, distance, and notes
- Adding, editing, and deleting workout records
- Confirmation before deleting records
- Workout history
- Workout type filtering
- Exercise and keyword searching
- Total workout count
- Current and longest workout streaks
- Workout totals for the last seven days
- Strength personal records
- Interactive progress charts using Chart.js
- Exercise and metric selection
- Persistent workout storage

### Nutrition and Hydration

The nutrition page helps users discover meal ideas and record daily water intake.

Meal search features include:

- Meal searches using TheMealDB API
- Searching by meal name or main ingredient
- Meal category filtering
- Meal images and recipe details
- Ingredient lists and measurements
- Cooking instructions
- Saving and removing favorite meals
- Viewing previously saved recipes
- Prevention of duplicate favorite meals

Hydration features include:

- Customizable daily water intake goals
- Daily water intake tracking in fluid ounces
- Manually adding or subtracting water intake
- Quick Add buttons for common water amounts
- Daily hydration progress bar
- Remaining water goal calculation
- Resetting the current day's water intake
- Date-specific hydration records
- Persistent hydration goals and records

The page also includes general nutrition and hydration information for student-athletes.

### Recovery and Resources

The recovery page provides sleep tracking tools, wellness information, and academic support resources.

Sleep tracking features include:

- Daily sleep logging
- Wake-up date and hours slept
- Optional sleep quality ratings and notes
- Adding, editing, and deleting sleep records
- Prevention of duplicate daily records
- Customizable personal sleep goals
- Latest recorded sleep duration
- Average sleep duration over the last seven days
- Number of days logged
- Number of days meeting the current personal sleep goal
- Sleep goal progress bar
- Persistent sleep records and goals

Additional resources include:

- Rest and recovery tips
- Mobility and hydration information
- Stress management strategies
- Recovery nutrition information
- Time management strategies
- Study strategies
- Academic support information
- Expandable recovery and academic resource sections
- Link to the official Newberry College website

## External APIs

### Open-Meteo API

Open-Meteo provides current weather information for Newberry, South Carolina.

The website retrieves temperature, weather condition codes, and daytime or nighttime information. JavaScript converts numerical weather codes into readable descriptions and corresponding icons.

Documentation: https://open-meteo.com/en/docs

### DummyJSON API

DummyJSON provides random motivational quotes and their authors. Users can request a new quote using the Refresh Quote button.

A fallback motivational message is displayed if the API is unavailable.

Documentation: https://dummyjson.com/docs/quotes

### TheMealDB API

TheMealDB provides meal search results, meal categories, recipe images, ingredient lists, measurements, and cooking instructions.

The website uses the educational API key for this student project.

Documentation: https://www.themealdb.com/api.php

### API Error Handling

The website includes:

- Loading messages
- HTTP response validation
- Request timeouts
- Error messages
- Fallback content where appropriate
- Empty search result handling
- Prevention of overlapping requests
- Safe display of externally retrieved content

## Project Structure

```text
Campus-Athlete-Success-Hub/
|
|-- css/
|   |-- style.css
|
|-- js/
|   |-- nutrition.js
|   |-- recovery.js
|   |-- script.js
|   |-- workouts.js
|
|-- screenshots/
|   |-- Dashboard.jpeg
|   |-- Nutrition.jpeg
|   |-- recovery.jpeg
|   |-- Workouts.jpeg
|
|-- index.html
|-- nutrition.html
|-- recovery.html
|-- workouts.html
|-- README.md
```

Each HTML page has a dedicated JavaScript file. This organization makes the code easier to maintain, troubleshoot, and expand without loading unrelated application functionality on every page.

The CSS stylesheet is shared across all four pages to maintain a consistent appearance.

## Installation and Setup

### Option 1: Access the Deployed Website

Open the GitHub Pages link:

https://sshell9266-bot.github.io/Campus-Athlete-Success-Hub/

No installation is required.

### Option 2: Run the Project Locally

1. Clone the GitHub repository:

```bash
git clone https://github.com/sshell9266-bot/Campus-Athlete-Success-Hub.git
```

2. Open the project directory:

```bash
cd Campus-Athlete-Success-Hub
```

3. Open the project folder in Visual Studio Code.

4. Install the Live Server extension if it is not already installed.

5. Right-click index.html and select Open with Live Server.

6. Use the navigation menu to access the other pages.

An internet connection is required to access the external APIs and CDN-hosted Bootstrap and Chart.js resources.

No additional package installation, API key configuration, or backend server is required.

## How to Use the Website

### Logging a Workout

1. Navigate to the Workouts page.
2. Select a workout date and type.
3. Enter the exercise name.
4. Complete the fields associated with the selected workout type.
5. Select Save Workout.
6. View the saved workout in Workout History.
7. Use Edit or Delete to manage existing records.
8. Select an exercise and metric to view progress.

### Searching for Meals

1. Navigate to the Nutrition page.
2. Enter a meal name or ingredient, or select a meal category.
3. Select the appropriate search method.
4. Select Search Meals.
5. Select View Recipe on a search result.
6. Review the ingredients and cooking instructions.
7. Select Save to Favorites to keep the recipe.

### Tracking Hydration

1. Navigate to the Nutrition page.
2. Enter a personal daily water goal.
3. Select Set Goal.
4. Enter a water amount or use a Quick Add button.
5. Monitor the progress bar and remaining goal.
6. Use Subtract Water to correct accidental entries.
7. Use Reset Today's Intake if necessary.

### Logging Sleep

1. Navigate to the Recovery & Resources page.
2. Select the wake-up date.
3. Enter the number of hours slept.
4. Add an optional sleep quality rating and notes.
5. Select Log Sleep.
6. Set a personal sleep goal.
7. Review sleep history, weekly averages, and goal progress.
8. Use Edit or Delete to manage existing records.

## Data Storage

The website uses browser localStorage to store user information without requiring a database or user account.

The following information is stored locally:

- Workout records
- Favorite meals and recipe details
- Personal hydration goals
- Daily hydration records
- Sleep records
- Personal sleep goals

LocalStorage allows information to remain available after refreshing or closing the website.

Records are specific to the browser and website origin being used. Data does not automatically synchronize between different devices, browsers, or the local and deployed versions of the website.

Clearing browser site data may remove saved records.

## Responsive Design

The website is designed to adapt to desktop, tablet, and mobile screen sizes.

Responsive design techniques include:

- Bootstrap's responsive grid system
- Custom CSS media queries
- CSS Grid for meal search results
- Flexbox for workout entries and action controls
- Responsive navigation
- Flexible images
- Responsive chart containers
- Mobile-friendly forms and buttons

The website uses a consistent red, black, gray, and white color scheme inspired by Newberry College.

## Accessibility

Accessibility was considered throughout the development process.

Implemented accessibility features include:

- Semantic HTML elements
- Organized heading structure
- Clearly labeled form inputs
- Required field indicators
- Alternative text for meal images
- Keyboard-accessible navigation and controls
- Skip-to-content links
- Visible keyboard focus indicators
- Accessible status messages
- Accessible progress bar attributes
- Descriptive action button labels
- Text alternatives for workout progress charts
- Reduced-motion support
- Responsive layouts
- Color contrast considerations
- Information communicated through text rather than color alone

These features are intended to support usability and WCAG accessibility principles.

## Improvements from the Minimum Viable Product

The final project expands the original MVP by improving functionality, organization, accessibility, and overall usability.

Major improvements include:

- Replacing numerical weather codes with readable weather descriptions and icons
- Adding weather refresh functionality
- Improving API validation and error handling
- Separating JavaScript into dedicated page-specific files
- Expanding workout tracking with editing, deletion, filtering, and searching
- Adding workout statistics and personal records
- Implementing interactive workout progress charts
- Integrating TheMealDB as an additional external API
- Implementing meal searches, recipe details, and favorite meals
- Adding customizable hydration goals and daily intake tracking
- Implementing sleep logging, history, goals, and statistics
- Expanding recovery and academic resources
- Improving responsive styling and accessibility
- Expanding technical documentation


### Instructor Feedback and Implementation

Feedback on the initial MVP encouraged me to continue refining the application's functionality, responsive design, and API integration to provide a more complete and user-friendly experience.

Based on this feedback, I identified and completed the following improvements:

- [x] **Functionality:** Expanded workout tracking with editing, deletion, searching, filtering, personal records, and progress charts. Added meal favorites, hydration tracking, and sleep tracking.

- [x] **Responsive Design:** Improved the website's layout using Bootstrap, CSS Grid, Flexbox, responsive media queries, flexible images, and mobile-friendly controls.

- [x] **API Integration:** Improved weather descriptions, added refresh controls, implemented API response validation and error handling, and integrated TheMealDB for meal and recipe searches.

- [x] **User Experience:** Improved navigation, form validation, keyboard accessibility, status messages, and progress indicators.

These improvements helped transform the initial MVP into a more comprehensive application for college student-athletes.


## Testing

The website was tested locally using Visual Studio Code Live Server and Microsoft Edge.

### HTML Validation

All four HTML pages were validated using the W3C Nu HTML Checker.

| Page | Errors | Warnings |
|---|---|---|
| Home Dashboard | 0 | 0 |
| Workout Tracker | 0 | 0 |
| Nutrition and Hydration | 0 | 0 |
| Recovery and Resources | 0 | 0 |

### Lighthouse Accessibility Testing

All four pages received a perfect accessibility score using Lighthouse.

| Page | Accessibility Score |
|---|---|
| Home Dashboard | 100/100 |
| Workout Tracker | 100/100 |
| Nutrition and Hydration | 100/100 |
| Recovery and Resources | 100/100 |

These results demonstrate strong automated accessibility performance but do not independently establish full WCAG compliance.

### Functional Testing

| Feature | Result |
|---|---|
| Weather API | Passed |
| Motivational Quotes API | Passed |
| Workout Creation, Editing, and Deletion | Passed |
| Workout Searching and Filtering | Passed |
| Workout Statistics and Progress Charts | Passed |
| Meal Name Search | Passed |
| Main Ingredient Search | Passed |
| Meal Category Filtering | Passed |
| Recipe Details and Ingredients | Passed |
| Favorite Meal Management | Passed |
| Hydration Goal Management | Passed |
| Hydration Calculations and Progress | Passed |
| Hydration Input Validation | Passed |
| Sleep Record Management | Passed |
| Sleep Statistics and Goals | Passed |
| LocalStorage Persistence | Passed |
| Desktop Layout | Passed |
| Tablet Layout | Passed |
| Mobile Layout | Passed |
| Basic Keyboard Navigation | Passed |

The initial ingredient search issue was no longer present during subsequent testing. All four meal search tests, six recipe and favorite meal tests, and eleven hydration tracker tests passed.

### Deployment Testing

The final GitHub Pages deployment will be verified after all project changes are committed and pushed to GitHub.

## Screenshots

### Home Dashboard

![Home dashboard displaying weather, motivational quotes, workout statistics, and quick navigation](screenshots/Dashboard.jpeg)

### Workout Tracker

![Workout tracker displaying workout forms, statistics, and progress tracking](screenshots/Workouts.jpeg)

### Nutrition and Hydration

![Nutrition page displaying meal search and daily hydration tracking tools](screenshots/Nutrition.jpeg)

### Recovery and Resources

![Recovery page displaying sleep tracking, personal goals, and recovery resources](screenshots/recovery.jpeg)

## Troubleshooting

### Weather or motivational quotes are not loading

- Verify that an internet connection is available.
- Use the corresponding Refresh button.
- Check the browser console for API or network errors.
- The external API may be temporarily unavailable.

### Meal searches are not returning results

- Check the spelling of the meal name or ingredient.
- Make sure the correct search method is selected.
- Try a different meal category.
- Clear the search and try again.
- Verify that TheMealDB API is accessible.

### Saved information is missing

- Make sure the same browser and website origin are being used.
- Check whether browser site data has been cleared.
- Verify that browser settings allow localStorage.

### Workout charts are not displaying

- Make sure at least one workout has been recorded.
- Select an exercise and a metric with recorded data.
- Verify that an internet connection is available to load Chart.js.

### Website styling or expandable sections are not working

- Verify that an internet connection is available to load Bootstrap.
- Check that the css and js folders are in the correct locations.
- Check that file paths and filenames match exactly.
- Refresh the browser.

## Deployment

The website uses GitHub Pages for deployment.

To deploy the project:

1. Push the completed project files to the GitHub repository.
2. Open the repository settings.
3. Navigate to Pages.
4. Select Deploy from a branch.
5. Select the main branch and root directory.
6. Save the deployment settings.
7. Open the published GitHub Pages URL and verify functionality.

The project uses relative file paths so that its pages, stylesheets, and JavaScript files can work on GitHub Pages.

## Future Improvements

Potential future improvements include:

- User accounts and cloud-based data synchronization
- Personalized workout recommendations
- Additional workout progress metrics
- Custom workout plans
- Nutrition and meal planning calendars
- Hydration history charts
- Sleep history charts
- Academic assignment tracking
- Practice and competition schedules
- Custom reminders and notifications
- Dark mode
- Data export functionality
- Additional campus-specific resources

These features could further develop the website into a comprehensive resource for college student-athletes.

## Version Control

Git and GitHub were used throughout the development process to track project changes.

Meaningful commits document improvements to the website's structure, styling, functionality, API integration, accessibility, and documentation.

## Credits and Acknowledgments

- Newberry College - Inspiration for the project and its student-athlete focus
- Bootstrap - Responsive components and layout utilities
- Chart.js - Workout data visualization
- Open-Meteo - Weather information
- DummyJSON - Motivational quotes
- TheMealDB - Meal and recipe information

## Disclaimer

Campus Athlete Success Hub is an educational student project. Its nutrition, hydration, sleep, and recovery information is intended for general informational purposes and is not a substitute for professional medical advice.

## Author

Shayanna Shell

Newberry College

CSC 260: Web Development

Fall 2026