# Publish Instrument Bench

[Production](https://charan14-ops.github.io/instrument-bench/) serves static Vite output from the root of `charan14-ops/instrument-bench` on `main`. [Staging](https://charan14-ops.github.io/vlsi-lab-staging/) uses `charan14-ops/vlsi-lab-staging`. Keep the existing `vlsi-lab` Pages settings, `main` branch, domain and published files intact. Source changes belong on `vlsi-lab` branch `ip-library`.

## Build and verify

Use a fresh checkout of the `ip-library` branch. From `ip-library/site` use Node 24, npm and Python 3.10 or newer. On Windows substitute `python` for `python3`.

```sh
npm ci
npm test
npm run build
python3 release.py
npm run preview -- --host 127.0.0.1
```

Review the preview URL and [manual checklist](QA.md). The Python script prints the initial gzip size and SHA-256 and produces `dist/Instrument-Bench-deploy.zip`. It takes the entry point, the Pages marker and compiled JS, CSS and PNG assets only. The archive root must contain `index.html`, `.nojekyll` and `assets/`. Extract into an empty directory to avoid stale files. Keep the teaching package, reports from browser tools, source ZIP, optional offline HTML and student records out of the upload. Use the ZIP itself or its extracted contents. Do not upload the entire working directory.

**VERIFY before publication.** Review price, contact and payment in `strings.js` under `study.offer`. The sample works with checkout disabled. Leave it disabled until an approved price, payment destination and fulfilment process are available. If any value changes, rebuild and retest. Validate the deployment URL before directing students there. Chats use storage tied to a browser and origin. History from an offline file, a preview or another hostname will not follow the student. GitHub Pages projects under the same hostname share an origin. The production path `/instrument-bench/` prefixes preference keys and the IndexedDB name with `production.` to avoid collisions with staging. This separates data by convention only. A path change requires a storage migration.

## GitHub Pages

For updates use the production repository above. Step 2 is only needed when setting up a new project.

1. Extract the build ZIP. Commit the extracted files at the root of the dedicated repository on its default branch. Include the hidden `.nojekyll` file. Use Git if your file picker hides dotfiles. Confirm that the repository root contains the entry file directly.
2. In that repository open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**, choose that default branch and **/(root)**, then save. Follow the [GitHub Pages publishing-source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
3. Wait for the Pages build to finish. Use the URL shown on the Pages settings screen, usually `https://OWNER.github.io/REPOSITORY/`. The project path and its trailing slash matter. Relative asset URLs and hash navigation require no SPA rewrites.
4. For an update, publish the new complete asset set with its matching index. Preserve the last working revision. If checks fail, revert the deployment commit in the dedicated repository and wait for the previous site to rebuild.

## Cloudflare Pages

For a prebuilt ZIP use a **new Direct Upload project**. This choice cannot be converted to Git integration later. Cloudflare supports ZIPs in the dashboard and accepts directories through Wrangler. See [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/).

1. In the Cloudflare dashboard open **Workers & Pages** and create a Pages application using the upload or drag-and-drop option.
2. Choose a unique project name. Upload `Instrument-Bench-deploy.zip` through the dashboard. Confirm `index.html` sits at the root. Deploy when authorized and copy the resulting HTTPS URL.
3. For subsequent versions, create a deployment in that same project. Keep the previous tested ZIP for immediate re-upload if the smoke test fails.
4. If choosing a **different, Git-integrated project** from the start, select the source branch `ip-library`, set root to `ip-library/site`, build command to `npm ci && npm test && npm run build` and output to `dist`. The build must have the full repository, including sibling `docs` and `waves`. Pin Node 24 and verify the build log. Review [Cloudflare’s build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/) before connecting a production branch.

## Smoke test and rollback

- Open the root and reload `#/block/pwm_timer` in a fresh browser profile. Check for missing files, mixed content and console errors. Switch to Proof and wait for the layout. Open Signals and expand the table.
- Open `#/pack`, expand the sample and return via the PWM link. Test the source and contact destinations. Confirm checkout stays disabled on the sample release.
- Create a disposable student profile over HTTPS, reload, unlock and check history. Delete it. Try the phone and screen-reader steps in [QA.md](QA.md).
- **VERIFY** cache headers and timings at the actual public URL. Reload with a cold cache, rerun mobile Lighthouse and record the release SHA, ZIP digest, URL, date and outcome. If a route, lazy asset or storage check fails, restore the previous working revision or archive. Retest both fresh and returning browser profiles.
