# REALITY CHECK

A small, self-contained browser game about finding the almost-real. It uses plain HTML, CSS, and JavaScript with no frameworks or build step.

## Run it

Open `index.html` in a modern browser. For a local web server, open a terminal in this folder and run:

```sh
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Edit it

- `index.html` contains the screens and illustrated bedroom.
- `styles.css` controls the colors, layout, responsive behavior, and animation.
- `game.js` contains the level targets, scoring, feedback, and progression. Each level's target IDs should match its anomaly `data-id` in `buildAnomalies()`.

There are five levels. Finding an anomaly scores 100, 150, 200, 250, or 300 points based on the level. Original ambient background music starts when the player begins the game and loops across levels. The music toggle pauses and resumes it at 27% volume.

The loop is an original, locally stored WAV file at `assets/reality-check-ambient.wav`. It was synthesized for this game and is free to use with the project; no external audio service is required.
