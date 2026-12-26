# MarvelAtlas

Independent, bilingual fan-made educational encyclopedia. Designed for mobile and tablets, without ads, tracking, account creation, backend or paid API.
 
## Launch
Open the GitHub Pages URL in Safari/Chrome. To develop locally, serve the repository root with a static HTTP server (e.g. `python -m http.server 8000`).

## Data and images
- 254 curated profiles. Character identity, first appearances, physical data, linked images and community ability ratings originate from the [Akabab Superhero API](https://akabab.github.io/superhero-api/api/) (snapshot version 0.3.0).
- Every profile uses the same source's large 480×640 portrait across the catalog, profile, comparison and games. 254 portrait files were inspected and confirmed to decode at the required size during development. Images are remote links; the project does not re-host or imply licensing of the artwork. Art style, subject framing, and resolution of the underlying original art vary. The credits and copyright belong to the respective rights holders. A broken remote image receives a labeled placeholder, never a mismatched character.
- Original bilingual, spoiler-light educational descriptions; character aliases, powers and memberships can vary by continuity. The “thematic universe” grouping is a navigation category and not a claim of formal team membership. Personal details and power levels may be missing or may differ in other reference sources. The ratings are community estimates, not official Marvel or MCU measurements.
- MCU film section is a selected release-order reference through 2026 (39 films), with phase filters and approximate story order, not a complete filmography. Its links open comic profiles; it does not mix film stills into the portrait catalog.
- Pronunciation uses the device's speech synthesis, not official recordings.
- Favorites, discovered profiles, language, theme and game progress are kept in localStorage on each device, not sent to a server. No synchronization.
- Artwork and characters belong to their respective rights holders. This is not an official Marvel product.

Static files: index.html, style.css, app.js, characters.js, knowledge.js, v2-data.js, icons and manifest. Original interface and icon by AL.

## v2
- 46 additional verified portraits (same source and dimensions); unsuitable, mismatched and placeholder images were excluded. The source does not have 500 suitable Marvel portraits. Variant profiles without a verified portrait are text only.
- Eight legacy/multiverse collections, curated character connections, 14 ability categories, 14 character breakdowns and 20 costume/gear entries. Character and wearer portraits are references, not alternate-costume renderings or cutaway diagrams. Curated MCU biographies separate screen and comics facts.
- Nine games; three difficulty settings, daily character, collection progress, Academy missions and ranks. No ads, monetization, or server-side profile storage. Existing local progress is preserved under the original storage key.
- Film timeline sources: [Marvel](https://www.marvel.com/movies), [Disney](https://movies.disney.com/), [Sony Pictures](https://www.sonypictures.com/movies/spidermanbrandnewday). Film release and in-story orders are different; alternate realities and overlaps are approximate.
- Run `node test_v2.js` for a deterministic render/event smoke test; it uses a mocked DOM and does not simulate actual layout.
