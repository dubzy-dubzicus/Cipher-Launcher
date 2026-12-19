# Cipher Launcher

**BETA December 2026 Patch 1**

A fullscreen, Minecraft Launcher-style web launcher for Eaglercraft clients. Drop your client builds into the folders, open `index.html`, and play.

## Features

- **Folder-based clients** - no paths to type. Everything in `Versions/` and `Clients/` is discovered automatically.
- **Versions/** - vanilla Eaglercraft versions (1.8.8, 1.12.2, 1.5.2, ...).
- **Clients/** - custom clients (Tuff Client, Chromium Client, ...).
- **Version detection** - version numbers are read from file names, e.g. `Eaglercraft_Version_1.12.2_u3.html` shows as `1.12.2`.
- **Era grouping** - versions are grouped Release → Beta → Alpha → Infdev → Indev → Classic → Pre-Classic → Rd.
- **Sorting** - oldest first, newest first, name (A-Z), or photo first.
- **Client images** - shown next to the name. Keep them in `Version Images/` / `Client Images/`, named the same as the build (`TuffClient.png` for `TuffClient.html`) or share one image between versions: `beta 1.9, 1.0.png`.
- **Local profile** - username and preferences are saved in your browser.
- **Opens clients in a new tab**, so the launcher stays open.

## Usage

1. Put your Eaglercraft client builds (`.html`) into `Versions/` or `Clients/`.
2. Optionally add images to `Version Images/` or `Client Images/`, e.g. `Version Images/EaglercraftX_1.8.png` for `Versions/EaglercraftX_1.8.html`.
3. Open `index.html` in a browser (or serve the folder with any static server).
4. Pick a client and press **PLAY**.

Image matching, in order:

1. A manifest override.
2. An image with the same name as the build: `TuffClient.html` → `TuffClient.png`.
3. An image that lists the version: `beta 1.9, 1.0.png` shows for both Beta 1.9 and 1.0.
4. A generic `icon.png` / `default.*`.

## Serving locally

Any static file server works, for example:

```bash
node server.mjs
# or any static server with directory listings, e.g.
python3 -m http.server 8080
```

Then open http://localhost:8080/.

`server.mjs` is a tiny zero-dependency Node server included in this repo. It serves the launcher plus the client/image folders with directory listings.

### Deploying to Render

- **Static Site** - works, but there are no directory listings, so file discovery uses the GitHub API fallback (`GITHUB_FALLBACK_REPO` in `index.html`).
- **Web Service** (recommended if you want the folders to work natively) - connect the repo, runtime **Node**, start command `node server.mjs`. Render sets `PORT` automatically. Free instances spin down when idle, so the first load can be slow.

Files are discovered automatically:

- **Local / dev server** - from the folder's directory listing.
- **GitHub Pages** - no directory listing is available, so the launcher uses the GitHub REST API for the repository it's hosted from (public repos). New files show up as soon as they're pushed.
- **Other static hosts (Render, Netlify, ...)** - no directory listing either, so the same GitHub API fallback is used with the repo in `GITHUB_FALLBACK_REPO` (top of the script in `index.html`). Set it to your repo if you fork this.

A `manifest.json` inside a folder also works as an override on any host:

```json
["EaglercraftX_1.8.html", "EaglercraftX_1.8.png"]
```

or with explicit icons:

```json
[{ "file": "TuffClient.html", "icon": "TuffClient.png" }]
```

## Project structure

```
Cipher-Launcher/
├── index.html        # the launcher
├── Versions/         # vanilla Eaglercraft builds
├── Version Images/   # images for the vanilla builds
├── Clients/          # custom clients
├── Client Images/    # images for the custom clients
└── README.md
```

## Notes

- Cipher Launcher does not bundle game clients or servers - you supply the client files.
- The launcher is a static web page; nothing is uploaded anywhere.
- Settings (username, sort order, last selected client) are stored in `localStorage`.
