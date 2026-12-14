"use strict";

const assert = require("node:assert/strict");
const {once} = require("node:events");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const {startPilot} = require("../server/pilot.cjs");

async function walkthrough() {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "openchronos-pilot-"));
  let server;
  let url;
  let today = "2026-12-14";
  async function start() {
    server = startPilot({directory, clock: () => today});
    await once(server, "listening");
    url = "http://127.0.0.1:" + server.address().port;
  }
  async function stop() {
    if (!server?.listening) return;
    const closed = once(server, "close");
    server.close();
    await closed;
  }
  const read = () => fetch(url + "/api/notebook").then(r => r.json());
  const post = (state, command, origin = url) => fetch(url + "/api/notebook", {
    method: "POST", headers: {origin, "content-type": "application/json"},
    body: JSON.stringify({...command, revision: state.revision})
  });
  async function update(state, command) {
    const response = await post(state, command);
    const result = await response.json();
    assert.equal(response.status, 200, result.error);
    return result;
  }

  try {
    await start();
    const home = await fetch(url);
    assert.equal(home.status, 200);
    assert.match(await home.text(), /What’s on your mind/);
    const empty = await read();
    assert.equal(empty.focus, null);
    const raw = "Return library books by tomorrow\nCall the repair shop\nMaybe check the garden class";
    let state = await update(empty, {type: "capture", text: raw});
    assert.equal(state.focus.dueDate, "2026-12-15");
    assert.equal(state.focus.nextStep, "Return library books");
    assert.equal(state.items[1].dueDate, null);
    const id = state.focus.id;
    const optional = state.items[2];
    state = await update(state, {
      type: "edit", id: optional.id, title: optional.title, status: "optional",
      nextStep: "", note: "", dueDate: "2026-12-14"
    });
    assert.equal(state.focus.id, id);
    assert.equal(state.dueCount, 0);
    state = await update(state, {type: "edit", id, title: "Return library books",
      status: "active", nextStep: "Put the books by the door", note: "The atlas is still on the desk", dueDate: "2026-12-15"});
    assert.equal(state.focus.source, "Return library books by tomorrow");
    assert.equal(state.focus.note, "The atlas is still on the desk");
    assert.equal(state.focus.nextStep, "Put the books by the door");
    const stale = await post(empty, {type: "done", id});
    assert.equal(stale.status, 409);
    assert.equal((await post(state, {type: "done", id}, "http://unrelated.example")).status, 403);
    assert.equal((await read()).revision, state.revision);
    assert.throws(() => startPilot({directory}), /already has a session/);
    await stop();
    await start();
    assert.equal((await read()).focus.note, state.focus.note);
    state = await update(state, {type: "later", id});
    assert.equal(state.focus.title, "Call the repair shop");
    today = "2026-12-15";
    state = await read();
    assert.equal(state.focus.id, id);
    assert.equal(state.focus.daysLeft, 0);
    assert.equal((await post(state, {type: "later", id})).status, 400);
    state = await update(state, {type: "done", id});
    assert.equal(state.items.find(x => x.id === id).status, "done");
    state = await update(state, {type: "restore", id});
    assert.equal(state.focus.id, id);
    state = await update(state, {type: "remove", id});
    assert.ok(!state.items.some(x => x.id === id));
    const repair = state.focus;
    state = await update(state, {type: "edit", id: repair.id, title: repair.title, status: "waiting",
      dueDate: "", nextStep: "", note: "Waiting for a quote", reviewDate: "2026-12-16"});
    assert.equal(state.focus, null);
    today = "2026-12-16";
    state = await read();
    assert.equal(state.focus.id, repair.id);
    assert.match(state.focus.nextStep, /Check whether/);
    const snapshot = JSON.parse(fs.readFileSync(path.join(directory, "notebook.json"), "utf8"));
    assert.equal(snapshot.revision, state.revision);
    assert.equal(fs.statSync(path.join(directory, "notebook.json")).mode & 0o777, 0o600);
    console.log("PASS pilot walkthrough: capture, date scope, focus, restart, source, checkpoint, optional work, waiting, expiry, stale save, undo and removal");
  } finally {
    await stop();
    fs.rmSync(directory, {recursive: true, force: true});
  }
}

walkthrough().catch(error => {console.error(error); process.exitCode = 1;});
