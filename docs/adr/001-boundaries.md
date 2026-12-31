# 001 · Separate the experiment from Classic

**Scope** — F01, initial local implementation. [Decision record](../decisions.md)

The standalone workspace has its own build, lockfiles, tests and documentation.
Classic Viewer and the Archive scripts remain in the ImageGrid fork.
Use the fork's pinned Classic revision for behavioral comparisons. The additional commit at the
branch point only changes the top-level changelog. Future Classic commits do not silently change the oracle.

The reusable model owns identity, order and selection state. Storage, compatibility readers and
clients are separate consumers. The [desktop bridge](../../contracts/v1/desktop/) exchanges typed commands and bounded
views. The CLI must be able to exercise the model offline.

## Baseline and permissions

[Baseline manifest](../../tests/classic/baseline.json) records the exact commits, Classic input
paths and SHA-256 digests of the local interaction sketches. Compare against Git objects or
an isolated checkout. Never use a user's photo directory for compatibility or recovery tests.
The sketches and local scenarios use synthetic artwork and dialogue. No photographer's archive
or service credentials are required.

Classic Viewer is covered by its [existing license](https://github.com/wotori/ImageGrid/blob/1116387fa0c3623a8c8541f5a830c40f88ec31ab/Viewer/LICENSE).
Retain its human attribution and license notices when redistributing covered material.
No Viewer code, fonts or third-party assets are vendored into this experiment.

Run `python3 tests/classic/check_baseline.py --classic /path/to/ImageGrid` from
this repository. It reads the pinned tag and commits from a separate clone of
the fork. No Classic Git history is required for normal development.
