# Changelog

All notable changes to the RestroMind AI project will be documented in this file.

---

## [1.0.0] - 2026-07-23

### Added
* **Collaborative Workspace**: Configured git workspace for 4 team members with detailed branch mappings in `CONTRIBUTING.md`.
* **GitHub Issue & PR Templates**: Created bug reports, feature requests, performance optimizations templates, and pull request checklist templates.
* **Auto-Seeding Support**: Programmed the landing router to automatically load realistic café demo content (20 items, 10 categories, 3 outlets, and logs) on first dashboard hit.
* **UI Themes**: Set up radial glows, glassmorphic cards, custom scrollbar tracks, and vegetable/spicy tag indicators.

### Optimized
* **Database Queries**: Halved auth reads inside `restaurant.ts`. Combined layout queries and removed redundant sequential requests on page components (Branches, Categories, Menu).
* **React Rendering**: Memoized inputs, switches, dialogs, and select dropdowns to prevent unnecessary renders when searching.

### Fixed
* **Linter Warnings**: Patched unescaped quotes and tags in auth pages and lists.
* **PostCSS config**: Resolved compiler configs and conflicts between `.mjs` and `.js` loaders.
