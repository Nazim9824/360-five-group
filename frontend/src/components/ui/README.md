# components/ui

The reusable design-system components: `Heading`, `Text`, `Eyebrow`, `Button`, `ButtonGroup`,
`CtaPanel`, `Card`, `ServiceCard`, `PresenceCard`, `InfoPanel`, `ChipList`, `NumberedList`,
`InlineLink`, the arrow icons, and `CurrentYear`.

- Each component has its own `.module.css`. Every value in it is copied from the approved static
  site (`frontend/tests/reference/static-site/styles.css`); `tests/unit/design-tokens.spec.ts` fails on any new colour,
  size or breakpoint.
- Outer margins belong to the section that uses a component, so components reset them with
  `:where(…)` (zero specificity) and a section can set its own.
- `tests/e2e/design-system.spec.ts` compares each component with the same element on the static
  site.

Full guide: `docs/design-system.md`.
