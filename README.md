# MarvelAtlas

Independent, bilingual fan-made educational encyclopedia. Designed for mobile and tablets, without ads, tracking, account creation, backend or paid API.
 
## Launch
Open the GitHub Pages URL in Safari/Chrome. To develop locally, serve the repository root with a static HTTP server (e.g. `python -m http.server 8000`).

## Data and images
- 208 curated profiles. Character identity, first appearances, physical data, linked images and community ability ratings originate from the [Akabab Superhero API](https://akabab.github.io/superhero-api/api/) (snapshot version 0.3.0).
- Every profile uses the same source's large 480×640 portrait across the catalog, profile, comparison and games. 208 portrait files were inspected and confirmed to decode at the required size during development. Images are remote links; the project does not re-host or imply licensing of the artwork. Art style, subject framing, and resolution of the underlying original art vary. The credits and copyright belong to the respective rights holders. A broken remote image receives a labeled placeholder, never a mismatched character.
- Original bilingual, spoiler-light educational descriptions; character aliases, powers and memberships can vary by continuity. The “thematic universe” grouping is a navigation category and not a claim of formal team membership. Personal details and power levels may be missing or may differ in other reference sources. The ratings are community estimates, not official Marvel or MCU measurements.
- MCU film section is a selected release-order reference through 2024, not a complete up-to-date filmography. Its links open comic profiles; it does not mix film stills into the portrait catalog.
- Pronunciation uses the device's speech synthesis, not official recordings.
- Favorites, discovered profiles, language, theme and game progress are kept in localStorage on each device, not sent to a server. No synchronization.
- Artwork and characters belong to their respective rights holders. This is not an official Marvel product.

Static files: index.html, style.css, app.js, characters.js, knowledge.js, icons and manifest. Original interface and icon by AL.
