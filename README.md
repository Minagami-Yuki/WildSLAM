# WildSLAM Project Page

**WildSLAM: Toward SLAM in the Wild by Grounding 3D Foundation Priors**

Project website: <https://minagami-yuki.github.io/WildSLAM_page/>

## Local preview

Requires Node.js 22 or newer. No installation or build step is needed.

```sh
npm test
npm start
```

Open the localhost address printed by the preview server.

## Deployment

GitHub Actions validates the site and deploys `dist/` to GitHub Pages after each push to `main`.
In repository **Settings > Pages**, the publishing source must be **GitHub Actions**.
The workflow can also be run manually under **Actions > Deploy WildSLAM website**.

## Editing

- `dist/index.html`: page content and layout.
- `dist/styles.css`: responsive styles.
- `dist/data.js`: manuscript-derived benchmark and calibration results.
- `dist/trajectory-data.js`: exported sequence and comparison media inventory.
- `dist/trajectory-player.js`: synchronized RGB and trajectory playback.
- `dist/assets/`: figures, videos, branding, and manuscript downloads.
- `dist/vendor/`: bundled Three.js, Chart.js, Lucide, and their license notices.

All asset URLs are relative, so the page works under the GitHub project subdirectory.
Tracking animations reveal final optimized trajectories on a shared timeline, rather than replaying causal online states.
Individual visualization runs do not replace the quantitative five-run averages.
Missing comparison exports are not presented as tracker failures.

Only public website files are included. Local backups, logs, server paths, private provenance, and source archives are excluded.
Research assets remain the property of their respective authors. Bundled library licenses are retained in `dist/vendor/`.
