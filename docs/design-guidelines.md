# UI Copy

- Use Title Case for labels and placeholders unless the string is sentence-like; sentence-like copy keeps sentence casing.
- End helper text and tooltip text with a period.
- Helper text is optional and nullable. Omit it by default, and render it only when a value is supplied.
- Placeholders are optional and nullable, with no default value.

# Component Boundaries

- App screens and layouts do not import components from Joy UI directly. Import Suite components from `src/components/atoms` instead.
- Joy UI imports belong inside the atom wrappers and the shared design-system provider and hooks.
- Keep reusable stateful behavior in hooks, shared application state in providers, route mapping and guards in routes, and page UI in its owning layout or feature.
