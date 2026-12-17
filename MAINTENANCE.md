# Maintaining the OSINTech portfolio

Edit the sources below. A push to main runs the checks, publishes GitHub Pages and updates the profile README and PDF if needed. GitHub Pages uses GitHub Actions as its source. Pull requests run the build without publishing.

- [Project records](data/projects.json) control case copy, role, status, skills, cover, steps, links, related cases and photos. Order determines placement. Set featured to true to include the case on the home page. Use stable lowercase IDs. List private work only through approved public descriptions, screenshots and walkthrough requests.
- [Profile](data/profile.json) contains contacts, principles, category names, background, smaller tools and the stack. Edit the additional biographical narrative in web/app.js and print-specific text in tools/print.mjs when relevant.
- [History](CHANGELOG.md) feeds the history views directly. Add one level-three heading per entry in the form “Month YYYY — Title”, then the original text and image references under img/. Use a three-letter English month. Map the exact heading text to a case ID in [history links](data/history-links.json). Keep existing headings stable for historical anchors.
- [Baseline](data/baseline.json) guards historical records, contact destinations, works and media from accidental removal.
- [Artwork](assets/README.md) describes the brand. All data in this repository and Pages output is public. The OSINT Repos List code and full dataset are outside this project.

## Editorial policy

Edit [EDITORIAL_POLICY.md](EDITORIAL_POLICY.md) once. The build renders the same Markdown at [#editorial-policy](https://bormaxi8080.github.io/bormaxi8080/#editorial-policy). Keep the route and filename stable for Timeline and newsletter links. Date material revisions.

## Local checks

Use Node 22 or later from the repository root.

```sh
npm ci --ignore-scripts
npx playwright install chromium
npm run publish:prepare
```

This creates the PDF and fingerprint in output/pdf/, updates README.md, builds _site/ and runs browser tests. For an existing Chrome installation set CHROME to its executable path. With Playwright WebKit installed use WEBKIT=1 node tools/check.mjs for a second engine. Open _site/index.html directly for a local preview. No server or account is required.

For copy-only iteration run npm run build. Check PDF page breaks before publishing print changes. The PDF test stops on overflow. The workflow reuses a committed PDF when the print inputs and file match its checksum. Only the sync job writes generated documents on main. A concurrent push cannot be overwritten by a force push.

After building, install the pinned Python packages listed in the Pages workflow and run `python3 -I .github/check_public.py`. Review screenshots visually for text within pixels. The automated checks cover text, PDF links and selected metadata. Keep the current contact destinations in the baseline.

## Navigation

Use #projects, #projects?skill=Applied%20AI, #project/oriol, #history?year=2022, #history?view=gallery, #connections/oriol and #about. Search updates the shareable URL. Press / to search or Escape to dismiss an image. The theme preference stays in the browser.

Revert the relevant commit to roll back an edit. Do not upload the entire checkout as a Pages artifact. The build copies only the web app, public artwork, referenced screenshots, case data and the PDF.
