<h1 align="center">WildSLAM: Toward SLAM in the Wild by Grounding 3D Foundation Priors</h1>
<p align="center">
  Fan&nbsp;Zhu, Zhisong&nbsp;Xu, <a href="https://scholar.google.com/citations?user=f5AEO48AAAAJ">Zhenjun&nbsp;Zhao</a>, Ziyu&nbsp;Chen, <a href="https://scholar.google.com/citations?user=j_sMzokAAAAJ">Javier&nbsp;Civera</a>, <a href="https://scholar.google.com/citations?user=gn780jcAAAAJ">Takayuki&nbsp;Okatani</a><br>
  Tohoku University · The University of Tokyo · Universidad de Zaragoza · USTC · RIKEN
</p>
<p align="center">
  <a href="https://minagami-yuki.github.io/WildSLAM/">Project Page</a> ·
  <a href="dist/assets/paper.pdf">Paper</a> ·
  <a href="dist/assets/supplementary.pdf">Supplementary Material</a>
</p>

<p align="center"><a href="https://minagami-yuki.github.io/WildSLAM/#explore"><img src="dist/assets/paper-teaser.webp" width="900" alt="WildSLAM tracks the camera and reconstructs the scene from monocular video. Open the interactive results."></a></p>

**WildSLAM** tracks a moving camera and reconstructs the scene from a single RGB video, even when objects move independently and the camera intrinsics are unknown. A 3D foundation model provides the initial intrinsics. As new frames arrive, WildSLAM refines the shared focal length alongside camera poses and scene depth.

## News

- **December 2026:** The paper and supplementary material are available. The SLAM implementation will be released here.

## How It Works

![WildSLAM tracking, calibration, and recovery pipeline](dist/assets/method.webp)

1. **Track the scene.** Dynamic-reliability weights reduce the influence of moving objects, while a metric-depth prior anchors the pose and depth estimates.
2. **Refine the calibration.** Starting from this tracking state, a separate optimization adjusts the shared focal length, camera poses, and inverse depths together.
3. **Verify recovery.** Foundation-model confidence determines when to attempt recovery. WildSLAM accepts the candidate only when its reprojection error and induced pose changes pass verification. Otherwise, tracking continues from the previous state.

## Results

**Camera tracking.** ATE RMSE (lower is better). Bold marks the best result within each intrinsics setting.

| Method | Intrinsics | Bonn (cm) | TUM Dynamic (cm) | DROID-W Downtown (m) | DyCheck (×100) | 7-Scenes (cm) | TUM Static (cm) |
|:---|:---|---:|---:|---:|---:|---:|---:|
| DROID-SLAM | Known | 8.86 | 3.27 | 0.89 | 3.26 | 5.29 | 2.97 |
| WildGS-SLAM | Known | 2.67 | 1.43 | 0.65 | 1.92 | **5.12** | 4.06 |
| WildPose | Known | 2.37 | 1.45 | 1.26 | 2.02 | 5.59 | **2.65** |
| DROID-W | Known | 2.31 | 1.40 | **0.23** | 1.66 | 5.46 | 3.62 |
| Flow4DGS-SLAM (RGB-D) | Known | 4.57 | 3.06 | – | 10.34 | 11.18 | 8.25 |
| **WildSLAM** | Known | **2.25** | **1.38** | **0.23** | **1.63** | 5.22 | 3.60 |
| MegaSaM | Unknown | 3.03 | 2.04 | OOM | 1.65 | 5.67 | 5.55 |
| MASt3R-SLAM | Unknown | 7.64 | 9.21 | 2.46 | – | 6.59 | 6.06 |
| Pi3MOS-SLAM | Unknown | 8.10 | 8.99 | 4.85 | 21.67 | 7.42 | 22.78 |
| WildPose (VGGT-Ω init.) | Unknown | 2.47 | 1.57 | 1.67 | 1.97 | 4.98 | 6.18 |
| DROID-W (VGGT-Ω init.) | Unknown | 2.61 | 1.88 | 0.81 | 1.63 | 5.35 | 7.18 |
| VGGT-SLAM 2.0 | Unknown | 3.97 | 1.66 | 2.25 | 6.26 | 6.75 | 4.14 |
| LingBot-Map | Unknown | 4.99 | 3.17 | 0.91 | 9.76 | 7.56 | 4.36 |
| SLAM-Former | Unknown | 3.79 | 3.26 | OOM | – | **4.23** | 3.90 |
| **WildSLAM** | Unknown | **2.21** | **1.54** | **0.31** | **1.61** | 4.60 | **3.50** |

DyCheck is unitless. OOM = out of memory on a 40 GB NVIDIA A100; – = unavailable.

**Static scene reconstruction on DROID-W YouTube.** Each method's point cloud is rendered from the same viewpoint for each frame.

![Point-cloud reconstructions from dynamic YouTube sequences: WildSLAM, VGGT-SLAM 2.0, and Pi3MOS-SLAM.](dist/assets/reconstruction_youtube.webp)

## Setup

Installation instructions and required model weights will be listed here with the code release.

## Quick Start

A minimal example for tracking and reconstructing an RGB video will accompany the release.

## Acknowledgements

WildSLAM builds on [DROID-W](https://github.com/MoyangLi00/DROID-W) for dynamic-aware tracking and uses [VGGT-Ω](https://github.com/facebookresearch/vggt-omega) for camera initialization and recovery confidence. We thank both teams for sharing their work.
