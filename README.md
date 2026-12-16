# Luciano Coronel · Portfolio

Portfolio and case studies in English. Static TypeScript build with no runtime dependencies.

## Build and preview

Use Node.js 24 or newer. Run `npm run build` to write the site to `dist/`.
For a local HTTP preview, run `npm run preview` with Python 3 installed and open http://127.0.0.1:8855.
You can also open `dist/index.html` directly in Chrome for a quick visual check.

## Edit a project

Edit `projects.json`. For a new case, add a unique URL-safe slug, role, status,
stack, summary, problem, contribution, technical decision and current scope.
Save the reviewed screenshot under `assets/` and include its filename in
`image`, its accessible description in `alt`, and its origin in `caption`.
Add verified public URLs to `links` as label–URL pairs. Entries without an
available image stay out of the build. The first published entry gets the
full-width featured layout.

Use public data or clearly labeled fictitious data. Label visual recreations
in the caption and the image itself. Keep internal screenshots and data out of
the repository. Compress screenshots and check the result on a mobile viewport.

## GitHub Pages

Select **GitHub Actions** under **Settings → Pages → Build and deployment**.
The workflow builds and deploys on pushes to `main` or `master`, and can also
run manually. The workflow supplies the Pages base URL for canonical metadata
and social sharing. Set `PORTFOLIO_URL` to the full public URL when building
for a different static host.

