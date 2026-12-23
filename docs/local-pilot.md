# OpenChronos local notebook

OpenChronos applies the Economics of Unlocked Capacity question to everyday responsibilities. Can assistance leave a person more time and attention after the work of capturing, correcting and checking it? The notebook tests one small part of that question.

On macOS, double-click **Open OpenChronos.command** in the `pilot` folder. Keep the Terminal window open while using the notebook. It opens in your default browser using Node.js 22 or newer. If Node is unavailable on your PATH, the launcher can use the runtime in the installed ChatGPT application. No package installation is required with an available runtime.

Or start it directly with a private folder outside the checkout.

```sh
node server/pilot.cjs /path/to/private/notebook
```

Open the local address printed by the server. Use the same folder to resume later.

1. Write something you want to remember. Separate unrelated responsibilities with a new line. A line ending in **by today**, **by tomorrow**, or **by YYYY-MM-DD** can supply the due date. Check it on the card and revise it if needed.
2. Work from the first card. Use **Revise or leave a note** when a smaller step or a short recovery cue would help.
3. Mark it **Done** or set it aside until **Tomorrow**. The app keeps due and overdue work visible and can surface a waiting item at its check-in date. Find optional and completed items under **Notebook**.

The default Mac launcher stores `notebook.json` in a folder called **OpenChronos Notebook** beside the checkout. Set `OPENCHRONOS_NOTEBOOK` to choose another folder. This private folder is separate from code and examples. The server binds to the loopback address, writes with local file permissions and rejects stale or cross-origin changes. The file contains plain text and is available to software running as your Mac user. Use ordinary non-sensitive responsibilities. Export creates a separate portable copy. To restore it, stop the running notebook, back up the destination file and place the export at `notebook.json` in that notebook folder. After an abrupt exit, the folder may retain `session.lock`. Check that the recorded process is gone before clearing that file.

The first usable slice keeps reminders, sorting and continuity in ordinary code and uses zero model calls. The [offline comparison](../benchmarks/delegation/README.md) tests how selective routing can reduce adapter calls in authored scenarios. Daily usefulness still needs observation. A simple comparison is a week of the user's existing routine and a voluntary trial of the notebook, looking for less checking and fewer missed follow-throughs. The notebook asks for no tracking form. Record any benefit, omitted work or new burden as observations rather than efficacy claims.

Run `node tests/pilot.test.js` for the HTTP workflow with fictional content and `node scripts/test.cjs` for the full suite.
