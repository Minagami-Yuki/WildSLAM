<h1 align="center">WildSLAM</h1>
<p align="center"><strong>Toward SLAM in the Wild by Grounding 3D Foundation Priors</strong></p>
<p align="center">
  Fan Zhu · Zhisong Xu · <a href="https://scholar.google.com/citations?user=f5AEO48AAAAJ">Zhenjun Zhao</a> · Ziyu Chen · <a href="https://scholar.google.com/citations?user=j_sMzokAAAAJ">Javier Civera</a> · <a href="https://scholar.google.com/citations?user=gn780jcAAAAJ">Takayuki Okatani</a><br>
  Tohoku University · The University of Tokyo · Universidad de Zaragoza · USTC · RIKEN
</p>
<p align="center">
  <a href="https://minagami-yuki.github.io/WildSLAM/assets/paper.pdf">Paper</a> ·
  <a href="https://minagami-yuki.github.io/WildSLAM/">Project Page</a> ·
  <a href="https://minagami-yuki.github.io/WildSLAM/#video">Video</a> ·
  <a href="https://minagami-yuki.github.io/WildSLAM/assets/supplementary.pdf">Supplementary Material</a>
</p>

<p align="center"><a href="https://minagami-yuki.github.io/WildSLAM/#explore"><img src="dist/assets/paper-teaser.webp" width="900" alt="WildSLAM tracks the camera and reconstructs the scene from monocular video. Open the interactive results."></a></p>

**WildSLAM** tracks a moving camera and reconstructs the scene from a single RGB video, even when objects move independently and the camera intrinsics are unknown. A 3D foundation model provides the initial intrinsics. As new frames arrive, WildSLAM refines the shared focal length alongside camera poses and scene depth.

**Code release:** The manuscript, video, and interactive results are available now. The SLAM implementation will be released in this repository.

## How It Works

![WildSLAM tracking, calibration, and recovery pipeline](dist/assets/method.webp)

1. **Track the scene.** Dynamic-reliability weights reduce the influence of moving objects, while a metric-depth prior anchors the pose and depth estimates.
2. **Refine the calibration.** Starting from this tracking state, a separate optimization adjusts the shared focal length, camera poses, and inverse depths together.
3. **Verify recovery.** Foundation-model confidence determines when to attempt recovery. WildSLAM accepts the candidate only when its reprojection error and induced pose changes pass verification. Otherwise, tracking continues from the previous state.

## Results

Without supplied intrinsics, WildSLAM achieves the lowest mean trajectory error on **five of six benchmarks**. On DROID-W Downtown, it reduces trajectory error by **over 60%** relative to the next-best uncalibrated method. It also achieves the lowest focal-length error on all three calibration benchmarks.

[Compare camera trajectories](https://minagami-yuki.github.io/WildSLAM/#results) · [Explore tracking and mapping](https://minagami-yuki.github.io/WildSLAM/#explore) · [See focal-length refinement](https://minagami-yuki.github.io/WildSLAM/#calibration)

## Acknowledgements

WildSLAM builds on [DROID-W](https://github.com/MoyangLi00/DROID-W) for dynamic-aware tracking and uses [VGGT-Ω](https://github.com/facebookresearch/vggt-omega) for camera initialization and recovery confidence. We thank both teams for sharing their work.

<details>
<summary>Preview the project website locally</summary>

With Node.js 22 or newer, run the following commands from the repository root:

```sh
npm test
npm start
```

Open the local address printed by the server. The static site lives in `dist/` and is published by GitHub Actions.

</details>
