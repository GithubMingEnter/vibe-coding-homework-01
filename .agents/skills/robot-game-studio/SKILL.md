---
name: robot-game-studio
description: Develop, adapt, or test a lightweight robot storage browser game embedded in a personal website, including mobile controls and static hosting checks.
---

# Robot Game Studio

Use for building or iterating on a robot storage game embedded in a personal site. Respect the user's scope and the existing site; do not invent personal or project facts.

1. Inspect the current game, site, constraints, and available test tools. Agree on player actions, completion and reset behavior, and any material design decisions before implementation.
2. Prefer existing plain HTML, CSS, and JavaScript for a small grid game; add dependencies only when justified and authorized. Separate game state and movement rules from rendering and physical input. Keep all site resources compatible with the existing static hosting paths.
3. For storage mechanics and level design, read [references/storage-design.md](references/storage-design.md). Preserve accessibility and the surrounding page; map keyboard and touch controls to the same actions.
4. For implementation and regression work, read [references/testing.md](references/testing.md). Actually run and test where possible; distinguish automated observations from human acceptance and record evidence honestly. Iterate on real feedback.
5. When preparing or checking deployment, read [references/static-deployment.md](references/static-deployment.md). Do not publish or push without authorization.

Adapted from the Game Studio plugin snapshot in `skills/original/game-studio/` at the project root; see `skills/CHANGELOG.md` for provenance and differences. Do not assume that creating this file proves discovery, invocation, gameplay, or human acceptance.
