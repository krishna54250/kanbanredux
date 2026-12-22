# Kanban Board

A local-first Kanban board for planning work across columns. Cards can be created, edited, filtered, and dragged between columns. The board, undo history in the current session, and display preferences stay in the browser.

This repository is a frontend portfolio project. It shows React component structure, Redux Toolkit state, drag and drop, persisted client state, and an interface that works with the keyboard.

## Main features

- Create, rename, and delete columns.
- Create, edit, and delete cards with a title, label, priority, and due date.
- Drag cards within a column or into another column.
- Search by title and filter by label. Extra spaces around the search text are ignored. Cards that do not match stay in place and are dimmed, so drag order does not change.
- Undo and redo up to 50 board changes. Use the buttons, Ctrl+Z / Ctrl+Y, or Command+Z / Command+Shift+Z.
- Dark mode. The first visit follows the operating system, and the toggle is saved in this browser.
- Persist the board and interface preferences in `localStorage` under `kanban-state`.
- Highlight overdue due dates.
- Empty columns, a board with no columns, a validation message for a missing title, a message if the browser cannot save, and a reload screen if rendering fails.
- Column names are trimmed. A blank name is kept as the previous name instead of saving an empty column.

## Keyboard use

- Use Tab to move through search, filters, undo, redo, theme, column names, and cards.
- Press Enter on a card to edit it. Escape closes the dialog and returns focus to that card.
- Drag with a pointer, or pick up a card with Space and move it with the arrow keys. Space drops the card, and Escape cancels the drag.
- Undo with Ctrl+Z or Command+Z. Redo with Ctrl+Y, Ctrl+Shift+Z, or Command+Shift+Z. These shortcuts do nothing while typing or while the card dialog is open.
- The skip link moves keyboard focus to the board.

## Technology stack

- [React 18](https://react.dev/)
- [Redux Toolkit](https://redux-toolkit.js.org/) and React Redux
- [@hello-pangea/dnd](https://github.com/hello-pangea/dnd) for accessible drag and drop
- [Vite](https://vitejs.dev/) for development and production builds
- Node.js test runner for reducer and storage tests

There is no backend. Nothing in this project requires an API key.

## Screenshots

Add images under `docs/screenshots/` and keep these file names so the table stays accurate.

| View | File to add |
| --- | --- |
| Desktop board, light theme | `docs/screenshots/board-light.png` |
| Desktop board, dark theme | `docs/screenshots/board-dark.png` |
| Card editor | `docs/screenshots/card-form.png` |
| Phone layout | `docs/screenshots/board-mobile.png` |

After those files are committed, embed them like this:

```markdown
![Kanban board in the light theme](docs/screenshots/board-light.png)
```

## Installation

Requires Node.js 20 or newer, as declared in `package.json`.

```bash
git clone https://github.com/krishna54250/kanbanredux.git
cd kanbanredux
npm install
```

## Local development

```bash
npm run dev
```

Vite prints a local URL, usually `http://localhost:5173`. The sample board starts with To do, In progress, and Done. Changes survive a refresh in the same browser.

## Environment variables

No environment variables are required. The app does not read `.env` files and does not ship secrets.

Board data and preferences live only in the browser's `localStorage`. If you add a backend later, put private values in an untracked `.env` file. `.gitignore` already excludes `.env` and `.env.*`.

## Build

```bash
npm test
npm run build
npm run preview
```

`npm test` runs the Node.js tests in `test/`. `npm run build` writes the static site to `dist/`. `npm run preview` serves that build locally. `dist/` is gitignored.

GitHub Actions runs the same test and build commands on pushes and pull requests.

## Project folder structure

```text
kanbanredux/
├── .github/workflows/ci.yml   # Test and production build
├── index.html                 # Document shell and early theme choice
├── package.json
├── vite.config.js
├── test/
│   ├── board.test.js          # Move, undo, and column behavior
│   └── storage.test.js        # Saved-state validation
└── src/
    ├── main.jsx               # React root, store provider, error boundary
    ├── App.jsx                # Header, board, keyboard shortcuts, card dialog
    ├── store.js               # Redux store and localStorage subscription
    ├── constants.js
    ├── index.css
    ├── components/
    │   ├── AddColumn.jsx
    │   ├── Card.jsx
    │   ├── CardForm.jsx
    │   ├── Column.jsx
    │   └── ErrorBoundary.jsx
    ├── features/
    │   ├── boardSlice.js      # Normalized board and undo/redo reducer
    │   └── uiSlice.js         # Search, label filter, and theme
    └── lib/
        ├── dates.js
        ├── storage.js
        └── theme.js
```

## Future improvements

- Add the screenshot files listed above.
- Publish a live demo with GitHub Pages or another static host. For a project site, set Vite `base` to the repository name.
- Cover drag and drop and the card dialog with browser tests.
- Sync the same board across browser tabs.
- Support more than one board.
- Add an optional sync API without removing the local-first path.

## Links

- GitHub repository: https://github.com/krishna54250/kanbanredux
- Live demo: not published yet. A GitHub Pages site would be `https://krishna54250.github.io/kanbanredux/` after `base` is set to `/kanbanredux/` and Pages is enabled.
