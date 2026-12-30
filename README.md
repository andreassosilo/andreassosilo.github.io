# Andreas Sosilo · Berlin after dark

[Portfolio](https://andreassosilo.dev/) · [Projects](https://andreassosilo.dev/#projects) · [Playground](https://andreassosilo.dev/#playground) · [LinkedIn](https://www.linkedin.com/in/andreassosilo/) · [Build and browser tests](https://github.com/andreassosilo/andreassosilo.github.io/actions/workflows/portfolio.yml)

I’m Andreas, a fullstack engineer in Berlin. I build web apps and APIs with TypeScript and write tests for the moments when software surprises people. If a dialog closes when you press Escape, but your keyboard focus disappears, did it really work? That’s the kind of question you can try in **Pass or bug?**

![The Berlin skyline at night, with the Fernsehturm under a violet band of stars](public/art/berlin.webp)

## Bringing Berlin to life

I wanted the first screen to feel like an evening at my desk. The clock shows the time here in Berlin. A few windows are still lit. In the time it takes to read my introduction, you might catch a shooting star.

Each project has a **How I test it** section that describes a failure I look for, from approving a release with a reopened bug to getting an answer that a source doesn’t support. If you have another minute, move the pointer across the sky, switch characters, or play the five rounds in the playground.

### What moves, and why

| Detail                | What to watch for                                                     | Timing with motion on                                                    | Why it’s there                                                            |
| --------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| ✨ Twinkling stars    | 20 white, lavender and purple stars brighten and fade independently.  | Each star repeats every 8–15 seconds.                                    | There’s always something small to notice in the quieter parts of the sky. |
| 🌠 Shooting star      | A thin trail crosses the upper sky at a different angle on each pass. | First flight after 8 seconds, then a 30–60 second pause between flights. | It rewards a second look without asking you to click anything.            |
| 🗼 Fernsehturm beacon | A red light pulses at the tip of the TV tower.                        | Every 5 seconds.                                                         | It’s the landmark that makes this view unmistakably Berlin to me.         |
| 🏙️ Apartment windows  | 16 warm lights come on and go dark at different times.                | Staggered cycles of 21–40 seconds.                                       | Somewhere across town, someone else is still up.                          |
| 💻 Laptop logo        | A brief purple glow catches the edge of my personal mark.             | Every 21 seconds.                                                        | It’s a hint that the logo does something.                                 |

<details>
<summary><strong>Find the hidden speedcube</strong></summary>

Speedcubing is one of my hobbies. With the programmer on screen, click or tap the **laptop logo five times**. You can also focus the logo with Tab and press Enter or Space five times. Each activation lights another dot. Select the character outside the logo to switch between Andreas, Byron and Shelley.

The floating cube becomes a 3×3 puzzle. It makes four quarter turns, reverses those turns to solve itself, then disappears with a sparkle. Activate the logo again to dismiss it early. With motion off, you get a still, solved cube.

The puzzle uses Three.js matrices to rotate the stickers in 3D and projects them onto a 2D canvas. That lets it run without WebGL. The [geometry tests](tests/unit/turns.test.ts) check that sticker edges keep their length during a turn. The [browser tests](tests/e2e/night.spec.ts) sample the actual colors before, during and after the solve.

</details>

<details>
<summary><strong>Ideas for another night</strong></summary>

These are sketches for possible experiments. The current scene leaves room for the name, projects and skyline.

| Idea                                    | Possible timing      | What I’d want to check                                      |
| --------------------------------------- | -------------------- | ----------------------------------------------------------- |
| Distant airplane with navigation lights | Every 90–180 seconds | Can it cross the horizon without competing with the meteor? |
| Milky Way shimmer                       | Every 30–45 seconds  | Does the heading stay readable at peak brightness?          |
| Character blinking                      | Every 5–10 seconds   | Can I preserve the expression in the original illustration? |
| A hidden UFO                            | Every 3–5 minutes    | Would a visitor who stays a while enjoy spotting it?        |

</details>

**Motion and accessibility.** The Motion button remembers your choice locally when storage is available. The site honors reduced motion on load and pauses the scene when the tab or introduction is out of view. If WebGL is unavailable, the artwork and character controls still work. With JavaScript disabled, the pre-rendered introduction, project details and contact links remain available.

**Privacy.** Fonts and images load from this site. The clock uses the browser’s `Intl.DateTimeFormat` with `Europe/Berlin`. The quiz runs on your device. There’s no analytics script, sign-in or contact database. GitHub and LinkedIn links open in a separate tab.

## How the site works

This is a static React site served from the root of [andreassosilo/andreassosilo.github.io](https://github.com/andreassosilo/andreassosilo.github.io). Vite compiles the browser assets. A [build script](scripts/prerender.mjs) renders the React tree to HTML, then React hydrates that markup in the browser. The WebGL renderer loads on demand. GitHub Pages serves the files in `dist/` without a running Node server.

The **Engineering** section describes the broader stack I use for applications. This portfolio itself has no database, API service or Next.js runtime.

### npm dependencies

These are the direct dependencies in [package.json](package.json). [package-lock.json](package-lock.json) records the exact versions installed by `npm ci`.

| Browser package | Why I use it                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------------- |
| `react`         | Keeps the selected character, About topic, motion preference and quiz state in small components.        |
| `react-dom`     | Renders HTML at build time and attaches the interactive controls in the browser.                        |
| `three`         | Renders the floating code symbols and particles, handles lighting and supplies the speedcube’s 3D math. |
| `lucide-react`  | Gives the clock, location, motion and navigation controls a consistent set of SVG icons.                |

| Development package                                               | What it contributes                                                                                    |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `typescript`                                                      | Checks component props, animation state and test code before a production build.                       |
| `@types/node`, `@types/react`, `@types/react-dom`, `@types/three` | Describe the Node, React, DOM rendering and Three.js APIs for TypeScript.                              |
| `vite`, `@vitejs/plugin-react`                                    | Provide the local development server, React refresh, production bundles and build-time module loading. |
| `vitest`, `@vitest/coverage-v8`                                   | Exercise logic and component behavior, then enforce a 95% minimum on each coverage metric.             |
| `jsdom`                                                           | Provides the DOM for component tests and for inspecting the finished HTML during the build.            |
| `@testing-library/react`, `@testing-library/dom`                  | Render components and locate controls by role and accessible name.                                     |
| `@testing-library/user-event`, `@testing-library/jest-dom`        | Simulate keyboard and pointer input and check focus, labels and visible state.                         |
| `@playwright/test`                                                | Exercises the production build across three browser engines and two mobile profiles.                   |
| `@axe-core/playwright`                                            | Scans the rendered page, mobile menu and interactive states for accessibility issues.                  |
| `prettier`                                                        | Keeps formatting consistent across code, tests, documentation and workflows.                           |

## Run locally

Use Node.js 24 LTS (24.13 or newer) or Node.js 26 and npm. The lockfile fixes the dependency graph.

```bash
npm ci
npm run dev
```

For a production preview, run `npm run build` followed by `npm run preview`. Open the URL printed by Vite. Root-relative assets need an HTTP origin.

## Editing the site

The tower beacon and window lights use pixel coordinates from the 1860 × 846 skyline. They share the background’s crop and horizontal anchor. If you change the artwork or crop, update the positions in [NightSky.tsx](src/scene/NightSky.tsx) and run the live resize tests. Keep the legacy fragments `#aboutme`, `#myskills` and `#contactme` so old bookmarks keep working.

| Change                            | Edit                                                                                |
| --------------------------------- | ----------------------------------------------------------------------------------- |
| Intro, role and clock             | `src/components/Hero.tsx` and `src/model.ts`                                        |
| Social URLs                       | `src/model.ts` and the link allowlist in `scripts/check-build.mjs`                  |
| Projects, credentials and hobbies | `src/components/Work.tsx`                                                           |
| Challenge and score               | `src/challenge.ts` and `src/components/Playground.tsx`                              |
| Characters and WebGL objects      | `src/scene/` and `public/art/`                                                      |
| Font, color and layout            | `src/styles.css` and `src/scene/scene.css`                                          |
| Domain and social metadata        | `index.html`, `public/robots.txt`, `public/sitemap.xml` and the static build checks |

## Verify

```bash
npx playwright install chromium firefox webkit
npm run verify:all
```

On a supported Linux CI runner, install browser libraries using `npx playwright install --with-deps chromium firefox webkit`. On Fedora, use system packages for missing libraries or use the provided Ubuntu CI workflow.

| Command                        | Scope                                                                                                               |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `npm run format:check`         | Prettier across the source, tests, configuration and documentation                                                  |
| `npm run typecheck`            | Strict TypeScript, including tests and configuration                                                                |
| `npm run test:unit`            | Time zones, motion, geometry, navigation and every answer combination                                               |
| `npm run test:integration`     | React interactions, focus, score, render lifecycle, simulated loss of graphics context                              |
| `npm run test:coverage`        | 95% minimum for each of lines, functions, statements and branches. The browser bootstrap is exercised by Playwright |
| `npm run build`                | Types, Vite, static rendering, fragment targets, URL and asset checks, size budgets                                 |
| `npm run verify`               | Formatting, coverage and build                                                                                      |
| `npm run test:e2e`             | Production build in Chromium, Firefox, WebKit and Pixel 7 / iPhone 14 emulations                                    |
| `npm run test:a11y`            | Automated WCAG checks, keyboard interaction, reduced motion, narrow viewports and no-JavaScript behavior            |
| `npm run verify:all`           | Full local verification. Install browsers first                                                                     |
| `npm audit --audit-level=high` | Registry advisory check used in CI                                                                                  |

Playwright starts its own production preview on port 4391. Run `npm run build` before using the standalone browser commands. For focused checks use `npx playwright test --project=firefox`. The real WebGL smoke test uses desktop Chromium. Other projects also check the fallback. The renderer integration test uses real Three.js geometry and a simulated GPU.

- Open the report with `npx playwright show-report`. Failure traces stay in the report. Coverage is in `coverage/index.html`.
- On isolated test runners, `PW_OFFLINE=1 npm run test:e2e` fulfills requests from the built files and blocks unexpected requests. Optional `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` selects an installed Chromium binary.
- The size limits are 110 KiB gzip for the initial JavaScript, 280 KiB gzip for all JavaScript and 2.4 MiB on disk for the entire site.

### Accessibility review

Axe scans use the WCAG A and AA tags through WCAG 2.2 that are available in axe-core. These checks cover the initial page, open mobile navigation and expanded content. They cannot establish full WCAG conformance. Before release, also check the following manually.

- Traverse every section with Tab and Shift+Tab. Check focus order, skip navigation and Escape on the mobile menu.
- Listen to the character, topic and score changes with VoiceOver or NVDA. Check that the challenge is understandable without seeing the decorative scene.
- Try 200% text zoom, 400% browser zoom, forced colors and reduced motion. Check contrast over the skyline, keyboard focus visibility and target sizes on a phone.
- Inspect a physical iPhone and Android phone where possible. Browser emulation does not cover all device behavior.

## GitHub Actions and Pages

The [Portfolio workflow](.github/workflows/portfolio.yml) runs on pull requests, merge queue checks, pushes to `master` and manual dispatches. Opening a pull request starts CI for a feature branch.

| Job                      | What has to pass                                                                                                                                                                  |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Verify and build         | Install the lockfile with Node 24, audit for high or critical advisories, check formatting, run Vitest with coverage, type-check, build, and check links, assets and bundle size. |
| Browser tests (chromium) | Check the downloaded build, run desktop Chromium with WebGL and the Pixel 7 profile.                                                                                              |
| Browser tests (firefox)  | Check the same build and run desktop Firefox.                                                                                                                                     |
| Browser tests (webkit)   | Check the same build and run desktop WebKit and the iPhone 14 profile.                                                                                                            |
| Publish to GitHub Pages  | After all four jobs pass, a default-branch push or manual run can publish that run’s tested artifact. Pull requests skip this job.                                                |

The browser jobs run in parallel on Ubuntu 24.04. Each receives the same `portfolio-dist` artifact. Coverage and browser reports are retained for seven days. Only the deployment job has Pages and OIDC write permissions. Workflow actions are pinned to commits. [Dependabot](.github/dependabot.yml) checks monthly for action and npm updates.

### First deployment and rollback

1. Keep this as the only Pages deployment workflow. The original repository is `andreassosilo/andreassosilo.github.io` and its default branch is `master`. Keep the old site in Git history.
2. In [Settings → Pages](https://github.com/andreassosilo/andreassosilo.github.io/settings/pages), choose **GitHub Actions** as the source before merging. Check that Actions is enabled, and that your default branch is allowed to deploy to the `github-pages` environment.
3. Review the build and three browser results on the pull request. Inspect a failing job’s report and trace before merging.
4. After the merge, follow the new `master` run in [Actions](https://github.com/andreassosilo/andreassosilo.github.io/actions/workflows/portfolio.yml). To redeploy, select **Run workflow** on `master`.
5. Inspect the deployment URL and test the home page and `/#playground` on the actual host. To roll back, revert the release commit through a PR. Restore former hosting settings separately if needed.

## Point andreassosilo.dev at Pages

The registered domain can remain at Squarespace. Check the current authoritative nameservers first. Edit the DNS zone there if another provider hosts it. Save the existing DNS values before editing. No password, DNS credential or verification token belongs in Git.

1. In GitHub account **Settings → Pages**, add and verify the apex domain. Add the exact account verification TXT name and value shown by GitHub at your DNS provider. Keep the TXT record after verification.
2. In repository **Settings → Pages → Custom domain**, save `andreassosilo.dev`. The original CNAME file is retained as a record. With a custom Pages workflow, GitHub uses the repository setting.
3. In the Squarespace Domains dashboard, select the domain and open **DNS Settings**. Check any forwarding or parking rules. If the web records already match the table, leave them in place. Replace only conflicting web-host records. Leave unrelated MX, TXT and other service records intact. In a zone that already appends the domain, use the short host names below.

| Type  | Host | Value                   |
| ----- | ---- | ----------------------- |
| A     | @    | 185.199.108.153         |
| A     | @    | 185.199.109.153         |
| A     | @    | 185.199.110.153         |
| A     | @    | 185.199.111.153         |
| CNAME | www  | andreassosilo.github.io |

If the apex has existing AAAA records, ensure they also route to GitHub Pages. For IPv6 use all four addresses in the [current GitHub DNS table](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site#dns-records-for-your-custom-domain). Avoid wildcard records. Keep the CNAME target free of a protocol or path.

4. Allow the DNS check and certificate issuance to finish. Enable **Enforce HTTPS** when GitHub offers it. The .dev domain requires a valid HTTPS certificate in browsers. Confirm the apex and the www redirect.

```bash
dig +short NS andreassosilo.dev
dig +short A andreassosilo.dev
dig +short AAAA andreassosilo.dev
dig +short CNAME www.andreassosilo.dev
curl -fsSIL https://andreassosilo.dev/
curl -fsSIL https://www.andreassosilo.dev/
```

See GitHub's [Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [domain verification guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) and [custom domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

## Assets

The [MIT license](LICENSE) covers the project code. The wordmark, icon, laptop mark, social banner and fonts come from my personal brand kit. I use custom illustrations for the programmer, Byron and Shelley. The skyline is a stylized illustration of Berlin. The large source artwork, brand guide and stationery are intentionally excluded. The social card is a web export of the original banner.

Bai Jamjuree and Poppins are self-hosted Latin WOFF2 subsets. Their SIL Open Font License texts are in `public/fonts/`. The personal artwork and marks are separate from third-party software and font licenses. If you fork this project, replace the personal branding and commissioned art with your own assets.
