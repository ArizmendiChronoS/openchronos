"use strict";

const {randomUUID} = require("node:crypto");
const {dayNumber, daysUntil, localDate} = require("./engine.js");

const MAX_ITEMS = 2000;
const MAX_CAPTURE = 6000;
const MAX_LINE = 600;
const MAX_STEP = 320;
const statuses = new Set(["active", "waiting", "optional", "done"]);
const commands = new Set(["capture", "edit", "done", "restore", "later", "resume", "remove"]);

function addDays(date, days) {
  return new Date((dayNumber(date) + days) * 86400000).toISOString().slice(0, 10);
}

function validDate(value) {
  try { dayNumber(value); return true; } catch { return false; }
}

function cleanText(value, size) {
  if (typeof value !== "string" || value.trim().length > size) throw new RangeError("That text is too long.");
  return value.trim();
}

function describe(source, today) {
  const match = /\s+(?:by|due)\s+(\d{4}-\d{2}-\d{2}|today|tomorrow)[.!]?$/i.exec(source);
  const token = match?.[1].toLowerCase();
  const due = token === "today" ? today : token === "tomorrow" ? addDays(today, 1) : token;
  return {
    title: due && validDate(due) ? source.slice(0, match.index).trim() : source,
    dueDate: due && validDate(due) ? due : null
  };
}

function initialState() {
  return {schema: 1, revision: 0, focusedId: null, items: []};
}

function validateState(state) {
  if (state?.schema !== 1 || !Number.isSafeInteger(state.revision) || state.revision < 0 ||
      !Array.isArray(state.items) || state.items.length > MAX_ITEMS ||
      !(state.focusedId === null || typeof state.focusedId === "string")) {
    throw new Error("Unrecognized local notebook format.");
  }
  const ids = new Set();
  for (const item of state.items) {
    if (!item || typeof item.id !== "string" || !item.id || ids.has(item.id) ||
        !statuses.has(item.status) || !validDate(item.capturedOn) ||
        ![item.dueDate, item.snoozedUntil].every(date => date === null || validDate(date))) {
      throw new Error("Unrecognized responsibility in the local notebook.");
    }
    for (const [field, limit] of [["source", MAX_LINE], ["title", MAX_LINE], ["nextStep", MAX_STEP], ["note", MAX_STEP]]) {
      if (typeof item[field] !== "string" || item[field].length > limit) throw new Error("Invalid responsibility text.");
    }
    if (!item.source.trim() || !item.title.trim() || !/^[a-f0-9-]{36}$/i.test(item.id)) throw new Error("Invalid responsibility identity.");
    ids.add(item.id);
  }
  if (state.focusedId !== null && !ids.has(state.focusedId)) throw new Error("Missing focused responsibility.");
  return state;
}

function briefing(state, today) {
  const urgent = item => item.dueDate !== null && item.dueDate <= today;
  const items = state.items.filter(item => item.status === "active" ||
    (item.status === "waiting" && (urgent(item) || (item.snoozedUntil && item.snoozedUntil <= today))));
  const ready = items.filter(item => !item.snoozedUntil || item.snoozedUntil <= today || urgent(item));
  const sorted = [...ready].sort((a, b) =>
    (a.dueDate || "9999-99-99").localeCompare(b.dueDate || "9999-99-99"));
  const focused = ready.find(item => item.id === state.focusedId);
  const urgentItem = sorted.find(urgent);
  const next = urgentItem && !urgent(focused ?? {dueDate: null}) ? urgentItem : (focused || sorted[0]);
  return {
    today,
    focus: next ? {
      ...next,
      nextStep: next.nextStep || (next.status === "waiting" ? "Check whether you have what you need to continue." : next.title),
      daysLeft: next.dueDate ? daysUntil(next.dueDate, today) : null
    } : null,
    dueCount: sorted.filter(urgent).length,
    laterCount: state.items.filter(item => item.status !== "done").length - (next ? 1 : 0)
  };
}

function apply(state, command, today = localDate()) {
  if (!command || !commands.has(command.type)) throw new RangeError("Unknown update.");
  const current = briefing(state, today).focus?.id ?? null;
  let focusedId = state.focusedId || current;
  let items = state.items.slice();
  if (command.type === "capture") {
    const source = cleanText(command.text, MAX_CAPTURE);
    const lines = source.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    if (!lines.length) throw new RangeError("Type something to remember.");
    if (lines.length + items.length > MAX_ITEMS) throw new RangeError("The notebook is full. Export a copy and remove completed items.");
    const seen = new Set(items.filter(item => item.status !== "done").map(item => item.source));
    for (const line of lines) {
      if (line.length > MAX_LINE) throw new RangeError("Use 600 characters or fewer on each line.");
      if (seen.has(line)) continue;
      const fields = describe(line, today);
      items.push({
        id: randomUUID(), source: line, ...fields, status: "active",
        nextStep: "", note: "", capturedOn: today, snoozedUntil: null
      });
      seen.add(line);
    }
  } else {
    const index = items.findIndex(item => item.id === command.id);
    if (index === -1) throw new RangeError("That responsibility was already removed.");
    let item = {...items[index]};
    if (command.type === "edit") {
      const title = cleanText(command.title, MAX_LINE);
      const dueDate = command.dueDate || null;
      const status = item.status === "done" ? "done" : command.status;
      if (!title || !statuses.has(status) || (status === "done" && item.status !== "done") ||
          (dueDate !== null && !validDate(dueDate))) throw new RangeError("Check the action, date and status.");
      const reviewDate = status === "waiting" ? command.reviewDate || null : null;
      if (reviewDate !== null && !validDate(reviewDate)) throw new RangeError("Choose a valid check-in date.");
      item = {...item, title, dueDate, status, snoozedUntil: reviewDate,
        nextStep: cleanText(command.nextStep, MAX_STEP), note: cleanText(command.note, MAX_STEP)};
      if (status !== "active" && focusedId === item.id) focusedId = null;
    }
    if (command.type === "done") {
      item.status = "done";
      item.snoozedUntil = null;
      if (focusedId === item.id) focusedId = null;
    }
    if (command.type === "restore" || command.type === "resume") {
      item.status = "active";
      item.snoozedUntil = null;
      focusedId = item.id;
    }
    if (command.type === "later") {
      if (item.status !== "active") throw new RangeError("Bring this back before setting it aside.");
      if (item.dueDate && item.dueDate <= today) throw new RangeError("This is due today or overdue. Edit the date if it changed.");
      item.snoozedUntil = addDays(today, 1);
      if (focusedId === item.id) focusedId = null;
    }
    if (command.type === "remove") {
      items.splice(index, 1);
      if (focusedId === item.id) focusedId = null;
    } else {
      items[index] = item;
    }
  }
  const next = {...state, revision: state.revision + 1, items, focusedId};
  next.focusedId = briefing(next, today).focus?.id ?? null;
  return validateState(next);
}

module.exports = {initialState, validateState, apply, briefing};
