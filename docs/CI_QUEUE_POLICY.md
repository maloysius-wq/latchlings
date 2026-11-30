# CI queue policy

Keep the full game suite and focused regression tests; cancel superseded feature-branch runs of the same workflow/ref. Manual dispatch and main/publication verification are not cancelled by this policy. Docs-only changes do not need a full browser suite; the repository guard still checks its own relevant files. Batch related changes in a single commit; prefer the active study's targeted gate during iterations, and verify exact final runtime and Pages publication before declaring release complete.

This change does not remove tests, change game runtime, or cancel previously queued jobs retroactively. Avoid altering the existing site-first release rules.
