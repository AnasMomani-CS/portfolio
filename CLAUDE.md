# Anas Almomani portfolio

One-page portfolio site for a Flutter/Dart mobile developer, in English and Arabic (RTL), with dark and light themes.
React 18, Tailwind CSS 3, Framer Motion 11, Lucide icons. Plain JavaScript/JSX (no TypeScript). Node 18 or newer.

## Commands

```bash
npm ci              # install
npm run build       # Tailwind + esbuild -> dist/index.html (one self-contained file), then copies public/ into dist/
npm start           # build, then serve dist/ at http://localhost:3000 (set PORT to change it)
npm run icons       # regenerate src/icons.js from the devicon package
```

There is no dev server with hot reload, linter, formatter or test suite. To check a change:

1. `npm run build` must succeed.
2. If you touched `src/i18n.js`, make sure English and Arabic have the same keys:
   ```bash
   node --input-type=module -e 'import{CONTENT as C}from"./src/i18n.js";const k=(o,p="")=>Object.entries(o).flatMap(([a,v])=>v&&typeof v=="object"&&!Array.isArray(v)?k(v,p+a+"."):[p+a]);const e=k(C.en),a=k(C.ar);console.log(e.filter(x=>!a.includes(x)).map(x=>"ar missing "+x).concat(a.filter(x=>!e.includes(x)).map(x=>"en missing "+x)).join("\n")||"en/ar keys match")'
   ```
3. For visual changes, open the page (`npm start`) in dark and light themes, in English and Arabic, and at phone width.

`dist/` is git-ignored: never commit build output.

## Where things live

- `src/App.jsx`: the whole UI, in one file, split into sections by `/* ─── name ─── */` banners. Add new components under the matching banner instead of creating new files.
- `src/i18n.js`: every visible word, in `CONTENT.en` and `CONTENT.ar`. Components read it through `const { t } = useUI()`.
- `src/config.js`: facts that are the same in both languages: the CV PDF path, screenshot paths, profile links, accent colours, the project list, and the CV text shown in the preview.
- `src/index.css`: design tokens (CSS variables) for both themes, plus the global CSS that Tailwind can't express.
- `src/template.html`: the HTML shell. The build puts the CSS and JS into the `/*__CSS__*/` and `/*__JS__*/` placeholders. Its inline script applies the saved theme and language before first paint.
- `src/icons.js`: generated, so don't edit it by hand. Change the list in `scripts/make-icons.mjs`, then run `npm run icons`.
- `public/`: the CV PDF and app screenshots, copied into `dist/` as they are.

## Code style

- Follow the existing style: ES modules, double quotes, semicolons, 2-space indent, function components with hooks. Short objects and props stay on one line, as they are now.
- Comments explain why, in one line. Each file opens with a header comment that says what belongs in it.
- Text: never hard-code visible text in JSX. Add it to `en` and `ar` in `src/i18n.js` with the same key path. Technical names (Flutter, Firebase, .NET Core and so on) stay in English in both languages.
- Colours: use the Tailwind tokens (`canvas`, `canvas-2`, `panel`, `fg`, `ink`, `ink-2`, `muted`, `label`, `accent`) with alpha where needed, such as `bg-fg/[0.04]` or `text-ink-2`. Don't use raw hex values, which break one of the two themes. Tokens are RGB triplets in `src/index.css`, set for both `data-mode="dark"` and `data-mode="light"`. `--accent` follows the selected project (`PROJECTS[].rgb`).
- RTL: use logical utilities (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`), not `ml-`, `mr-`, `left-` or `right-`, unless the element is marked `dir="ltr"`. Arrow icons flip with `rtl:-scale-x-100` (use the `Fwd` and `Out` helpers).
- Motion: use Framer Motion with the shared `SPRING`, `SPRING_OPTS`, `SPRING_3D` and `EASE` constants at the top of `App.jsx`. `MotionConfig reducedMotion="user"` covers Framer animations. Any other animation (CSS, `scrollIntoView`, view transitions) must check `prefers-reduced-motion` itself.
- Icons: Lucide for interface icons, and `DevIcon` (from `src/icons.js`) for technology and brand logos.
- Accessibility: icon-only buttons get an `aria-label` from `i18n.js`, and decorative icons get `aria-hidden`. Keep text contrast at 4.5:1 or more in both themes (the contrast ratios are noted next to the tokens in `index.css`).
- Dependencies: don't add one without asking. Everything has to bundle into the single `index.html`.

## Gotchas

- Asset paths are relative (`screens/...`, `assets/cv/...`) and have no leading slash, so the site works on a root domain or in a GitHub Pages sub-folder. Keep them that way.
- The page also runs as a claude.ai artifact, inside a sandboxed frame where printing and downloads are blocked. `EMBEDDED`, `claudeRuntime()` and `CV_PREVIEW_ASSET` handle that, so don't remove them.
- The saved settings are stored in localStorage under `aa-lang` and `aa-mode`, and both `App.jsx` and the inline script in `template.html` read them. If you rename the keys, change both places.
- Adding an app screen takes four steps: add the WebP (1170 × 2532) under `public/screens/<app>/`, add its path to `PROJECT_SCREENS`, add its key to `PROJECTS[].screens`, and add its name and caption under `projects.<id>.screens` in both languages. Price Catch screens also need a `STATUS_BARS` entry.
- The `CV` object in `config.js` mirrors `public/assets/cv/My-CV.pdf`. When the CV changes, update both.
- The `hud` numbers in `PROJECTS` (screen counts, integrations) describe the app repos (Price-Catch-Application and ecommerce_app), so check those repos before you change the numbers.
