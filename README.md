# Call Sheet

A simple, mobile-first film shoot call sheet web application built using plain HTML, CSS, and JavaScript. No frameworks, build tools, or backend required.

The application allows users to organize shoot-day details, manage scenes and cast members, and generate a printable call sheet. Data is saved in browser `localStorage` and can be shared through a URL.

## Live Demo

[Open Call Sheet App](https://anjali06212.github.io/call-sheet-app/)

## Features

- **Shoot Day Details:** Set the shoot date, location, and general call time.
- **Scenes & Cast Management:** Add and delete scenes (scene number, description, time) and cast members (name, character, call time).
- **Chronological Sorting:** Automatically sorts scenes and cast by time, supporting both 24-hour (`06:30`, `14:00`) and 12-hour AM/PM (`6:30 AM`, `2:00 PM`) formats.
- **Print & Share:** Generate a black-and-white printable call sheet and share it using the Web Share API with a clipboard fallback.
- **Local Data Persistence:** Automatically saves entries in browser `localStorage`.
- **Responsive Design:** Mobile-first layout with simple navigation and no horizontal scrolling.

## Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- Browser LocalStorage API
- Web Share API
- Node.js built-in test runner

## How to Run Locally

1. Clone the repository:

   ```bash
   git clone https://github.com/anjali06212/call-sheet-app.git
   ```

2. Navigate into the project folder:

   ```bash
   cd call-sheet-app
   ```

3. Start a local server:

   ```bash
   python -m http.server 8000
   ```

4. Open `http://localhost:8000` in your browser.

## How to Run the Tests

Requires Node.js v18 or later.

Run the following command:

```bash
node --test timeSort.test.js
```

The tests cover:
- Mixed 12-hour and 24-hour time sorting.
- Midnight and noon edge cases.
- Non-mutating sorting and custom object keys.
- Invalid and empty time handling.

## Deployment

This project is hosted using GitHub Pages.

The website is deployed directly from the `main` branch using the repository root directory.

**Live URL:** https://anjali06212.github.io/call-sheet-app/

## License

This project is open-source and available for personal and educational use.
