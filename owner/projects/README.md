# Per-project taste notes

Create `<project>.md` in this folder to store values that belong to **one project only** — brand colours, tuned component props, settled nav behaviour, and approved reference URLs.

A design run reads `owner/projects/<project>.md` **only** when working on that project, and never carries its values into another client's site.

## Example (`owner/projects/acme.md`)

```markdown
# Acme Corp

## Brand & tokens
- Primary accent: `#1b5cff` (approved 2026-06-01)
- Reduced motion: `follow`

## Tuned parts
- Hero background: `Antigravity` (`count: 1500`, `color: "#1b5cff"`)

## References
- https://example.com — loved the restrained typography and generous whitespace (2026-06-01)
```
