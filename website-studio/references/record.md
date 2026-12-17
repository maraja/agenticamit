# Record a build for a later walkthrough

If requested, choose a new private output path outside the deploying app. Set `S` to the absolute skill folder and `LOG` to the new run folder. Use Python 3.9+ and a separate folder per turn. Put only intentionally shareable facts into chapter notes.

```sh
python3 "$S/scripts/record.py" start "$LOG" --title "Studio redesign"
python3 "$S/scripts/record.py" mark "$LOG" --title "Original" --note "The next date disappears on phones. See before/390.png."
python3 "$S/scripts/record.py" mark "$LOG" --title "Repair" --note "Moved availability ahead of the gallery. Keyboard booking now reaches confirmation."
python3 "$S/scripts/record.py" snapshot "$LOG"
```

- Start at the beginning. Capture actual inputs, grounded design choices, alternatives rejected, tool versions, baseline, meaningful revisions, unsuccessful checks and fixes, tests, limits and final output. Name supporting files. Prefer the same viewport, content and state for before and after. Keep chronological PNGs from relevant interactions. If starting from scratch use the earliest real render or label the first frame accurately.
- Tie the design decisions to matching evidence. Keep the brief, grayscale alternatives, chosen direction and tradeoff, prototype, first full render, significant changes and release. For nine-pass records capture the same phone and desktop views, the issues left unchanged and any corrections after the ninth pass. A [comparison board](review.md#compare-local-pages) can pair alternatives or releases. When correcting a missed defect, save the failing output and the independent retest.
- Save a short shot list mapping the strongest claims to specific evidence and credits. Use relative paths. Keep unreleased code, sensitive screenshots, email addresses, tokens used for authentication, private prompts, credentials and raw session files out of the record. Inspect exported media before sharing. The script only records metadata and the public notes you supply.
- On Codex Desktop with a readable active session, the recorder uses `CODEX_THREAD_ID` and the current turn's start event. It reads only allowlisted metadata from that turn. Add `--include-trials` at start to include direct child tasks initiated during the turn when those tasks belong to this recording. Their time can overlap. No background service is installed. Outside that environment the clock starts with the command and absent usage is marked unavailable. Use provider reports separately if available. Never equate a context window, character count or token total with billed cost.
- `Log.md` is the edit log. `chapters.jsonl` holds chapter markers. `events.csv` records supported event types, tool durations and exit codes when supplied, plus usage deltas. `usage.json` contains timestamps and totals by source. The recorder uses reported last-call counts and ignores repeated identical cumulative counters. Cached input is included once in input. The run marker in `run.json` prevents accidental cross-session mixing.
- Snapshot immediately before handoff. A snapshot is a checkpoint through the last recorded usage event. The current call and final reply may not be counted yet. For a closing read, an external process started in the same session may use `snapshot "$LOG" --wait 120` to poll until the turn ends or the timeout expires. Do not block the turn waiting for its own completion. Keep the status label accurate.


## Edit and usage handoff

When continuing across requests, start a separate run per turn. Keep a linked index with the earlier times, chapter notes and evidence. Never overwrite the original experiment with its revision. Keep proposed edit timecodes separate from elapsed time. Label a sequence of screenshots as stills. For an actual motion insert note the starting state, gesture, expected result and relevant media files. Test every relative link in the unpacked kit.

For requested cost reporting, give the time and source of the last measurement. Show fresh input, cached input, output and total tokens. Count overlapping wall time once. Keep shared activity together where the data cannot support a split. Include a dollar figure only with actual billing data or a clearly labelled estimate. Use verified model, tier, currency and pricing date. For per-million prices, sum each call’s fresh input × input rate, cached input × cached rate and output × output rate, then divide by one million. Apply any threshold to each individual call. Separate image, tool and subscription costs or mark them unknown. Preserve price sources and assumptions alongside the raw counts. Do not guess missing data or present an API comparison as the user's charge.
