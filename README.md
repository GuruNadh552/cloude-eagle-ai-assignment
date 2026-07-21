# CloudEagle Assignment — Advanced Editable Data Table

A React data table that stays fluid at 10,000+ rows: inline text/number/select
editing with per-row save/cancel/undo, multi-column sort, per-column
filtering, virtual scrolling with a pagination fallback, and CSV export.

## Setup

Requires Node.js 18+.

```bash
npm install
npm run dev       # starts Vite dev server at http://localhost:5173
npm run build     # production build to dist/
npm run preview   # serve the production build locally
```

No backend or API keys are needed — the app seeds itself with 12,000
deterministically-generated employee records on load (`src/utils/generateData.js`).

## Approach and decisions

**Data model.** Rows live in a `{ id -> row }` map (`rowsById`) plus an
ordered `id` array, so lookups and in-place updates during edits are O(1)
regardless of dataset size, and sorting/filtering never has to rebuild the
identity map.

**State management — Context + `useReducer`, not Redux.** The task is a
single table with well-defined actions (start/change/save/cancel/undo edit,
sort, filter, paginate), which is exactly the shape `useReducer` was designed
for. `TableContext` exposes two contexts (state and dispatch) so components
that only dispatch actions don't re-render when unrelated state changes. All
derived data — filtered rows, sorted rows, dirty-row set, undo-availability
set — is computed with `useMemo` in the provider instead of being stored, so
there's a single source of truth and no risk of it drifting out of sync.

**Editing lifecycle.** Editing a row copies it into an `edits[id]` draft;
the grid reads `edits[id] ?? rowsById[id]` everywhere, so sort/filter/search
reflect in-progress edits live without touching committed data.
- **Save** commits the draft to `rowsById` and pushes the *previous*
  committed value onto a per-row undo stack.
- **Cancel** discards the draft, no history is touched.
- **Undo** pops the last saved-over value back into `rowsById` — it's a
  version-control-style undo for *saved* changes, independent of whether the
  row is currently being edited.
- Enter commits a row, Escape cancels it, matching common spreadsheet
  conventions.

**Virtual scrolling with a pagination fallback.** `react-window`'s
`FixedSizeList` renders only the ~25 rows in the viewport (plus overscan) at
any time, so scrolling 12,000 rows stays smooth. A toolbar toggle swaps to a
classic paginated view (25/50/100/250 rows per page) for cases where
virtualization isn't desirable — e.g. printing a page, or screen-reader flows
that prefer a bounded DOM. Both modes share the same `TableRow` component so
editing/sort/filter behavior is identical in either mode.

**Filtering.** Every filterable column gets its own inline filter input.
Text columns do a case-insensitive substring match; numeric columns accept a
bare number (`50000` → equals) or a comparator prefix (`>50000`, `<=30`,
`>=`, `<`). A single "Clear" button resets all filters at once.

**Sorting.** Click a header to sort ascending, click again for descending, a
third click clears it. Shift-click adds a secondary/tertiary sort key with a
small superscript rank indicator, for genuinely multi-column sorting.

**CSV export.** Exports whatever is currently *visible* (i.e. post-filter,
post-sort), not the full dataset — this matches user expectation ("export
what I'm looking at") more often than exporting everything.

**Unsaved-changes protection.** A `beforeunload` listener (see
`hooks/useUnsavedChangesWarning.js`) triggers the browser's native "leave
site?" prompt whenever any row has an in-progress, uncommitted edit. Once a
row is saved it's no longer "unsaved" for this purpose (it has been "written"
to the in-memory store, the closest equivalent to a persisted save without a
real backend).

**Visual design.** Dense, dark data-grid styling (custom CSS, no UI kit) —
IBM Plex Sans for interface chrome, IBM Plex Mono for numeric cells and
identifiers so figures align on their digits. An amber accent marks
in-progress/unsaved state (left-edge bar + dot in the row gutter, an inline
badge in the toolbar) so "what haven't I saved yet" is answerable at a
glance. Status is color-coded with badges (active/on-leave/contractor).
Keyboard focus is visible throughout, and `prefers-reduced-motion` is
respected (there's minimal motion to begin with).

## Project structure

```
src/
  components/       Presentational + interactive pieces (DataTable, TableRow,
                     EditableCell, TableHeader, FilterBar, Pagination, Toolbar, RowActions)
  context/           TableContext (provider + hooks) and the tableReducer
  hooks/             useUnsavedChangesWarning
  utils/             columns.js (schema), generateData.js, csvExport.js
  styles/            index.css (design tokens + component styles)
```

Adding a column is a one-line change to `src/utils/columns.js` (key, label,
type, editable, width, filterable, and `options` for selects) — no component
changes required.

## Known limitations

- **No backend.** All data is generated client-side and lives only in memory;
  a refresh loses all edits (which is exactly what the "unsaved changes"
  warning is there to prevent).
- **Single active sort state, applied globally** — there's no per-column
  "pin"/freeze or column reordering/resizing UI.
- **Virtualized mode uses a fixed row height** (`react-window`'s
  `FixedSizeList`); it doesn't support variable-height rows (e.g. wrapped
  multi-line text).
- **Numeric filter parser is intentionally simple** — it supports a single
  comparator (`>`, `<`, `>=`, `<=`, or bare equality), not ranges like
  `50000-80000` in one field.
- **Undo is per-row and save-scoped**, not a global multi-step undo/redo
  stack across the whole table; there's also no "undo all"/session history.
- **Horizontal space on narrow screens.** With 8 columns the table's natural
  width exceeds small viewports; it scrolls horizontally rather than
  collapsing columns. A dedicated mobile card layout was out of scope here.
- **No automated test suite** was included given the scope of this exercise;
  `tableReducer.js` is a pure function and is the natural place to start unit
  tests (edit/save/cancel/undo transitions, sort cycling, filter parsing).
