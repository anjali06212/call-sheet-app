# Call Sheet

A tiny, mobile-first film shoot call sheet web app built with plain HTML, CSS, and JavaScript. No frameworks, no build step, and no backend — data persists in `localStorage` and can be shared via URL or printed in black and white.

## Live Demo

- Live demo: [https://your-username.github.io/your-repo-name/](https://your-username.github.io/your-repo-name/) *(replace with your GitHub Pages URL)*

## Features

- **Shoot Day Details**: Set shoot date, location, and general call time.
- **Scenes & Cast**: Add and delete scenes (scene number, short description, time) and cast members (name, character, call time).
- **Chronological Sorting**: Sorts both 24-hour (`06:30`, `14:00`) and 12-hour AM/PM (`6:30 AM`, `2:00 PM`) times accurately.
- **Print & Share**: Black-and-white `@media print` layout and a Share button using the Web Share API with a copy-link fallback.
- **Offline Persistence**: Automatically saves entries in `localStorage`.

## How to Run

1. Open `index.html` directly in any modern browser, or serve the folder locally:
   ```sh
   python3 -m http.server 8000
   ```
   Then open `http://localhost:8000` in your browser.
2. To host on **GitHub Pages**, push this repository to GitHub and enable Pages from the root directory (`/`).

## How to Run the Tests

Requires Node.js (v18+):

```sh
node --test timeSort.test.js
```
