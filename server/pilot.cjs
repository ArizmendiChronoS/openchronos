"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const {randomUUID} = require("node:crypto");
const {localDate} = require("../src/engine.js");
const {initialState, validateState, apply, briefing} = require("../src/pilot-state.js");

const assets = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/pilot.js", ["pilot.js", "text/javascript; charset=utf-8"]],
  ["/pilot.css", ["pilot.css", "text/css; charset=utf-8"]]
]);

function writeState(file, state) {
  const temporary = file + "." + randomUUID() + ".tmp";
  try {
    fs.writeFileSync(temporary, JSON.stringify(state, null, 2), {flag: "wx", mode: 0o600, flush: true});
    fs.renameSync(temporary, file);
  } finally {
    try { fs.unlinkSync(temporary); } catch (error) { if (error.code !== "ENOENT") throw error; }
  }
}

function startPilot({directory, port = 0, clock = localDate}) {
  fs.mkdirSync(directory, {recursive: true, mode: 0o700});
  const file = path.join(directory, "notebook.json");
  const lock = path.join(directory, "session.lock");
  try {
    fs.writeFileSync(lock, String(process.pid), {flag: "wx", mode: 0o600});
  } catch (error) {
    if (error.code === "EEXIST") throw new Error("This notebook already has a session. Use its browser tab. After a crash, verify the previous process has stopped before clearing session.lock.");
    throw error;
  }
  let released = false;
  const release = () => { if (!released) { released = true; fs.unlinkSync(lock); } };
  let state;
  try {
    state = fs.existsSync(file) ? validateState(JSON.parse(fs.readFileSync(file, "utf8"))) : initialState();
  } catch (error) {
    release();
    throw error;
  }

  const server = http.createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Content-Security-Policy", "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'");
    const json = (status, value) => {
      res.writeHead(status, {"Content-Type": "application/json; charset=utf-8"});
      res.end(JSON.stringify(value));
    };
    const origin = "http://127.0.0.1:" + server.address().port;
    if (req.headers.host !== new URL(origin).host ||
        (req.headers["sec-fetch-site"] && req.headers["sec-fetch-site"] !== "same-origin" && req.headers["sec-fetch-site"] !== "none")) {
      return json(403, {error: "Open the notebook from its local address."});
    }
    const view = () => ({...state, ...briefing(state, clock())});
    if (req.method === "GET" && req.url === "/api/notebook") return json(200, view());
    if (req.method === "POST" && req.url === "/api/notebook") {
      if (req.headers.origin !== origin || req.headers["content-type"] !== "application/json") {
        return json(403, {error: "This update must come from the notebook."});
      }
      let chunkLength = 0;
      const chunks = [];
      try {
        for await (const chunk of req.iterator({destroyOnReturn: false})) {
          chunkLength += chunk.length;
          if (chunkLength > 30000) {
            res.setHeader("Connection", "close");
            return json(413, {error: "That update is too large."});
          }
          chunks.push(chunk);
        }
        const command = JSON.parse(Buffer.concat(chunks).toString("utf8"));
        if (command?.revision !== state.revision) {
          return json(409, {error: "The notebook changed in another tab. Refresh the notebook before trying again."});
        }
        const next = apply(state, command, clock());
        writeState(file, next);
        state = next;
        return json(200, view());
      } catch (error) {
        if (error instanceof RangeError || error instanceof SyntaxError) return json(400, {error: error.message});
        return json(500, {error: "The notebook could not save this change. Your text is still here. Try again after checking disk access."});
      }
    }
    const asset = req.method === "GET" && assets.get(req.url);
    if (!asset) return json(404, {error: "Page unavailable."});
    try {
      const body = fs.readFileSync(path.join(__dirname, "..", "pilot", asset[0]));
      res.writeHead(200, {"Content-Type": asset[1]});
      res.end(body);
    } catch {
      json(500, {error: "The notebook files are incomplete."});
    }
  });
  server.once("close", release);
  server.once("error", release);
  server.listen(port, "127.0.0.1");
  return server;
}

if (require.main === module) {
  try {
    const directory = process.argv[2];
    if (!directory) throw new Error("Pass the path to a private notebook folder.");
    const server = startPilot({directory, port: Number(process.argv[3] || 0)});
    server.once("listening", () => console.log("http://127.0.0.1:" + server.address().port));
    server.on("error", error => {console.error(error.message); process.exitCode = 1;});
    const stop = () => server.close();
    process.on("SIGINT", stop);
    process.on("SIGTERM", stop);
    process.on("SIGHUP", stop);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = {startPilot};
