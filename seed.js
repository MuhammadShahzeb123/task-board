/* Seed data extracted from the Aleks DM (Dec 29–30, 2026, Asia/Karachi).
   Cards are editable in the UI; this file only supplies the starting board. */
window.BOARD_SEED = {
  meta: {
    title: "Task board",
    subtitle: "From the Aleks chat, Dec 29–30",
    extractedAt: "2026-12-30T22:16:00+05:00",
    sourceMessages: 702
  },
  lists: [
    { id: "backlog", title: "Backlog", hue: 215 },
    { id: "todo", title: "To Do", hue: 232 },
    { id: "inprogress", title: "In Progress", hue: 28 },
    { id: "waiting", title: "Waiting on Aleks", hue: 275 },
    { id: "done", title: "Done", hue: 160 }
  ],
  projects: {
    nexuskeep: { label: "NexusKeep", hue: 172 },
    vari8: { label: "VARI8", hue: 18 },
    ephemeral: { label: "Ephemeral Chat", hue: 255 },
    research: { label: "Research", hue: 42 },
    maltaking: { label: "MaltaKing", hue: 325 },
    ops: { label: "Ops", hue: 205 }
  },
  priorities: {
    urgent: { label: "Urgent", rank: 0 },
    high: { label: "High", rank: 1 },
    medium: { label: "Medium", rank: 2 },
    low: { label: "Low", rank: 3 }
  },
  cards: [
    /* ---------------- Backlog ---------------- */
    {
      id: "window-tiling",
      listId: "backlog",
      order: 0,
      project: "nexuskeep",
      priority: "low",
      title: "Window tiling in NexusKeep",
      notes: "Aleks (Dec 29, 21:37): “mac windows tiling is ass… this app should allow doing this.” He hasn’t tested it yet, so scope is unconfirmed.\n\nTiler files already exist in the repo: app/host/LifeCycleTiler.swift and tools/lc_window_tiler.swift. Check what already works on the Mac before proposing anything.",
      checklist: [
        { text: "Inspect existing tiler files and how they are wired", done: false },
        { text: "Test current window tiling on Aleks’s Mac", done: false },
        { text: "Confirm scope and priority with Aleks", done: false }
      ]
    },

    /* ---------------- To Do ---------------- */
    {
      id: "plan-license-ui",
      listId: "todo",
      order: 0,
      project: "nexuskeep",
      priority: "medium",
      title: "Split Plan & License out of Settings and simplify the menus",
      notes: "Aleks feedback (Dec 29, 20:48–20:49): Plan/License should be separate from Settings. The gear icon and Plan & License currently open the same menu, and “it’s quite intimidating with all the options.” Ask Neon/Carbon about the menu logic and how to streamline it.\n\nBranch `shahzeb` now has tabbed Settings (Plan & License, Appearance, Notifications, Schedule, Thresholds, Updates, Uninstall, Diagnostics, Ignore, About). Decide with Aleks and Neon whether Plan & License should become its own screen and trim the rest.",
      checklist: [
        { text: "Ask Neon/Carbon for menu structure ideas", done: false },
        { text: "Decide whether Plan & License gets its own screen", done: false },
        { text: "Simplify and regroup settings sections", done: false },
        { text: "Review the new menu flow with Aleks", done: false }
      ]
    },
    {
      id: "pricing-packaging",
      listId: "todo",
      order: 1,
      project: "nexuskeep",
      priority: "high",
      title: "NexusKeep pricing and packaging brainstorm",
      notes: "Dec 29, 20:47–21:02: Aleks sent 4 research files (LifeCycle research v2 and v3, SEO naming review, MacKeeper social presence) and suggested dumping the repo plus research into Neon to brainstorm pricing. The idea: core app plus some modules sold as add-ons.\n\nAfter that, give Aleks your opinion on whether the app is ready for testing with users.",
      checklist: [
        { text: "Load repo and research files into Neon", done: false },
        { text: "Draft core price and add-on module pricing", done: false },
        { text: "Sanity-check against Mac cleaner competitors", done: false },
        { text: "Send Aleks the pricing draft and launch-readiness opinion", done: false }
      ]
    },
    {
      id: "promotion-research",
      listId: "todo",
      order: 2,
      project: "research",
      priority: "medium",
      title: "Paid promotion research beyond TrustMRR",
      notes: "Aleks (Dec 30, 20:54): “maybe research where we can promote this (paid), besides TrustMRR… maybe there are macOS specific directories.” You said you’d do it.\n\nFocus on NexusKeep launch channels: macOS-specific directories, indie and SaaS directories, and communities where paid placement is worth it.",
      checklist: [
        { text: "List paid Mac, indie and SaaS directories to consider", done: false },
        { text: "Check pricing, requirements and traffic for each", done: false },
        { text: "Shortlist the best channels beyond TrustMRR", done: false },
        { text: "Share recommendations with Aleks", done: false }
      ]
    },
    {
      id: "trustmrr-push",
      listId: "todo",
      order: 3,
      project: "research",
      priority: "low",
      title: "TrustMRR push-traffic deep dive",
      notes: "Aleks (Dec 29, 21:24): “after that is done… worth checking if there are products on TrustMRR that can work well with push traffic (but they shouldn’t be doing it already, though I doubt it’s popular). Hanzlah did a bit of research, but I would dig deeper.”\n\nStart from trustmrr-launchpad-report.html. Aleks said to do this after NexusKeep is done.",
      checklist: [
        { text: "Review Hanzlah’s trustmrr-launchpad-report.html", done: false },
        { text: "Find TrustMRR products that fit push traffic and aren’t using it yet", done: false },
        { text: "Write a shortlist with reasoning for Aleks", done: false }
      ]
    },
    {
      id: "log-work-time",
      listId: "todo",
      order: 4,
      project: "ops",
      priority: "low",
      title: "Log work hours in LogWork",
      notes: "Aleks sent a screenshot on Dec 29 at 18:19 and said: “why… you should track any work.” Your LogWork time tracker is already open in the browser.\n\nBackfill the Dec 29–30 sessions so the hours are on record.",
      checklist: [
        { text: "Log the Dec 29–30 work sessions in LogWork", done: false }
      ]
    },

    /* ---------------- In Progress ---------------- */
    {
      id: "stripe-keys",
      listId: "inprogress",
      order: 0,
      project: "nexuskeep",
      priority: "urgent",
      title: "Get Stripe and license keys, then build for distribution",
      notes: "Aleks (Dec 30, 22:08): “ask Hermes how to get these Stripe keys and give me those keys so I can build the app and then make it ready to distribute.” You also said you need the Stripe account API key.\n\nBuild command from Aleks:\nNK_LICENSE_API_URL=\"https://<your-backend-domain>\" \\\nNK_LICENSE_PUBLIC_KEY_B64=\"<public-key-from-keygen>\" \\\nbash tools/build_app.sh\n\nKeep the actual keys off this board and send them privately.",
      checklist: [
        { text: "Ask Hermes how to get these Stripe and license keys", done: false },
        { text: "Get NK_LICENSE_API_URL for the backend domain", done: false },
        { text: "Get NK_LICENSE_PUBLIC_KEY_B64 from keygen", done: false },
        { text: "Get the Stripe account API key", done: false },
        { text: "Send the keys to Aleks privately so he can build and prepare distribution", done: false }
      ]
    },

    /* ---------------- Waiting on Aleks ---------------- */
    {
      id: "vari8-pr-review",
      listId: "waiting",
      order: 0,
      project: "vari8",
      priority: "high",
      title: "VARI8 PR #2 is waiting on review and merge",
      notes: "PR #2 (branch `improvement-ui-1` → `Vari8-Beta`) is open and mergeable: 131 files changed, +19,190 / −4,395, 4 commits. Last commit 41147bd on Dec 29 at 17:44.\n\nIncludes the full UI redo, QA fixes, white default theme, Dots dashboard, mobile and tablet polish, and the settings update: 8 accent presets, body fonts, text size, Overview accent sync.\n\nAleks (Dec 30, 11:41) wasn’t sure he had checked the latest update. Ping him to review and merge.",
      checklist: [
        { text: "Ping Aleks to review the latest commit on PR #2", done: false },
        { text: "Address any review comments", done: false },
        { text: "Confirm it is merged into Vari8-Beta", done: false }
      ]
    },
    {
      id: "nexuskeep-branch-review",
      listId: "waiting",
      order: 1,
      project: "nexuskeep",
      priority: "high",
      title: "NexusKeep branch `shahzeb` needs review, theme pick and merge",
      notes: "Changes are pushed to separate branch `shahzeb` (last commit 93d6fcd, Dec 30 at 17:08 PKT; 20 commits ahead of `main`). Aleks asked whether the changes were pushed: yes. He also said not to delete the other branches.\n\nHe approved the look (Dec 30, 20:53: “hmm, it’s looking very good. understated and professional”). Still open on his side: pick the default theme (Light, Dark or Auto; you built all three and said “your call”) and decide what else is needed beyond Stripe.",
      checklist: [
        { text: "Confirm Aleks is reviewing branch `shahzeb`", done: false },
        { text: "Apply his default theme choice", done: false },
        { text: "Get approval to merge into main", done: false }
      ]
    },
    {
      id: "ephemeral-signoff",
      listId: "waiting",
      order: 2,
      project: "ephemeral",
      priority: "low",
      title: "Ephemeral Chat alt layout needs final sign-off",
      notes: "Main version was approved Dec 29 16:48 (“everything else is good, let’s leave it like that”). The simpler `/alt/` layout with grounded animation and an adapted left column was shared again at 20:30; Aleks said “yes, I think” it will work, and mobile and tablet were verified.\n\nConfirm the final pick (main or `/alt/`) and whether any more polish is wanted.",
      checklist: [
        { text: "Confirm which version Aleks wants to ship", done: false },
        { text: "Apply any last polish", done: false }
      ]
    },

    /* ---------------- Done ---------------- */
    {
      id: "vari8-ui-redo",
      listId: "done",
      order: 4,
      project: "vari8",
      priority: "high",
      doneOn: "2026-12-29",
      title: "VARI8: full UI redo from the new repo",
      notes: "Rebuilt the UI on the correct latest repo after the old Hanzlah UI mix-up. PR #2 opened from branch `improvement-ui-1`: QA fixes, white default theme, Dots dashboard, mobile and tablet polish. 4 commits, 131 files changed (+19,190 / −4,395).",
      checklist: [
        { text: "Stop work on the outdated UI and switch to the new repo", done: true },
        { text: "Rebuild UI with QA fixes", done: true },
        { text: "White default theme", done: true },
        { text: "Dots dashboard", done: true },
        { text: "Verify mobile and tablet", done: true },
        { text: "Open PR #2", done: true }
      ]
    },
    {
      id: "vari8-settings",
      listId: "done",
      order: 5,
      project: "vari8",
      priority: "high",
      doneOn: "2026-12-29",
      title: "VARI8: 8 accent presets, body fonts and text size",
      notes: "Commit 41147bd in PR #2: Overview accents now sync when changed in Settings, 8 color presets (4 new), body font picker, and a body text size control within the 15–20% limits Aleks asked for. Also re-checked the Overview color issue he reported.",
      checklist: [
        { text: "Sync Overview accents with Settings", done: true },
        { text: "Add 4 more accent presets (8 total)", done: true },
        { text: "Add body font picker", done: true },
        { text: "Add body text size control", done: true }
      ]
    },
    {
      id: "ephemeral-main",
      listId: "done",
      order: 6,
      project: "ephemeral",
      priority: "medium",
      doneOn: "2026-12-29",
      title: "Ephemeral Chat: main version finished and approved",
      notes: "End-to-end encrypted chat room finished and simplified. Aleks (Dec 29, 16:48): “everything else is good, let’s leave it like that.” Live at https://muhammadshahzeb123.github.io/literate-octo-tribble/",
      checklist: [
        { text: "Finish the simplified UI", done: true },
        { text: "Verify mobile and tablet", done: true },
        { text: "Get Aleks’s approval on the main version", done: true }
      ]
    },
    {
      id: "ephemeral-alt",
      listId: "done",
      order: 7,
      project: "ephemeral",
      priority: "medium",
      doneOn: "2026-12-29",
      title: "Ephemeral Chat: simpler /alt/ version and left-column fix",
      notes: "Built an alternative version with grounded animation instead of 3D after Aleks said the 3D was unnecessary. Reworked it after his feedback on the sparse left column and re-shared the link at 20:30; Aleks: “yes, I think” it will work. Mobile and tablet verified.",
      checklist: [
        { text: "Build simpler /alt/ layout", done: true },
        { text: "Replace 3D with grounded animation", done: true },
        { text: "Adapt left column spacing", done: true },
        { text: "Verify mobile and tablet", done: true }
      ]
    },
    {
      id: "maltaking-report",
      listId: "done",
      order: 8,
      project: "maltaking",
      priority: "medium",
      doneOn: "2026-12-29",
      title: "MaltaKing: audit report delivered",
      notes: "Completed report.html (28 KB) and sent it over after the MaltaKing and Malta web check request. Aleks: “that’s fine” and “that’s ok for this” — no PR needed for this one.",
      checklist: [
        { text: "Audit MaltaKing and check Malta web issues", done: true },
        { text: "Send report.html to Aleks", done: true },
        { text: "Confirm no PR is needed (Aleks: ok for this)", done: true }
      ]
    },
    {
      id: "nk-ui-redesign",
      listId: "done",
      order: 0,
      project: "nexuskeep",
      priority: "high",
      doneOn: "2026-12-30",
      title: "NexusKeep: premium Liquid Glass UI redesign",
      notes: "Multi-pass redesign through cream/skin, light/dark and monochrome versions. Removed AI slop and clutter, simplified the Performance tab, added tabbed Settings, pinned sidebar footer, Light/Dark/Auto themes, a 120fps gliding Liquid Glass lens, sculpted Scan dome, and a 23-screenshot visual fix pass.\n\nAleks (Dec 30, 20:53): “hmm, it’s looking very good. understated and professional.” Pushed to branch `shahzeb`, last commit 93d6fcd.",
      checklist: [
        { text: "Redesign UI with Apple-style Liquid Glass", done: true },
        { text: "Remove clutter from Performance and other tabs", done: true },
        { text: "Build Light, Dark and Auto themes", done: true },
        { text: "Run the visual fix pass from screenshots", done: true },
        { text: "Push to branch shahzeb and get Aleks’s approval", done: true }
      ]
    },
    {
      id: "nk-compression",
      listId: "done",
      order: 1,
      project: "nexuskeep",
      priority: "high",
      doneOn: "2026-12-30",
      title: "NexusKeep: image compression UX fixed",
      notes: "Addressed feedback item 6: four compression levels exposed up front with rough savings (Fast ~16% to Highest ~91% smaller), measured preset examples, manual target removed, and a larger file drop area. Commits af502d6, 3afe3b3 and 68af194 (Dec 29 22:14–22:26, polished Dec 30).",
      checklist: [
        { text: "Remove the manual target input", done: true },
        { text: "Expose 4 compression levels with rough percentages", done: true },
        { text: "Show measured preset examples", done: true },
        { text: "Enlarge the file drop area", done: true }
      ]
    },
    {
      id: "nk-theme-research",
      listId: "done",
      order: 2,
      project: "nexuskeep",
      priority: "medium",
      doneOn: "2026-12-30",
      title: "NexusKeep: Mac light vs dark theme research",
      notes: "Checked the claim that most Mac users run dark mode and manually researched the most popular Mac apps. Shared the research in Gemini docs (Dec 30, 10:38 and 15:36) so Aleks and Marcel had data to decide. Built both light and dark modes; Aleks said the default theme choice is still his call.",
      checklist: [
        { text: "Find stats on Mac light vs dark mode usage", done: true },
        { text: "Share the research with Aleks", done: true },
        { text: "Build both light and dark themes so either can be default", done: true }
      ]
    },
    {
      id: "rustdesk-setup",
      listId: "done",
      order: 9,
      project: "ops",
      priority: "medium",
      doneOn: "2026-12-29",
      title: "RustDesk remote access to the Mac set up",
      notes: "Connected to Aleks’s Mac over RustDesk, fixed screen recording and input permissions, and got the permanent password working so you can test and edit the Mac app remotely. Credentials are kept off this board.",
      checklist: [
        { text: "Connect over RustDesk", done: true },
        { text: "Fix screen recording and input permissions", done: true },
        { text: "Set a permanent password and confirm input works", done: true }
      ]
    },
    {
      id: "sleep-timeout",
      listId: "done",
      order: 3,
      project: "ops",
      priority: "low",
      doneOn: "2026-12-30",
      title: "Mac sleep timeout raised to 2 hours",
      notes: "Reported that the agent went to sleep mid-prompt during a 10-minute run and asked Aleks to raise the timeout. Aleks raised screen-off time to 2 hours on Dec 30.",
      checklist: [
        { text: "Raise the issue with Aleks", done: true },
        { text: "Confirm Mac screen-off is now 2 hours", done: true }
      ]
    }
  ]
};
