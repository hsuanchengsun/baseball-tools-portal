# Seamline Field Lab

Seamline Field Lab is a tool portal for a fictional baseball science company. Its six example links open analysis pages for pitch movement, release points, batted-ball speed and direction, sprint splits, and base turns. The examples use synthetic measurements.

The homepage loads `tools.json`, validates it, and builds its category filters and tool cards from the configuration. The portal supports English, Traditional Chinese, and Simplified Chinese, along with search, favorites, and recently opened tools.

## Preview

The portal groups its six sample tools into pitching, batted ball, and baserunning. Visitors can search the catalog, filter by category, and save favorites. The scatterplot previews synthetic horizontal and vertical pitch movement for three pitch types.

![Seamline Field Lab homepage with the baseball hero, six tool cards, category filters, and a pitch movement scatterplot](assets/portal-preview.jpg)

### Pitch movement explorer

Each tool opens on a separate page. In this example, choosing **Slider** updates the sample table and the mean horizontal and vertical break.

![Pitch movement explorer with Slider selected, six measurements, and the mean break for each axis](assets/analysis-preview.jpg)

## Configure the portal

Add or edit an entry in the `tools` array in `tools.json`, then reload the homepage. The ID must be unique, and `category` must match an ID in the `categories` array. The following example adds another link to a bundled sample.

```json
{
  "id": "bullpen-review",
  "category": "pitching",
  "name": { "en": "Bullpen review", "zh-TW": "牛棚複查", "zh-CN": "牛棚复查" },
  "desc": { "en": "Review simulated release points.", "zh-TW": "檢視模擬出手點。", "zh-CN": "查看模拟出手点。" },
  "url": "./analysis.html?tool=release"
}
```

- Links may use plain HTTP, HTTPS, or a same-site path beginning with `./`. Each tool opens in a new tab. The relative links also work when the site is served from a project subdirectory.
- `name`, `desc`, and optional `notice` fields accept a string or a translation object. The portal also accepts `zh-Hant` and `zh-Hans` locale keys. Categories and tools can specify an optional text `icon`.
- Tools may specify `defaultFavorite` for new visitors and a `tags` array with localized `text` entries and optional `type` values. Existing favorites are kept for valid tool IDs.
- The optional `announcement` supports `enabled`, `id`, `type`, and `text`. Changing the ID, type, or text displays the updated announcement to visitors who dismissed the previous version.
- If loading or validation fails, the homepage displays an error and gives the visitor a retry button.

## Run locally

From this directory, serve the static site with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open the local address printed by the server. For source and data checks with Node.js 22 or later, run `node --test`. The site has no package dependencies or build step. It can be served from the root or a subdirectory of a static host.

## Data and assets

- All sample measurements and group labels are authored for this demo.
- The portal loads its configuration and assets from the same site. Opening an external tool navigates to its configured URL. The portal stores language, favorites, and the four most recently opened tool IDs only in browser storage when available.
- The baseball hero is an AI-generated illustration. The WebP asset contains only the image pixels and image-format data.

## Publish this demo

Use this directory as the repository root. The allowlist in `.gitignore` limits which files Git picks up by default. Review the staged file list before each commit. GitHub Pages can serve the repository root directly.
