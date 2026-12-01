# Seamline Field Lab

Seamline Field Lab is a fictional baseball science company. This demo uses synthetic measurements to illustrate pitch movement, release points, batted-ball speed and direction, sprint splits, and base turns.

The toolkit supports English, Traditional Chinese, and Simplified Chinese. Search tools by name or topic, filter by discipline, and open a sample group to compare individual measurements and their mean. The pitch movement plot shares its data with the movement explorer.

## Run locally

From this directory, serve the static site with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open the local address printed by the server. For source and data checks with Node.js 22 or later, run `node --test`. The site has no package dependencies or build step. It can be served from the root or a subdirectory of a static host.

## Data and assets

- All sample measurements and group labels are authored for this demo.
- The web app uses local assets and modules. It makes no third-party requests and sends no tool activity or preferences. Language, favorites, and the four most recently opened tool IDs are saved in browser storage when available.
- The baseball hero is an AI-generated illustration. The WebP asset contains only the image pixels and image-format data.

## Publish this demo

Use this directory as the repository root. The allowlist in `.gitignore` limits which files Git picks up by default. Review the staged file list before each commit. GitHub Pages can serve the repository root directly.
