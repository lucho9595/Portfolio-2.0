# Luciano Coronel · Portfolio

Portfolio and case studies in English, Spanish and Brazilian Portuguese. Static TypeScript build with no runtime dependencies.

## Build and preview

Use Node.js 24 or newer. Run `npm run build` to write the site to `dist/`.
For a local HTTP preview, run `npm run preview` with Python 3 installed and open http://127.0.0.1:8855.
You can also open `dist/index.html` directly in Chrome for a quick visual check.

## Edit a project

Edit `projects.json` and the matching entries in `translations.json` (Spanish first, then Portuguese).
Use the field order in `locale.ts`. For a new case, add a unique URL-safe slug, role, status,
stack, summary, problem, contribution, technical decision and current scope.
Save the reviewed screenshot under `assets/` and include its filename in
`image`, its accessible description in `alt`, and its origin in `caption`.
Add verified public URLs to `links` as label–URL pairs. Entries without an
available image stay out of the build. Cards follow the order of the JSON array.
Use `catalog.json` for grouped project summaries and `translations.json` for their localized text.
Keep the anchors stable because the résumés link to them. Both public PDFs live under `assets/`.
The original IronBot URLs redirect to RadarNexo in each language.

Use public data or clearly labeled fictitious data. Label visual recreations
in the caption and the image itself. Keep internal screenshots and data out of
the repository. Compress screenshots and check the result on a mobile viewport.

## GitHub Pages

Select **GitHub Actions** under **Settings → Pages → Build and deployment**.
The workflow builds and deploys on pushes to `main` or `master`, and can also
run manually. The workflow supplies the Pages base URL for canonical metadata
and social sharing. Set `PORTFOLIO_URL` to the full public URL when building
for a different static host.

