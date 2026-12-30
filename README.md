# Task board

A Trello-style kanban board for Shahzeb's tasks, seeded from the Aleks Discord chat (Dec 29–30, 2026).

**Live board:** https://muhammadshahzeb123.github.io/task-board/

## What is on the board

20 cards across five lists:

- **Backlog (1):** window tiling in NexusKeep
- **To Do (5):** pricing and packaging brainstorm, Plan & License settings split and menu cleanup, paid promotion research beyond TrustMRR, TrustMRR push-traffic deep dive, log work hours in LogWork
- **In Progress (1):** Stripe and license keys for the NexusKeep distribution build
- **Waiting on Aleks (3):** VARI8 PR #2 review and merge, NexusKeep `shahzeb` branch review plus default theme and merge, Ephemeral Chat `/alt/` final sign-off
- **Done (10):** work completed Dec 29–30, including the VARI8 UI redo and settings, Ephemeral Chat, MaltaKing report, NexusKeep Liquid Glass redesign, compression UX, theme research, RustDesk setup and the Mac sleep timeout fix

The seed came from 702 messages in the DM between Dec 29 00:34 and Dec 30 22:08 (Asia/Karachi). No credentials from the chat are stored in this repo or shown on the board.

## Using the board

- Drag cards between lists or reorder them. On touch, use the card's three-dot menu and pick **Move to**.
- Click a card to edit its title, list, project, priority, notes and checklist. Delete sits on the left of the dialog and needs a second click to confirm.
- Use the search field (press `/` to focus it) and project chips to filter cards.
- Changes save automatically in the browser's `localStorage`.
- **Board options** lets you export the board as JSON, import a JSON export, or reset to the extracted seed.
- The sun/moon button switches between light and dark themes; the choice persists.

## Files

- `index.html` — page shell, dialogs, menus
- `styles.css` — light and dark themes, layout, responsive rules
- `app.js` — board rendering, drag and drop, card editor, filters, import/export, localStorage
- `seed.js` — starting card data extracted from the chat

No build step or dependencies; it is plain HTML, CSS and JavaScript served by GitHub Pages.
