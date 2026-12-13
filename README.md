# OpenChronos

**Make time visible. Start with the next thing.**

OpenChronos is an experimental, open-source accessibility project exploring visual time management and executive-function support. Its goal is to make upcoming responsibilities easier to understand without requiring a dense calendar.

## Current prototype

- Add a responsibility with a due date.
- See the nearest pending deadline as a countdown and visual urgency bar.
- Expand the list of pending tasks when needed.
- Complete and restore responsibilities.
- Store entries in the browser locally when storage is available.

## Try it

Clone or download this repository and open `index.html` in a modern browser. No build step or external service is required. For more reliable local storage, serve the directory with `python3 -m http.server 8000` and open http://localhost:8000.

Use fictional examples only. Browser storage is not encrypted and may be cleared. No calendar, bank, AI or email integrations are implemented yet.

## Project status

Early prototype; not a stable release or clinically validated tool. Browser, accessibility and user-experience testing remain necessary. See [roadmap](ROADMAP.md) and [contributing guidelines](CONTRIBUTING.md).

## License

Apache-2.0. See [LICENSE](LICENSE).
