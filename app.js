/* Task board — app logic (no dependencies) */
(function () {
  "use strict";

  var STORAGE_KEY = "taskboard-state-v1";
  var UI_KEY = "taskboard-ui-v1";
  var seed = window.BOARD_SEED;

  var PRIORITY_HUE = { urgent: 358, high: 26, medium: 220, low: 215 };

  var ICON = {
    plus: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    checklist: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4" width="6" height="6" rx="1.5"/><path d="m4.9 7 1.1 1.1L8.4 5.7"/><path d="M13 7h7.5M13 17h7.5"/><rect x="3.5" y="14" width="6" height="6" rx="1.5"/></svg>',
    checkCircle: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.7 2.7L16 9.5"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    more: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9.5 7V4.8h5V7M6.5 7l.9 12.2h9.2L17.5 7M10 11v5M14 11v5"/></svg>'
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var els = {
    board: $("#board"),
    search: $("#searchInput"),
    chips: $("#projectChips"),
    count: $("#visibleCount"),
    clearFilters: $("#clearFiltersBtn"),
    themeToggle: $("#themeToggle"),
    boardMenuBtn: $("#boardMenuBtn"),
    boardMenu: $("#boardMenu"),
    addCardBtn: $("#addCardBtn"),
    saveStatus: $("#saveStatus"),
    brandSubtitle: $("#brandSubtitle"),
    menuNote: $("#menuNote"),
    cardDialog: $("#cardDialog"),
    cardForm: $("#cardForm"),
    dialogTitle: $("#cardDialogTitle"),
    dialogClose: $("#cardDialogClose"),
    fieldTitle: $("#fieldTitle"),
    fieldList: $("#fieldList"),
    fieldProject: $("#fieldProject"),
    fieldPriority: $("#fieldPriority"),
    fieldNotes: $("#fieldNotes"),
    titleError: $("#titleError"),
    checklistRows: $("#checklistRows"),
    checklistCount: $("#checklistCount"),
    addStepInput: $("#addStepInput"),
    addStepBtn: $("#addStepBtn"),
    deleteBtn: $("#deleteCardBtn"),
    cancelBtn: $("#cancelCardBtn"),
    saveBtn: $("#saveCardBtn"),
    cardMenu: $("#cardMenu"),
    importFile: $("#importFile"),
    toastWrap: $("#toastWrap")
  };

  var state = { cards: [] };
  var ui = { search: "", project: "all", theme: "light" };

  var draggedId = null;
  var dropLine = null;
  var justDragged = false;

  var editingId = null;
  var modalSteps = [];
  var deleteArmed = false;
  var deleteTimer = null;

  var menuTrigger = null;
  var menuCardId = null;
  var boardMenuOpen = false;
  var resetArmed = false;
  var resetTimer = null;

  var undoSnapshot = null;
  var toastTimer = null;

  /* ---------------- small helpers ---------------- */

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function uid(prefix) {
    var id;
    if (window.crypto && typeof window.crypto.randomUUID === "function") id = window.crypto.randomUUID();
    else id = "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);
    return prefix + "-" + id;
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function pad2(n) { return n < 10 ? "0" + n : String(n); }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function formatShortDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    if (!m) return "";
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    var opts = { month: "short", day: "numeric" };
    if (d.getFullYear() !== new Date().getFullYear()) opts.year = "numeric";
    return d.toLocaleDateString("en-US", opts);
  }

  function cardWord(n) { return n === 1 ? "card" : "cards"; }

  function listById(id) {
    for (var i = 0; i < seed.lists.length; i++) if (seed.lists[i].id === id) return seed.lists[i];
    return null;
  }

  function getCard(id) {
    for (var i = 0; i < state.cards.length; i++) if (state.cards[i].id === id) return state.cards[i];
    return null;
  }

  function filtersActive() {
    return ui.search.trim() !== "" || ui.project !== "all";
  }

  /* ---------------- data ---------------- */

  function sanitizeCards(rawCards) {
    var seen = {};
    var validLists = {};
    var validProjects = {};
    var validPriorities = {};
    seed.lists.forEach(function (l) { validLists[l.id] = true; });
    Object.keys(seed.projects).forEach(function (k) { validProjects[k] = true; });
    Object.keys(seed.priorities).forEach(function (k) { validPriorities[k] = true; });
    var out = [];
    (Array.isArray(rawCards) ? rawCards : []).forEach(function (raw, index) {
      if (!raw || typeof raw !== "object") return;
      var id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : uid("card");
      if (seen[id]) id = uid("card");
      seen[id] = true;
      var title = typeof raw.title === "string" && raw.title.trim() ? raw.title.trim().slice(0, 200) : "Untitled card";
      var checklist = [];
      if (Array.isArray(raw.checklist)) {
        raw.checklist.forEach(function (step) {
          if (step && typeof step.text === "string" && step.text.trim()) {
            checklist.push({ text: step.text.trim().slice(0, 300), done: !!step.done });
          }
        });
      }
      out.push({
        id: id,
        listId: validLists[raw.listId] ? raw.listId : "todo",
        order: typeof raw.order === "number" && isFinite(raw.order) ? raw.order : index,
        project: validProjects[raw.project] ? raw.project : "ops",
        priority: validPriorities[raw.priority] ? raw.priority : null,
        title: title,
        notes: typeof raw.notes === "string" ? raw.notes : "",
        checklist: checklist,
        doneOn: typeof raw.doneOn === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.doneOn) ? raw.doneOn : null
      });
    });
    seed.lists.forEach(function (l) {
      out.filter(function (c) { return c.listId === l.id; })
        .sort(function (a, b) { return a.order - b.order; })
        .forEach(function (c, i) { c.order = i; });
    });
    return out;
  }

  function loadCards() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.cards) && parsed.cards.length) {
          return sanitizeCards(parsed.cards);
        }
      }
    } catch (e) {}
    return sanitizeCards(clone(seed.cards));
  }

  function loadUI() {
    ui.theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    try {
      var raw = localStorage.getItem(UI_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed.search === "string") ui.search = parsed.search;
      if (parsed && typeof parsed.project === "string" && (parsed.project === "all" || seed.projects[parsed.project])) ui.project = parsed.project;
    } catch (e) {}
  }

  function saveUI() {
    try { localStorage.setItem(UI_KEY, JSON.stringify({ search: ui.search, project: ui.project, theme: ui.theme })); } catch (e) {}
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, cards: state.cards }));
      var now = new Date();
      els.saveStatus.textContent = "Saved " + now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      els.saveStatus.title = "Changes are stored in this browser only";
    } catch (e) {
      els.saveStatus.textContent = "Could not save locally";
    }
  }

  function normalizeOrders(listId) {
    state.cards.filter(function (c) { return c.listId === listId; })
      .sort(function (a, b) { return a.order - b.order; })
      .forEach(function (c, i) { c.order = i; });
  }

  function nextOrder(listId) {
    var max = -1;
    state.cards.forEach(function (c) { if (c.listId === listId && c.order > max) max = c.order; });
    return max + 1;
  }

  function pushUndo() {
    try { undoSnapshot = JSON.stringify(state.cards); } catch (e) { undoSnapshot = null; }
  }

  function undoLast() {
    if (!undoSnapshot) return;
    try {
      state.cards = sanitizeCards(JSON.parse(undoSnapshot));
      undoSnapshot = null;
      renderBoard();
      saveState();
      showToast("Restored the previous board");
    } catch (e) {}
  }

  /* ---------------- toast ---------------- */

  function showToast(message, opts) {
    opts = opts || {};
    if (toastTimer) clearTimeout(toastTimer);
    els.toastWrap.innerHTML = "";
    var toast = document.createElement("div");
    toast.className = "toast";
    var span = document.createElement("span");
    span.textContent = message;
    toast.appendChild(span);
    if (opts.actionLabel && typeof opts.onAction === "function") {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = opts.actionLabel;
      btn.addEventListener("click", function () {
        els.toastWrap.innerHTML = "";
        if (toastTimer) clearTimeout(toastTimer);
        opts.onAction();
      });
      toast.appendChild(btn);
    }
    els.toastWrap.appendChild(toast);
    toastTimer = setTimeout(function () {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, opts.duration || 7000);
  }

  /* ---------------- rendering: filters ---------------- */

  function renderChips() {
    var html = '<button type="button" class="chip" data-project="all" aria-pressed="false">All</button>';
    Object.keys(seed.projects).forEach(function (key) {
      var p = seed.projects[key];
      html += '<button type="button" class="chip" data-project="' + esc(key) + '" aria-pressed="false">' +
        '<span class="chip-dot" style="--h:' + p.hue + '"></span>' + esc(p.label) + '</button>';
    });
    els.chips.innerHTML = html;
  }

  function renderFilterState() {
    $$(".chip", els.chips).forEach(function (chip) {
      chip.setAttribute("aria-pressed", chip.dataset.project === ui.project ? "true" : "false");
    });
    els.clearFilters.hidden = !filtersActive();
  }

  /* ---------------- rendering: board ---------------- */

  function matchesFilters(c) {
    if (ui.project !== "all" && c.project !== ui.project) return false;
    var q = ui.search.trim().toLowerCase();
    if (!q) return true;
    var proj = seed.projects[c.project] ? seed.projects[c.project].label : c.project;
    var pri = c.priority && seed.priorities[c.priority] ? seed.priorities[c.priority].label : "";
    var hay = [c.title, c.notes || "", proj, pri].concat((c.checklist || []).map(function (s) { return s.text; })).join("\n").toLowerCase();
    return q.split(/\s+/).every(function (term) { return hay.indexOf(term) !== -1; });
  }

  function cardHtml(c) {
    var project = seed.projects[c.project] || { label: c.project, hue: 215 };
    var tags = '<span class="tag tag-project" style="--h:' + project.hue + '"><span class="tag-dot"></span>' + esc(project.label) + "</span>";
    if (c.listId !== "done" && c.priority && c.priority !== "low") {
      var pr = seed.priorities[c.priority];
      if (pr) {
        if (c.priority === "medium") {
          tags += '<span class="tag tag-priority is-medium">' + esc(pr.label) + "</span>";
        } else {
          tags += '<span class="tag tag-priority" style="--h:' + (PRIORITY_HUE[c.priority] || 26) + '"><span class="tag-dot"></span>' + esc(pr.label) + "</span>";
        }
      }
    }

    var steps = c.checklist || [];
    var doneSteps = 0;
    steps.forEach(function (s) { if (s.done) doneSteps++; });

    var footLeft = "";
    if (steps.length) {
      footLeft = '<span class="card-progress' + (doneSteps === steps.length ? " is-complete" : "") + '" title="' + doneSteps + " of " + steps.length + ' steps done">' + ICON.checklist + doneSteps + "/" + steps.length + "</span>";
    }

    var footRight = "";
    if (c.listId === "done" && c.doneOn) {
      footRight += '<span class="card-done" title="Completed ' + esc(formatShortDate(c.doneOn)) + '">' + ICON.checkCircle + "Done " + esc(formatShortDate(c.doneOn)) + "</span>";
    }
    footRight += '<button type="button" class="card-menu-btn" data-menu="' + esc(c.id) + '" aria-haspopup="menu" aria-expanded="false" aria-label="Card actions for ' + esc(c.title) + '" title="Card actions">' + ICON.more + "</button>";

    var notes = c.notes ? '<p class="card-notes">' + esc(c.notes) + "</p>" : "";

    return '<article class="card' + (c.listId === "done" ? " is-done" : "") + '" draggable="true" data-id="' + esc(c.id) + '" data-list="' + esc(c.listId) + '">' +
      '<div class="card-tags">' + tags + "</div>" +
      '<h3 class="card-title"><button type="button" class="card-open" data-edit="' + esc(c.id) + '">' + esc(c.title) + "</button></h3>" +
      notes +
      '<div class="card-foot">' + footLeft + '<div class="card-foot-right">' + footRight + "</div></div>" +
      "</article>";
  }

  function emptyHtml(listId, filtered) {
    if (filtered) {
      return '<div class="empty"><p>No cards match these filters.</p><button type="button" class="link-btn" data-clear-filters>Clear filters</button></div>';
    }
    return '<div class="empty"><p>No cards in this list yet.</p><button type="button" class="link-btn" data-add-to="' + esc(listId) + '">Add a card</button></div>';
  }

  function listHtml(list) {
    var all = state.cards.filter(function (c) { return c.listId === list.id; });
    var shown = all.filter(matchesFilters).sort(function (a, b) { return a.order - b.order; });
    var filtered = filtersActive();
    var countTitle = filtered ? shown.length + " of " + all.length + " " + cardWord(all.length) : all.length + " " + cardWord(all.length);
    var body = shown.length ? shown.map(cardHtml).join("") : emptyHtml(list.id, filtered);
    return '<section class="list" data-list="' + list.id + '" aria-labelledby="list-title-' + list.id + '">' +
      '<header class="list-head">' +
        '<div class="list-heading">' +
          '<span class="list-dot" style="--h:' + list.hue + '"></span>' +
          '<h2 class="list-title" id="list-title-' + list.id + '">' + esc(list.title) + "</h2>" +
          '<span class="list-count" title="' + esc(countTitle) + '">' + shown.length + "</span>" +
        "</div>" +
        '<button type="button" class="icon-btn list-add" data-add-to="' + list.id + '" aria-label="Add card to ' + esc(list.title) + '" title="Add card">' + ICON.plus + "</button>" +
      "</header>" +
      '<div class="cards" data-list="' + list.id + '">' + body + "</div>" +
      '<footer class="list-foot"><button type="button" class="add-inline" data-add-to="' + list.id + '">' + ICON.plus + "<span>Add a card</span></button></footer>" +
      "</section>";
  }

  function renderBoard() {
    var scrolls = {};
    $$(".cards", els.board).forEach(function (el) { scrolls[el.dataset.list] = el.scrollTop; });

    els.board.innerHTML = seed.lists.map(listHtml).join("");

    $$(".cards", els.board).forEach(function (el) {
      if (scrolls[el.dataset.list]) el.scrollTop = scrolls[el.dataset.list];
    });

    var matching = state.cards.filter(matchesFilters).length;
    var total = state.cards.length;
    els.count.textContent = filtersActive()
      ? matching + " of " + total + " " + cardWord(total)
      : total + " " + cardWord(total);

    renderFilterState();
  }

  function renderAll() {
    renderChips();
    els.search.value = ui.search;
    renderBoard();
    updateMenuNote();
  }

  function updateMenuNote() {
    els.menuNote.textContent = seed.cards.length + " seeded cards from " + seed.meta.sourceMessages +
      " chat messages (Dec 29–30). Edits save in this browser, so export a copy to move them.";
  }

  /* ---------------- move / duplicate / delete ---------------- */

  function moveCard(cardId, toListId, beforeCardId) {
    var card = getCard(cardId);
    if (!card || !listById(toListId)) return;
    var fromListId = card.listId;
    var changedList = fromListId !== toListId;

    var target = state.cards
      .filter(function (c) { return c.listId === toListId && c.id !== cardId; })
      .sort(function (a, b) { return a.order - b.order; });

    var insertAt = target.length;
    if (beforeCardId) {
      var idx = -1;
      for (var i = 0; i < target.length; i++) if (target[i].id === beforeCardId) { idx = i; break; }
      if (idx !== -1) insertAt = idx;
    }
    target.splice(insertAt, 0, card);
    card.listId = toListId;
    target.forEach(function (c, i) { c.order = i; });

    if (changedList) {
      if (toListId === "done") card.doneOn = todayISO();
      else card.doneOn = null;
      normalizeOrders(fromListId);
    } else {
      normalizeOrders(toListId);
    }

    renderBoard();
    saveState();
  }

  function duplicateCard(cardId) {
    var original = getCard(cardId);
    if (!original) return;
    var copy = clone(original);
    copy.id = uid("card");
    copy.order = original.order + 0.5;
    state.cards.push(copy);
    normalizeOrders(original.listId);
    renderBoard();
    saveState();
    showToast("Card duplicated");
  }

  function deleteCard(cardId, fromDialog) {
    var card = getCard(cardId);
    if (!card) return;
    pushUndo();
    state.cards = state.cards.filter(function (c) { return c.id !== cardId; });
    normalizeOrders(card.listId);
    if (fromDialog && els.cardDialog.open) els.cardDialog.close();
    renderBoard();
    saveState();
    showToast("Card deleted", { actionLabel: "Undo", onAction: undoLast });
  }

  /* ---------------- drag and drop ---------------- */

  function cleanupDrag() {
    if (dropLine && dropLine.parentNode) dropLine.parentNode.removeChild(dropLine);
    dropLine = null;
    $$(".card.dragging", els.board).forEach(function (el) { el.classList.remove("dragging"); });
    draggedId = null;
  }

  function findCardAt(cardsEl, clientY) {
    var cards = $$(".card:not(.dragging)", cardsEl);
    for (var i = 0; i < cards.length; i++) {
      var rect = cards[i].getBoundingClientRect();
      if (clientY < rect.top + rect.height / 2) return cards[i];
    }
    return null;
  }

  function onDragStart(e) {
    var cardEl = e.target.closest ? e.target.closest(".card") : null;
    if (!cardEl) return;
    draggedId = cardEl.dataset.id;
    closeAllMenus(false);
    try {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", draggedId);
    } catch (err) {}
    setTimeout(function () { cardEl.classList.add("dragging"); }, 0);
  }

  function onDragOver(e) {
    if (!draggedId) return;
    var listEl = e.target.closest ? e.target.closest(".list") : null;
    if (!listEl) return;
    e.preventDefault();
    try { e.dataTransfer.dropEffect = "move"; } catch (err) {}
    var cardsEl = $(".cards", listEl);
    if (!cardsEl) return;
    if (!dropLine) {
      dropLine = document.createElement("div");
      dropLine.className = "drop-line";
      dropLine.setAttribute("aria-hidden", "true");
    }
    var before = findCardAt(cardsEl, e.clientY);
    if (before) {
      if (dropLine.parentNode !== cardsEl || dropLine.nextElementSibling !== before) {
        cardsEl.insertBefore(dropLine, before);
      }
    } else {
      if (dropLine.parentNode !== cardsEl || dropLine.nextElementSibling) {
        cardsEl.appendChild(dropLine);
      }
    }
  }

  function onDrop(e) {
    if (!draggedId) return;
    e.preventDefault();
    var cardId = draggedId;
    var listId = null;
    var beforeId = null;
    if (dropLine && dropLine.parentNode) {
      var cardsEl = dropLine.closest(".cards");
      listId = cardsEl.dataset.list;
      var siblings = $$(".card", cardsEl).filter(function (el) { return !el.classList.contains("dragging"); });
      for (var i = 0; i < siblings.length; i++) {
        if (dropLine.compareDocumentPosition(siblings[i]) & Node.DOCUMENT_POSITION_FOLLOWING) {
          beforeId = siblings[i].dataset.id;
          break;
        }
      }
    }
    cleanupDrag();
    justDragged = true;
    setTimeout(function () { justDragged = false; }, 120);
    if (listId) moveCard(cardId, listId, beforeId);
  }

  function onDragEnd() {
    var hadDrag = !!draggedId;
    cleanupDrag();
    if (hadDrag) {
      justDragged = true;
      setTimeout(function () { justDragged = false; }, 120);
    }
  }

  /* ---------------- menus ---------------- */

  function placeMenu(menu, trigger, alignRight) {
    menu.hidden = false;
    menu.style.left = "0px";
    menu.style.top = "0px";
    var rect = menu.getBoundingClientRect();
    var t = trigger.getBoundingClientRect();
    var left = alignRight ? t.right - rect.width : t.left;
    left = Math.max(8, Math.min(left, window.innerWidth - rect.width - 8));
    var top = t.bottom + 6;
    if (top + rect.height > window.innerHeight - 8) top = Math.max(8, t.top - rect.height - 6);
    menu.style.left = Math.round(left) + "px";
    menu.style.top = Math.round(top) + "px";
  }

  function focusFirstMenuItem(menu) {
    var first = $(".menu-item", menu);
    if (first) first.focus({ preventScroll: true });
  }

  function openCardMenu(trigger, cardId) {
    closeBoardMenu(false);
    var card = getCard(cardId);
    if (!card) return;
    if (menuTrigger && menuTrigger !== trigger) menuTrigger.setAttribute("aria-expanded", "false");
    menuTrigger = trigger;
    menuCardId = cardId;
    var html = '<button type="button" class="menu-item" role="menuitem" data-card-action="edit">Edit card</button>' +
      '<div class="menu-sep" role="separator"></div>' +
      '<div class="menu-label" id="cardMenuMoveLabel">Move to</div>';
    seed.lists.forEach(function (l) {
      var current = l.id === card.listId;
      html += '<button type="button" class="menu-item" role="menuitemradio" aria-checked="' + (current ? "true" : "false") + '" data-move="' + l.id + '">' +
        '<span class="dot" style="--h:' + l.hue + '"></span>' + esc(l.title) +
        (current ? '<span class="check">' + ICON.check + "</span>" : "") + "</button>";
    });
    html += '<div class="menu-sep" role="separator"></div>' +
      '<button type="button" class="menu-item" role="menuitem" data-card-action="duplicate">Duplicate card</button>' +
      '<button type="button" class="menu-item menu-item-danger" role="menuitem" data-card-action="delete">Delete card</button>';
    els.cardMenu.innerHTML = html;
    placeMenu(els.cardMenu, trigger, true);
    trigger.setAttribute("aria-expanded", "true");
    focusFirstMenuItem(els.cardMenu);
  }

  function closeCardMenu(returnFocus) {
    if (els.cardMenu.hidden) return;
    els.cardMenu.hidden = true;
    els.cardMenu.innerHTML = "";
    menuCardId = null;
    if (menuTrigger) {
      menuTrigger.setAttribute("aria-expanded", "false");
      if (returnFocus) menuTrigger.focus({ preventScroll: true });
      menuTrigger = null;
    }
  }

  function openBoardMenu() {
    closeCardMenu(false);
    resetArmed = false;
    var resetBtn = $('[data-board-action="reset"]', els.boardMenu);
    if (resetBtn) resetBtn.textContent = "Reset to extracted tasks";
    boardMenuOpen = true;
    placeMenu(els.boardMenu, els.boardMenuBtn, true);
    els.boardMenuBtn.setAttribute("aria-expanded", "true");
    focusFirstMenuItem(els.boardMenu);
  }

  function closeBoardMenu(returnFocus) {
    if (!boardMenuOpen) return;
    boardMenuOpen = false;
    els.boardMenu.hidden = true;
    els.boardMenuBtn.setAttribute("aria-expanded", "false");
    if (resetTimer) { clearTimeout(resetTimer); resetTimer = null; }
    resetArmed = false;
    var resetBtn = $('[data-board-action="reset"]', els.boardMenu);
    if (resetBtn) resetBtn.textContent = "Reset to extracted tasks";
    if (returnFocus) els.boardMenuBtn.focus({ preventScroll: true });
  }

  function closeAllMenus(returnFocus) {
    closeCardMenu(returnFocus);
    closeBoardMenu(returnFocus);
  }

  /* ---------------- board options ---------------- */

  function exportBoard() {
    var payload = {
      app: "task-board",
      version: 1,
      exportedAt: new Date().toISOString(),
      lists: seed.lists,
      projects: seed.projects,
      priorities: seed.priorities,
      cards: state.cards
    };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "task-board-" + todayISO() + ".json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
    showToast("Board exported as JSON");
  }

  function resetBoard() {
    pushUndo();
    state.cards = sanitizeCards(clone(seed.cards));
    renderBoard();
    saveState();
    showToast("Board reset to the extracted tasks", { actionLabel: "Undo", onAction: undoLast });
  }

  function importBoardFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result));
        var rawCards = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.cards) ? parsed.cards : null);
        if (!rawCards) throw new Error("missing cards");
        var imported = sanitizeCards(rawCards);
        if (!imported.length) throw new Error("no valid cards");
        pushUndo();
        state.cards = imported;
        renderBoard();
        saveState();
        showToast("Imported " + imported.length + " " + cardWord(imported.length), { actionLabel: "Undo", onAction: undoLast });
      } catch (err) {
        showToast("That file is not a task board export");
      }
    };
    reader.onerror = function () { showToast("Could not read that file"); };
    reader.readAsText(file);
  }

  /* ---------------- card dialog ---------------- */

  function populateSelects() {
    els.fieldList.innerHTML = seed.lists.map(function (l) {
      return '<option value="' + esc(l.id) + '">' + esc(l.title) + "</option>";
    }).join("");
    els.fieldProject.innerHTML = Object.keys(seed.projects).map(function (key) {
      return '<option value="' + esc(key) + '">' + esc(seed.projects[key].label) + "</option>";
    }).join("");
    var prioHtml = '<option value="">No priority</option>';
    Object.keys(seed.priorities).forEach(function (key) {
      prioHtml += '<option value="' + esc(key) + '">' + esc(seed.priorities[key].label) + "</option>";
    });
    els.fieldPriority.innerHTML = prioHtml;
  }

  function resetDeleteButton() {
    deleteArmed = false;
    if (deleteTimer) { clearTimeout(deleteTimer); deleteTimer = null; }
    els.deleteBtn.textContent = "Delete card";
    els.deleteBtn.classList.add("btn-danger-ghost");
    els.deleteBtn.classList.remove("btn-danger");
  }

  function clearTitleError() {
    els.titleError.hidden = true;
    els.fieldTitle.removeAttribute("aria-invalid");
  }

  function renderSteps() {
    var html = "";
    modalSteps.forEach(function (step, index) {
      html += '<div class="step-row' + (step.done ? " is-done" : "") + '" data-index="' + index + '">' +
        '<input type="checkbox" aria-label="Mark step ' + (index + 1) + ' done"' + (step.done ? " checked" : "") + ">" +
        '<input type="text" class="step-text" value="' + esc(step.text) + '" maxlength="200" aria-label="Step ' + (index + 1) + '">' +
        '<button type="button" class="icon-btn step-remove" aria-label="Remove step ' + (index + 1) + '" title="Remove step">' + ICON.trash + "</button>" +
        "</div>";
    });
    els.checklistRows.innerHTML = html;
    updateChecklistCount();
  }

  function updateChecklistCount() {
    var done = 0;
    modalSteps.forEach(function (s) { if (s.done) done++; });
    els.checklistCount.textContent = modalSteps.length ? done + " of " + modalSteps.length + " done" : "No steps yet";
  }

  function openNewCard(listId) {
    editingId = null;
    modalSteps = [];
    resetDeleteButton();
    clearTitleError();
    els.dialogTitle.textContent = "Add card";
    els.saveBtn.textContent = "Add card";
    els.deleteBtn.hidden = true;
    els.fieldTitle.value = "";
    els.fieldNotes.value = "";
    els.fieldList.value = listById(listId) ? listId : "todo";
    els.fieldProject.value = ui.project !== "all" && seed.projects[ui.project] ? ui.project : "nexuskeep";
    els.fieldPriority.value = "medium";
    els.addStepInput.value = "";
    renderSteps();
    if (typeof els.cardDialog.showModal === "function") els.cardDialog.showModal();
    else els.cardDialog.setAttribute("open", "");
    els.fieldTitle.focus();
  }

  function openCardEditor(cardId) {
    var card = getCard(cardId);
    if (!card) return;
    editingId = cardId;
    modalSteps = clone(card.checklist || []);
    resetDeleteButton();
    clearTitleError();
    els.dialogTitle.textContent = "Edit card";
    els.saveBtn.textContent = "Save changes";
    els.deleteBtn.hidden = false;
    els.fieldTitle.value = card.title;
    els.fieldNotes.value = card.notes || "";
    els.fieldList.value = card.listId;
    els.fieldProject.value = seed.projects[card.project] ? card.project : "ops";
    els.fieldPriority.value = card.priority || "";
    els.addStepInput.value = "";
    renderSteps();
    if (typeof els.cardDialog.showModal === "function") els.cardDialog.showModal();
    else els.cardDialog.setAttribute("open", "");
    els.fieldTitle.focus();
    els.fieldTitle.setSelectionRange(els.fieldTitle.value.length, els.fieldTitle.value.length);
  }

  function addStepFromInput() {
    var text = els.addStepInput.value.trim();
    if (!text) { els.addStepInput.focus(); return; }
    modalSteps.push({ text: text, done: false });
    els.addStepInput.value = "";
    renderSteps();
    els.addStepInput.focus();
  }

  function saveCardFromForm() {
    var title = els.fieldTitle.value.trim();
    if (!title) {
      els.titleError.hidden = false;
      els.fieldTitle.setAttribute("aria-invalid", "true");
      els.fieldTitle.focus();
      return;
    }
    var listId = listById(els.fieldList.value) ? els.fieldList.value : "todo";
    var project = seed.projects[els.fieldProject.value] ? els.fieldProject.value : "ops";
    var priority = seed.priorities[els.fieldPriority.value] ? els.fieldPriority.value : null;
    var notes = els.fieldNotes.value;
    var checklist = [];
    modalSteps.forEach(function (s) {
      var text = (s.text || "").trim();
      if (text) checklist.push({ text: text.slice(0, 300), done: !!s.done });
    });

    if (editingId) {
      var card = getCard(editingId);
      if (!card) { els.cardDialog.close(); return; }
      var oldList = card.listId;
      card.title = title.slice(0, 200);
      card.project = project;
      card.priority = priority;
      card.notes = notes;
      card.checklist = checklist;
      if (oldList !== listId) {
        card.listId = listId;
        card.order = nextOrder(listId);
        card.doneOn = listId === "done" ? todayISO() : null;
        normalizeOrders(oldList);
      }
      renderBoard();
      saveState();
    } else {
      var created = {
        id: uid("card"),
        listId: listId,
        order: nextOrder(listId),
        project: project,
        priority: priority,
        title: title.slice(0, 200),
        notes: notes,
        checklist: checklist,
        doneOn: listId === "done" ? todayISO() : null
      };
      state.cards.push(created);
      normalizeOrders(listId);
      renderBoard();
      saveState();
      showToast("Card added to " + listById(listId).title);
    }
    els.cardDialog.close();
  }

  /* ---------------- theme ---------------- */

  function applyTheme(theme) {
    ui.theme = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = ui.theme;
    var next = ui.theme === "dark" ? "light" : "dark";
    var label = "Switch to " + next + " theme";
    els.themeToggle.setAttribute("aria-label", label);
    els.themeToggle.title = label;
  }

  /* ---------------- events ---------------- */

  function bindEvents() {
    // Theme
    els.themeToggle.addEventListener("click", function () {
      applyTheme(ui.theme === "dark" ? "light" : "dark");
      saveUI();
    });

    // Filters
    els.chips.addEventListener("click", function (e) {
      var chip = e.target.closest(".chip");
      if (!chip) return;
      ui.project = chip.dataset.project;
      saveUI();
      renderBoard();
    });

    els.search.addEventListener("input", function () {
      ui.search = els.search.value;
      saveUI();
      renderBoard();
    });

    els.clearFilters.addEventListener("click", function () {
      ui.search = "";
      ui.project = "all";
      els.search.value = "";
      saveUI();
      renderBoard();
    });

    // Add card (top button)
    els.addCardBtn.addEventListener("click", function () { openNewCard("todo"); });

    // Board delegation
    els.board.addEventListener("click", function (e) {
      if (justDragged) return;
      var clearBtn = e.target.closest("[data-clear-filters]");
      if (clearBtn) {
        ui.search = "";
        ui.project = "all";
        els.search.value = "";
        saveUI();
        renderBoard();
        return;
      }
      var addBtn = e.target.closest("[data-add-to]");
      if (addBtn) {
        openNewCard(addBtn.dataset.addTo);
        return;
      }
      var menuBtn = e.target.closest(".card-menu-btn");
      if (menuBtn) {
        e.stopPropagation();
        if (!els.cardMenu.hidden && menuCardId === menuBtn.dataset.menu) closeCardMenu(false);
        else openCardMenu(menuBtn, menuBtn.dataset.menu);
        return;
      }
      var card = e.target.closest(".card");
      if (card) openCardEditor(card.dataset.id);
    });

    // Drag and drop
    els.board.addEventListener("dragstart", onDragStart);
    els.board.addEventListener("dragover", onDragOver);
    els.board.addEventListener("drop", onDrop);
    els.board.addEventListener("dragend", onDragEnd);

    // Card menu actions
    els.cardMenu.addEventListener("click", function (e) {
      var btn = e.target.closest("button");
      if (!btn) return;
      var id = menuCardId;
      if (!id) return;
      if (btn.dataset.move) {
        var targetList = btn.dataset.move;
        closeCardMenu(false);
        moveCard(id, targetList, null);
        return;
      }
      var action = btn.dataset.cardAction;
      closeCardMenu(false);
      if (action === "edit") openCardEditor(id);
      else if (action === "duplicate") duplicateCard(id);
      else if (action === "delete") deleteCard(id, false);
    });

    // Board options menu
    els.boardMenuBtn.addEventListener("click", function () {
      if (boardMenuOpen) closeBoardMenu(false);
      else openBoardMenu();
    });

    els.boardMenu.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-board-action]");
      if (!btn) return;
      var action = btn.dataset.boardAction;
      if (action === "export") {
        closeBoardMenu(false);
        exportBoard();
      } else if (action === "import") {
        closeBoardMenu(false);
        els.importFile.value = "";
        els.importFile.click();
      } else if (action === "reset") {
        if (!resetArmed) {
          resetArmed = true;
          btn.textContent = "Click again to reset board";
          if (resetTimer) clearTimeout(resetTimer);
          resetTimer = setTimeout(function () {
            resetArmed = false;
            btn.textContent = "Reset to extracted tasks";
            resetTimer = null;
          }, 4000);
        } else {
          closeBoardMenu(false);
          resetBoard();
        }
      }
    });

    els.importFile.addEventListener("change", function () {
      var file = els.importFile.files && els.importFile.files[0];
      if (file) importBoardFile(file);
      els.importFile.value = "";
    });

    // Outside clicks
    document.addEventListener("pointerdown", function (e) {
      if (!els.cardMenu.hidden && !els.cardMenu.contains(e.target) && !(e.target.closest && e.target.closest(".card-menu-btn"))) {
        closeCardMenu(false);
      }
      if (boardMenuOpen && !els.boardMenu.contains(e.target) && !els.boardMenuBtn.contains(e.target)) {
        closeBoardMenu(false);
      }
    });

    // Keyboard
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (!els.cardMenu.hidden) { e.preventDefault(); closeCardMenu(true); return; }
        if (boardMenuOpen) { e.preventDefault(); closeBoardMenu(true); return; }
      }
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        var t = e.target;
        var tag = t && t.tagName ? t.tagName.toLowerCase() : "";
        if (tag === "input" || tag === "textarea" || tag === "select" || (t && t.isContentEditable)) return;
        if (els.cardDialog.open) return;
        e.preventDefault();
        els.search.focus();
        els.search.select();
      }
      // Arrow navigation inside open menus
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        var activeMenu = !els.cardMenu.hidden ? els.cardMenu : (boardMenuOpen ? els.boardMenu : null);
        if (!activeMenu) return;
        var items = $$(".menu-item", activeMenu);
        if (!items.length) return;
        var current = items.indexOf(document.activeElement);
        e.preventDefault();
        var next = e.key === "ArrowDown" ? (current + 1) % items.length : (current - 1 + items.length) % items.length;
        items[next].focus();
      }
    });

    window.addEventListener("resize", function () { closeAllMenus(false); });
    els.board.addEventListener("scroll", function () { closeAllMenus(false); }, true);

    // Dialog events
    els.cardForm.addEventListener("submit", function (e) {
      e.preventDefault();
      saveCardFromForm();
    });

    els.dialogClose.addEventListener("click", function () { els.cardDialog.close(); });
    els.cancelBtn.addEventListener("click", function () { els.cardDialog.close(); });

    els.cardDialog.addEventListener("close", function () {
      resetDeleteButton();
      editingId = null;
      modalSteps = [];
      clearTitleError();
    });

    els.fieldTitle.addEventListener("input", function () {
      if (els.fieldTitle.value.trim()) clearTitleError();
    });

    els.checklistRows.addEventListener("change", function (e) {
      if (!e.target.matches('input[type="checkbox"]')) return;
      var row = e.target.closest(".step-row");
      if (!row) return;
      var idx = Number(row.dataset.index);
      if (!modalSteps[idx]) return;
      modalSteps[idx].done = e.target.checked;
      row.classList.toggle("is-done", e.target.checked);
      updateChecklistCount();
    });

    els.checklistRows.addEventListener("input", function (e) {
      if (!e.target.matches(".step-text")) return;
      var row = e.target.closest(".step-row");
      if (!row) return;
      var idx = Number(row.dataset.index);
      if (modalSteps[idx]) modalSteps[idx].text = e.target.value;
    });

    els.checklistRows.addEventListener("click", function (e) {
      var removeBtn = e.target.closest(".step-remove");
      if (!removeBtn) return;
      var row = removeBtn.closest(".step-row");
      if (!row) return;
      var idx = Number(row.dataset.index);
      modalSteps.splice(idx, 1);
      renderSteps();
    });

    els.addStepBtn.addEventListener("click", addStepFromInput);
    els.addStepInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        addStepFromInput();
      }
    });

    // Delete (two-step, far from Save)
    els.deleteBtn.addEventListener("click", function () {
      if (!editingId) return;
      if (!deleteArmed) {
        deleteArmed = true;
        els.deleteBtn.textContent = "Confirm delete";
        els.deleteBtn.classList.remove("btn-danger-ghost");
        els.deleteBtn.classList.add("btn-danger");
        if (deleteTimer) clearTimeout(deleteTimer);
        deleteTimer = setTimeout(resetDeleteButton, 4000);
      } else {
        deleteCard(editingId, true);
      }
    });
  }

  /* ---------------- init ---------------- */

  function init() {
    loadUI();
    applyTheme(ui.theme);
    state.cards = loadCards();
    populateSelects();
    renderAll();
    bindEvents();
  }

  init();
})();
