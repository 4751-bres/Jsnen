# DeepSeek Agents 📱🤖

A tiny, mobile-first web app that connects **your DeepSeek API key** to any number of
custom **agents**, group chats, and reusable multi-agent workflows. Chat with one agent,
let several agents respond together, or run a structured work-and-critique pipeline from
your **phone's browser** — installable to the home screen.

No server, no build step, no dependencies. It's a static page (`index.html` with `styles.css`,
`core.js`, and `app.js`) that talks to the DeepSeek API directly from your browser (DeepSeek's API
allows browser/CORS requests). Once opened, it also works offline.

---

## How to use it on your phone (2 minutes)

You need to host the page somewhere public over HTTPS. The easiest free option is
**GitHub Pages**, which serves this repo directly.

### 1. Turn on GitHub Pages
1. Go to this repo on GitHub → **Settings** → **Pages**.
2. Under *Build and deployment* → *Source*, choose **Deploy from a branch**.
3. Branch: pick this branch (`claude/deepseek-api-agents-pjh5x7`) — or merge it into
   `main` and pick `main` — folder `/ (root)`. Click **Save**.
4. Wait ~1 minute. GitHub shows a URL like
   `https://<your-username>.github.io/Jsnen/`.

### 2. Open it on your phone
- Open that URL in Safari (iPhone) or Chrome (Android).
- Tap **⚙️ Settings** → paste your **DeepSeek API key** → **Save**.
  - Get a key at <https://platform.deepseek.com/api_keys>.
- Tap **☰** to pick an agent, group, or workflow, then start chatting.

### 3. (Optional) Install it like an app
- **iPhone:** Share button → *Add to Home Screen*.
- **Android:** Chrome menu → *Add to Home screen / Install app*.

That's it — it now behaves like a native app with its own icon.

---

## Features
- **Paste a setup** — 📖 Library → 📋 Paste a setup (or the clipboard icon beside Single agents) builds a whole story from one pasted JSON block: characters, a group chat or one-on-one chats, your persona, story memory and world info. It runs locally with no API request, repairs text damaged by copying on a phone, and you type your own character name in the app.
- **Who replies** — in a group, ⋯ → Who replies picks what happens after you send: the bottom buttons, Everyone in turn, Auto, Discuss, or Only one character. Any choice but Buttons hides the bar; send with an empty box to let them carry on, and @name still picks someone once.
- **Short and full names** — the agent editor has an optional *Name in the top bar and lists* (so long names don't fill the screen) and a *Full name* that is told to the AI.
- **Directed replies 🎬** — a reply written under the Director's *Next reply only* shows a 🎬 Directed chip beside it; tap it to see what you asked and how the character carried it out (✓). Regenerating or rewriting that reply keeps the same direction.
- **Director extras** — save your own presets (＋ Save as preset), hide or delete presets in *Edit presets*, note presets light up when they are in the note and a second tap takes them out, 🎲 Surprise me offers three twists to pick from, a **story plan** (one beat per line) steers the story beat by beat with "Plan 2/5" in the bar, and in groups each character can have its own note.
- **Continuity check** — ⋯ → Continuity compares the last 30 messages with story memory, world info and the characters (one request) and lists contradictions, each with a one-tap *Add fix to story memory*.
- **Words per reply** — set your own range per character in the agent editor (for example 40 to 90, or just a minimum or a maximum); it replaces the usual word target in every reply of that character.
- **Texting style** — agent editor → Chat style → Texting: the character writes short messages like on a phone, no *actions*, and each message shows as its own bubble.
- **Rewrite a reply** — the wand next to ↻ (or long-press → Rewrite) makes a new version of the same moment with a quick change: Shorter, Longer, More dialogue, Funnier, Angrier, Softer… or your own words. The original stays one ‹ away.
- **Relationships between characters** — in roleplay groups, turn on *Track how characters feel about each other* (group editor or ⋯ → Relationships): every character keeps a 0–100 feeling toward each of the others that changes with their replies and shapes how they treat each other.
- **Shared memory between chats** — ⋯ → Memory → *Share memory with other chats*: pick any chats, and each gets the other's pinned and learned facts as shared history (for example the same character in a group and in a one-on-one chat).
- **Automatic retry** — a reply that comes back blank, or where the character slips into assistant talk ("As an AI…", "I can't continue this roleplay"), is written again once by itself.
- **Clean replies** — hidden tracker lines the AI writes without being asked (like `[mood: …]` or `[bond: …]`) never show in the chat and are not sent back to the AI.
- **Private-thought continuity** — when 💭 thoughts are enabled, each character receives its own three most recent thought notes. New replies generate the hidden thought first and then the visible response. Thoughts follow reply versions and stay outside other characters' context.
- **Automatic encrypted backup** — once Sync has a GitHub token and password, automatic backup is on by default. Chat changes trigger a short delayed backup, and leaving the app triggers one immediately. The service worker attempts to finish after the page closes. Pending or offline backups retry on the next visit. Check ⚙️ Settings → Sync for the last result or to turn automatic backup off. Force-stopping the browser or losing connectivity can interrupt an upload.
- **Stable mood context** — the current mood is appended after conversation history so a mood change preserves the earlier request prefix for provider caching. Latency gains depend on the provider and have not been benchmarked.
- **Real-time clock per chat** — ⋯ → **Real-time clock**, between Duplicate and Clear chat, lets that chat use the device's current local date, time and timezone. It starts off. Fictional story time follows the scene.
- **Relevant old moments** — when history is limited, a local keyword search adds up to four relevant excerpts from older messages to the next request. It searches the active conversation and respects whispers and scene witnesses. Retrieval uses no additional API request.
- **Who’s here** — ⋯ → **Who’s here** in a group sets which characters are present. Away characters stop replying and miss new events. Returning characters retain what they witnessed earlier. Presence is recorded on new messages; older untracked messages are treated as shared.
- **Varied replies** — phrases repeated across a character's recent replies trigger a short style reminder for the next turn, encouraging different openings and gestures.
- **Image understanding** — attach up to four images with 📎, or paste a screenshot, in an agent or group chat. Send an image alone or add a question; in groups, choose a responder after sending. Use `deepseek-flash` (V4.1 Flash) for vision. Images are sent as actual image inputs, not filenames. JPEG, PNG, WebP, and GIF are accepted (GIF uses a still frame); images are resized to at most 1600 pixels and saved with the conversation in this browser. When the latest user turn includes an image, a short image-context instruction accepts fictional casting while keeping visible details distinct from story context. It does not demand an inventory or a lecture, and is not repeated on later text-only turns. Workflow attachments are not yet supported. Browser storage limits apply; a full-storage error preserves the draft.
- **Any API provider, per agent** — ⚙️ Settings → Other providers → **＋ Add provider** with presets for OpenRouter, OpenAI, Google Gemini, Groq, Mistral, xAI, a second DeepSeek account, Ollama and LM Studio (local, no key), or any OpenAI-compatible URL. **Load models** checks the connection and lists the models. Pick the provider and model in each agent's editor; DeepSeek stays the default. Thinking levels are translated for each provider (DeepSeek thinking, OpenRouter reasoning, OpenAI/Gemini reasoning effort). Provider keys stay in this browser and are never exported in backups.
- **Web search with sources (Exa)** — add an Exa key in ⚙️ Settings, then tap ＋ → 🌐 Web beside the message box (or tick *Always search the web* in an agent's editor). Before replying, the app writes a search query from the conversation, searches the web with Exa, and gives the agent the top 5 results. Replies cite facts as tappable [1] [2] markers, with a small folded "🌐 5 sources" pill at the end of the message — tap it to see the list. Group members answering the same message share one search. Exa's REST API only accepts browser requests from sites on its allow-list (GitHub Pages is not), so the app automatically switches to Exa's hosted search endpoint (mcp.exa.ai), which works from any site with the same key. The Exa key is never exported in backups.
- **Chat options (⋯ in the header)** — download the current chat as a plain **.txt** file (times, day breaks, speaker names, the roleplay opening, and web sources; opens in any notes or text app), **Share as text** to another app on phones that support it, download as Markdown, duplicate, or clear the chat.
- **Scene director** — ⋯ → Scene director (or the Director chip in roleplay groups) steers the story without writing it into the chat. *Next reply only* is a one-time direction ("A power cut plunges the house into darkness"), used by the next finished reply and then cleared; 🎲 **Surprise me** asks for a fitting plot twist that uses where the characters stand (their current moods and ❤ closeness, and the current chapter), and one-tap presets cover Time skip, New place, New character, Confession and End scene. The *Author's note* stays on for the chat (slow burn, present tense, more dialogue, never speaking for you…) with one-tap presets. Both are sent after the latest message, where models follow them most closely, and a strip above the message box shows what is active.
- **Story memory from the chat** — every six completed replies, single-agent and group chats review recent turns for one lasting change worth saving. The review uses the normal reply request. Open ⋯ → **Memory** → **Learned automatically** to review or forget an entry. Use **Learn important facts automatically** to control future learning per chat. Memories follow the active reply versions and branches, and notes learned from whispers stay scoped to their character. Pin your own facts, or use **Suggest new facts from the chat** to review suggestions from the last 40 public messages (one request).
- **Memory maintenance** — every 24 successful messages (user and character turns combined), an ordinary reply also reviews existing learned memories. It can merge duplicates and revise outdated facts using a quoted passage from recent conversation; it does not erase important past events merely because they are over. The Pinned facts box and newly pinned group-message facts are protected. Original notes remain in message history, so changing reply versions or branching restores the corresponding memory state. Private reviews only change memories in that character's scope. Failed or cut-off replies never apply updates. This adds prompt/output tokens to the existing request, not a separate API call, and follows the same automatic-learning switch.
- **Appearance** — ⚙️ Settings: accent colour (Blue, Violet, Rose, Crimson, Amber, Teal, Green; tuned for dark and light themes), text size (Small to Huge), reading font (System, Book serif, Typewriter), compact or comfortable spacing, and AI replies in bubbles.
- **Chat backgrounds** — ⋯ → Chat background: your own photo or an ambience (Dusk, Ocean, Forest, Ember, Rose, Night sky) behind each chat, with a dim slider; one can be the default for every chat. Replies switch to frosted bubbles over a background so they stay readable. Backgrounds are kept with the chat and included in backups.
- **Inner thoughts 💭** — turn on *Reveal inner thoughts* in a roleplay group (or a single agent's editor) and each reply carries the character's private thoughts, folded under the message (tap to read). They are lifted out of the story text, never sent to the other characters, and included in .txt exports.
- **World info editor** — ⋯ → World info adds keyword-triggered lore to any agent or group (places, families, history, secrets). An entry is sent only when one of its keywords appears in the last few messages, or always if you choose; a green dot shows what the next reply will receive. Group chats combine the group's world info with each character's own (including lorebooks from imported cards).
- **Quick model switch** — tap the chat title to change the agent's provider, model, thinking level and temperature on the spot; in groups, pick the character first.
- **Character colours** — in group chats every character gets their own name colour (and a coloured edge on bubbles), picked automatically or chosen in the agent editor, with variants tuned for dark and light themes.
- **Auto-read replies** — ⚙️ Settings → *Read new replies aloud automatically* reads each new reply in the open chat with that character's voice; several characters in a row are queued, not cut off.
- **Roomy message box** — 📎 Photo, 🌐 Web search and ✨ Write for me live behind one ＋ button (a dot on ＋ shows web search is on), so the box gets the width. The app resizes above the phone keyboard, so new lines never slide under it, and character chips step aside while you type.
- **Chapters** — ⋯ → Chapters starts a named chapter ("The storm") that begins with the next message, shown as a title break in the chat. The sheet lists every chapter with **Go** to jump there; the characters are told which chapter the story is in, and .txt downloads include the breaks.
- **Export character cards** — the agent editor's *Export as character card (.png)* saves the agent as a V2 card (the photo, or the emoji and name on a gradient) with the prompt, first greeting and world info embedded. Import it back here or in SillyTavern, Janitor and other card-compatible apps.
- **Relationship meter ❤** — turn on *Track relationships* in a roleplay group (or an agent's editor): each character keeps a 0–100 closeness to your character (hostile → wary → neutral → warm → close → devoted) that moves with the story, shown as ❤ 64 +4 under their replies and fed back so warmth stays consistent. The Moods sheet shows each character's current ❤ level, what it means (Warm, Close…), the change since the first reply and a small line of how it moved.
- **Reply notifications 🔔** — ⚙️ Settings → *Notify me when a reply is ready*: when you switch apps or lock the phone while a reply is being written, a notification shows who replied and the first lines; tap it to open that chat. Works in Samsung Internet and Chrome on Android (allow notifications when asked).
- **Better installs on Samsung Internet** — real PNG app icons (including a maskable one for the home screen) and a declared colour scheme so the browser's own dark mode doesn't repaint the app.
- **Share into the app (Android)** — once installed (Samsung Internet: menu → *Add page to* → *Home screen*, or Chrome → *Install app*), DeepSeek Agents appears in Android's share sheet: share a screenshot, photo, link or text from any app and it lands in the message box of the open chat, ready to send. Long-press the app icon for shortcuts: Last chat, Scenario library, Import a character card.
- **Swipe replies** — on a phone, swipe an AI reply left to see the next version, or, on the newest reply, to generate a new one; swipe right to go back. A tiny vibration confirms it (like SillyTavern/Janitor swipes).
- **Icons without emoji** — clear the emoji box in any agent, group or workflow editor and it shows the name's initials ("GA") in a colour picked from the name; or type letters ("Dev", "NY") to use them as the icon. Emoji still work as before.
- **Typing indicator** — while a reply hasn't started, the bubble shows "Nadia is typing…" with animated dots; if the provider is only sending keep-alives (busy servers), it says "DeepSeek is busy — still waiting · 45s" instead of an empty bubble.
- **💡 Ideas** — ＋ → Ideas suggests three different next moves in your own voice (one bold, one careful, one playful) above the message box; tap one to put it in the box and edit or send it. One small request.
- **App lock 🔒** — ⚙️ Settings → *App lock with a PIN*: a 4–8 digit PIN screen when the app opens and when you come back after a chosen time (immediately to 1 hour). Notifications then only say "New reply". Wrong PINs slow down after 5 tries; *Forgot PIN?* removes the lock after a 30-second wait without touching chats. The PIN is stored as a salted hash and never exported.
- **Bookmarks ★** — tap a message, then ☆ to bookmark it (a small ★ appears in its info line). ⋯ → Bookmarks lists them with who said it, when, and a preview; tap one to jump there.
- **Chat stats** — ⋯ → Stats: messages and words on each side, days the chat has run, the longest reply, tokens read and written by the AI, and in groups a bar chart of who talks most.
- **Edge swipe** — on a phone, drag from the left edge (or anywhere on the top bar) to pull the chat list in; drag it back to close. It follows your finger and snaps open or shut.
- **Long-press menu** — long-press any message (right-click on a computer) for Copy, Edit, Bookmark, Read aloud, To memory, Regenerate, Branch from here and Delete.
- **Branch from here** — start a new chat with the story up to a chosen message, carrying its director notes, chapters so far and background; the original chat stays untouched. Great for trying a different path in a roleplay.
- **Sync between devices** — ⚙️ Settings → Sync chats…: give each device a name, paste a GitHub token with only the *gist* permission, and choose a sync password (same on every device). **⬆ Upload this device** saves its chats as an encrypted private Gist in your own GitHub account; **⬇ Get synced chats** on another device lets you **Merge** (keep both; the newer copy of each chat wins, with its chapters, director notes and background) or **Replace this device**. Everything is encrypted on the device first; looks, text size, Phone, app lock and API keys stay per device.
- **Characters message you first 💌** — in an agent or group editor, *Messages you first*: Off, Rarely (after 12 h away, once a day), Sometimes (4 h, up to 3 a day) or Often (1 h, up to 6 a day). When you open the app or come back to that chat after being away, the character (in groups, the one who spoke last) has written to you first. Works while the app is open; a website cannot send messages while it is closed.
- **Whisper 🤫** — in group chats, ＋ → Whisper → pick a character: your line and their reply are private to that character; the others never see them in their context. Shown with a dashed bubble; tap ✕ on the strip to stop whispering.
- **"Previously…" recap** — open a chat with 8+ messages after 6+ hours away and a short catch-up card appears above the message box: where things stand, how the characters feel, open threads. One small request, cached per chat; ✕ hides it; ⚙️ Settings can turn it off.
- **Find in chat** — ⋯ → Find (or Ctrl+F on a computer): search the whole chat, including older messages not loaded on screen, ignoring case and accents; ↑ ↓ (or Enter / Shift+Enter) jump between matches, which are highlighted.
- **Type while it replies** — while a reply is streaming, type your next message: the send button turns into ⏳ and queues it, and it sends by itself as soon as the reply finishes (a strip shows what is queued; ✕ cancels and puts the text back). With an empty box the button is still Stop.
- **Story clock 🌙** — in a roleplay group's editor, *Story clock*: characters keep track of the day, time and weather (shown in the chat header, e.g. "🌙 Day 1 · 1:40 a.m. · storm") and keep them consistent, moving time on only when the story does.
- **Max** — a built-in plain human male friend: casual, funny, honest, with his own life; talks like a friend texting, never like an assistant.
- **Mature content on by default** — ⚙️ Settings → *Mature content on by default (I'm an adult)* (on): every agent, roleplay group and imported card gets mature mode and mature moods with no extra confirmations, and the app adds no content limits to the prompts. All characters are adults. DeepSeek's own service rules still apply on its side.
- **First message** — in the agent editor: *You start*, *The agent starts* (written fresh by the AI each time; the default for new agents) or *The agent starts with a fixed greeting* (instant, no request). Used whenever a chat with that agent is new or cleared.
- **Multiple agents** — ships with General Assistant, Coder, Deep Reasoner, Writer,
  Translator, and Sexual-health Therapist. The therapist is a fictional adult AI character for sexual-health and relationship conversations, not a licensed clinician. It is also added once for existing users without replacing their agents or chats. Like other agents, it can be edited or deleted. Add/edit/delete your own (icon, name, system prompt, model, thinking,
  temperature).
- **Character narration** — single-agent and roleplay-group requests label the responding speaker `[char]` and the user `[user]`; other group characters have named labels. These are added to the API context, leaving saved messages and copied text unchanged. Character instructions encourage a direct first-person voice. Single-asterisk `*actions*` are scene events, displayed in italics: characters react to what happened without silently rewriting the user's actions. Character reactions can still include disagreement. The configured API controls its responses.
- **Group chats** — select several agents, ask a question, then choose one responder or
  tap **Everyone** to hear from every member in order. Other ways to choose who speaks:
  - **@mentions** — write `@Name` (or `@NameWithoutSpaces`) and the mentioned members reply in
    the order you mentioned them.
  - **🎯 Auto** — one small extra request picks the most fitting next speaker.
  - **💬 Discuss ×N** — members reply to each other for N rounds (set per group, 1–10), starting
    after whoever spoke last and never repeating a speaker back to back.
  - **⏭ Skip** — while several members reply in turn, skip only the current speaker; the
    chips show who is replying and who is next.
  - **Speaking order** — in the group editor, ↑ / ↓ set the order used by Everyone and Discuss.
- **Roleplay groups** — turn any group into a persistent scene with your character, one
  character sheet per AI agent, an optional opening scene, and **Continue scene** for
  sequential character replies. Mature roleplay is an explicit browser-local preference;
  the app sends no separate moderation request and the configured API controls its responses.
- **Multi-agent workflows** — build a 2–5-role pipeline from Research, Coding, or
  Decision templates and assign any existing agent to each editable role.
- **Human review checkpoint** — work and critique roles run automatically, then pause so
  you can inspect results, retry a role, add guidance, cancel, or approve final synthesis.
- **Safe recovery** — stop and resume the current role; interrupted runs recover as
  stopped after reload instead of silently restarting API requests.
- **Model per agent** — `deepseek-flash` (DeepSeek-V4.1-Flash-1017: fast, cheap, sees images) or `deepseek-v4-pro`
  (flagship reasoning, text only).
  Type any model name your key can access.
- **Thinking mode per agent** — Off / Low / Medium / High. Reasoning streams into a
  collapsed **Reasoning** disclosure above the answer; open it only when you want to see it.
  The built-in therapist defaults to Off, including a one-time update for existing installs; subsequent manual changes are preserved. Fictional scene replies use 80–120 words as a flexible default. Characters can exceed it whenever the scene, dialogue, emotional development or explanation needs more room, without waiting for an explicit request. Simple replies can be shorter. Guidance against padding and repetition remains, with at most one relevant question.
- **Streaming replies** with a stop button.
- **Responsive long chats** — streaming refreshes only the active reply, with batched screen updates. Scroll up freely while a reply arrives; **↓ Latest** returns to the bottom. The screen initially shows the latest 40 messages, with **Load earlier messages** to display more. This display batching does not shorten saved conversations or the history sent to the AI. Collapsed reasoning is rendered only when opened, and images load lazily.
- **Copy any message** — use the small bottom-right copy button on your messages or the AI's replies. Copies the original text, including `*actions*` and code, without reasoning or speaker labels. Image-only messages have no text to copy.
- **Replies keep going when you leave** — once the app has loaded, replies stream through its service
  worker, so switching apps, locking the phone, or Android closing the page does not stop them. Come back
  and the reply is there (a closed page adds it with "A reply arrived while you were away"). If the phone
  stops the background worker too (after several minutes away), the text so far is kept with Continue.
  The API key is never stored in the background copy.
- **Calmer reading** — message buttons appear on the latest message, or on the one you tap (hover with a
  mouse); in roleplay, token counts show only on the tapped message. The reply bar starts with Continue
  scene in roleplay and fades at the edge when more buttons are off-screen.
- **Chat list as an inbox** — each chat shows its last message, who sent it, and when; Recent order by
  default; groups first, workflows last; characters that only belong to a scene are folded under
  "Scene characters". Pin and edit buttons show on the open chat (or on hover).
- **Message buttons setting** — ⚙️ Settings → Message buttons turns the Read aloud 🔊 and Pin to story
  memory 📌 buttons on or off in every chat (both on by default; saved memory and voices are kept).
- **Story memory** — each agent and group has a Story memory box (one fact per line) that is always sent
  to the characters; the 📌 button on any message adds it there in one tap. Keyword lore from imported
  cards is now used: entries whose keywords appear in the last few messages are sent as world info.
- **Personas** — save your own character (name and description) with **Save as persona** in a roleplay
  group's editor, then pick it from **Saved persona** in any scene. The Scenario library and card import
  suggest saved names and bring the persona's description into the new scene.
- **Read aloud** — the 🔊 button on AI messages reads the reply with the device's built-in voices (free,
  works offline); tap again to stop. Each character gets its own voice automatically (female-named voices
  preferred when the device has them), or pick one with Test in the agent editor.
- **Write my reply** — the ✨ button beside 📎 drafts your next message in your own voice (your roleplay
  character's description and recent lines guide it). Type a rough idea first and the draft builds on it.
  The draft lands in the message box to edit or send; nothing is sent until you do.
- **Save & regenerate** — when you edit one of your messages, the editor offers Save & regenerate, Save,
  and Cancel. Save & regenerate saves your edit and asks for a new AI reply to it; the previous reply and
  everything after it stay available as a version (‹ ›).
- **Delete messages** — the 🗑 button under any message in single-agent, group and roleplay chats removes
  it (with all its versions) immediately; **Undo** in the toast brings it back for a few seconds.
- **Edit and reply versions** — in single-agent and group chats, use ✎ to edit either side and ↻ to request another AI reply (one API request). Use ‹ / › to switch saved versions. Regenerating an earlier reply starts a new branch; the old version retains its later conversation, restored when you switch back. Manual edits keep later messages and save the original version too. Versions survive reloads in browser storage. Workflow messages instead use their existing role-retry controls.
- **Duplicate agents** to create quick prompt/model variants.
- **Copy a personal chat to a group** — ⋯ → Copy to group keeps the original and creates a separate group with the same agent, transcript, images, reply versions, story memory, Director notes, chapters, background and saved summary. Group settings open immediately so you can name the group and add another agent. Previous replies stay attributed to the original agent, including older reply branches. Group members use their existing agent settings.
- **Duplicate chats** — ⋯ → Duplicate chat creates and opens an independent copy of the current chat, including attachments and reply versions. Single-agent copies also copy the agent settings; group copies keep the same member agents with separate group settings and history. Completed workflow transcripts can be copied into a fresh workflow. Copies remain in this browser and use additional storage.
- **Full conversations saved** per agent, group, and workflow (in your browser), without a message-count cutoff. Single-agent and group requests include the entire active conversation, including attached images; inactive reply versions remain saved but are not sent. The provider's context limit and browser storage quota still apply. History is never silently shortened to fit either limit. Previously discarded messages cannot be recovered from storage.
- **Reasoning floor for new agents** — new and duplicated agents start at Low thinking (Off is not offered when creating); existing agents can still be switched to Off.
- **Clean context** — failed, stopped-before-output, and empty replies stay visible but are never sent back to the model.
- **Token usage** — each reply shows input/output tokens and the header shows the chat's running
  total. Replies cut off by the length limit are flagged; ⏵ continues the latest one in place.
- **History limits** — ⚙️ Settings → *History sent to the AI* sets the default: **Unlimited —
  entire conversation** (the default) or the last 20/50/100 messages, optionally with a running
  summary of older ones (one short extra request about every 10 messages). Each agent, group, and
  workflow editor can override it, so a big chat can stay Unlimited while others send less.
  Workflows give each role the earlier conversation under the same setting. Saved chats are never
  shortened; the model's context window still applies.
- **Search, pins, and sorting** — the ☰ drawer searches names and message text (tap a result to jump
  to the message), 📌 pins items to the top, and sorts by Manual, Recent, or A–Z.
- **Undo clear** — ⋯ → Clear chat clears immediately and offers **Undo** for a few seconds.
- **Reply length per agent** — Provider default (DeepSeek: 8K tokens, 64K with thinking), Long
  (32K), Very long (128K), or Maximum (384K). Only an upper bound; you pay for what is written.
- **Thinking levels** — exactly DeepSeek's official modes: Off (non-thinking), Low, High (DeepSeek's
  default), and Max. Agents previously set to Medium were already running as High and are now shown as High. Temperature is
  only sent with thinking off, since DeepSeek's thinking mode does not support it.
- **Safer replies** — busy/overloaded errors (429/5xx) retry twice automatically; if the connection
  drops mid-reply, the text written so far is kept and ⏵ finishes it; provider stops (content filter,
  capacity) are labelled; errors say what to do (wrong key, empty balance, chat too long).
- **Import character cards** — the ⬆ button beside Single agents reads Tavern/SillyTavern cards (PNG with
  embedded data, or JSON; V1, V2, V3 and older Pygmalion fields). A preview shows the picture, creator, tags
  and greetings; choose the greeting, start as a roleplay scene or single chat, enter your name for
  `{{user}}`, and confirm you are an adult for mature cards. The agent gets the card's picture, a prompt
  built from its system prompt, description, personality, scenario, always-on lore and example dialogue,
  and mood tracking; the chat opens with the greeting. Keyword lore entries are stored for later use.
  Any agent can also get a picture in its editor. One-character scenes reply automatically.
- **Scenario library** — the 📖 button beside Group chats in the drawer offers ready-made mature roleplay
  scenes (Last Call, Overnight Deadline, The Masquerade, Snowed In, The Arrangement, Neon Rain). Enter your
  character name and confirm you are an adult; adding one creates its characters as agents (temperature
  1.3, mood tracking with mature moods) and a roleplay group with the setting, opening scene, mature mode,
  and moods on. All characters are adult women; everything stays editable.
- **Character moods** — in roleplay groups (on by default) and single agents that opt in, each reply
  ends with a hidden `[mood: name N]` tag that the app removes and shows as a coloured chip with an
  intensity bar (calm, happy, playful, affectionate, shy, curious, confident, jealous, sad, anxious,
  angry, cold; 1–10). Mature moods (flirty, teasing, passionate, horny, needy, dominant, submissive,
  satisfied) are added only for roleplay groups with Mature roleplay
  on (adult-confirmed) or single agents with "Include mature moods"; elsewhere they fall back to the nearest
  general mood. **Moods** (the
  reply bar in roleplay, the heart in a single agent's header) shows each character's recent moods and
  lets you set a mood for their next reply. No extra requests; the mood is the model's own reading.
- **Message times** on every new message, and **Copy** buttons on code blocks.
- **Per-chat drafts** — unsent text stays with its own chat and survives reloads.
- **Roleplay opening scene** is sent to the characters and stays pinned at the top of the chat.
- **Delete confirmations** show how many messages would be lost.
- **Multiple tabs** — the installed app and a browser tab stay in sync instead of overwriting each other.
- **Settings extras** — storage used, last backup date, *Check key & balance*, export the current
  chat as Markdown, and a gentle reminder when there is no recent backup.
- **Formatting** — headings, bullet lists, quotes, and pipe tables render in replies.
- **Midnight Ink design** — calm dark theme with a matching light theme (⚙️ Settings → Theme:
  match the device, dark, or light); AI replies read like a document, your turns are bubbles; speaker
  names are blue for work, teal in groups, amber in roleplay; line icons throughout; on screens
  ≥ 900 px the chat list becomes a permanent sidebar and sheets open as centred panels. Design
  canvas and brief: `docs/design-brief.md`.
- **Backup** — ⚙️ Settings → Export/Import saves or restores agents, groups, workflows, and all chats as JSON. The API key is never exported; import keeps the current key.
- **Everything local** — your API key and settings live in your browser's `localStorage`;
  conversations live in its IndexedDB (much larger than `localStorage`; existing chats move there
  automatically on first load, and the browser is asked to keep the data persistent). Nothing is
  sent anywhere except the configured DeepSeek-compatible API.

## How workflows run

1. Choose **Research**, **Coding**, or **Decision**, then edit the 2–5 role assignments
   if needed.
2. Submit one task. Work roles respond first, followed by critique roles, sequentially.
3. At the review checkpoint, inspect every labeled output. You can retry any earlier role
   (which clears stale downstream outputs), add synthesis guidance, or cancel.
4. Tap **Approve & synthesize** to run the final role and produce one corrected answer.

Each role response is one API request, and final synthesis is one additional request. The
review screen shows that next-request cost in plain language; the app does not guess a
currency price. Workflow definitions, structured run state, outputs, and recovery status
remain in this browser's `localStorage`.

## Models (as of July 2026)
DeepSeek **V4** is the current generation (released 24 Apr 2026), both with a **1M-token
context**:

| Model | Use for |
|---|---|
| **`deepseek-flash`** | fast, cheap everyday chat, and the only model that reads images |
| **`deepseek-v4-pro`** | flagship reasoning/coding/agents, text only |

**Thinking mode** is toggled per agent in the app. Under the hood it sends
`"thinking": {"type": "enabled"}` + `"reasoning_effort"` on the request; the
chain-of-thought comes back in `reasoning_content`.

> ⚠️ The older **`deepseek-chat`** and **`deepseek-reasoner`** names are **retired after
> 24 Jul 2026** (they just route to `deepseek-flash`). `deepseek-v4-flash` still works as an
> alias for `deepseek-flash`, but the app ships the current name. Any future model your key gets access to also works — just type its id into
> the agent's **Model** field.

## Security note
Because the page calls DeepSeek directly from the browser, your API key is stored on the
device. That's fine for personal use on your own phone. Don't publish the page with your
key baked in, and don't share the device. If you'd prefer the key to never touch the
browser, host a tiny proxy (e.g. a Cloudflare Worker / Vercel function) that holds the
key server-side and point **Settings → API base URL** at it — the app speaks the standard
OpenAI-compatible `/chat/completions` protocol.

## Local preview (optional)
Workflow tasks support uploaded or pasted images, including image-only tasks. Images travel to every role and survive retry/resume. Choose an image-capable model (such as `deepseek-flash`) for every role before attaching images; the existing Pro guard remains in place.

In the workflow editor, expand **Independent agent settings** on a role to edit its name, system prompt, model, temperature, and thinking. Existing workflows snapshot their assigned agents; subsequent changes to ordinary chat agents do not alter those snapshots. **Copy settings from chat agent** explicitly replaces a role's snapshot. Settings remain browser-local, like conversations.

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```
