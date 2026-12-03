# Where Did Earth’s Water Come From?

Astronomy final project. A one-page site about the origin of Earth’s water, with a D/H mixing lab and a 3D model of Jupiter’s Grand Tack. The full write-up is a separate supplementary document that links to this site.

Built with plain JavaScript, Vite and Three.js.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # builds to dist/
```

## Deploy

`npm run deploy` builds the site and force-pushes `dist/` to the `prod` branch. In the GitHub repo, set **Settings → Pages → Source: Deploy from a branch → `prod` / `(root)`** once.

## Files

```text
index.html            All the text, the D/H table and the references
src/style.css         Styles
src/data.js           D/H values, lab presets, comets, timeline text
src/lab.js            Mixing lab
src/solar-system.js   Grand Tack timeline and the Three.js scene
src/main.js           Connects everything
scripts/deploy.sh     Build and push to the prod branch
public/               Copied as-is into the build
```

## How the lab works

It takes a weighted average of the D/H ratios, `R_mix = Σ fᵢRᵢ`, where each `f` is that source’s share of the hydrogen. The uncertainty is `√Σ(fᵢσᵢ)²`. The 3D model follows the Grand Tack positions from Walsh et al. (2011): Jupiter goes 3.5 → 1.5 → 5.4 AU. The particle paths are drawn to match the published results; they are not a simulation.
