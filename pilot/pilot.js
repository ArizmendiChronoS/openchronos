"use strict";

const $ = id => document.getElementById(id);
const formatter = new Intl.DateTimeFormat(undefined, {dateStyle: "medium", timeZone: "UTC"});
const dateText = date => formatter.format(new Date(date + "T00:00:00Z"));
const api = "/api/notebook";
let state;
let editing;
let undoId;
let saving = false;

function displayError(text, target = $("error")) {
  target.textContent = text;
  target.hidden = !text;
}

function deadlineText(focus) {
  if (focus.daysLeft === null) return "";
  if (focus.daysLeft < 0) return "Overdue · " + dateText(focus.dueDate);
  if (focus.daysLeft === 0) return "Due today";
  if (focus.daysLeft === 1) return "Due tomorrow";
  return "Due " + dateText(focus.dueDate);
}

function render() {
  const {focus, today, laterCount, dueCount} = state;
  $("today").dateTime = today;
  $("today").textContent = dateText(today);
  $("next-step").textContent = focus?.nextStep || "Nothing needs your attention right now.";
  $("deadline").textContent = focus ? deadlineText(focus) : "";
  $("deadline").hidden = !$("deadline").textContent;
  $("checkpoint").textContent = focus?.note ? "Where you left off: " + focus.note : "";
  $("checkpoint").hidden = !$("checkpoint").textContent;
  $("focus-buttons").hidden = !focus;
  $("later").hidden = !focus || focus.status !== "active" || (focus.daysLeft !== null && focus.daysLeft <= 0);
  $("original").textContent = focus?.source || "";
  $("source-details").hidden = !focus;
  $("source-details").open = false;
  $("list-heading").textContent = dueCount > 1
    ? `Notebook · ${dueCount} due or overdue`
    : laterCount ? `Notebook · ${laterCount} more` : "Notebook";
  $("export").disabled = false;
  $("capture-button").disabled = false;
  if ($("notebook-list").open) renderList();
}

function button(label, onClick) {
  const control = document.createElement("button");
  control.type = "button";
  control.textContent = label;
  control.addEventListener("click", onClick);
  return control;
}

function renderList() {
  const groups = $("groups");
  groups.replaceChildren();
  const categories = [
    ["To do", state.items.filter(x => x.status === "active" && (!x.snoozedUntil || x.snoozedUntil <= state.today))],
    ["Set aside", state.items.filter(x => x.status === "active" && x.snoozedUntil > state.today)],
    ["Waiting", state.items.filter(x => x.status === "waiting")],
    ["Optional", state.items.filter(x => x.status === "optional")],
    ["Done", state.items.filter(x => x.status === "done")]
  ];
  for (const [heading, items] of categories) {
    if (!items.length) continue;
    const group = document.createElement("section");
    group.className = "group";
    const title = document.createElement("h2");
    title.textContent = heading;
    const list = document.createElement("ul");
    for (const item of items) {
      const row = document.createElement("li");
      const text = document.createElement("p");
      text.textContent = item.title;
      if (item.dueDate && item.status !== "done") text.append(" · Due ", dateText(item.dueDate));
      if (item.snoozedUntil && item.status === "waiting") text.append(" · Check back ", dateText(item.snoozedUntil));
      const actions = document.createElement("div");
      actions.className = "actions";
      actions.append(button("Edit", () => edit(item)));
      if (item.status === "done") {
        actions.append(button("Reopen", () => mutate({type: "restore", id: item.id}, "Reopened.", {focus: "focus-heading"})));
      } else {
        actions.append(button(item.status === "active" ? "Focus on this" : "Bring back", () => mutate({type: "resume", id: item.id}, "Ready to continue.", {focus: "focus-heading"})));
      }
      actions.append(button("Remove", () => {
        if (window.confirm("Remove this responsibility and its notes from this notebook?")) {
          if (undoId === item.id) { undoId = null; $("undo").hidden = true; }
          mutate({type: "remove", id: item.id}, "Removed from the notebook.", {focus: "list-heading"});
        }
      }));
      row.append(text, actions);
      list.append(row);
    }
    group.append(title, list);
    groups.append(group);
  }
  if (!groups.children.length) groups.textContent = "Saved responsibilities will appear here.";
}

async function read() {
  try {
    const response = await fetch(api);
    if (!response.ok) throw new Error("The notebook could not open. Check that OpenChronos is still running.");
    const fresh = await response.json();
    if (saving || $("editor").open || (state && fresh.revision < state.revision)) return;
    state = fresh;
    render();
    $("refresh").hidden = true;
    displayError("");
  } catch (error) {
    displayError(error.message);
    $("refresh").hidden = false;
  }
}

async function mutate(command, message, {focus, errorTarget = $("error"), after} = {}) {
  if (saving || !state) return false;
  saving = true;
  displayError("");
  displayError("", errorTarget);
  try {
    const response = await fetch(api, {
      method: "POST", headers: {"Content-Type": "application/json"},
      body: JSON.stringify({...command, revision: state.revision})
    });
    const data = await response.json();
    if (!response.ok) {
      if (response.status === 409) $("refresh").hidden = false;
      throw new Error(data.error);
    }
    state = data;
    render();
    after?.();
    $(focus || "message").focus?.();
    $("message").textContent = message;
    return true;
  } catch (error) {
    displayError(error.message, errorTarget);
    return false;
  } finally {
    saving = false;
  }
}

function edit(item) {
  editing = item;
  $("title").value = item.title;
  $("step").value = item.nextStep;
  $("note").value = item.note;
  $("due").value = item.dueDate || "";
  $("status").value = item.status;
  $("status").disabled = item.status === "done";
  $("review").hidden = item.status !== "waiting";
  $("review-date").value = item.status === "waiting" ? item.snoozedUntil || "" : "";
  displayError("", $("edit-error"));
  $("editor").showModal();
}

$("capture").addEventListener("submit", event => {
  event.preventDefault();
  const field = $("thought");
  const submitted = field.value;
  mutate({type: "capture", text: submitted}, "Saved in your notebook.", {focus: "thought", after: () => {
    if (field.value === submitted) field.value = "";
  }});
});

$("edit").addEventListener("submit", event => {
  event.preventDefault();
  mutate({
    type: "edit", id: editing.id, title: $("title").value, nextStep: $("step").value,
    note: $("note").value, dueDate: $("due").value, status: $("status").value, reviewDate: $("review-date").value
  }, "Saved. You can come back to it here.", {
    errorTarget: $("edit-error"), focus: "focus-heading", after: () => $("editor").close()
  });
});

$("cancel").onclick = () => $("editor").close();
$("status").onchange = () => { $("review").hidden = $("status").value !== "waiting"; };
$("edit-focus").onclick = () => edit(state.items.find(item => item.id === state.focus.id));
$("done").onclick = () => {
  const id = state.focus.id;
  mutate({type: "done", id}, "Marked done.", {focus: "focus-heading", after: () => {
    undoId = id;
    $("undo").hidden = false;
  }});
};
$("undo").onclick = () => mutate({type: "restore", id: undoId}, "Reopened.", {
  focus: "focus-heading", after: () => { undoId = null; $("undo").hidden = true; }
});
$("later").onclick = () => mutate({type: "later", id: state.focus.id}, "Set aside until tomorrow.", {focus: "focus-heading"});
$("refresh").onclick = () => read();
$("notebook-list").addEventListener("toggle", () => { if (state && $("notebook-list").open) renderList(); });

$("export").onclick = () => {
  const {schema, revision, focusedId, items} = state;
  const blob = new Blob([JSON.stringify({schema, revision, focusedId, items}, null, 2)], {type: "application/json"});
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = "openchronos-notebook-" + state.today + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && !saving && !$("editor").open) read();
});
read();
