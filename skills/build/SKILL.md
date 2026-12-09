---
name: build
description: "Implement an approved design in the project's real codebase, following its design rules and content map. Use for /build, 'build it for real', or after the design rules are written."
disable-model-invocation: true
---

# Build

> Status: draft v0. The steps come from the source video. Best practices are added only after this skill has been run on a real project. Do not invent them.

The variations and the converged page were throwaway. This is the real one.

## Inputs

- `DESIGN.md`
- `.design/content-map.md`
- `.design/converged/index.html` as the visual reference
- `.design/logo/kit/`, if the project has one

## Steps

Copy these into the todo list before you start.

1. Read the project's own instructions and conventions before writing code.
2. Plan the build in small units that each end in something you can look at.
3. Implement in the project's stack. Take content from the content map and values from `DESIGN.md`, not from memory of the prototype.
4. Put the logo kit's site files in place if `.design/logo/kit/` exists: tab icon, app icons, share image. Replace what the old site had.
5. Run the project's own checks after each unit.
6. Write `.design/build.md`: what was built, where, and how it differs from the converged page and why.

## Outputs

- The implementation in the project
- `.design/build.md`

## Best practices

None recorded yet. Add one only after a real run showed it, with the project and what happened.
