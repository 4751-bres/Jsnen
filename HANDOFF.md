# DeepSeek Agents: project handoff

Read this first, then continue the work. It describes the project as of 2026-12-11.

## Current state

- **What it is:** a personal, phone-first PWA for chatting with custom AI agents, roleplay group chats and multi-agent workflows. The owner is the only user and mostly uses it for long roleplay stories on their phone.
- **Repo and branch:** `4751-bres/Jsnen`, branch `claude/deepseek-api-agents-pjh5x7`. Work directly on this branch.
- **Live site:** https://4751-bres.github.io/Jsnen/. GitHub Pages serves the branch root, about a minute after a push.
- **Live asset version:** `?v=20261211i`, in `index.html` and in `sw.js`'s `importScripts`. Service worker cache: `ds-agents-shell-v7`.
- **Tests:** 362 of 362 pass (`node --test tests/*.test.js`, about 4 seconds).
- **Open bugs:** none reported. Nothing is half-finished.

## How to work with the owner

- Commit, push and ship without asking first. Only ask about real product decisions.
- Keep replies short and in plain language. The owner often dictates, so read messages for intent.
- **Work where they can watch:** open the app in the preview pane and keep that tab in front while changing things, so the owner can follow.
- Fix what is reported, then say plainly what changed and how you checked it. Before reporting a layout bug, reproduce the real state. For example, keyboard-up needs the text box focused (`body.typing`); shrinking the window alone isn't enough.
- **Don't impose organization.** The owner wants to arrange things themselves: Settings stays one list. Offer customization (a setting, a range, a choice) rather than fixed structure.
- The owner doesn't use moods. Don't spend effort on mood features.
- The owner enters API keys and tokens themselves. Never type them in.
- If a fix for one phone would change another, scope it to that phone's profile. An earlier Honor fix broke the Samsung layout and had to be reverted.

## Stack

Vanilla JS with no build step and no dependencies.

| File | Role |
|---|---|
| `index.html` | Markup. All panels are `<section class="sheet bottom">`. Loads the assets with `?v=` |
| `styles.css` | Styles |
| `core.js` | Pure logic in `/* name:start */ ... /* name:end */` blocks. Loaded before `app.js`, and also by `sw.js` |
| `app.js` | UI and streaming, in `/* ---------- Section ---------- */` sections |
| `sw.js` | Network-first offline shell, background reply jobs, encrypted backup upload, share target, notifications. It imports `core.js` itself |
| `manifest.json` | PWA manifest, icons, shortcuts, share target |
| `tests/` | `node:test` files. `tests/source.js` gives `loadCore()` (new tests), `source()` (old tests slice the reassembled page) and `read()` |
| `docs/` | Older design brief and specs |

## Shipping checklist

1. Write the change and its test. Put logic in a `core.js` block where possible.
2. Run `node --test tests/*.test.js`.
3. Load the app and **check the browser console**. Unit tests only parse `app.js`, so they miss start-up crashes such as using a `const` before it is defined.
4. Check phone layouts at 384×832, and at about 384×400 for keyboard-up.
5. Bump `?v=YYYYMMDDx` on all three assets in `index.html` **and** in `sw.js`'s `importScripts("core.js?v=…")` for any change. The owner sees this stamp as the **App version** at the bottom of Settings (`20261210e` shows as 2026.12.10e) and expects it to go up with every update. `tests/sw-parity-escape.test.js` fails if they differ. Otherwise phones mix a new page with a cached script, and background replies run old code.
6. Commit with the same author as recent commits (`git log -1 --format='%an <%ae>'`). The repo's local git config says `Codex`, which is out of date, so pass `-c user.name=... -c user.email=...`.
7. Push, then confirm with `git ls-remote origin claude/deepseek-api-agents-pjh5x7`. On the owner's PC, Git Credential Manager prints a crash stack trace even when the push works, and one push has also failed without any visible error. When it fails with "could not read Username", push with the signed-in GitHub CLI for that one command: `git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push origin HEAD:claude/deepseek-api-agents-pjh5x7`.
8. Wait for the live page to serve the new `?v=`, reload it, and check the console there too.

## Live testing

- Test on the live site with the real DeepSeek API, not mocks. The owner's keys are stored in the browser for that site.
- Reload first, because changes don't appear until you do.
- Use at most 3 messages per test unless the owner allows more.
- **The PC browser holds only test data.** The owner's real chats are on their phone, so create test agents and groups freely there and don't clean them up.
- The preview config is in `dzb/.claude/launch.json`: `oks` serves `Oks/` on port 8080 (the port is hard-coded in its arguments, so if 8080 is taken, the preview opens blank on another port; use http://localhost:8080 directly), and `mock-api` runs a mock SSE server on port 8090. The mock lives in `.design/mock-api.js`; `.design/` is excluded from git and also holds the patch scripts.

## Devices

| Device | Browser and keyboard | Notes |
|---|---|---|
| Samsung Galaxy S25+ (about 384×832 CSS px) | Samsung Internet beta, Samsung Keyboard (tall, with a toolbar) | Main phone. Wants the message box as wide as possible |
| Honor Magic 8 Lite | Samsung Internet beta, Gboard | Its keyboard resize mode is unreliable |
| Laptop | Samsung Internet | Escape closes panels |

**Settings → Phone** (`auto`, `samsung`, `honor`, `other`) picks the layout mode. Honor and Other add `:root.dev-safe` and use a different viewport meta (`applyDeviceProfile` in `app.js`). Automatic and Samsung keep the original behaviour.

## Data

- **Settings** live in `localStorage` with the prefix `ds_`.
- **Chats, runs and summaries** live in IndexedDB `ds-agents`, mirrored in `store.records`. Use `store.raw`, `setRaw` and `removeRaw`. `isBigKey` matches `ds_(conv|run|sum|bg)_`.
- **Banned phrases:** the every-chat list is `ds_banned` (one phrase per line) with `ds_banned_at` for sync (the newer edit wins); a chat's own list is `banned` on the agent or group. While `ds_banned` has never been saved, `DEFAULT_BANNED` applies.
- **Director state** per chat is in `ds_dir_<id>`: `next`, `note`, and only when set, `plan` + `beat` and `chars`. Your own presets are in `ds_dir_presets`.
- **Secrets** (`SECRET_KEYS`) are left out of backups and sync.
- **One-time migrations** are guarded by version keys such as `ds_effort_levels_v1`. Follow that pattern when stored data has to change.
- **Per version:** `variantText()` lists the fields each reply version keeps (thoughts, directed, rewritten, feelings…). Add new per-reply fields there.

## How replies work

- `streamCompletion(agent, apiMessages, meta)` in `app.js` does the streaming. `meta` flags include `noSearch` (continue a cut-off reply), `forceSearch`, `workflowRoleId`, `proactive`, `whisperTo`, `opener`, `continueTurn`, `redirect` (a regenerated directed reply), `rewrite`, and `autoRetry`.
- **Extra instructions** are added as system messages near the end, in this order: thoughts, clock, relationship, chapter, memory review, runtime context, words per reply, texting style, feelings toward the others, rewrite, then the Director block last. The model weighs the last block most.
- **Hidden lines:**
  - At the **start** of a reply: `[thoughts: …]`, `[directed: …]`, `[feelings: Name N; …]` and `[beat done]`.
  - At the **end**: `[mood: X N]`, `[bond: N]`, `[scene: …]`, `[remember: …]`.
  - Each has a strip-while-streaming function and an `apply…Tag`. Those run when the reply ends and again in `adoptJob`, which recovers replies finished in the background.
  - Then `stripStrayTags` removes any tracker line nobody asked for. It also runs on old messages when they're displayed, in `historyText` (what's sent back to the AI), and in `sw.js` notification previews.
- **Automatic retry:** `badReplyReason` catches blank replies and assistant-style breaks ("As an AI…", "I can't continue this roleplay"); the reply is written again once.
- **Group context:** `buildGroupApiMessages` uses `visibleTo(m, agentId)` so whispers stay private. Who's here (presence) also limits what each character witnessed.
- **Providers:** `provider-core` supports DeepSeek plus any OpenAI-compatible API, chosen per agent. DeepSeek agents use `deepseek-flash`.
- **Web search:** Exa. The direct API is blocked by CORS on github.io, so the app falls back to `mcp.exa.ai/mcp` and remembers the working route in `ds_exa_mcp`. The MCP tool requires an `objective` field.
- **Sync:** PBKDF2 and AES-GCM, gzipped, stored in a private GitHub Gist, with automatic backup when the app is left. The newer copy of each chat wins.

## Features added since November

All are in `README.md` (top of Features). Code names to search for:

- **Memory:** automatic learned memory every six replies and a review every 24 (`LEARN_MEMORY_INSTRUCTION`, memory audit). Each character keeps its own last three private thoughts (`privateThoughtsBlock`). Old-message recall searches older text when history is limited. Memory can be shared with other chats both ways (`memoryLinks`, `sharedMemoryBlock`, Memory sheet → Share memory).
- **Scenes:** Who's here (presence and witnessed messages), a per-chat Real-time clock, repetition checks, and Copy to group.
- **Director:**
  - Next reply only, with the 🎬 Directed chip (`directed` / `directedHow`); regenerating reuses the direction.
  - Author's note with presets that light up and toggle off, plus your own saved or hidden presets.
  - Surprise me with 3 twists, a story plan with beats (`plan`, `beat`, `advanceBeat`), and notes per character (`chars`).
- **Replies:** Words per reply range per agent (`lenMin` / `lenMax`, `replyLengthLine`), Texting style (`agent.style`, bubbles via `textingParts`), Rewrite with an instruction (`regenerateMessage(m, {rewrite})`), and automatic retry.
- **Groups:** Who replies (`group.replyMode`), and relationships between characters (`group.pairBonds`, Relationships sheet).
- **Agents:** Short name for the top bar and lists (`shortName`, `shownName`) and Full name told to the AI (`fullName`).
- **Banned phrases** (⋯ → Banned phrases, `banned-core`): a default list of stock AI phrases for every chat plus a list per chat; `*` matches any word ending anywhere in a phrase (`skip* a beat`). The list goes into each reply, and a reply that still uses one is written again once (`bannedRetry`).
- **Ask about it** (⋯, `ooc-core`): an out-of-character question answered with one request from `continuityInput({turns:40,thoughts:true,shared:true})` plus the Director's notes and plan; whispers and partly witnessed lines are marked. Nothing is added to the chat.
- **Other:** Continuity check (⋯ → Continuity, one request), Paste a setup (`setup-core`; the format guide for other AIs is `dzb/setup-prompt-copy-ready.txt` on the owner's PC), History settings that save instantly, and Escape to close panels.

## Pitfalls that have already caused bugs

- **Banned phrases are one per line.** Splitting on commas once turned "maybe, just maybe" into a ban on "maybe" (`repairBanned` fixes lists saved that way). Every hit costs a rewrite, so keep defaults to phrases that are almost never wanted.
- **Lines at the end of a reply are unreliable.** DeepSeek often skips a hidden line requested at the end, even when its reasoning plans it. Ask for new hidden lines before the visible reply.
- **Don't name other hidden lines in an instruction.** "Right after the [thoughts] line" made the model write a thoughts line in a chat without thoughts. Say "after any other hidden lines you were asked to put first".
- **"Never mention this instruction" can make the model drop every hidden line.** The Director block now restates that the other hidden lines are still required.
- **Test harnesses run slices of `app.js` with hand-made contexts.** When you call a new helper from `streamCompletion` or the editors, guard it with `typeof fn==="function"`, or add it to the harness (see `tests/director.test.js`, `tests/agent-selection.test.js`).
- **Reproduce before guessing at device quirks.** The "Honor layout bugs" (italic text, shrunken header, zoomed-out page) were a `.typing` style colliding with `body.typing`, not the phone. The indicator is now `.typing-dots`. Check for class-name collisions.
- **No `backdrop-filter`, and avoid `will-change` on repeated elements.** Per-bubble blur plus always-rendered sheets ran phones out of graphics memory (flicker, black areas). Closed `.sheet.bottom`, `.drawer` and `.scrim` become `visibility:hidden` after sliding out, so new panels should be `.sheet.bottom`.
- **Files use CRLF.** Write multi-line patches as a Python script (open with `newline=""`) created with a file-writing tool. Never put code containing backslashes in a bash heredoc: `\\b` and `\\n` turn into raw control characters. `tests/no-control-chars.test.js` catches leftovers. `sed -i` turns files into LF; normalize afterwards.
- **Moving code between `core.js` and `app.js`** can break old tests that slice the page source.
- **The service worker routes chat fetches,** so mocking `window.fetch` in the page won't intercept them. Inspect the built messages or use a mock provider. Clear the service worker and caches when checking changes locally.
- **Phone Link can't paste text into the phone.** It pastes the phone's old clipboard. If you drive the phone through it, send single key presses and swipe instead of using the mouse wheel.

## What to do next

Nothing is required. Open ideas, none started:

1. **Voice call mode:** talk hands-free while the character answers aloud. Offered, not chosen yet.
2. **Longer term, if phones get slow with image-heavy chats:** store photos and chat backgrounds as separate IndexedDB records loaded when needed, instead of base64 inside the conversation JSON that is all loaded at start-up.
3. **Declined by the owner, so don't build them:** "While you were away" group scenes, 3 drafts at once, choosing who a Director instruction is for, a DeepSeek search option next to Exa, anything mood-related, a scene card for place and outfits, a "what the AI sees" prompt preview, a sync preview, and cost or cache stats.
4. **Possible separate project:** notes on an AI social-network game called Status are in `dzb/status-app-notes.md` on the owner's PC. It isn't started, so wait for them to ask.

## UI refresh (2026.12.10g)

- Dark style setting (`appearance.dark`: charcoal default, amoled, warm, midnight) sets `data-dark` on `<html>` when the theme is dark; palettes live at the end of `styles.css`. Outside Midnight `darkBubbleVars` mixes the accent into the user bubble.
- `appearance.tech` (Show technical details) brings back model and tokens in the header and reply meta; off by default.
- Replies with a speaker line get `.has-who` (kept in `updateChatRow` via `d._hasWho`): a grid with the avatar in a left column.
- Reply row: versions, regenerate, rewrite, copy, bookmark, edit, delete, then ⋯ (`.act-dots`) toggling `.act-more` with labelled Read aloud and Add to memory; ⋯ hides when both are off. Every row button except Copy and ⋯ gets `data-chat-action` after it is added, so Stop re-enables it. Settings has Read aloud, Pin to story memory and Bookmark toggles (`hide-speak`, `hide-pin`, `hide-star`).
- Composer markup is `.composer > .composer-pill`. Settings (`#setBtn`) moved into the Chats drawer header. Agents with no chat, not pinned and not open fold under "More agents" (`showUnused`).

## New-device password (2026.12.10j)

- `GATE_CODE` in `core.js` (`gate-core`) holds `gate1:<salt>:<PBKDF2 hash>`; empty = off. The owner makes the code in Settings → New-device password and sends only the code.
- `GATE_OPEN` at the very top of `app.js` decides before anything is stored: browsers with existing data (`ds_agents`, `ds_key`, …) or `ds_gate_ok` pass; a new browser gets `ds_gate_wait` so its first-run data never counts. It stops bots and casual visitors, not someone reading the public source.
- `<meta name="robots" content="noindex, nofollow">` keeps the app out of search engines (a robots.txt under /Jsnen/ would be ignored).

## File attachments (2026.12.11a)

- 📎 Attach takes photos plus PDF (pdf.js 4.10.38 from jsDelivr, loaded on first PDF), Word .docx (own zip reader + DecompressionStream) and text/code files. `file-core` in `core.js`.
- Files ride in the same `pendingImages` list (items without `url`); messages get `files:[{name,size,text,truncated?}]`, workflow runs get `run.files`. `fileText()` appends them as `<file name="…">…</file>` wherever user text reaches the model (single, group, roleplay, every workflow role). Each file is capped at 150,000 characters.

## Setup Builder agent (2026.12.11e)

- Built-in `SETUP_BUILDER_AGENT` (`id: "builtin-setup-builder"`, emoji 🧩, name "Setup Builder", `think: "low"`, `moods: false`, `persona: "none"`, fixed text greeting) in `app.js`, added to `DEFAULT_AGENTS` and installed once for existing browsers via `ds_setup_builder_v1` (with `ds_setup_builder_v2` refreshing untouched prompts). Sits under "More agents" until chatted with; writes ready-to-paste `deepseek-agents-setup` JSON blocks for Paste a setup (plain `Speech:` / `Goals:` labels, situational voice across emotional states, 4–5 char-only example lines, `unknown` blind spots, `greetings` array, `shortName`, `fullName`, `pairBonds`, and all 8 character colors).

## Roleplay upgrades & Separate Personas (2026.12.11f–i)

- **What they don't know (`agent.unknown`, `#edUnknown`, `20261211f`):** Optional blind-spots field in the agent editor and Paste a setup (`unknown` / `doesNotKnow` / `blindSpots`). Sent via `unknownBlock()` in single chats and group chats so characters don't leak secrets or hidden lore.
- **Swipeable opening greetings + Blank start (`20261211g`):** `cardToChat()`, `buildSetup()`, and Agent editor (`#edAltGreetings`, separated by `---`) keep all greetings on `agent.greetings`. Opening messages use `greetingMessage()` with `versions` for every greeting plus a final `{content:"", blankStart:true}` slide; `swipeAction()` stops at the last slide without regenerating, and sending on Blank start drops the placeholder cleanly.
- **Spoken dialogue colour (`appearance.dialogueColor`, `#dialogueRow`, `20261211h`):** Off + 6 dark/light-tuned colours in Settings → Appearance with a live preview. `md()` wraps straight and curly quoted speech in `.dlg` (tinted on AI replies only, leaving code and links untouched).
- **Separate Personas (`ds_personas` + `ds_default_persona`, `#personaList`, `#personaSheet`, `#edPersona`, `20261211i`):** Manage your stack of saved personas in Settings with a Default toggle (syncs via `isSyncKey`). Agents store `agent.persona` separately (`undefined` = default, `"none"`, saved persona name, or custom `{name, description}`) and `buildSetup()` / `cardToChat()` no longer glue persona text into `agent.prompt`. `resolveAgentPersona()` feeds `agentInstructions()`, Draft my reply, Ideas, Continuity/Ask about it, and old-message retrieval. Utility built-in agents default to `persona: "none"`.
