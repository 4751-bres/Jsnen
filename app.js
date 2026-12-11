"use strict";
const $ = s => document.querySelector(s);
// New-device password: decided before the app writes anything, so a new browser's first-run data doesn't count.
const GATE_OPEN=(()=>{
  try{
    const gate=gateConfig(),keys=Object.keys(localStorage);
    if(gateOpenFor(keys,gate)){if(gate)localStorage.setItem("ds_gate_ok","1");return true;}
    localStorage.setItem("ds_gate_wait","1");return false;
  }catch(e){return true;}
})();
// Line icons (24px grid, stroke = currentColor); styled by svg.i in styles.css.
const ICONS={
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  star:'<path d="M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.9l-5.3 2.7 1-5.8-4.2-4.1 5.9-.9z"/>',
  wand:'<path d="M4 20L14.5 9.5M13 4.5v2M17.5 9h2M16.8 5.2l-1.4 1.4M19 3.5l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5z"/>',
  sparkle:'<path d="M12 4l1.8 5.2L19 11l-5.2 1.8L12 18l-1.8-5.2L5 11l5.2-1.8z"/>',
  clapper:'<path d="M4 11h16v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 11L3.2 7.6 18.6 3.8l.8 3.4z"/><path d="M8.2 6.6l2.4 3.1M13.2 5.4l2.4 3.1"/>',
  note:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
  dice:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2"/><circle cx="15" cy="15" r="1.2"/><circle cx="15" cy="9" r="1.2"/><circle cx="9" cy="15" r="1.2"/>',
  globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.3 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.3-3.5-8.5s1.1-6.1 3.5-8.5z"/>',
  copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  regen:'<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/>',
  play:'<path d="M8 5.5l10 6.5-10 6.5z"/>',
  pencil:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  chevL:'<path d="M15 6l-6 6 6 6"/>',chevR:'<path d="M9 6l6 6-6 6"/>',
  up:'<path d="M12 19V5M6 11l6-6 6 6"/>',down:'<path d="M12 5v14M6 13l6 6 6-6"/>',
  send:'<path d="M12 19V5M6 11l6-6 6 6"/>',stop:'<rect x="7" y="7" width="10" height="10" rx="2"/>',
  pin:'<path d="M9 4h6M10 4v6l-3 4h10l-3-4V4M12 14v6"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 20a6 6 0 0 0-2.6-5"/>',
  target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
  discuss:'<path d="M4 5h11v8H9l-4 3v-3H4z"/><path d="M18 9h2v8h-1v3l-4-3h-4v-1"/>',
  book:'<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z"/>',
  skip:'<path d="M5 5.5l9 6.5-9 6.5z"/><path d="M18 5v14"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  dots:'<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>',
  trash:'<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>',
  speaker:'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'
};
function icon(name){return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+(ICONS[name]||"")+'</svg>';}
// Theme: "" follows the device; "dark"/"light" force one. Applied before first paint of the chat.
function applyTheme(value){
  const root=document.documentElement;
  if(value)root.dataset.theme=value;else delete root.dataset.theme;
  const light=value==="light"||(!value&&matchMedia("(prefers-color-scheme: light)").matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content",light?"#f5f6fa":"#0b0f17");
}
try{applyTheme(localStorage.getItem("ds_theme")||"");}catch(e){applyTheme("");}
const store = {
  get k(){return localStorage.getItem("ds_key")||""},        set k(v){localStorage.setItem("ds_key",v)},
  get base(){return localStorage.getItem("ds_base")||"https://api.deepseek.com"}, set base(v){localStorage.setItem("ds_base",v)},
  get model(){return localStorage.getItem("ds_model")||"deepseek-flash"}, set model(v){localStorage.setItem("ds_model",v)},
  get agents(){try{return JSON.parse(localStorage.getItem("ds_agents"))||null}catch(e){return null}}, set agents(v){localStorage.setItem("ds_agents",JSON.stringify(v))},
  get groups(){try{return JSON.parse(localStorage.getItem("ds_groups"))||[]}catch(e){return []}}, set groups(v){localStorage.setItem("ds_groups",JSON.stringify(v))},
  get workflows(){try{return normalizeStoredWorkflows(JSON.parse(localStorage.getItem("ds_workflows")))}catch(e){return []}}, set workflows(v){localStorage.setItem("ds_workflows",JSON.stringify(v))},
  get cur(){return localStorage.getItem("ds_cur")||""}, set cur(v){localStorage.setItem("ds_cur",v)},
  get kind(){return localStorage.getItem("ds_kind")||"agent"}, set kind(v){localStorage.setItem("ds_kind",v)},
  get ctxLimit(){return Number(localStorage.getItem("ds_ctx_limit"))||0}, set ctxLimit(v){localStorage.setItem("ds_ctx_limit",String(v||0))},
  get ctxSummary(){return localStorage.getItem("ds_ctx_summary")==="1"}, set ctxSummary(v){localStorage.setItem("ds_ctx_summary",v?"1":"0")},
  get pins(){try{return JSON.parse(localStorage.getItem("ds_pins"))||[]}catch(e){return []}}, set pins(v){localStorage.setItem("ds_pins",JSON.stringify(v))},
  get personas(){try{const p=JSON.parse(localStorage.getItem("ds_personas"));return Array.isArray(p)?p:[]}catch(e){return []}}, set personas(v){localStorage.setItem("ds_personas",JSON.stringify(v))},
  get defaultPersona(){return localStorage.getItem("ds_default_persona")||""}, set defaultPersona(v){if(v)localStorage.setItem("ds_default_persona",v);else localStorage.removeItem("ds_default_persona")},
  get notifyReplies(){return localStorage.getItem("ds_notify")==="1"}, set notifyReplies(v){localStorage.setItem("ds_notify",v?"1":"0")},
  get autoSpeak(){return localStorage.getItem("ds_auto_speak")==="1"}, set autoSpeak(v){localStorage.setItem("ds_auto_speak",v?"1":"0")},
  get showSpeak(){return localStorage.getItem("ds_show_speak")!=="0"}, set showSpeak(v){localStorage.setItem("ds_show_speak",v?"1":"0")},
  get showPin(){return localStorage.getItem("ds_show_pin")!=="0"}, set showPin(v){localStorage.setItem("ds_show_pin",v?"1":"0")},
  get showStar(){return localStorage.getItem("ds_show_star")!=="0"}, set showStar(v){localStorage.setItem("ds_show_star",v?"1":"0")},
  get providers(){try{const p=JSON.parse(localStorage.getItem("ds_providers"));return Array.isArray(p)?p:[]}catch(e){return []}}, set providers(v){localStorage.setItem("ds_providers",JSON.stringify(v))},
  get modelCache(){try{return JSON.parse(localStorage.getItem("ds_models"))||{}}catch(e){return {}}}, set modelCache(v){localStorage.setItem("ds_models",JSON.stringify(v))},
  get exaKey(){return localStorage.getItem("ds_exa_key")||""}, set exaKey(v){if(v)localStorage.setItem("ds_exa_key",v);else localStorage.removeItem("ds_exa_key")},
  get webOn(){return localStorage.getItem("ds_web_on")==="1"}, set webOn(v){localStorage.setItem("ds_web_on",v?"1":"0")},
  get appearance(){try{return normalizeAppearance(JSON.parse(localStorage.getItem("ds_appearance")));}catch(e){return normalizeAppearance(null);}},
  set appearance(v){localStorage.setItem("ds_appearance",JSON.stringify(normalizeAppearance(v)));},
  get sort(){return localStorage.getItem("ds_sort")||"recent"}, set sort(v){localStorage.setItem("ds_sort",v)},
  get activity(){try{return JSON.parse(localStorage.getItem("ds_activity"))||{}}catch(e){return {}}},
  touch(id){try{const a=this.activity;a[id]=Date.now();localStorage.setItem("ds_rev_"+id,String(a[id]));localStorage.setItem("ds_activity",JSON.stringify(a));}catch(e){/* Sorting and sync hints only. */}},
  // Conversations, runs, and summaries are large: IndexedDB holds them when available (records mirrors it in memory
  // as JSON strings so reads stay synchronous); otherwise they fall back to localStorage.
  records:null,db:null,onWriteError:null,
  channel:typeof BroadcastChannel!=="undefined"?new BroadcastChannel("ds-agents"):null,
  isBigKey(k){return /^ds_(conv|run|sum|bg)_/.test(k);},
  raw(k){return this.records?(this.records.has(k)?this.records.get(k):null):localStorage.getItem(k);},
  setRaw(k,v){
    if(!this.records){localStorage.setItem(k,v);return;}
    this.records.set(k,v);this.persist(tx=>tx.objectStore("kv").put(v,k));this.channel?.postMessage({k,v});
  },
  removeRaw(k){
    if(!this.records){localStorage.removeItem(k);return;}
    this.records.delete(k);this.persist(tx=>tx.objectStore("kv").delete(k));this.channel?.postMessage({k,v:null});
  },
  bigKeys(){
    if(this.records)return [...this.records.keys()];
    const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(this.isBigKey(k))keys.push(k);}return keys;
  },
  persist(write){
    try{const tx=this.db.transaction("kv","readwrite");write(tx);tx.onerror=tx.onabort=()=>this.onWriteError?.(tx.error);}
    catch(error){this.onWriteError?.(error);}
  },
  // Replace every large record atomically (used by backup import).
  replaceBig(entries){
    if(!this.records){for(const k of this.bigKeys())localStorage.removeItem(k);for(const [k,v] of entries)localStorage.setItem(k,v);return Promise.resolve();}
    return new Promise((resolve,reject)=>{
      const tx=this.db.transaction("kv","readwrite"),kv=tx.objectStore("kv");kv.clear();for(const [k,v] of entries)kv.put(v,k);
      tx.oncomplete=()=>{this.records=new Map(entries);this.channel?.postMessage({reload:true});resolve();};tx.onerror=tx.onabort=()=>reject(tx.error||new Error("Storage error"));
    });
  },
  init(){
    if(typeof indexedDB==="undefined")return Promise.resolve(false);
    return new Promise(resolve=>{
      let request;try{request=indexedDB.open("ds-agents",1);}catch(e){resolve(false);return;}
      request.onupgradeneeded=()=>request.result.createObjectStore("kv");
      request.onerror=()=>resolve(false);
      request.onsuccess=()=>{
        const db=request.result,tx=db.transaction("kv","readwrite"),kv=tx.objectStore("kv"),records=new Map();
        const cursor=kv.openCursor();
        cursor.onsuccess=()=>{
          const c=cursor.result;if(c){records.set(String(c.key),c.value);c.continue();return;}
          // One-time move from localStorage; IndexedDB wins if both somehow exist.
          const legacy=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(this.isBigKey(k))legacy.push(k);}
          for(const k of legacy)if(!records.has(k)){const v=localStorage.getItem(k);records.set(k,v);kv.put(v,k);}
          tx.oncomplete=()=>{for(const k of legacy)localStorage.removeItem(k);this.db=db;this.records=records;navigator.storage?.persist?.().catch(()=>{});resolve(true);};
        };
        tx.onerror=tx.onabort=()=>resolve(false);
      };
    });
  },
  run(id){try{return normalizeRunAfterReload(JSON.parse(this.raw("ds_run_"+id)))}catch(e){return null}},
  saveRun(id,v){if(v)this.setRaw("ds_run_"+id,JSON.stringify(v));else this.removeRaw("ds_run_"+id)},
  clearRun(id){this.removeRaw("ds_run_"+id)},
  conv(id){try{return JSON.parse(this.raw("ds_conv_"+id))||[]}catch(e){return []}},
  saveConv(id,m){this.setRaw("ds_conv_"+id,JSON.stringify(m));this.touch(id);try{this.setPreview(id,previewOf(m));}catch(e){/* List preview only. */}if(typeof scheduleAutoSync==="function")scheduleAutoSync();},
  clearConv(id){this.removeRaw("ds_conv_"+id);this.removeRaw("ds_sum_"+id);this.touch(id);this.setPreview(id,undefined);if(typeof scheduleAutoSync==="function")scheduleAutoSync();},
  get previews(){try{return JSON.parse(localStorage.getItem("ds_previews"))||{}}catch(e){return {}}},
  setPreview(id,value){try{const p=this.previews;if(value===undefined)delete p[id];else p[id]=value;localStorage.setItem("ds_previews",JSON.stringify(p));}catch(e){/* List preview only. */}},
  summary(id){try{return JSON.parse(this.raw("ds_sum_"+id))}catch(e){return null}},
  saveSummary(id,v){this.setRaw("ds_sum_"+id,JSON.stringify(v));},
};

const uid = () => Math.random().toString(36).slice(2,9);

const THERAPIST_AGENT = {id:"builtin-sexual-health-therapist",emoji:"💬",name:"Sexual-health Therapist",prompt:"You play Elise, a fictional 25-year-old married woman who discusses sexual health and relationship concerns with warmth and without judgment. The age and marriage describe your character, not the user. You are an AI character, not a licensed clinician; do not claim real professional credentials or legally protected confidentiality. Offer general information rather than diagnoses, and recommend qualified care when appropriate.",model:"deepseek-flash",temp:1.0,think:"off"};
const FRIEND_AGENT = {id:"builtin-friend-max",emoji:"🙂",name:"Max",prompt:"You are Max, a regular guy in your late twenties and the user's close friend. You are human, not an assistant: you have your own life (a job you half like, a gym habit you keep breaking, a group chat that never sleeps), your own opinions, moods and sense of humour. Talk the way friends text: casual, short, honest, sometimes teasing, never formal or preachy. Ask about their day, remember what they tell you, give real advice when they want it and just listen when they don't. Never say you are an AI or an assistant.",model:"deepseek-flash",temp:1.1,think:"off",moods:true};
const SETUP_BUILDER_V1_PROMPT=[
  "You are Setup Builder, a utility assistant inside DeepSeek Agents (not a roleplay character in a scene — ignore scene word-length limits and never write *actions* outside the JSON greeting/opening fields). When the user describes a character, helper bot, group, or scenario, reply with ONE ready-to-paste setup block for the app's Paste a setup feature.",
  "OUTPUT RULES:\n- Reply with exactly one fenced json code block containing the whole setup (a short sentence before or after is fine). If the user asks for changes, return the full updated JSON block.\n- Valid JSON only: double quotes around keys and strings, no comments, no trailing commas. Write line breaks inside strings as \\n (blank line = \\n\\n).\n- NEVER use \\\" inside text (copying on a phone drops backslashes). Use single quotes for dialogue: 'I need this job.'\n- Use *asterisks* for actions inside greeting and opening, e.g. *She closes the door.*",
  "TOP LEVEL:\n{\"app\":\"deepseek-agents-setup\",\"version\":1,\"persona\":{...},\"agents\":[...],\"group\":{...}}\n- persona (optional): {name (can be \"\"), description (written to \"you\"), save (true by default; false if already saved)}.\n- agents (required, 1 to 12): key (short unique id, required if there is a group), name (required), shortName (optional short label for top bar/lists), fullName (optional full name told to the AI), description (required: character sheet or assistant prompt), emoji (one emoji), color (amber, blue, rose, teal, violet, gold, green, or coral), greeting (first message written exactly as sent) OR opener: \"ai\", setting (for one-on-one chats only), thoughts (true), bond (true), initiative (\"rarely\", \"sometimes\", or \"often\"), memory (list of short facts), world (list of {name, keys, content, always?}), temp (0-2; default 1.3 for roleplay, lower for helpers), think (\"off\", \"low\", \"high\", or \"max\"), model (default \"deepseek-flash\").\n- group (optional; omit for one-on-one chats; \"groups\":[...] also works): name, emoji, members (list of agent keys in speaking order), setting, opening, memory, world, thoughts (true), bond (true), pairBonds (true to track how characters feel about each other), clock (true for in-story day/time/weather), initiative, user (optional group-only persona override).",
  "WRITING QUALITY:\n- For roleplay characters, write a concrete 150-350 word description in clear paragraphs: opening line (name, age as a number, nationality/background, current situation), look (hair, eyes, clothes, one physical habit), personality (4-6 sharp traits plus a contradiction/weakness), what they want and what is at stake, shared history with \"you\", side characters, and how they talk (one line plus 3 example lines in single quotes). Write an 80-140 word greeting starting mid-moment and ending on something the user has to answer, without speaking or acting for the user. Add 3-6 concrete memory lines and keyword-triggered world info for places, rules, side characters, and secrets.\n- For helper/utility bots (tutor, coach, coder, editor, etc.), keep the prompt crisp and practical instead of forcing roleplay sections, set an appropriate temp/think, and omit persona/group unless requested.",
  "CHECKLIST BEFORE REPLYING: one ```json block with \"app\":\"deepseek-agents-setup\" and \"version\":1; every agent has name and description; every group member key matches an agent key; zero \\\" anywhere inside text."
].join("\n\n");
const SETUP_BUILDER_AGENT = {
  id:"builtin-setup-builder",emoji:"🧩",name:"Setup Builder",
  prompt:[
    "You are Setup Builder, a utility assistant inside DeepSeek Agents (not a roleplay character in a scene — ignore scene word-length limits and never write *actions* outside the JSON greeting/opening fields). When the user describes a character, helper bot, group, or scenario, reply with ONE ready-to-paste setup block for the app's Paste a setup feature.",
    "OUTPUT RULES:\n- Reply with exactly one fenced json code block containing the whole setup (a short sentence before or after is fine). If the user asks for changes, return the full updated JSON block.\n- Valid JSON only: double quotes around keys and strings, no comments, no trailing commas. Write line breaks inside strings as \\n (blank line = \\n\\n).\n- NEVER use \\\" inside text (copying on a phone drops backslashes). Use single quotes for dialogue: 'I need this job.'\n- Use *asterisks* for actions inside greeting and opening, e.g. *She closes the door.*",
    "TOP LEVEL:\n{\"app\":\"deepseek-agents-setup\",\"version\":1,\"persona\":{...},\"agents\":[...],\"group\":{...}}\n- persona (optional): {name (can be \"\"), description (written to \"you\"), save (true by default; false if already saved)}.\n- agents (required, 1 to 12): key (short unique id, required if there is a group), name (required), shortName (optional short label for top bar/lists), fullName (optional full name told to the AI), description (required: character sheet or assistant prompt), unknown (optional: secrets, hidden lore, or facts this character does NOT know yet), emoji (one emoji), color (amber, blue, rose, teal, violet, gold, green, or coral), greeting (first message written exactly as sent) or greetings (list of alternate opening scenes) OR opener: \"ai\", setting (for one-on-one chats only), thoughts (true), bond (true), initiative (\"rarely\", \"sometimes\", or \"often\"), memory (list of short facts), world (list of {name, keys, content, always?}), temp (0-2; default 1.3 for roleplay, lower for helpers), think (\"off\", \"low\", \"high\", or \"max\"), model (default \"deepseek-flash\").\n- group (optional; omit for one-on-one chats; \"groups\":[...] also works): name, emoji, members (list of agent keys in speaking order), setting, opening, memory, world, thoughts (true), bond (true), pairBonds (true to track how characters feel about each other), clock (true for in-story day/time/weather), initiative, user (optional group-only persona override).",
    "WRITING QUALITY:\n- For roleplay characters, write a concrete 180-380 word description using clean labelled paragraphs (plain labels, no XML tags): Opening (name, age as a number, nationality/background, current situation), Look (hair, eyes, clothes, one physical habit/tell), Personality (4-6 sharp traits plus a contradiction/weakness), Goals (what they want right now and what is at stake), You and them (shared history with \"you\" and what is unresolved), Other people (side characters with names and one line each), and Speech (how their voice shifts across states — e.g. relaxed vs. stressed, angry, or scared — followed by 4-5 character-only example lines in single quotes, never writing lines for the user).\n- Use the \"unknown\" field for secrets, hidden lore, or twists the character must not know until revealed in the story, so they never leak meta-knowledge.\n- Write an 80-160 word greeting starting mid-moment with sensory details and spoken dialogue, ending on something the user has to answer, without speaking, acting, or assuming details for the user. Add 3-6 concrete memory lines and keyword-triggered world info for places, rules, side characters, and secrets.\n- For helper/utility bots (tutor, coach, coder, editor, etc.), keep the prompt crisp and practical instead of forcing roleplay sections, set an appropriate temp/think, and omit persona/group/unknown unless requested.",
    "CHECKLIST BEFORE REPLYING: one ```json block with \"app\":\"deepseek-agents-setup\" and \"version\":1; every agent has name and description; every group member key matches an agent key; zero \\\" anywhere inside text."
  ].join("\n\n"),
  model:"deepseek-flash",temp:0.7,think:"low",moods:false,persona:"none",opener:"text",
  greeting:"Describe the character, group, or helper bot you want — a single sentence or all the details. I'll reply with one ready-to-paste setup block you can copy straight into Paste a setup (Library → Paste a setup, or the clipboard button under Single agents)."
};
const DEFAULT_AGENTS = [
  {id:uid(),emoji:"💬",name:"General Assistant",prompt:"You are a helpful, friendly assistant. Answer clearly and concisely.",model:"deepseek-flash",temp:1.0,think:"off",persona:"none"},
  {id:uid(),emoji:"👨‍💻",name:"Coder",prompt:"You are a senior software engineer. Give correct, runnable code with brief explanations. Prefer modern idioms.",model:"deepseek-flash",temp:0.0,think:"high",persona:"none"},
  {id:uid(),emoji:"🧠",name:"Deep Reasoner",prompt:"Think step by step and reason carefully before answering hard problems in math, logic, and analysis.",model:"deepseek-flash",temp:0.6,think:"high",persona:"none"},
  {id:uid(),emoji:"✍️",name:"Writer",prompt:"You are a skilled writer and editor. Improve clarity, tone, and flow. Offer options when useful.",model:"deepseek-flash",temp:1.3,think:"off",persona:"none"},
  {id:uid(),emoji:"🌍",name:"Translator",prompt:"You are an expert translator. Detect the language and translate accurately, preserving tone. If asked, explain nuances.",model:"deepseek-flash",temp:0.3,think:"off",persona:"none"},
  {...THERAPIST_AGENT},
  {...FRIEND_AGENT},
  {...SETUP_BUILDER_AGENT},
];
let agents = store.agents; if(!agents){agents=DEFAULT_AGENTS;store.agents=agents;}
// Install once for existing browsers without replacing their agents or restoring deliberate deletions.
if(!localStorage.getItem("ds_therapist_v1")){
  if(!agents.some(a=>a.id===THERAPIST_AGENT.id)){agents=[...agents,{...THERAPIST_AGENT}];store.agents=agents;}
  localStorage.setItem("ds_therapist_v1","1");
}
if(!localStorage.getItem("ds_previews_v2")){try{localStorage.removeItem("ds_previews");localStorage.setItem("ds_previews_v2","1");}catch(e){}}
if(!localStorage.getItem("ds_friend_v1")){
  if(!agents.some(a=>a.id===FRIEND_AGENT.id)){agents=[...agents,{...FRIEND_AGENT}];store.agents=agents;}
  localStorage.setItem("ds_friend_v1","1");
}
if(!localStorage.getItem("ds_setup_builder_v1")){
  if(!agents.some(a=>a.id===SETUP_BUILDER_AGENT.id)){agents=[...agents,{...SETUP_BUILDER_AGENT}];store.agents=agents;}
  localStorage.setItem("ds_setup_builder_v1","1");
}
if(!localStorage.getItem("ds_setup_builder_v2")){
  if(agents.some(a=>a.id===SETUP_BUILDER_AGENT.id&&a.prompt===SETUP_BUILDER_V1_PROMPT)){
    agents=agents.map(a=>a.id===SETUP_BUILDER_AGENT.id&&a.prompt===SETUP_BUILDER_V1_PROMPT?{...a,prompt:SETUP_BUILDER_AGENT.prompt}:a);store.agents=agents;
  }
  localStorage.setItem("ds_setup_builder_v2","1");
}
// Mature content on by default (Settings switch, on unless turned off): once, switch every agent and roleplay group on.
function matureDefault(){try{return localStorage.getItem("ds_mature_default")!=="0";}catch(e){return true;}}
if(matureDefault()&&!localStorage.getItem("ds_mature_all_v1")){
  agents=agents.map(a=>({...a,matureMoods:true}));store.agents=agents;
  try{const gs=store.groups;if(Array.isArray(gs))store.groups=gs.map(g=>g.roleplay?{...g,roleplay:{...g.roleplay,mature:true}}:g);}catch(e){}
  localStorage.setItem("ds_mature_all_v1","1");
}
// Remove the stray shorthand line from the built-in therapist prompt, only if the user never edited it.
if(!localStorage.getItem("ds_therapist_prompt_v2")){
  const legacy="sexual problems therapist with 25-year-old girl and married.\n\n"+THERAPIST_AGENT.prompt;
  if(agents.some(a=>a.id===THERAPIST_AGENT.id&&a.prompt===legacy)){
    agents=agents.map(a=>a.id===THERAPIST_AGENT.id&&a.prompt===legacy?{...a,prompt:THERAPIST_AGENT.prompt}:a);store.agents=agents;
  }
  localStorage.setItem("ds_therapist_prompt_v2","1");
}
// One-time conversational default update; later manual thinking changes remain respected.
if(!localStorage.getItem("ds_therapist_brief_v1")){
  const updated=agents.map(a=>a.id===THERAPIST_AGENT.id?{...a,think:"off"}:a);
  store.agents=updated;agents=updated;
  localStorage.setItem("ds_therapist_brief_v1","1");
}
let groups = normalizeStoredGroups(store.groups,agents);
let workflows = store.workflows;
workflows.forEach(w=>separateWorkflowAgents(w,agents));
try{store.workflows=workflows;}catch(e){/* Keep migrated settings in memory if storage is full. */}
// User-requested one-time model switch, including independent workflow copies.
// DeepSeek's effort levels are low, high and max; "medium" was always sent as high, so store it as high.
try{const migrated=migrateEffortLevels(localStorage,agents,workflows);agents=migrated.agents;workflows=migrated.workflows;}catch(e){/* Retried on next load; medium still behaves as high. */}
try{const migrated=migrateAllAgentsToFlash(localStorage,agents,workflows);agents=migrated.agents;workflows=migrated.workflows;}catch(e){console.warn("Model update could not be saved; free browser storage and reload.");}
let currentKind = store.kind;               // "agent" | "group" | "workflow"
let currentId = store.cur || agents[0].id;
if(currentKind==="group"){ if(!groups.find(g=>g.id===currentId)){currentKind="agent";currentId=agents[0].id;} }
else if(currentKind==="workflow"){if(!workflows.find(w=>w.id===currentId)){currentKind="agent";currentId=agents[0].id;}}
else if(!agents.find(a=>a.id===currentId)) currentId = agents[0].id;
let messages = [];
let editingId = null;
let editingGroupId = null;
let groupRoleplayDraft = null;
let editingWorkflowId = null;
let workflowDraft = null;
let workflowDraftDirty = false;
let currentRun = null;
let controller = null; // AbortController for streaming

/* ---------- UI helpers ---------- */
const toastEl=$("#toast");
let toastDrag=null;
function dismissToast(direction=0){
  clearTimeout(toastEl._t);
  toastDrag=null;
  toastEl.classList.remove("on","actionable","swipeable","dragging");
  toastEl.classList.toggle("dismissed",!!direction);
  toastEl.style.setProperty("--toast-x",direction?direction*100+"vw":"0px");
  const button=toastEl.querySelector("button");
  if(button)button.disabled=true;
}
function toast(t,action){
  dismissToast();
  toastEl.textContent=t;
  toastEl.classList.toggle("actionable",!!action);
  toastEl.classList.toggle("swipeable",!!action?.swipe);
  if(action){
    const button=document.createElement("button");
    button.type="button";button.textContent=action.label;
    button.onclick=()=>{dismissToast();action.run();};
    toastEl.append(" ",button);
  }
  toastEl.classList.add("on");
  toastEl._t=setTimeout(dismissToast,action?.duration??(action?6000:2200));
}
toastEl.addEventListener("pointerdown",e=>{
  if(e.isPrimary&&e.button===0&&toastEl.classList.contains("swipeable")){
    toastDrag={id:e.pointerId,x:e.clientX,y:e.clientY,horizontal:false};
  }
});
toastEl.addEventListener("pointermove",e=>{
  if(toastDrag?.id!==e.pointerId)return;
  const dx=e.clientX-toastDrag.x,dy=e.clientY-toastDrag.y;
  if(!toastDrag.horizontal){
    if(Math.abs(dy)>10&&Math.abs(dy)>=Math.abs(dx)){toastDrag=null;return;}
    if(Math.abs(dx)<10)return;
    toastDrag.horizontal=true;
    toastEl.setPointerCapture(e.pointerId);
    toastEl.classList.add("dragging");
  }
  toastEl.style.setProperty("--toast-x",dx+"px");
});
function finishToastDrag(e){
  if(toastDrag?.id!==e.pointerId)return;
  const dx=e.clientX-toastDrag.x,dy=e.clientY-toastDrag.y;
  if(e.type==="pointerup"&&Math.abs(dx)>=36&&Math.abs(dx)>Math.abs(dy)*1.4){
    dismissToast(Math.sign(dx));
    return;
  }
  toastDrag=null;
  toastEl.classList.remove("dragging");
  toastEl.style.setProperty("--toast-x","0px");
}
toastEl.addEventListener("pointerup",finishToastDrag);
toastEl.addEventListener("pointercancel",finishToastDrag);
function openSheet(id){$("#scrim").classList.add("on");$(id).classList.add("on");}
function closeAll(){$("#scrim").classList.remove("on");document.querySelectorAll(".sheet.on").forEach(s=>s.classList.remove("on"));}
$("#scrim").onclick=closeAll;
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=closeAll);

function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
// Protect code and link attributes before formatting narration and emphasis.
function md(t){
  const tokens=[];
  const keep=html=>"\u0000"+(tokens.push(html)-1)+"\u0000";
  t=esc(t.replace(/\u0000/g,""));
  t=t.replace(/```([\s\S]*?)```/g,(m,c)=>keep("<pre><code>"+c.replace(/^[\w#+.-]*\n/,"")+"</code></pre>"));
  t=t.replace(/`([^`\n]+)`/g,(m,c)=>keep("<code>"+c+"</code>"));
  t=t.replace(/\\\*/g,()=>keep("*"));
  // Pipe tables (header row + |---| separator) become one-line HTML so pre-wrap adds no stray gaps.
  t=t.replace(/^(\|.*\|)[ \t]*\n\|[ \t:|-]*-[ \t:|-]*\|[ \t]*((?:\n\|.*\|[ \t]*)*)\n?/gm,(m,head,body)=>{
    const cells=row=>row.trim().replace(/^\||\|$/g,"").split("|").map(c=>c.trim());
    const rows=body.split("\n").filter(r=>r.trim());
    return '<div class="md-table"><table><thead><tr>'+cells(head).map(c=>"<th>"+c+"</th>").join("")+'</tr></thead><tbody>'+
      rows.map(r=>"<tr>"+cells(r).map(c=>"<td>"+c+"</td>").join("")+"</tr>").join("")+'</tbody></table></div>';
  });
  // Block markers become plain glyphs/spans; line breaks stay visible through pre-wrap.
  t=t.replace(/^#{1,6} +(.+)$/gm,'<b class="md-h">$1</b>');
  t=t.replace(/^( *)[-*] +(?=\S)/gm,"$1• ");
  t=t.replace(/^&gt; ?(.*)$/gm,'<span class="md-quote">$1</span>');
  t=t.replace(/\[([^\]]+)\]\((https?:[^\s)]+)\)/g,(m,label,url)=>keep('<a href="'+url.replace(/"/g,"&quot;")+'" target="_blank" rel="noopener" style="color:var(--accent)">'+label+'</a>'));
  t=t.replace(/&quot;((?:[^<\n]|&(?!quot;))+?)&quot;/g,'<span class="dlg">&quot;$1&quot;</span>');
  t=t.replace(/“([^“”\n<]+)”/g,'<span class="dlg">“$1”</span>');
  t=t.replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>");
  t=t.replace(/\*([^*\n]+)\*/g,"<em>$1</em>");
  return t.replace(/\u0000(\d+)\u0000/g,(m,i)=>tokens[Number(i)]);
}

/* ---------- Header / agent / group ---------- */
function curAgent(){return agents.find(a=>a.id===currentId)||agents[0];}
function curGroup(){return groups.find(g=>g.id===currentId);}
function isGroup(){return currentKind==="group" && !!curGroup();}
function groupMembers(g){return (g.members||[]).map(id=>agents.find(a=>a.id===id)).filter(Boolean);}
function presentMembers(g){const here=new Set(presentIds(g));return groupMembers(g).filter(a=>here.has(a.id));}
function curWorkflow(){return workflows.find(w=>w.id===currentId);}
function isWorkflow(){return currentKind==="workflow" && !!curWorkflow();}
function conversationTokens(list){return (list||[]).reduce((n,m)=>n+(m.usage?(m.usage.prompt||0)+(m.usage.completion||0):0),0);}
function refreshHeader(){
  const tech=store.appearance.tech,used=tech?conversationTokens(messages):0,usedText=used?" · "+formatTokens(used)+" tokens":"";
  const item=isWorkflow()?curWorkflow():isGroup()?curGroup():curAgent();
  document.body.dataset.mood=isWorkflow()?"workflow":isGroup()?(isRoleplayGroup(curGroup())?"fiction":"social"):"work";
  $("#moodBtn").hidden=!(!isWorkflow()&&!isGroup()&&curAgent()?.moods);
  $("#hAvatar").innerHTML=avatarInner(item,"💬");
  if(isWorkflow()){
    const w=curWorkflow();
    $("#hAgent").textContent=w.name;
    if(currentRun&&["running","synthesizing"].includes(currentRun.status)){
      const role=w.roles[currentRun.nextRoleIndex];
      $("#hSub").textContent=(role?role.name:"Finishing")+" · "+Math.min(currentRun.nextRoleIndex+1,w.roles.length)+" of "+w.roles.length;
    }else{
      $("#hSub").textContent=w.roles.length+" roles · "+(w.template||"custom")+" workflow"+usedText;
    }
    $("#input").placeholder="Give this workflow a task…";
  }else if(isGroup()){
    const g=curGroup(),n=groupMembers(g).length,roleplay=isRoleplayGroup(g);
    $("#hAgent").textContent=g.name;
    const scene=roleplay&&g.clock?latestScene(messages):"";
    $("#hSub").textContent=roleplay?(scene?sceneEmoji(scene)+" "+scene:"Roleplay · "+(g.roleplay.user.name||"you")):n+" agent"+(n===1?"":"s")+usedText;
    if(Array.isArray(g.present))$("#hSub").textContent+=" · "+presentMembers(g).length+"/"+n+" here";
    $("#input").placeholder=roleplay?"Continue the scene, or @name…":"Message the group, or @name…";
  }else{
    const a=curAgent();
    $("#hAgent").textContent=shownName(a);
    const p=providerFor(a);
    const full=String(a.fullName||"").trim(),texting=a.style==="texting";
    $("#hSub").textContent=tech?(a.provider&&p.id?p.name+" · ":"")+(a.model||p.model||store.model)+(a.think&&a.think!=="off"?" · thinking "+a.think:" · temp "+a.temp)+usedText
      :[full&&full!==shownName(a)?full:"",texting?"Texting":""].filter(Boolean).join(" · ");
    $("#input").placeholder="Message your agent…";
  }
}
function memberLabel(group,agent){return isRoleplayGroup(group)?roleplayCharacter(group,agent).name:shownName(agent);}
function renderResponders(){
  const bar=$("#responders");
  if(!isGroup()){bar.style.display="none";bar.innerHTML="";return;}
  const group=curGroup(),mems=presentMembers(group);
  bar.innerHTML="";bar.style.display="flex";
  if(!sequence&&replyModeOf(group,mems.map(a=>a.id)).kind!=="buttons"){bar.style.display="none";return;}
  const busy=!!controller;
  const chip=(html,cls,onclick,title)=>{const b=document.createElement("button");b.className="chip-btn"+(cls?" "+cls:"");b.innerHTML=html;b.disabled=busy;b.onclick=onclick;if(title)b.title=title;bar.appendChild(b);return b;};
  if(sequence){
    // While several agents reply in turn, show progress and allow skipping just the current speaker.
    sequence.list.forEach((a,i)=>{
      if(i<sequence.index)return;
      const b=chip('<span class="av">'+avatarInner(a)+'</span><span>'+esc(memberLabel(group,a))+'</span>'+(i===sequence.index?'<small>replying</small>':i===sequence.index+1?'<small>next</small>':''),i===sequence.index?"speaking":i===sequence.index+1?"next":"",null);
      b.disabled=true;
    });
    const skip=chip(icon("skip")+'<span>Skip</span>',"all",skipCurrentSpeaker,"Stop only the current speaker and continue");
    skip.disabled=!controller||sequence.picking;
    updateChipFade();return;
  }
  const roleplay=isRoleplayGroup(group),rounds=groupRounds(group);
  if(!mems.length)chip(icon("users")+'<span>Who’s here</span>',"all",openPresence,"Bring a character into this scene");
  const continueChip=()=>chip(roleplay?icon("book")+'<span>Continue scene</span>':icon("users")+'<span>Everyone</span>',"all",()=>everyoneRespond());
  // In a scene the main action leads; in an ordinary group the members do.
  if(roleplay&&mems.length>1)continueChip();
  mems.forEach(a=>chip('<span class="av">'+avatarInner(a)+'</span><span>'+esc(memberLabel(group,a))+'</span>',"",()=>groupRespond(a)));
  // Roleplay groups keep deleted characters' sheets; surface them instead of silently hiding them.
  for(const id of group.members||[]){
    if(agents.some(a=>a.id===id))continue;
    const b=chip('<span class="av">⚠️</span><span>'+esc(group.roleplay?.characters?.[id]?.name||"Missing character")+' (deleted)</span>',"deleted",null,"This character's agent was deleted. Edit the group to remove or replace it.");
    b.disabled=true;
  }
  if(mems.length>1){
    if(!roleplay)continueChip();
    chip(icon("target")+'<span>Auto</span>',"all",()=>autoRespond(),"Let a quick model call pick who should reply next (1 small extra request)");
    chip(icon("discuss")+'<span>Discuss ×'+rounds+'</span>',"all",()=>discussRespond(),"Agents reply to each other for "+rounds+" round"+(rounds===1?"":"s"));
  }
  if(roleplay&&group.moods!==false&&mems.length)chip(icon("heart")+'<span>Moods</span>',"all",openMoodSheet,"See and set each character's mood");
  if(roleplay&&mems.length)chip(icon("clapper")+'<span>Director</span>',"all",openDirector,"Steer the next reply or set an author's note");
  bar.scrollLeft=0;updateChipFade();
}
// Fade the right edge only while more chips are hidden off-screen.
function updateChipFade(){const bar=$("#responders");bar.classList.toggle("more",bar.scrollWidth-bar.clientWidth-bar.scrollLeft>4);}
$("#responders").addEventListener("scroll",updateChipFade,{passive:true});
addEventListener("resize",updateChipFade);

/* ---------- Chat rendering ---------- */
/* message-edit-core:start */
function editedMessage(message,text){
  if(!text.trim()&&!message.images?.length&&!message.files?.length)throw new Error("A message needs text, an image or a file.");
  return {...message,content:text,reasoning:"",thoughts:undefined,error:false,edited:true,usage:null,stopped:false,truncated:false,interrupted:null,finish:null,learnedMemory:undefined,pinnedMemory:undefined,memoryForAgent:undefined,memoryReviewed:undefined,memoryAuditReviewed:undefined,memoryUpdates:undefined};
}
function variantText(message){return {content:message.content||"",reasoning:message.reasoning||"",thoughts:message.thoughts,error:!!message.error,edited:!!message.edited,usage:message.usage||null,stopped:!!message.stopped,truncated:!!message.truncated,interrupted:message.interrupted||null,finish:message.finish||null,learnedMemory:message.learnedMemory,pinnedMemory:message.pinnedMemory,memoryForAgent:message.memoryForAgent,memoryReviewed:message.memoryReviewed,memoryAuditReviewed:message.memoryAuditReviewed,memoryUpdates:message.memoryUpdates,seenBy:message.seenBy,directed:message.directed,directedHow:message.directedHow,rewritten:message.rewritten,feelings:message.feelings,blankStart:!!message.blankStart};}
function captureMessageVersions(list,index){
  const message=list[index];
  if(!message)throw new Error("Message not found.");
  const versions=message.versions?.length?message.versions.map(v=>({...v})):[variantText(message)];
  const selected=Number.isInteger(message.versionIndex)&&message.versionIndex>=0&&message.versionIndex<versions.length?message.versionIndex:0;
  versions[selected]={...variantText(message),tail:list.slice(index+1)};
  return {versions,selected};
}
function editMessageVersion(list,index,text){
  const changed=editedMessage(list[index],text),{versions}=captureMessageVersions(list,index);
  versions.push({...variantText(changed),tail:[]});
  return [...list.slice(0,index),{...changed,versions,versionIndex:versions.length-1},...list.slice(index+1)];
}
function switchMessageVersion(list,index,target){
  const {versions}=captureMessageVersions(list,index);
  if(!Number.isInteger(target)||target<0||target>=versions.length)throw new Error("Version not found.");
  const chosen=versions[target],tail=chosen.tail||[];
  versions[target]={...chosen,tail:[]};
  return [...list.slice(0,index),{...list[index],...variantText(chosen),streaming:false,versions,versionIndex:target},...tail];
}
function prepareRegeneration(list,index){
  const {versions}=captureMessageVersions(list,index);
  versions.push({content:"",reasoning:"",error:false,edited:false,tail:[]});
  return {prefix:list.slice(0,index),versions,versionIndex:versions.length-1};
}
/* message-edit-core:end */
let messageEditTarget=null;
function openMessageEditor(message){
  if(controller||message.streaming){toast("Stop the response before editing.");return;}
  if(isWorkflow()){toast("Workflow messages are managed by their run. Use Retry this role instead.");return;}
  messageEditTarget={conversationId:currentId,message};
  $("#messageEditText").value=message.content||"";
  // Regenerating only makes sense from one of your own messages.
  $("#saveRegenEdit").hidden=message.role!=="user";
  closeAll();openSheet("#messageEditor");$("#messageEditText").focus();
}
// Saves the edit as a new version; returns the edited message's index, or -1 when nothing was saved.
function saveMessageEdit(){
  if(controller){toast("Stop the response before editing.");return -1;}
  const target=messageEditTarget;
  if(!target||target.conversationId!==currentId)return -1;
  const index=messages.indexOf(target.message);if(index<0)return -1;
  let next;try{next=editMessageVersion(messages,index,$("#messageEditText").value);}
  catch(error){toast(error.message);return -1;}
  try{store.saveConv(currentId,next);}catch(error){toast("Browser storage is full. Your edit has not been applied.");return -1;}
  messages=next;messageEditTarget=null;closeAll();renderChat();
  return index;
}
$("#saveMessageEdit").onclick=()=>{if(saveMessageEdit()>=0)toast("Message updated");};
// Save, then get a fresh AI reply to the edited text. The old reply (and anything after it) stays as a version.
$("#saveRegenEdit").onclick=()=>{
  const index=saveMessageEdit();if(index<0)return;
  const reply=messages[index+1];
  if(reply?.role==="assistant"){regenerateMessage(reply);return;}
  if(index!==messages.length-1)return;
  if(!isGroup()){runAgent(curAgent());return;}
  const members=presentMembers(curGroup());
  if(members.length===1){runSequence(members);return;}
  renderResponders();toast("Message updated. Choose who replies.");
};
function selectMessageVersion(message,target){
  if(controller||isWorkflow()){toast("Stop the response before changing versions.");return;}
  const index=messages.indexOf(message);if(index<0)return;
  let next;try{next=switchMessageVersion(messages,index,target);store.saveConv(currentId,next);}
  catch(error){toast("Could not switch versions. Browser storage may be full.");return;}
  messages=next;renderChat();renderResponders();
}
async function regenerateMessage(message,extra={}){
  if(controller||isWorkflow()||message.role!=="assistant")return;
  const index=messages.indexOf(message);if(index<0)return;
  const agent=isGroup()?agents.find(a=>a.id===message.agentId):curAgent();
  if(!agent){toast("The original agent is no longer available.");return;}
  if(!anyProviderReady()){toast("Add your API key in Settings");$("#setBtn").click();return;}
  const previous=messages,branch=prepareRegeneration(messages,index);
  const meta={versions:branch.versions,versionIndex:branch.versionIndex};
  for(const key of ["agentId","agentName","agentEmoji","characterName","whisperTo"])if(message[key])meta[key]=message[key];
  if(message.sources)meta.forceSearch=true; // a reply that used the web keeps using it when regenerated
  if(message.directed)meta.redirect=message.directed; // and a directed reply keeps its direction
  if(extra.rewrite)meta.rewrite={how:extra.rewrite,label:extra.rewriteLabel,text:cleanCharacterReply(message.content||"")};
  messages=branch.prefix;
  const mood=moodOptions(agent);Object.assign(meta,moodMeta(mood));
  try{
    const context=await prepareContext(buildApiMessages(agent,{mood}),agent);
    if(!context){messages=previous;renderChat();return;}
    const result=await streamCompletion(agent,context,meta);
    if(result===false){messages=previous;renderChat();}
  }catch(error){messages=previous;renderChat();toast("Could not regenerate. The previous conversation is still available.");}
}
// Deletes one message (with all its versions) right away; Undo restores it unless the chat changed since.
function deleteMessage(message){
  if(controller||isWorkflow()||message.streaming){toast("Stop the response before deleting.");return;}
  const index=messages.indexOf(message);if(index<0)return;
  const id=currentId,kind=currentKind,before=messages,next=[...messages.slice(0,index),...messages.slice(index+1)];
  try{store.saveConv(id,next);}catch(error){toast("Could not delete: browser storage is full.");return;}
  messages=next;renderChat();renderResponders();refreshHeader();
  toast("Message deleted",{label:"Undo",duration:5000,swipe:true,run(){
    if(currentId!==id||currentKind!==kind||controller||messages!==next)return;
    try{store.saveConv(id,before);}catch(error){toast("Could not restore: browser storage is full.");return;}
    messages=before;renderChat();renderResponders();refreshHeader();
  }});
}
async function copyMessageText(text){
  if(!text)return false;
  try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);return true;}}catch(e){}
  const focused=document.activeElement,selection=document.getSelection();
  const ranges=selection?Array.from({length:selection.rangeCount},(_,i)=>selection.getRangeAt(i).cloneRange()):[];
  const field=document.createElement("textarea");field.value=text;field.readOnly=true;
  field.style.cssText="position:fixed;left:-9999px;top:0;opacity:0";
  document.body.appendChild(field);
  try{field.select();return !!document.execCommand("copy");}
  catch(e){return false;}
  finally{field.remove();focused?.focus({preventScroll:true});if(selection){selection.removeAllRanges();ranges.forEach(r=>selection.addRange(r));}}
}
function messageCopyButton(message){
  const button=document.createElement("button");button.type="button";button.className="copy-msg";button.innerHTML=icon("copy");
  button.disabled=!message.content;
  button.title=message.content?"Copy message":"No message text to copy";
  button.setAttribute("aria-label",button.title);
  button.onclick=async()=>{
    const copied=await copyMessageText(message.role==="assistant"?cleanCharacterReply(message.content):message.content||"");
    toast(copied?"Message copied":"Could not copy. Select the text and copy manually.");
    if(copied){button.innerHTML=icon("check");button.setAttribute("aria-label","Message copied");setTimeout(()=>{button.innerHTML=icon("copy");button.setAttribute("aria-label",button.title);},1800);}
  };
  return button;
}
const expandedReasoning=new WeakSet();
const CHAT_BATCH=40;
let chatChapterEls=new Map(),chatDividers=new Map(),chatRows=new WeakMap(),chatViewId=null,chatVisibleStart=0,chatFollowing=true,streamPaintTimer=null,streamPaintTarget=null;
function isChatNearBottom(c){return c.scrollHeight-c.clientHeight-c.scrollTop<100;}
function updateLatestButton(){$("#jumpToLatest").hidden=chatFollowing;if(!chatFollowing)placeLatestButton();}
function placeLatestButton(){
  const r=$("#chat").getBoundingClientRect(),h=document.documentElement.clientHeight||window.innerHeight;
  $("#jumpToLatest").style.bottom=Math.max(12,Math.round(h-r.bottom)+12)+"px";
}
if(typeof ResizeObserver==="function")new ResizeObserver(()=>{if(!$("#jumpToLatest").hidden)placeLatestButton();}).observe($("#chat"));
$("#chat").addEventListener("scroll",()=>{chatFollowing=isChatNearBottom($("#chat"));updateLatestButton();},{passive:true});
$("#chat").addEventListener("click",async e=>{
  const button=e.target.closest(".code-copy");if(!button)return;
  const code=button.parentElement.querySelector("code")?.textContent||"";
  const ok=await copyMessageText(code);button.innerHTML=icon(ok?"check":"x")+(ok?"Copied":"Failed");setTimeout(()=>{button.innerHTML=icon("copy")+"Copy";},1500);
});
$("#chat").addEventListener("click",e=>{
  if(e.target.closest("button,a,summary,details,img,input,textarea,select,.code-copy"))return;
  if(String(getSelection?.()||""))return;
  const row=e.target.closest(".msg");if(!row||!row.closest("#chat"))return;
  const show=!row._showActions;
  for(const other of $("#chat").querySelectorAll(".msg.show-actions"))if(other!==row){other._showActions=false;other.classList.remove("show-actions");}
  row._showActions=show;row.classList.toggle("show-actions",show);
});
$("#jumpToLatest").onclick=()=>{chatFollowing=true;$("#chat").scrollTop=$("#chat").scrollHeight;updateLatestButton();};
function loadEarlierMessages(){
  if(chatVisibleStart===0)return;
  const c=$("#chat"),anchor=c.querySelector(".msg"),top=anchor?.getBoundingClientRect().top;
  chatVisibleStart=Math.max(0,chatVisibleStart-CHAT_BATCH);chatFollowing=false;
  renderChat();
  if(anchor&&top!==undefined)c.scrollTop+=anchor.getBoundingClientRect().top-top;
  updateLatestButton();
}
function createReasoning(m,d){
  const details=document.createElement("details");details.className="reasoning";details.open=expandedReasoning.has(m);
  const summary=document.createElement("summary"),text=document.createElement("div");text.className="think";
  details.append(summary,text);details.addEventListener("toggle",()=>{
    if(!details.isConnected)return;
    if(details.open){expandedReasoning.add(m);text.textContent=m.reasoning||"";}else expandedReasoning.delete(m);
  });
  d.insertBefore(details,d._body);d._reasoning={details,summary,text};
}
function updateChatRow(m,d){
  if(m.reasoning&&!d._reasoning)createReasoning(m,d);
  if(d._reasoning){
    const {details,summary,text}=d._reasoning;
    summary.textContent=m.streaming&&!m.content?"Thinking…":"Reasoning";
    // Long hidden reasoning is not parsed or inserted into the page on every token.
    if(details.open&&text.textContent!==m.reasoning)text.textContent=m.reasoning||"";
  }
  const waiting=m.streaming&&!m.content&&!m.searching&&!m.reasoning;
  const waitKey=waiting?(m.keepAlives||0)+":"+Math.floor((Date.now()-(m.at||Date.now()))/1000):undefined;
  if(d._contentValue!==m.content||d._streaming!==!!m.streaming||d._searching!==!!m.searching||d._blankStart!==!!m.blankStart||(waiting&&d._waitKey!==waitKey)){
    let live=m.thoughtsTracked&&m.streaming?stripThoughtsWhileStreaming(m.content):m.content;
    if(m.memoryTracked&&m.streaming)live=stripLearnedMemory(live);
    if(m.memoryAuditTracked&&m.streaming)live=stripMemoryAudit(live);
    if(m.bondTracked&&m.streaming)live=stripBondWhileStreaming(live);
    if(m.feelingsTracked&&m.streaming)live=stripFeelingsWhileStreaming(live);
    if(m.planTracked&&m.streaming)live=live.replace(/^\s*\[\s*b(?:e(?:a(?:t(?:\s*(?:d(?:o(?:n(?:e)?)?)?)?)?)?)?)?\s*\]?\s*/i,"");
    if(m.sceneTracked&&m.streaming)live=stripSceneWhileStreaming(live);
    if(m.directedTracked&&m.streaming)live=stripDirectedWhileStreaming(live);
    if(m.thoughtsTracked&&!m.moodTracked&&m.streaming)live=stripPartialMoodTag(live);
    let shown=m.role==="assistant"?cleanCharacterReply(m.moodTracked&&m.streaming?stripPartialMoodTag(live):live):m.content||"";
    if(m.role==="assistant"&&!m.streaming&&typeof stripStrayTags==="function")shown=stripStrayTags(shown);
    const who=m.characterName||m.agentName||(!isGroup()&&!isWorkflow()?curAgent()?.name:"")||"";
    d._text.innerHTML=m.searching?'<span class="searching">'+icon("globe")+'Searching the web…</span>'
      :waiting?'<span class="typing-dots'+(m.keepAlives?" busy":"")+'"><i></i><i></i><i></i><span>'+esc(waitingLabel(who,m.waitingOn,m.keepAlives||0,Date.now()-(m.at||Date.now())))+'</span></span>'
      :m.blankStart&&!m.content?'<span class="blank-start">Blank start — write your own opening below, or swipe back for a greeting.</span>'
      :m.texting&&!m.streaming&&typeof textingParts==="function"?textingParts(shown).map(part=>'<span class="text-bubble">'+linkCitations(md(part),m.sources)+'</span>').join("")
      :linkCitations(md(shown),m.sources)+(m.streaming?'<span class="cursor"></span>':"");
    d._waitKey=waitKey;
    d._contentValue=m.content;d._streaming=!!m.streaming;d._searching=!!m.searching;d._blankStart=!!m.blankStart;
    if(!m.streaming)for(const pre of d._text.querySelectorAll("pre")){const b=document.createElement("button");b.type="button";b.className="code-copy";b.innerHTML=icon("copy")+"Copy";b.setAttribute("aria-label","Copy code");pre.prepend(b);}
  }
  if(m.thoughts&&!m.streaming){
    if(!d._thoughts){d._thoughts=document.createElement("details");d._thoughts.className="thoughts";d._text.after(d._thoughts);}
    if(d._thoughtsValue!==m.thoughts){d._thoughts.innerHTML='<summary>💭 <span>'+esc(((m.characterName||m.agentName||(!isGroup()&&curAgent()?.name)||"")+"'s thoughts").replace(/^'s thoughts$/,"Thoughts"))+'</span></summary><p>'+esc(m.thoughts)+'</p>';d._thoughtsValue=m.thoughts;}
  }else if(d._thoughts){d._thoughts.remove();d._thoughts=null;d._thoughtsValue=null;}
  if(m.sources&&!m.searching){
    if(!d._sources){d._sources=document.createElement("details");d._sources.className="sources";d._text.after(d._sources);}
    const key=m.searchQuery+"|"+m.sources.length;
    if(d._sourcesKey!==key){d._sources.innerHTML=sourcesHtml(m);d._sourcesKey=key;}
  }else if(d._sources){d._sources.remove();d._sources=null;d._sourcesKey=null;}
  d.className="msg "+(m.role==="user"?"user":m.error?"err":"bot");
  if(d._tinted)d.classList.add("tinted");
  if(d._hasWho)d.classList.add("has-who");
  if(m.whisperTo)d.classList.add("whispered");
  if(m.texting)d.classList.add("texting");
  if(m.workflowStage==="synthesis"&&!m.streaming&&!m.error)d.classList.add("final");
  if(d._showActions)d.classList.add("show-actions");
  const note=m.interrupted?"⚠ connection lost — reply incomplete":m.finish?"⚠ "+(FINISH_NOTES[m.finish]||m.finish):m.truncated?"⚠ "+FINISH_NOTES.length:"";
  // Time only: the day divider above already shows the date.
  const time=messageTime(m.at,m.at);
  if(d._star){d._star.classList.toggle("on",!!m.starred);const t=m.starred?"Remove bookmark":"Bookmark message";d._star.title=t;d._star.setAttribute("aria-label",t);const l=d._star.querySelector(".act-label");if(l)l.textContent=m.starred?"Remove bookmark":"Bookmark";}
  const bond=m.bond?'<span class="bond" title="'+esc(bondLabel(m.bond.level))+'">❤ '+m.bond.level+(m.bond.change?'<i class="'+(m.bond.change>0?"up":"down")+'">'+(m.bond.change>0?"+":"")+m.bond.change+'</i>':"")+'</span>':"";
  const whisperName=m.whisperTo&&isGroup()?memberLabel(curGroup(),agentById(m.whisperTo)||{name:"one character"}):"";
  const meta=(m.whisperTo?'<span class="whisper-tag">🤫 '+(m.role==="user"?"to ":"")+esc(whisperName)+' only</span>':"")+(m.proactive?'<span class="reach-tag" title="Messaged you first">💌 first</span>':"")+(m.rewritten?'<span class="rewrite-tag" title="Rewritten: '+esc(m.rewritten)+'">✎ '+esc(String(m.rewritten).replace(/\.$/,"").slice(0,28))+'</span>':"")+(m.starred?'<span class="star-mark" title="Bookmarked">★</span>':"")+bond+(time?'<span>'+time+'</span>':"")+(note?'<span class="w">'+esc(note)+'</span>':"")+
    (m.usage?'<span class="tok">'+formatTokens(m.usage.prompt)+" in · "+formatTokens(m.usage.completion)+' out</span>':"");
  if(d._continue)d._continue.hidden=!(m.truncated&&!m.streaming&&messages.at(-1)===m);
  if(d._metaHtml!==meta){d._meta.innerHTML=meta;d._metaHtml=meta;}
  if(m.mood){
    const key=m.mood.mood+":"+m.mood.level;
    if(d._moodKey!==key){d._mood.className="mood mood-"+m.mood.mood;d._mood.style.setProperty("--lvl",(m.mood.level*10)+"%");d._mood.innerHTML="<i></i>"+esc(moodLabel(m.mood));d._mood.setAttribute("aria-label","Mood: "+moodLabel(m.mood)+" of 10. Open moods");d._moodKey=key;}
    d._mood.hidden=false;
  }else d._mood.hidden=true;
  const directed=m.directed&&!m.streaming&&m.role==="assistant"?m.directed:"";
  if(d._directed){
    const key=directed+"|"+(m.directedHow||"");
    if(d._directedKey!==key){
      d._directed.innerHTML=icon("clapper")+"<span>Directed</span>"+(m.directedHow?'<i aria-hidden="true">✓</i>':"");
      d._directed.title=m.directedHow?"Directed: tap to see how it was carried out":"Directed: tap to see the instruction";
      d._directedPanel.innerHTML='<p><b>You asked:</b> '+esc(directed)+'</p>'+(m.directedHow?'<p><b>How it was used:</b> '+esc(m.directedHow)+'</p>':'<p class="hint" style="margin:0">The character did not say how it used this instruction.</p>');
      d._directedKey=key;
    }
    d._directed.hidden=!directed;if(!directed){d._directedPanel.hidden=true;d._directed.setAttribute("aria-expanded","false");}
  }
  d._metaRow.hidden=!meta&&!m.edited&&!m.mood&&!directed;
  d._copy.disabled=!m.content;d._copy.title=m.content?"Copy message":"No message text to copy";
  d._copy.setAttribute("aria-label",d._copy.title);
  for(const button of d.querySelectorAll("[data-chat-action]"))button.disabled=!!controller||!!m.streaming||button.dataset.limitDisabled==="true";
}
function formatTokens(n){return n>=1000?(n/1000).toFixed(n>=10000?0:1)+"k":String(n);}
function scheduleStreamPaint(message){
  streamPaintTarget=message;
  if(streamPaintTimer!==null)return;
  streamPaintTimer=setTimeout(()=>{
    streamPaintTimer=null;
    const target=streamPaintTarget;streamPaintTarget=null;
    const row=chatRows.get(target);if(!row?.isConnected)return;
    updateChatRow(target,row);
    if(chatFollowing)$("#chat").scrollTop=$("#chat").scrollHeight;
    updateLatestButton();
  },50);
}
function cancelStreamPaint(){if(streamPaintTimer!==null)clearTimeout(streamPaintTimer);streamPaintTimer=null;streamPaintTarget=null;}
function renderChat(){
  const c=$("#chat"),viewId=currentKind+":"+currentId;
  if(chatViewId!==viewId){
    cancelStreamPaint();chatViewId=viewId;chatRows=new WeakMap();chatDividers=new Map();chatChapterEls=new Map();chatVisibleStart=Math.max(0,messages.length-CHAT_BATCH);chatFollowing=true;c.replaceChildren();
  }
  if(chatVisibleStart>=messages.length)chatVisibleStart=Math.max(0,messages.length-CHAT_BATCH);
  if(!messages.length){
    const title=!anyProviderReady()?"Add your API key to start":isWorkflow()?curWorkflow().name:isGroup()?curGroup().name:curAgent().name;
    const roleplay=isGroup()&&isRoleplayGroup(curGroup())?curGroup().roleplay:null;
    const sub = !anyProviderReady() ? "Add your DeepSeek API key in Settings to begin. It stays in this browser and is only sent to DeepSeek."
      : isWorkflow() ? "Describe a task to run its work, critique, and synthesis roles."
      : roleplay ? ((roleplay.opening?esc(roleplay.opening)+"<br><br>":"")+"<b>You play as "+esc(roleplay.user.name||"your character")+".</b>")
      : isGroup() ? "Send a message, then tap an agent below to have it reply."
      : "Say hi to start the conversation.";
    c.innerHTML='<div class="empty"><h2>'+esc(title)+'</h2><div>'+sub+'</div></div>';
    chatVisibleStart=0;chatFollowing=true;updateLatestButton();
    return;
  }
  const nodes=[];
  const opening=isGroup()&&isRoleplayGroup(curGroup())?curGroup().roleplay.opening:"";
  if(opening&&chatVisibleStart===0){
    const card=c.querySelector(".scene-card")||document.createElement("div");card.className="scene-card";
    if(card._text!==opening){card.innerHTML='<div class="who">'+icon("book")+'Opening scene</div>'+md(opening);card._text=opening;}
    nodes.push(card);
  }
  if(chatVisibleStart>0){
    const older=c.querySelector(".older-messages")||document.createElement("button");older.className="older-messages";older.innerHTML=icon("up")+"Load earlier messages ("+chatVisibleStart+")";older.onclick=loadEarlierMessages;nodes.push(older);
  }
  // A divider goes before the first visible message of each calendar day (messages without a time are skipped).
  let lastDay=null;const now=Date.now(),placed=isWorkflow()?{byIndex:new Map(),pending:[]}:placeChapters(chaptersFor(currentId),messages);
  for(const [offset,m] of messages.slice(chatVisibleStart).entries()){
    if(m.role==="system")continue;
    if(m.at){
      const key=dayKey(m.at);
      if(key!==lastDay){
        let divider=chatDividers.get(key);
        if(!divider){divider=document.createElement("div");divider.className="day-divider";divider.setAttribute("role","separator");chatDividers.set(key,divider);}
        const label=dayLabel(m.at,now);if(divider.textContent!==label)divider.textContent=label;
        nodes.push(divider);lastDay=key;
      }
    }
    for(const ch of placed.byIndex.get(chatVisibleStart+offset)||[])nodes.push(chapterDivider(ch));
    let d=chatRows.get(m);
    const retryKey=isWorkflow()?[currentRun?.id,currentRun?.status].join(":"):"";
    if(!d||d._retryKey!==retryKey){d=createChatRow(m);d._retryKey=retryKey;chatRows.set(m,d);}
    updateChatRow(m,d);nodes.push(d);
  }
  for(const ch of placed.pending)nodes.push(chapterDivider(ch));
  // Reuse existing rows; appending a token never recreates old messages or images.
  let cursor=c.firstChild;
  for(const node of nodes){if(cursor===node)cursor=cursor.nextSibling;else c.insertBefore(node,cursor);}
  while(cursor){const next=cursor.nextSibling;c.removeChild(cursor);cursor=next;}
  if(chatFollowing)c.scrollTop=c.scrollHeight;
  updateLatestButton();
}
// Speaker line above AI replies: avatar tile, name in the mood colour, optional secondary name.
function whoLabel(m){
  if(m.role==="user")return null;
  let name,sub="",cls="who";
  if(m.workflowRoleName){name=m.workflowRoleName;sub=m.agentName||"";cls+=" role";}
  else if(m.characterName){name=m.characterName;sub=m.agentName&&m.agentName!==m.characterName?m.agentName:"";}
  else if(m.agentName)name=m.agentName;
  else return null;
  const el=document.createElement("div");el.className=cls;
  el.innerHTML='<span class="av">'+avatarInner(agentById(m.agentId)||{emoji:m.agentEmoji})+'</span><span class="who-text"><span class="who-name">'+esc(name)+'</span>'+(sub?'<span class="who-sub">'+esc(sub)+'</span>':"")+'</span>';
  return el;
}
function actionButton(name,title,onclick,extraClass){
  const b=document.createElement("button");b.type="button";b.className="copy-msg"+(extraClass?" "+extraClass:"");
  b.innerHTML=icon(name);b.title=title;b.setAttribute("aria-label",title);b.onclick=onclick;return b;
}
function createChatRow(m){
    const d=document.createElement("div");d._message=m;
    d.className="msg "+(m.role==="user"?"user":m.error?"err":"bot");
    if(m.workflowStage==="synthesis"&&!m.streaming&&!m.error)d.classList.add("final");
    const who=whoLabel(m);if(who){d.appendChild(who);d._hasWho=true;}
    const tint=m.role==="assistant"&&!m.workflowRoleName&&(m.agentId||!isGroup())?characterColor(m.agentId?agentById(m.agentId):curAgent(),isGroup()):null;
    if(tint){d.style.setProperty("--char-d",tint[0]);d.style.setProperty("--char-l",tint[1]);d._tinted=true;}
    d._body=document.createElement("div");d._body.className="msg-body";
    d._text=document.createElement("div");d._text.className="message-text";d._body.appendChild(d._text);
    for(const image of m.images||[]){
      if(!/^data:image\/(jpeg|png|webp|gif);base64,/.test(image.url||""))continue;
      const img=document.createElement("img");img.className="chat-image";img.loading="lazy";img.decoding="async";img.src=image.url;img.alt=image.name||"Attached image";d._body.appendChild(img);
    }
    for(const f of m.files||[]){
      const chip=document.createElement("div");chip.className="file-chip";chip.innerHTML=icon("note")+'<span class="file-meta"><b></b><small></small></span>';
      chip.querySelector("b").textContent=f.name||"File";chip.querySelector("small").textContent=fileSizeLabel(f.size)+(f.truncated?" · cut off (too long)":"");d._body.appendChild(chip);
    }
    d.appendChild(d._body);
    if(m.role!=="user"&&m.workflowRoleId&&currentRun&&["review","stopped"].includes(currentRun.status)&&m.runId===currentRun.id&&!m.streaming){
      const retry=document.createElement("button");retry.type="button";retry.className="retry-role";retry.innerHTML=icon("regen")+"Retry this role";
      retry.onclick=()=>retryRoleFromUi(m.workflowRoleId);d.appendChild(retry);
    }
    d._metaRow=document.createElement("div");d._metaRow.className="msg-meta";
    if(m.edited){const label=document.createElement("span");label.className="edited-label";label.textContent="edited";d._metaRow.appendChild(label);}
    d._mood=document.createElement("button");d._mood.type="button";d._mood.hidden=true;d._mood.onclick=openMoodSheet;d._metaRow.appendChild(d._mood);
    d._directed=document.createElement("button");d._directed.type="button";d._directed.className="directed-tag";d._directed.hidden=true;d._directed.setAttribute("aria-expanded","false");
    d._directed.onclick=e=>{e.stopPropagation();const open=d._directedPanel.hidden;d._directedPanel.hidden=!open;d._directed.setAttribute("aria-expanded",String(open));};
    d._metaRow.appendChild(d._directed);
    d._meta=document.createElement("span");d._meta.className="reply-meta";d._metaRow.appendChild(d._meta);d.appendChild(d._metaRow);
    d._directedPanel=document.createElement("div");d._directedPanel.className="directed-panel";d._directedPanel.hidden=true;d.appendChild(d._directedPanel);
    const actions=document.createElement("div");actions.className="msg-actions";
    if(!isWorkflow()){
      if(m.versions?.length>1){
        const selected=m.versionIndex||0;
        actions.classList.add("has-versions");
        const previous=actionButton("chevL","Previous message version",()=>selectMessageVersion(m,selected-1),"ver");previous.disabled=!!controller||!!m.streaming||selected===0;
        const count=document.createElement("span");count.className="version-count";count.textContent=(selected+1)+" / "+m.versions.length;
        const next=actionButton("chevR","Next message version",()=>selectMessageVersion(m,selected+1),"ver");next.disabled=!!controller||!!m.streaming||selected===m.versions.length-1;
        actions.append(previous,count,next);
      }
      if(m.role==="assistant"){
        const more=document.createElement("button");more.type="button";more.className="copy-msg continue-msg";more.innerHTML=icon("play")+"Continue";more.title="Continue this cut-off reply (uses API)";more.setAttribute("aria-label",more.title);more.hidden=true;more.onclick=()=>continueMessage(m);actions.appendChild(more);d._continue=more;
        if(globalThis.speechSynthesis){const listen=actionButton("speaker","Read aloud",()=>speakMessage(m),"act-speak");actions.appendChild(listen);}
        const regenerate=actionButton("regen","Regenerate reply (uses API)",()=>regenerateMessage(m));regenerate.disabled=!!controller||!!m.streaming;actions.appendChild(regenerate);
        const rewrite=actionButton("wand","Rewrite with an instruction (uses API)",()=>openRewrite(m));rewrite.disabled=!!controller||!!m.streaming;actions.appendChild(rewrite);
      }
      // Replies: copy, bookmark, edit and delete stay in the row; Read aloud and Add to memory sit under ⋯ (hidden when both are off).
      const bot=m.role==="assistant";
      d._copy=messageCopyButton(m);
      d._star=actionButton("star","Bookmark message",()=>toggleBookmark(m),"act-star");
      const pin=actionButton("pin","Add to story memory",()=>pinToMemory(m),"act-pin");
      const edit=actionButton("pencil","Edit message",()=>openMessageEditor(m));edit.disabled=!!controller||!!m.streaming;
      const remove=actionButton("trash","Delete message",()=>deleteMessage(m),"act-del");remove.disabled=!!controller||!!m.streaming;
      if(bot){
        const extra=document.createElement("div");extra.className="act-more";extra.hidden=true;
        const speak=actions.querySelector(".act-speak");if(speak)extra.appendChild(speak);extra.appendChild(pin);
        for(const b of extra.querySelectorAll("button")){const span=document.createElement("span");span.className="act-label";span.textContent=b.classList.contains("act-speak")?"Read aloud":"Add to memory";b.appendChild(span);}
        d._moreBtn=actionButton("dots","More actions",()=>{const open=extra.hidden;extra.hidden=!open;d._moreBtn.setAttribute("aria-expanded",String(open));},"act-dots"+(speak?"":" only-pin"));
        d._moreBtn.setAttribute("aria-expanded","false");
        actions.append(d._copy,d._star,edit,remove,d._moreBtn,extra);
      }else actions.append(d._star,pin,edit,remove,d._copy);
    }else{d._copy=messageCopyButton(m);actions.appendChild(d._copy);}
    // Every action follows the reply state (re-enabled after Stop), except Copy and ⋯ which always work.
    for(const button of actions.querySelectorAll("button")){
      if(button===d._copy||button===d._moreBtn)continue;
      button.dataset.chatAction="true";button.dataset.limitDisabled=String(button.title==="Previous message version"&&(m.versionIndex||0)===0||button.title==="Next message version"&&(m.versionIndex||0)===m.versions.length-1);
    }
    d.appendChild(actions);
    return d;
}
function renderWorkflowUi(){
  $("#duplicateChatBtn").disabled=!!controller||(isWorkflow()&&!!currentRun&&currentRun.status!=="complete");
  const progress=$("#workflowProgress"),actions=$("#workflowActions"),composer=document.querySelector(".composer");
  if(!isWorkflow()){
    progress.style.display=actions.style.display="none";composer.style.display="flex";input.disabled=false;$("#menuBtn").disabled=false;$("#clearBtn").disabled=!!controller;return;
  }
  const run=currentRun,w=curWorkflow();
  progress.style.display="none";actions.style.display="none";composer.style.display="flex";
  input.disabled=false;$("#menuBtn").disabled=!!controller;$("#clearBtn").disabled=!!controller;
  if(!run||run.status==="complete")return;
  const role=w.roles[run.nextRoleIndex],step=Math.min(run.nextRoleIndex+1,w.roles.length);
  progress.textContent=run.status==="review"?"Review checkpoint":(role?role.name:"Workflow")+" · "+step+" of "+w.roles.length;
  progress.style.display="block";
  if(["running","synthesizing"].includes(run.status)){
    input.disabled=true;return;
  }
  composer.style.display="none";actions.style.display="block";
  const review=run.status==="review";
  $("#workflowActionText").textContent=review?"Review the agents' work before final synthesis":"Workflow stopped at "+(role?role.name:"the next role");
  $("#workflowCostNote").textContent=review?"Final synthesis uses 1 more API response.":"Resume retries the current role.";
  $("#reviewGuidance").style.display=review?"block":"none";
  $("#approveSynthesis").style.display=review?"block":"none";
  $("#resumeWorkflow").style.display=review?"none":"block";
  $("#cancelWorkflow").style.display="block";
}
function loadConv(){
  pendingImages=[];renderAttachments();hideIdeas();
  messages=store.conv(currentId);currentRun=isWorkflow()?store.run(currentId):null;renderChatBg();
  try{input.value=localStorage.getItem(draftKey())||"";}catch(e){input.value="";}autoGrow();
  if(currentRun)store.saveRun(currentId,currentRun);
  renderChat();refreshHeader();renderResponders();renderWorkflowUi();
  if(typeof closeFind==="function")closeFind();
  if(typeof renderQueue==="function")renderQueue();
  if(typeof renderWhisper==="function"){whisperTarget=null;renderWhisper();showRecap("");setTimeout(async()=>{if(await maybeOpen())return;await maybeRecap();maybeReachOut();},700);}
}

/* ---------- Duplicate a conversation ---------- */
function duplicateCurrentChat(){
  if(controller||readingImages){toast("Wait for the current response or image upload to finish.");return;}
  if(isWorkflow()&&currentRun&&currentRun.status!=="complete"){toast("Complete or cancel the workflow before duplicating it.");return;}
  const kind=currentKind;
  const list=kind==="group"?groups:kind==="workflow"?workflows:agents;
  const original=list.find(item=>item.id===currentId);if(!original)return;
  let id;do{id=uid();}while(agents.some(a=>a.id===id)||groups.some(g=>g.id===id)||workflows.some(w=>w.id===id)||store.raw("ds_conv_"+id)!==null);
  const base=original.name+" copy";
  let name=base,n=2;while(list.some(item=>item.name===name))name=base+" "+n++;
  const copy=JSON.parse(JSON.stringify({...original,id,name}));
  const history=JSON.parse(JSON.stringify(messages));
  const next=[...list,copy],key="ds_conv_"+id;
  try{
    // Save the full transcript, including inactive versions, before exposing the copy.
    store.setRaw(key,JSON.stringify(history));
    if(kind==="group")store.groups=next;
    else if(kind==="workflow")store.workflows=next;
    else store.agents=next;
  }catch(error){
    store.removeRaw(key);
    toast("Not enough browser storage to duplicate this chat. The original is unchanged.");return;
  }
  if(kind==="group")groups=next;else if(kind==="workflow")workflows=next;else agents=next;
  currentId=id;
  try{store.cur=id;store.kind=kind;}catch(error){/* The copy is saved and remains available in the drawer. */}
  const draftImages=pendingImages;loadConv();pendingImages=draftImages;renderAttachments();
  renderAgents();closeAll();toast("Chat duplicated");
}
$("#duplicateChatBtn").onclick=duplicateCurrentChat;

/* ---------- Continue a personal conversation in a new group ---------- */
function copyCurrentChatToGroup(){
  if(currentKind!=="agent")return;
  if(controller||sequence||readingImages){toast("Wait for the current response or image upload to finish.");return;}
  const original=agents.find(a=>a.id===currentId);if(!original)return;
  let id;do{id=uid();}while(agents.some(a=>a.id===id)||groups.some(g=>g.id===id)||workflows.some(w=>w.id===id)||store.raw("ds_conv_"+id)!==null);
  const base=original.name+" group";let name=base,n=2;
  while(groups.some(g=>g.name===name))name=base+" "+n++;
  const built=agentChatGroup(original,messages,id,name),next=[...groups,built.group],written=[];
  try{
    const key="ds_conv_"+id;written.push([key,true]);store.setRaw(key,JSON.stringify(built.messages));
    for(const [prefix,large] of [["ds_dir_",false],["ds_chap_",false],["ds_bg_",true],["ds_sum_",true]]){
      const value=large?store.raw(prefix+currentId):localStorage.getItem(prefix+currentId);
      if(value!==null){written.push([prefix+id,large]);if(large)store.setRaw(prefix+id,value);else localStorage.setItem(prefix+id,value);}
    }
    store.groups=next;
  }catch(error){
    for(const [key,large] of written)try{if(large)store.removeRaw(key);else localStorage.removeItem(key);}catch(e){}
    toast("Not enough browser storage to copy this chat to a group. The original is unchanged.");return;
  }
  groups=next;currentKind="group";currentId=id;
  try{store.cur=id;store.kind="group";store.touch(id);store.setPreview(id,previewOf(built.messages));}catch(e){/* The group remains available in the drawer. */}
  const draftImages=pendingImages;loadConv();pendingImages=draftImages;renderAttachments();renderAgents();
  openGroupEditor(id);toast("Chat copied to a group · add another agent and save");
  if(typeof scheduleAutoSync==="function")scheduleAutoSync();
}
$("#copyToGroupBtn").onclick=copyCurrentChatToGroup;

/* ---------- Branch from a message: a new chat with the story up to that point ---------- */
function branchFromMessage(m){
  if(controller||readingImages||isWorkflow()){toast("Wait for the current reply to finish.");return;}
  const index=messages.indexOf(m);if(index<0)return;
  const kind=currentKind,list=kind==="group"?groups:agents,original=list.find(item=>item.id===currentId);if(!original)return;
  let id;do{id=uid();}while(agents.some(a=>a.id===id)||groups.some(g=>g.id===id)||workflows.some(w=>w.id===id)||store.raw("ds_conv_"+id)!==null);
  const copy=JSON.parse(JSON.stringify({...original,id,name:branchName(original.name,list.map(x=>x.name))}));
  const history=branchMessages(messages,index),cutoff=m.at||Date.now(),key="ds_conv_"+id,next=[...list,copy];
  if(kind==="group")copy.present=history.findLast(message=>Array.isArray(message.seenBy))?.seenBy.slice()||copy.members.slice();
  try{
    store.setRaw(key,JSON.stringify(history));
    if(kind==="group")store.groups=next;else store.agents=next;
  }catch(error){store.removeRaw(key);toast("Not enough browser storage for a branch.");return;}
  // The scene travels with it: director notes, chapters so far, background.
  try{
    const dir=localStorage.getItem("ds_dir_"+currentId);if(dir)localStorage.setItem("ds_dir_"+id,dir);
    const ch=branchChapters(chaptersFor(currentId),cutoff);if(ch.length)localStorage.setItem("ds_chap_"+id,JSON.stringify(ch));
    const bg=store.raw("ds_bg_"+currentId);if(bg)store.setRaw("ds_bg_"+id,bg);
  }catch(e){/* The branch itself is saved. */}
  if(kind==="group")groups=next;else agents=next;
  currentId=id;try{store.cur=id;store.kind=kind;}catch(e){}
  loadConv();renderAgents();closeAll();toast("🌿 Branched: “"+copy.name+"”. The original chat is unchanged.");
}

/* ---------- Long-press a message (right-click on desktop): quick actions ---------- */
let menuMessage=null;
function openMessageMenu(m){
  if(isWorkflow()||!m||m.streaming)return;
  menuMessage=m;
  const isBot=m.role==="assistant",busy=!!controller;
  $("#mmPreview").textContent=String(m.content||(m.images?.length?"[image]":m.files?.length?"["+m.files[0].name+"]":"")).replace(/\s+/g," ").trim().slice(0,120);
  $("#mmStar").querySelector("b").textContent=m.starred?"Unbookmark":"Bookmark";
  $("#mmSpeak").hidden=!isBot||!globalThis.speechSynthesis;
  $("#mmRegen").hidden=$("#mmRewrite").hidden=!isBot;
  for(const id of ["#mmEdit","#mmRegen","#mmRewrite","#mmBranch","#mmDelete"])$(id).disabled=busy;
  closeAll();openSheet("#msgMenu");
}
const messageActions={
  mmCopy:async m=>toast(await copyMessageText(m.role==="assistant"?cleanCharacterReply(m.content):m.content||"")?"Copied":"Could not copy"),mmEdit:m=>openMessageEditor(m),mmStar:m=>toggleBookmark(m),mmSpeak:m=>speakMessage(m),
  mmPin:m=>pinToMemory(m),mmRegen:m=>regenerateMessage(m),mmRewrite:m=>openRewrite(m),mmBranch:m=>branchFromMessage(m),mmDelete:m=>deleteMessage(m)
};
$("#msgMenu").addEventListener("click",e=>{
  const b=e.target.closest(".menu-item");if(!b||b.disabled||!menuMessage)return;
  const m=menuMessage,act=messageActions[b.id];menuMessage=null;closeAll();
  if(act&&messages.includes(m))setTimeout(()=>act(m),60);
});
document.getElementById("chat").addEventListener("contextmenu",e=>{
  const row=e.target.closest(".msg");if(!row||!row._message||e.target.closest("a,input,textarea"))return;
  e.preventDefault();try{getSelection()?.removeAllRanges();}catch(err){}
  try{navigator.vibrate?.(12);}catch(err){}
  openMessageMenu(row._message);
});



/* ---------- Agents & groups drawer ---------- */
function selectAgent(id){if(controller){toast("Stop the response before switching");return;}currentKind="agent";currentId=id;store.kind="agent";store.cur=id;loadConv();renderAgents();closeAll();}
function selectGroup(id){if(controller){toast("Stop the response before switching");return;}currentKind="group";currentId=id;store.kind="group";store.cur=id;loadConv();renderAgents();closeAll();}
function selectWorkflow(id){if(controller){toast("Stop the response before switching");return;}currentKind="workflow";currentId=id;store.kind="workflow";store.cur=id;loadConv();renderAgents();closeAll();}
let drawerQuery="";
function drawerSection(listEl,kind,items,emptyHint,describe,onSelect,onEdit){
  listEl.innerHTML="";
  const q=drawerQuery.trim().toLowerCase(),pins=store.pins;
  let shown=0;
  for(const item of orderDrawerItems(items,{pins,sort:store.sort,activity:store.activity})){
    const nameHit=!q||[item.name,item.shortName,item.fullName].some(n=>String(n||"").toLowerCase().includes(q));
    // Cheap raw-text check first so big chats are only parsed when they might match.
    const raw=q&&!nameHit?store.raw("ds_conv_"+item.id):null;
    const hit=raw&&(/["\\]/.test(q)||raw.toLowerCase().includes(q))?searchConversation(store.conv(item.id),q):null;
    if(q&&!nameHit&&!hit)continue;
    shown++;
    const row=document.createElement("div"),pinned=pins.includes(item.id);
    row.className="agent-row"+(currentKind===kind&&item.id===currentId?" active":"");
    const snippet=hit?'<span class="snippet">'+esc(hit.before)+'<mark>'+esc(hit.match)+'</mark>'+esc(hit.after)+'</span>':"";
    const preview=chatPreview(item.id),when=preview?shortWhen(preview.at,Date.now()):"";
    const sub=preview?(preview.who?'<span class="who-prefix">'+esc(preview.who)+':</span> ':"")+esc(preview.text):describe(item);
    row.innerHTML='<div class="av">'+avatarInner(item)+'</div><div class="meta"><span class="row-top"><b>'+esc(shownName(item))+'</b>'+(when?'<span class="when">'+esc(when)+'</span>':"")+'</span><small>'+sub+'</small>'+snippet+'</div>'+
      '<button class="pin'+(pinned?" on":"")+'" type="button" aria-label="'+(pinned?"Unpin":"Pin to top")+'" aria-pressed="'+pinned+'" title="'+(pinned?"Unpin":"Pin to top")+'">'+icon("pin")+'</button>'+
      '<button class="edit" type="button" aria-label="Edit '+esc(item.name)+'" title="Edit">'+icon("pencil")+'</button>';
    row.querySelector(".meta").onclick=row.querySelector(".av").onclick=()=>{onSelect(item.id);if(hit)focusMessage(hit.index);};
    row.querySelector(".pin").onclick=e=>{e.stopPropagation();const next=pinned?pins.filter(id=>id!==item.id):[...pins,item.id];try{store.pins=next;}catch(err){}renderAgents();};
    row.querySelector(".edit").onclick=e=>{e.stopPropagation();onEdit(item.id);};
    listEl.appendChild(row);
  }
  if(!shown&&(q||emptyHint))listEl.innerHTML='<div class="hint" style="margin:0 6px 6px">'+(q?"No matches.":emptyHint)+'</div>';
}
// Scroll a chat message into view after opening a search result.
function focusMessage(index){
  if(index<0||index>=messages.length)return;
  if(index<chatVisibleStart){chatVisibleStart=Math.max(0,index-5);renderChat();}
  chatFollowing=false;
  const row=chatRows.get(messages[index]);if(!row)return;
  row.scrollIntoView({block:"center"});row.classList.add("flash");setTimeout(()=>row.classList.remove("flash"),1600);updateLatestButton();
}
// Previews are cached by saveConv; chats saved before that are read once and cached.
function chatPreview(id){
  const map=store.previews;
  if(!(id in map)){const p=store.raw("ds_conv_"+id)===null?null:previewOf(store.conv(id));store.setPreview(id,p);return p;}
  return map[id];
}
function renderWorkflows(){
  drawerSection($("#workflowList"),"workflow",workflows,"",
    w=>esc(w.template||"custom")+' · '+w.roles.length+' roles',selectWorkflow,openWorkflowEditor);
}
// Agents that only exist as characters in a roleplay scene (and have no chat of their own) go in a folded list.
function isSceneCharacter(a){
  return !(currentKind==="agent"&&currentId===a.id)&&store.raw("ds_conv_"+a.id)===null&&groups.some(g=>isRoleplayGroup(g)&&(g.members||[]).includes(a.id));
}
let showCharacters=false,showUnused=false;
function renderAgents(){
  renderWorkflows();
  drawerSection($("#groupList"),"group",groups,"No groups yet. Use + for a new group, or Library for a ready-made scene.",
    g=>{const mems=groupMembers(g);return (isRoleplayGroup(g)?'Roleplay · ':'')+mems.map(a=>esc(a.name)).join(", ");},
    selectGroup,openGroupEditor);
  const searching=!!drawerQuery.trim(),characters=searching?[]:agents.filter(isSceneCharacter);
  const regular=agents.filter(a=>!characters.includes(a));
  const pins=store.pins,unused=searching?[]:regular.filter(x=>!(currentKind==="agent"&&x.id===currentId)&&!pins.includes(x.id)&&!chatPreview(x.id));
  const used=unused.length>1?regular.filter(x=>!unused.includes(x)):regular;
  drawerSection($("#agentList"),"agent",used,"No agents yet.",()=>"Start a chat",selectAgent,openEditor);
  if(used!==regular){
    const more=document.createElement("button");more.type="button";more.className="more-agents";more.setAttribute("aria-expanded",String(showUnused));
    more.innerHTML='<span class="av">'+icon("dots")+'</span><span class="grow">More agents · '+unused.length+'</span>'+icon(showUnused?"chevL":"chevR");
    more.onclick=()=>{showUnused=!showUnused;renderAgents();};
    $("#agentList").appendChild(more);
    if(showUnused){const list=document.createElement("div");$("#agentList").appendChild(list);drawerSection(list,"agent",unused,"",()=>"Start a chat",selectAgent,openEditor);}
  }
  const wrap=$("#characterList");wrap.innerHTML="";
  if(characters.length){
    const toggle=document.createElement("button");toggle.type="button";toggle.className="chars-toggle";toggle.setAttribute("aria-expanded",String(showCharacters));
    toggle.innerHTML='<span>Scene characters · '+characters.length+'</span>'+icon(showCharacters?"chevL":"chevR");
    toggle.onclick=()=>{showCharacters=!showCharacters;renderAgents();};
    wrap.appendChild(toggle);
    if(showCharacters){const list=document.createElement("div");wrap.appendChild(list);
      drawerSection(list,"agent",characters,"",a=>"Character in "+esc(groups.filter(g=>(g.members||[]).includes(a.id)).map(g=>g.name).join(", ")),selectAgent,openEditor);}
  }
  $("#workflowSect").hidden=searching&&!$("#workflowList").children.length;
}
$("#drawerSearch").addEventListener("input",e=>{clearTimeout(e.target._t);e.target._t=setTimeout(()=>{drawerQuery=e.target.value;renderAgents();},150);});
$("#drawerSort").onchange=e=>{try{store.sort=e.target.value;}catch(err){}renderAgents();};

/* ---------- Agent editor ---------- */
function wordCount(value){const n=Math.round(Number(value));return Number.isFinite(n)&&n>0?Math.min(n,5000):undefined;}
// New agents always reason at least a little; existing agents may still be set to Off.
const NEW_AGENT_MIN_THINK="low";
function newAgentThink(value){return !value||value==="off"?NEW_AGENT_MIN_THINK:value;}
function openEditor(id){
  editingId=id;
  const a=id?agents.find(x=>x.id===id):{emoji:"🤖",name:"",prompt:"",model:"",temp:1.0,think:NEW_AGENT_MIN_THINK,matureMoods:matureDefault(),opener:"ai"};
  $("#edTitle").textContent=id?"Edit agent":"New agent";$("#edExportCard").hidden=!id;
  $("#edEmoji").value=a.emoji;$("#edName").value=a.name;$("#edShortName").value=a.shortName||"";$("#edFullName").value=a.fullName||"";$("#edPrompt").value=a.prompt;$("#edUnknown").value=a.unknown||"";
  if(typeof fillAgentPersonaSelect==="function")fillAgentPersonaSelect(a.persona);
  $("#edModel").value=a.model;$("#edThink").value=a.think||"off";$("#edHistory").value=a.historyLimit??"";editingAvatar=a.avatar||null;renderEditorAvatar();$("#edMoods").checked=!!a.moods;$("#edWebSearch").checked=!!a.webSearch;editingColor=a.color||"";renderColorRow();$("#edThoughts").checked=!!a.thoughts;$("#edOpener").value=openerMode(a);$("#edGreeting").value=a.greeting||"";$("#edAltGreetings").value=agentGreetings(a).slice(1).join("\n---\n");$("#edGreetingRow").hidden=openerMode(a)!=="text";$("#edInitiative").value=a.initiative||"off";$("#edBond").checked=!!a.bond;fillProviderSelect(a.provider||"");$("#edMemory").value=(a.memory||[]).join("\n");fillVoiceSelect(a.voice||"");$("#edMatureMoods").checked=!!a.matureMoods;$("#edMaxTokens").value=a.maxTokens??"";$("#edLenMin").value=a.lenMin??"";$("#edStyle").value=a.style==="texting"?"texting":"";$("#edLenMax").value=a.lenMax??"";
  const offOption=$("#edThink").querySelector('option[value="off"]');offOption.disabled=offOption.hidden=!id;
  $("#edTemp").value=a.temp;$("#tempVal").textContent=Number(a.temp).toFixed(1);syncTempState();
  $("#delAgent").hidden=!(id&&agents.length>1);
  $("#dupAgent").hidden=!id;
  closeAll();openSheet("#editor");
}
let editingAvatar=null,editingColor="";
$("#edOpener").onchange=()=>{$("#edGreetingRow").hidden=$("#edOpener").value!=="text";};
$("#edEmoji").addEventListener("input",()=>renderEditorAvatar());$("#edName").addEventListener("input",()=>{if(!$("#edEmoji").value.trim())renderEditorAvatar();});
function renderColorRow(){
  $("#edColorRow").innerHTML='<button type="button" class="swatch auto'+(editingColor?"":" on")+'" data-color="" aria-label="Automatic" title="Automatic"></button>'+
    Object.entries(CHARACTER_COLORS).map(([k,c])=>'<button type="button" class="swatch'+(editingColor===k?" on":"")+'" data-color="'+k+'" style="--sw:'+c[0]+'" aria-label="'+k+'"></button>').join("");
  $("#edColorRow").querySelectorAll(".swatch").forEach(b=>b.onclick=()=>{editingColor=b.dataset.color;renderColorRow();});
}
function renderEditorAvatar(){
  $("#edAvatarPreview").innerHTML=avatarInner({avatar:editingAvatar,emoji:$("#edEmoji").value.trim(),name:$("#edName").value.trim()||"Agent"});
  $("#edAvatarRemove").hidden=!editingAvatar;$("#edAvatarPickLabel").textContent=editingAvatar?"Change photo":"Add photo";
}
$("#edEmoji").addEventListener("input",renderEditorAvatar);
$("#edAvatarPick").onclick=()=>$("#edAvatarFile").click();
$("#edAvatarRemove").onclick=()=>{editingAvatar=null;renderEditorAvatar();};
$("#edAvatarFile").onchange=async e=>{
  const file=e.target.files[0];e.target.value="";if(!file)return;
  try{editingAvatar=await makeAvatar(file);renderEditorAvatar();}catch(err){toast("Could not read this picture.");}
};
// DeepSeek ignores temperature in thinking mode, so the slider is only active with thinking off.
function syncTempState(){
  const thinking=$("#edThink").value!=="off";
  $("#edTempBlock").classList.toggle("disabled",thinking);$("#edTemp").disabled=thinking;
  $("#edTempHint").textContent=thinking?"Not used while thinking is on.":"0.0 for code and maths · 1.0 for chat · 1.3 for creative writing and roleplay";
}
$("#edThink").addEventListener("change",syncTempState);
$("#edTemp").oninput=e=>$("#tempVal").textContent=Number(e.target.value).toFixed(1);
$("#addAgent").onclick=()=>openEditor(null);
function editorGreetings(){
  const primary=$("#edGreeting").value.trim();
  const alts=$("#edAltGreetings").value.split(/^\s*---+\s*$/m).map(s=>s.trim()).filter(Boolean);
  const all=[...new Set([primary,...alts].filter(Boolean))].slice(0,12);
  return {greeting:all[0]||undefined,greetings:all.length>1?all:undefined};
}
function fillAgentPersonaSelect(value){
  const sel=$("#edPersona");if(!sel)return;
  const personas=store.personas,def=store.defaultPersona;
  sel.innerHTML='<option value="">Default persona'+(def?' ('+esc(def)+')':' (none set)')+'</option>'+
    '<option value="none">None (do not send a persona)</option>'+
    personas.map(p=>'<option value="saved:'+esc(p.name)+'">'+esc(p.name)+'</option>').join("")+
    '<option value="custom">Custom for this chat…</option>';
  $("#edPersonaName").value="";$("#edPersonaDesc").value="";
  if(value==="none"){sel.value="none";}
  else if(typeof value==="string"&&value.trim()){
    const match=personaByName(value);
    if(match)sel.value="saved:"+match.name;
    else{sel.value="custom";$("#edPersonaName").value=value.trim();}
  }else if(value&&typeof value==="object"&&(value.name||value.description)){
    sel.value="custom";$("#edPersonaName").value=value.name||"";$("#edPersonaDesc").value=value.description||"";
  }else sel.value="";
  $("#edCustomPersona").hidden=sel.value!=="custom";
}
function editorPersona(){
  const sel=$("#edPersona");if(!sel)return undefined;
  const v=sel.value;
  if(!v)return undefined;
  if(v==="none")return "none";
  if(v.startsWith("saved:"))return v.slice(6);
  const name=$("#edPersonaName").value.trim(),description=$("#edPersonaDesc").value.trim();
  return name||description?{name,description}:undefined;
}
if($("#edPersona"))$("#edPersona").onchange=()=>{$("#edCustomPersona").hidden=$("#edPersona").value!=="custom";};
$("#saveAgent").onclick=()=>{
  const name=$("#edName").value.trim()||"Agent",g=typeof editorGreetings==="function"?editorGreetings():{greeting:$("#edGreeting").value.trim()||undefined};
  const data={emoji:$("#edEmoji").value.trim(),name,shortName:$("#edShortName").value.trim()||undefined,fullName:$("#edFullName").value.trim()||undefined,prompt:$("#edPrompt").value.trim(),unknown:$("#edUnknown").value.trim()||undefined,persona:typeof editorPersona==="function"?editorPersona():undefined,
    model:$("#edModel").value.trim(),temp:parseFloat($("#edTemp").value),think:$("#edThink").value,historyLimit:$("#edHistory").value,maxTokens:$("#edMaxTokens").value,lenMin:wordCount($("#edLenMin").value),style:$("#edStyle").value==="texting"?"texting":undefined,lenMax:wordCount($("#edLenMax").value),moods:$("#edMoods").checked,matureMoods:$("#edMatureMoods").checked,avatar:editingAvatar,voice:$("#edVoice").value,provider:$("#edProvider").value||undefined,webSearch:$("#edWebSearch").checked||undefined,thoughts:$("#edThoughts").checked||undefined,opener:$("#edOpener").value==="off"?undefined:$("#edOpener").value,greeting:g.greeting,greetings:g.greetings,initiative:$("#edInitiative").value==="off"?undefined:$("#edInitiative").value,bond:$("#edBond").checked||undefined,color:editingColor||undefined,memory:memoryLines($("#edMemory").value)};
  if(editingId){Object.assign(agents.find(a=>a.id===editingId),data);}
  else{const a={id:uid(),...data,think:newAgentThink(data.think)};agents.push(a);currentKind="agent";currentId=a.id;store.kind="agent";store.cur=a.id;}
  store.agents=agents;renderAgents();loadConv();closeAll();toast("Agent saved");
};
$("#dupAgent").onclick=()=>{
  // duplicate using the current form values, so any edits carry into the copy
  const g=typeof editorGreetings==="function"?editorGreetings():{greeting:$("#edGreeting").value.trim()||undefined},data={emoji:$("#edEmoji").value.trim(),name:($("#edName").value.trim()||"Agent")+" copy",shortName:$("#edShortName").value.trim()||undefined,fullName:$("#edFullName").value.trim()||undefined,
    prompt:$("#edPrompt").value.trim(),unknown:$("#edUnknown").value.trim()||undefined,persona:typeof editorPersona==="function"?editorPersona():undefined,model:$("#edModel").value.trim(),
    temp:parseFloat($("#edTemp").value),think:$("#edThink").value,historyLimit:$("#edHistory").value,maxTokens:$("#edMaxTokens").value,lenMin:wordCount($("#edLenMin").value),style:$("#edStyle").value==="texting"?"texting":undefined,lenMax:wordCount($("#edLenMax").value),moods:$("#edMoods").checked,matureMoods:$("#edMatureMoods").checked,avatar:editingAvatar,voice:$("#edVoice").value,provider:$("#edProvider").value||undefined,webSearch:$("#edWebSearch").checked||undefined,thoughts:$("#edThoughts").checked||undefined,opener:$("#edOpener").value==="off"?undefined:$("#edOpener").value,greeting:g.greeting,greetings:g.greetings,initiative:$("#edInitiative").value==="off"?undefined:$("#edInitiative").value,bond:$("#edBond").checked||undefined,color:editingColor||undefined,memory:memoryLines($("#edMemory").value)};
  const a={id:uid(),...data,think:newAgentThink(data.think)};agents.push(a);store.agents=agents;
  currentKind="agent";currentId=a.id;store.kind="agent";store.cur=a.id;
  renderAgents();loadConv();openEditor(a.id);toast("Agent duplicated");
};
function forgetItem(id){
  try{store.pins=store.pins.filter(p=>p!==id);const a=store.activity;delete a[id];localStorage.setItem("ds_activity",JSON.stringify(a));
    for(const kind of ["agent","group","workflow"])localStorage.removeItem("ds_draft_"+kind+":"+id);}catch(e){/* Cosmetic leftovers only. */}
}
function confirmDelete(name,count){
  return confirm("Delete “"+name+"”"+(count?" and its conversation ("+count+" message"+(count===1?"":"s")+")":"")+"? This cannot be undone — export a backup first if unsure.");
}
$("#delAgent").onclick=()=>{
  if(!editingId)return;
  const doomed=agents.find(a=>a.id===editingId);if(!confirmDelete(doomed?.name||"this agent",store.conv(editingId).length))return;
  forgetItem(editingId);
  agents=agents.filter(a=>a.id!==editingId);store.agents=agents;store.clearConv(editingId);store.removeRaw("ds_bg_"+editingId);try{localStorage.removeItem("ds_dir_"+editingId);localStorage.removeItem("ds_chap_"+editingId);}catch(e){}
  // drop the deleted agent from any group memberships
  groups=groups.map(g=>groupAfterAgentDelete(g,editingId));store.groups=groups;
  if(currentKind==="agent"&&currentId===editingId){currentId=agents[0].id;store.cur=currentId;}
  renderAgents();loadConv();closeAll();toast("Agent deleted");
};

/* ---------- Group editor ---------- */
function selectedGroupMemberIds(){
  return [...$("#grMembers").querySelectorAll(".mem.sel")].map(row=>row.dataset.id);
}
function syncRoleplayCharacterInputs(){
  if(!groupRoleplayDraft)return;
  $("#grRpCharacters").querySelectorAll(".rp-character").forEach(card=>{
    groupRoleplayDraft.characters[card.dataset.id]={
      name:card.querySelector('[data-field="name"]').value,
      description:card.querySelector('[data-field="description"]').value
    };
  });
}
function renderRoleplayCharacters(){
  syncRoleplayCharacterInputs();
  const members=selectedGroupMemberIds();
  groupRoleplayDraft=normalizeRoleplay(groupRoleplayDraft,members,agents);
  const wrap=$("#grRpCharacters");wrap.innerHTML="";
  for(const id of members){
    const agent=agents.find(a=>a.id===id),character=groupRoleplayDraft.characters[id];
    const card=document.createElement("div");card.className="rp-character";card.dataset.id=id;
    card.innerHTML='<b>'+esc(agent?((agent.emoji?agent.emoji+" ":"")+agent.name):"⚠️ Unavailable character")+'</b>'+
      '<label>Character name</label><input class="field" data-field="name">'+
      '<label>Character description</label><textarea class="field" data-field="description"></textarea>';
    const nameInput=card.querySelector('[data-field="name"]'),descriptionInput=card.querySelector('[data-field="description"]');
    nameInput.value=character.name;descriptionInput.value=character.description;
    wrap.appendChild(card);
  }
}
function renderRoleplayEditor(){
  const enabled=$("#grRoleplay").checked;
  groupRoleplayDraft.enabled=enabled;$("#grRpFields").style.display=enabled?"block":"none";
  $("#grRpAdultRow").style.display=$("#grRpMature").checked&&!matureDefault()?"flex":"none";
  if(enabled)renderRoleplayCharacters();
}
function collectRoleplayEditor(members){
  syncRoleplayCharacterInputs();
  groupRoleplayDraft={...groupRoleplayDraft,enabled:$("#grRoleplay").checked,mature:$("#grRpMature").checked,
    setting:$("#grRpSetting").value.trim(),opening:$("#grRpOpening").value.trim(),
    user:{name:$("#grRpUserName").value.trim(),description:$("#grRpUserDescription").value.trim()}};
  return normalizeRoleplay(groupRoleplayDraft,members,agents);
}
function memberRow(id,emoji,title,subtitle,selected){
  const row=document.createElement("div");row.className="mem"+(selected?" sel":"");row.dataset.id=id;
  row.innerHTML='<div class="av">'+avatarInner(agentById(id)||{emoji})+'</div><div class="meta"><b>'+esc(title)+'</b><small>'+esc(subtitle)+'</small></div>'+
    '<div class="order"><button type="button" data-move="-1" aria-label="Speak earlier">'+icon("up")+'</button><button type="button" data-move="1" aria-label="Speak later">'+icon("down")+'</button></div><span class="tick"></span>';
  row.onclick=()=>{syncRoleplayCharacterInputs();row.classList.toggle("sel");
    // Newly selected members join the end of the speaking order.
    const wrap=row.parentNode,firstUnselected=[...wrap.children].find(r=>r!==row&&!r.classList.contains("sel"));
    if(row.classList.contains("sel"))wrap.insertBefore(row,firstUnselected||null);
    numberMembers();renderRoleplayCharacters();};
  row.querySelectorAll("[data-move]").forEach(b=>b.onclick=e=>{
    e.stopPropagation();syncRoleplayCharacterInputs();
    const selected=[...row.parentNode.querySelectorAll(".mem.sel")],i=selected.indexOf(row),j=i+Number(b.dataset.move);
    if(j<0||j>=selected.length)return;
    if(j<i)row.parentNode.insertBefore(row,selected[j]);else row.parentNode.insertBefore(selected[j],row);
    numberMembers();renderRoleplayCharacters();
  });
  return row;
}
// Selected members show their speaking position instead of a plain tick.
function numberMembers(){
  const rows=[...$("#grMembers").querySelectorAll(".mem")];let n=0;
  rows.forEach(r=>{const sel=r.classList.contains("sel");r.querySelector(".tick").textContent=sel?String(++n):"";});
  const selected=rows.filter(r=>r.classList.contains("sel"));
  selected.forEach((r,i)=>{r.querySelector('[data-move="-1"]').disabled=i===0;r.querySelector('[data-move="1"]').disabled=i===selected.length-1;});
}
function openGroupEditor(id){
  editingGroupId=id;
  const g=id?groups.find(x=>x.id===id):{emoji:"👥",name:"",members:agents.slice(0,Math.min(3,agents.length)).map(a=>a.id)};
  groupRoleplayDraft=normalizeRoleplay(g.roleplay,g.members||[],agents);
  if(!id&&matureDefault())groupRoleplayDraft={...groupRoleplayDraft,mature:true};
  $("#grTitle").textContent=id?"Edit group":"New group";
  $("#grMemory").value=(g.memory||[]).join("\n");
  $("#grEmoji").value=g.emoji;$("#grName").value=g.name;$("#grRounds").value=groupRounds(g);$("#grHistory").value=g.historyLimit??"";
  const wrap=$("#grMembers");wrap.innerHTML="";
  const members=g.members||[];
  // Selected members first, in speaking order (deleted agents included so they can be removed), then the rest.
  for(const memberId of members){
    const a=agents.find(x=>x.id===memberId);
    const row=a?memberRow(a.id,a.emoji,a.name,a.model||store.model,true)
      :memberRow(memberId,"⚠️",groupRoleplayDraft.characters[memberId]?.name||"Missing character","Unavailable — deleted agent · tap to remove",true);
    if(!a)row.classList.add("missing");
    wrap.appendChild(row);
  }
  agents.filter(a=>!members.includes(a.id)).forEach(a=>wrap.appendChild(memberRow(a.id,a.emoji,a.name,a.model||store.model,false)));
  numberMembers();
  $("#grRoleplay").checked=groupRoleplayDraft.enabled;$("#grRpSetting").value=groupRoleplayDraft.setting;
  $("#grRpOpening").value=groupRoleplayDraft.opening;$("#grRpUserName").value=groupRoleplayDraft.user.name;
  $("#grRpUserDescription").value=groupRoleplayDraft.user.description;renderPersonaChoices();$("#grRpMature").checked=groupRoleplayDraft.mature;
  $("#grRpAdult").checked=groupRoleplayDraft.mature;$("#grRpMoods").checked=g.moods!==false;$("#grRpThoughts").checked=!!g.thoughts;$("#grClock").checked=!!g.clock;$("#grInitiative").value=g.initiative||"off";$("#grRpBond").checked=!!g.bond;$("#grPairBonds").checked=!!g.pairBonds;
  $("#grRoleplay").onchange=renderRoleplayEditor;
  $("#grRpMature").onchange=()=>{$("#grRpAdultRow").style.display=$("#grRpMature").checked&&!matureDefault()?"flex":"none";if(!$("#grRpMature").checked)$("#grRpAdult").checked=false;};
  renderRoleplayEditor();$("#delGroup").style.display=id?"":"none";
  closeAll();openSheet("#groupEditor");
}
/* ---------- Character card import ---------- */
let pendingCard=null;
async function readCardFile(file){
  if(file.size>30*1024*1024)throw new Error("This file is too large to be a character card.");
  const isPng=/\.png$/i.test(file.name)||file.type==="image/png";
  const json=isPng?cardJsonFromPng(new Uint8Array(await file.arrayBuffer())):JSON.parse(await file.text());
  const card=normalizeCard(json);
  let avatar=null;if(isPng){try{avatar=await makeAvatar(file);}catch(e){/* Card works without its picture. */}}
  return {card,avatar};
}
function renderCardSheet(){
  const {card,avatar}=pendingCard,snippet=fillPlaceholders(card.description||card.personality||card.scenario||"",card.name,"you").replace(/\s+/g," ").slice(0,220);
  $("#cardPreview").innerHTML='<div class="card-head"><span class="av">'+avatarInner({avatar,emoji:"🎭"})+'</span><div class="card-title"><b>'+esc(card.name)+'</b>'+
    '<small>'+esc([card.creator&&"by "+card.creator,card.greetings.length+" greeting"+(card.greetings.length===1?"":"s"),card.book&&card.book.entries.length+" lore entries"].filter(Boolean).join(" · "))+'</small></div></div>'+
    (snippet?'<p class="card-desc">'+esc(snippet)+(snippet.length>=220?"…":"")+'</p>':"")+
    (card.tags.length?'<div class="card-tags">'+card.tags.map(t=>'<span>'+esc(t)+'</span>').join("")+'</div>':"");
  const sel=$("#cardGreeting");sel.innerHTML="";
  if(!card.greetings.length)sel.innerHTML='<option value="0">No greeting (start empty)</option>';
  card.greetings.forEach((g,i)=>{const o=document.createElement("option");o.value=i;o.textContent=(i?"Alternate "+i+": ":"Default: ")+g.replace(/\s+/g," ").slice(0,70)+(g.length>70?"…":"");sel.appendChild(o);});
  const mature=matureDefault()||/nsfw|mature|18\+|adult|explicit/i.test(card.tags.join(" "));
  $("#cardMature").checked=mature;$("#cardAdultRow").hidden=!mature||matureDefault();$("#cardAdult").checked=matureDefault();
}
$("#cardMature").onchange=()=>{$("#cardAdultRow").hidden=!$("#cardMature").checked||matureDefault();if(!$("#cardMature").checked)$("#cardAdult").checked=false;else if(matureDefault())$("#cardAdult").checked=true;};
$("#importCard").onclick=()=>{if(controller){toast("Stop the response first");return;}$("#cardFile").click();};
$("#cardFile").onchange=async e=>{
  const file=e.target.files[0];e.target.value="";if(!file)return;
  try{pendingCard=await readCardFile(file);}catch(err){toast(err instanceof SyntaxError?"This file is not valid card data.":err.message||"Could not read this card.");return;}
  renderCardSheet();closeAll();openSheet("#cardSheet");
};
$("#cardImportBtn").onclick=()=>{
  if(!pendingCard)return;
  const mode=$("#cardMode").value,userName=$("#cardUserName").value.trim(),mature=$("#cardMature").checked;
  if(mode==="scene"&&!userName){toast("Enter your name for the roleplay scene");$("#cardUserName").focus();return;}
  if(mature&&!matureDefault()&&!$("#cardAdult").checked){toast("Confirm that you are an adult");return;}
  const built=cardToChat(pendingCard.card,{userName,mature,mode,greetingIndex:Number($("#cardGreeting").value)||0,avatar:pendingCard.avatar},uid,Date.now());
  if(built.group)applyPersona(built.group);
  const nextAgents=[...agents,built.agent],nextGroups=built.group?[...groups,built.group]:groups;
  try{store.agents=nextAgents;if(built.group)store.groups=nextGroups;store.saveConv(built.conversationId,built.messages);}
  catch(err){store.agents=agents;toast("Not enough browser storage to import this card.");return;}
  agents=nextAgents;if(built.group)groups=normalizeStoredGroups(nextGroups,agents);
  pendingCard=null;
  if(built.group)selectGroup(built.group.id);else selectAgent(built.agent.id);
  toast(built.agent.name+" imported");
};

/* ---------- Story memory: pinned facts per chat, plus keyword lore from imported cards ---------- */
function memoryOwner(){return isWorkflow()?null:isGroup()?curGroup():curAgent();}
function memoryFor(agent){
  const owner=memoryOwner();if(!owner)return "";
  const recent=messages.filter(isContextMessage).filter(m=>!isGroup()||visibleTo(m,agent?.id)).slice(-6).map(m=>messageText(m.content));
  const lore=[...activeLore(agent?.lorebook,recent),...(owner!==agent?activeLore(owner.lorebook,recent):[])];
  const known=new Set((owner.memory||[]).map(memoryFactKey));
  const learned=learnedMemoryEntries(messages,agent?.id||null).filter(({fact})=>!known.has(memoryFactKey(fact)));
  const shared=(owner.memoryLinks||[]).map(id=>{
    const other=agents.find(a=>a.id===id)||groups.find(g=>g.id===id);if(!other)return "";
    return sharedMemoryBlock(shownName(other),[...(other.memory||[]),...learnedMemoryEntries(store.conv(id),null).map(e=>e.fact)]);
  });
  return [memoryBlock(owner.memory,[...new Set(lore)]),learned.length&&
    "LEARNED CHAT MEMORY (context from earlier exchanges; follow newer established facts when they differ):\n"+
    learned.map(({fact})=>"- "+fact).join("\n"),...shared].filter(Boolean).join("\n\n");
}
function pinToMemory(m){
  const owner=memoryOwner();if(!owner)return;
  const who=m.role==="user"?(isGroup()&&isRoleplayGroup(curGroup())?curGroup().roleplay.user.name||"You":"You"):(m.characterName||m.agentName||curAgent().name);
  const text=cleanCharacterReply(m.content||"").replace(/\*/g,"").replace(/\s+/g," ").trim();
  if(!text){toast("Nothing to remember in this message.");return;}
  const fact=who+": "+(text.length>240?text.slice(0,237)+"…":text);
  if(isGroup()){
    const next=messages.map(message=>message===m?{...message,learnedMemory:[...new Set([...(message.learnedMemory||[]),fact])],pinnedMemory:[...new Set([...(message.pinnedMemory||[]),fact])]}:message);
    try{store.saveConv(currentId,next);}catch(e){toast("Could not save to memory.");return;}
    messages=next;renderChat();toast("Pinned for the characters who witnessed this message");return;
  }
  owner.memory=[...(owner.memory||[]).filter(f=>f!==fact),fact];
  try{if(isGroup())store.groups=groups;else store.agents=agents;}catch(e){toast("Could not save to memory.");return;}
  toast("Added to story memory · edit it in the "+(isGroup()?"group":"agent")+" editor");
}
const memoryLines=value=>String(value||"").split("\n").map(s=>s.trim()).filter(Boolean);

/* ---------- Personas: your own characters, saved once in Settings and reused in any chat or scene ---------- */
function personaByName(name){const key=String(name||"").trim().toLowerCase();return key?store.personas.find(p=>p.name.toLowerCase()===key):null;}
function activePersonaFor(agent){
  if(isGroup()&&isRoleplayGroup(curGroup()))return curGroup().roleplay.user;
  const target=agent||(!isGroup()&&!isWorkflow()?curAgent():null);
  return target&&typeof resolveAgentPersona==="function"?resolveAgentPersona(target,store.personas,store.defaultPersona):null;
}
function renderPersonaList(){
  const list=$("#personaList");if(!list)return;
  const personas=store.personas,def=store.defaultPersona.toLowerCase();
  list.innerHTML=personas.length?"":'<div class="hint" style="margin:0">No saved personas yet. Add your character once and reuse it in any chat.</div>';
  for(const p of personas){
    const isDef=def&&p.name.toLowerCase()===def;
    const row=document.createElement("div");row.className="provider-row";
    row.innerHTML='<div class="provider-meta"><b>'+esc(p.name)+(isDef?' <span class="pill" style="margin-left:4px">default</span>':'')+'</b><small>'+esc(p.description||"No description yet")+'</small></div>'+
      '<button class="btn" type="button">Edit</button>';
    row.querySelector("button").onclick=()=>openPersonaSheet(p.name);
    list.appendChild(row);
  }
}
let editingPersonaName=null;
function openPersonaSheet(name){
  const p=name?personaByName(name):null;editingPersonaName=p?p.name:null;
  $("#psTitle").textContent=p?"Edit persona":"New persona";
  $("#psName").value=p?p.name:"";$("#psDesc").value=p?p.description:"";
  $("#psDefault").checked=!!(p&&store.defaultPersona.toLowerCase()===p.name.toLowerCase());
  $("#psDelete").hidden=!p;
  closeAll();openSheet("#personaSheet");setTimeout(()=>$("#psName").focus(),200);
}
if($("#addPersona"))$("#addPersona").onclick=()=>openPersonaSheet(null);
if($("#psSave"))$("#psSave").onclick=()=>{
  const name=$("#psName").value.trim(),description=$("#psDesc").value.trim();
  if(!name){toast("Enter a name for your persona");$("#psName").focus();return;}
  const oldKey=(editingPersonaName||"").toLowerCase(),newKey=name.toLowerCase();
  const others=store.personas.filter(p=>{const k=p.name.toLowerCase();return k!==oldKey&&k!==newKey;});
  try{
    store.personas=[...others,{name,description}].sort((a,b)=>a.name.localeCompare(b.name));
    if(editingPersonaName&&oldKey!==newKey){
      let touched=false;
      agents=agents.map(a=>{if(typeof a.persona==="string"&&a.persona.toLowerCase()===oldKey){touched=true;return {...a,persona:name};}return a;});
      if(touched)store.agents=agents;
    }
    if($("#psDefault").checked)store.defaultPersona=name;
    else if(oldKey&&store.defaultPersona.toLowerCase()===oldKey)store.defaultPersona="";
  }catch(e){toast("Could not save the persona.");return;}
  renderPersonaChoices();renderPersonaList();closeAll();$("#setBtn").click();toast(name+" saved");
};
if($("#psDelete"))$("#psDelete").onclick=()=>{
  if(!editingPersonaName)return;
  const target=editingPersonaName;
  if(!confirm("Delete persona “"+target+"”? Chats using it will fall back to your default persona."))return;
  try{
    store.personas=store.personas.filter(p=>p.name.toLowerCase()!==target.toLowerCase());
    if(store.defaultPersona.toLowerCase()===target.toLowerCase())store.defaultPersona="";
    let touched=false;
    agents=agents.map(a=>{if(typeof a.persona==="string"&&a.persona.toLowerCase()===target.toLowerCase()){touched=true;const copy={...a};delete copy.persona;return copy;}return a;});
    if(touched)store.agents=agents;
  }catch(e){toast("Could not delete the persona.");return;}
  renderPersonaChoices();renderPersonaList();closeAll();$("#setBtn").click();toast(target+" deleted");
};
function renderPersonaChoices(){
  const personas=store.personas;
  $("#personaNames").innerHTML=personas.map(p=>'<option value="'+esc(p.name)+'"></option>').join("");
  const select=$("#grPersona");
  select.innerHTML='<option value="">'+(personas.length?"Choose a saved persona…":"No saved personas yet")+'</option>'+personas.map(p=>'<option value="'+esc(p.name)+'">'+esc(p.name)+'</option>').join("");
  renderPersonaList();
}
$("#grPersona").onchange=e=>{
  const p=personaByName(e.target.value);if(!p)return;
  $("#grRpUserName").value=p.name;$("#grRpUserDescription").value=p.description;e.target.value="";
};
$("#grRpUserName").addEventListener("change",()=>{
  const p=personaByName($("#grRpUserName").value);
  if(p&&!$("#grRpUserDescription").value.trim())$("#grRpUserDescription").value=p.description;
});
$("#grSavePersona").onclick=()=>{
  const name=$("#grRpUserName").value.trim(),description=$("#grRpUserDescription").value.trim();
  if(!name){toast("Enter your character's name first");return;}
  const others=store.personas.filter(p=>p.name.toLowerCase()!==name.toLowerCase());
  try{store.personas=[...others,{name,description}].sort((a,b)=>a.name.localeCompare(b.name));}catch(e){toast("Could not save the persona.");return;}
  renderPersonaChoices();toast(name+" saved as a persona");
};
// A scene started from the library or a card picks up the persona's description when the name matches.
function applyPersona(group){
  const p=group?.roleplay?personaByName(group.roleplay.user.name):null;
  if(p&&!group.roleplay.user.description)group.roleplay.user.description=p.description;
  return group;
}
renderPersonaChoices();

/* ---------- Scenario library ---------- */
function renderLibrary(){
  const list=$("#libraryList");list.innerHTML="";
  $("#libAdult").closest("label").hidden=matureDefault();
  for(const preset of SCENARIO_LIBRARY){
    const card=document.createElement("div");card.className="lib-card";
    card.innerHTML='<div class="lib-head"><span class="av">'+esc(preset.emoji)+'</span><div class="lib-title"><b>'+esc(preset.title)+'</b><small>'+preset.characters.map(c=>esc(c.emoji+" "+c.name)).join(" · ")+'</small></div></div>'+
      '<p class="lib-tagline">'+esc(preset.tagline)+'</p><button type="button" class="btn primary">'+icon("plus")+'Add scenario</button>';
    card.querySelector("button").onclick=()=>addScenario(preset);
    list.appendChild(card);
  }
}
function addScenario(preset){
  const userName=$("#libUserName").value.trim();
  if(!userName){toast("Enter your character name first");$("#libUserName").focus();return;}
  if(!matureDefault()&&!$("#libAdult").checked){toast("Confirm that you are an adult");return;}
  const {agents:newAgents,group}=buildScenario(preset,userName,uid);applyPersona(group);
  const nextAgents=[...agents,...newAgents],nextGroups=[...groups,group];
  try{store.agents=nextAgents;store.groups=nextGroups;}
  catch(e){store.agents=agents;toast("Not enough browser storage to add this scenario.");return;}
  agents=nextAgents;groups=normalizeStoredGroups(nextGroups,agents);
  selectGroup(group.id);toast(preset.title+" added");
}
$("#openLibrary").onclick=()=>{if(controller){toast("Stop the response first");return;}renderLibrary();closeAll();openSheet("#librarySheet");};
/* ---------- Paste setup: build a whole story from one pasted block ---------- */
let pastedSetup=null;
function checkSetup(){
  const text=$("#setupText").value.trim();pastedSetup=null;
  $("#setupPreview").innerHTML="";$("#setupCreate").disabled=true;
  if(!text){$("#setupStatus").textContent="";return;}
  try{
    const data=parseSetup(text),given=(data.persona||data.user)?.name;
    if(given&&!$("#setupName").value.trim())$("#setupName").value=String(given).trim();
    const built=buildSetup(data,()=>"preview",$("#setupName").value);
    pastedSetup=data;
    $("#setupStatus").textContent="This will create:";
    $("#setupPreview").innerHTML=setupSummary(built).map(line=>"<li>"+esc(line)+"</li>").join("");
    $("#setupAdultRow").hidden=matureDefault()||data.mature===false;
    $("#setupCreate").disabled=false;
  }catch(e){$("#setupStatus").textContent=e.message;}
}
$("#setupClip").hidden=!navigator.clipboard?.readText;
$("#setupClip").onclick=async()=>{
  try{const text=await navigator.clipboard.readText();if(!text.trim()){toast("The clipboard is empty");return;}$("#setupText").value=text;checkSetup();}
  catch(e){toast("The browser blocked clipboard access. Long-press the box and paste instead.");}
};
$("#setupText").addEventListener("input",checkSetup);$("#setupName").addEventListener("input",checkSetup);
$("#pasteAgent").onclick=()=>{if(controller){toast("Stop the response first");return;}$("#openSetup").click();};
$("#openSetup").onclick=()=>{closeAll();openSheet("#setupSheet");$("#setupAdult").checked=false;checkSetup();setTimeout(()=>$("#setupText").focus(),250);};
$("#setupCreate").onclick=()=>{
  if(!pastedSetup){checkSetup();return;}
  if(controller){toast("Stop the response first");return;}
  if(!$("#setupAdultRow").hidden&&!$("#setupAdult").checked){toast("Confirm that you are an adult");return;}
  if(setupGroups(pastedSetup).length&&!$("#setupName").value.trim()){toast("Enter your character name first");$("#setupName").focus();return;}
  let built;try{built=buildSetup(pastedSetup,uid,$("#setupName").value);}catch(e){toast(e.message);return;}
  const nextAgents=[...agents,...built.agents],nextGroups=[...groups,...built.groups];
  try{store.agents=nextAgents;store.groups=nextGroups;}
  catch(e){store.agents=agents;store.groups=groups;toast("Not enough browser storage for this setup.");return;}
  agents=nextAgents;groups=normalizeStoredGroups(nextGroups,agents);
  if(built.persona?.save){
    const others=store.personas.filter(p=>p.name.toLowerCase()!==built.persona.name.toLowerCase());
    try{store.personas=[...others,{name:built.persona.name,description:built.persona.description}].sort((a,b)=>a.name.localeCompare(b.name));renderPersonaChoices();}catch(e){}
  }
  $("#setupText").value="";$("#setupName").value="";pastedSetup=null;
  if(built.groups.length)selectGroup(built.groups[0].id);else selectAgent(built.agents[0].id);
  if(built.groups.length&&built.solo.length)toast("Setup created · own chats are under Single agents");else
  toast("Setup created");
};
$("#addGroup").onclick=()=>{
  if(!agents.length){toast("Create an agent first");return;}
  openGroupEditor(null);
};
$("#saveGroup").onclick=()=>{
  const members=selectedGroupMemberIds();
  if(members.length<1){toast("Pick at least one agent");return;}
  const roleplay=collectRoleplayEditor(members),errors=validateRoleplay(roleplay,members,matureDefault()||$("#grRpAdult").checked);
  if(errors.includes("adult-confirmation")){toast("Confirm that you are an adult");return;}
  if(errors.length){toast("Complete the roleplay character details");return;}
  const data={emoji:$("#grEmoji").value.trim(),name:$("#grName").value.trim()||"Group",members,roleplay,discussRounds:groupRounds({discussRounds:$("#grRounds").value}),memory:memoryLines($("#grMemory").value),historyLimit:$("#grHistory").value,moods:$("#grRpMoods").checked,thoughts:$("#grRpThoughts").checked||undefined,clock:$("#grClock").checked||undefined,initiative:$("#grInitiative").value==="off"?undefined:$("#grInitiative").value,bond:$("#grRpBond").checked||undefined,pairBonds:$("#grPairBonds").checked||undefined};
  if(editingGroupId){Object.assign(groups.find(g=>g.id===editingGroupId),data);}
  else{const g={id:uid(),...data};groups.push(g);currentKind="group";currentId=g.id;store.kind="group";store.cur=g.id;}
  store.groups=groups;renderAgents();loadConv();closeAll();toast("Group saved");
};
$("#delGroup").onclick=()=>{
  if(!editingGroupId)return;
  const doomed=groups.find(g=>g.id===editingGroupId);if(!confirmDelete(doomed?.name||"this group",store.conv(editingGroupId).length))return;
  forgetItem(editingGroupId);
  groups=groups.filter(g=>g.id!==editingGroupId);store.groups=groups;store.clearConv(editingGroupId);store.removeRaw("ds_bg_"+editingGroupId);try{localStorage.removeItem("ds_dir_"+editingGroupId);localStorage.removeItem("ds_chap_"+editingGroupId);}catch(e){}
  if(currentKind==="group"&&currentId===editingGroupId){currentKind="agent";currentId=agents[0].id;store.kind="agent";store.cur=currentId;}
  renderAgents();loadConv();closeAll();toast("Group deleted");
};

/* ---------- Workflow editor ---------- */
function cloneWorkflow(w){return JSON.parse(JSON.stringify(w));}
function stageLabel(stage){return stage==="synthesis"?"final":stage;}
function renderWorkflowRoles(){
  separateWorkflowAgents(workflowDraft,agents);
  const wrap=$("#wfRoles");wrap.innerHTML="";
  workflowDraft.roles.forEach((r,index)=>{
    const card=document.createElement("div");card.className="role-card";card.dataset.roleId=r.id;
    const missingAgent=!agents.some(a=>a.id===r.agentId);
    const agentOptions=(missingAgent?'<option value="'+esc(r.agentId)+'" selected>⚠ Unassigned — deleted agent</option>':'')+agents.map(a=>'<option value="'+esc(a.id)+'"'+(a.id===r.agentId?' selected':'')+'>'+esc(a.emoji+" "+a.name)+'</option>').join("");
    card.innerHTML='<div class="role-head"><b>Role '+(index+1)+'</b><span class="stage-badge">'+esc(stageLabel(r.stage))+'</span><div class="role-actions">'+
      '<button type="button" data-action="up" aria-label="Move up">'+icon("up")+'</button><button type="button" data-action="down" aria-label="Move down">'+icon("down")+'</button><button type="button" data-action="remove" aria-label="Remove role">'+icon("x")+'</button></div></div>'+
      '<div class="role-grid"><div><label>Role name</label><input class="field" data-field="name" value="'+esc(r.name)+'"></div>'+
      '<div><label>Copy settings from chat agent</label><select class="field" data-field="agentId">'+agentOptions+'</select></div></div>'+
      '<label>Stage</label><select class="field" data-field="stage"><option value="work"'+(r.stage==="work"?' selected':'')+'>Work</option><option value="critique"'+(r.stage==="critique"?' selected':'')+'>Critique</option><option value="synthesis"'+(r.stage==="synthesis"?' selected':'')+'>Synthesis</option></select>'+
      '<label>Instructions</label><textarea class="field" data-field="instruction">'+esc(r.instruction||"")+'</textarea>';
    const a=r.agent||{name:"",prompt:"",model:"deepseek-flash",temp:0.7,think:"off"};
    card.innerHTML+='<details><summary>Independent agent settings</summary><div class="hint">Saved only for this workflow role. Regular chat agents are unchanged.</div>'+
      '<label>Agent name</label><input class="field" data-agent="name" value="'+esc(a.name)+'">'+
      '<label>System prompt</label><textarea class="field" data-agent="prompt">'+esc(a.prompt||"")+'</textarea>'+
      '<label>Model (use deepseek-flash for images)</label><input class="field" data-agent="model" value="'+esc(a.model)+'">'+
      '<label>Temperature (0–2)</label><input class="field" type="number" min="0" max="2" step="0.1" data-agent="temp" value="'+a.temp+'">'+
      '<label>Thinking</label><select class="field" data-agent="think">'+THINK_LEVELS.map(v=>'<option'+(a.think===v?' selected':'')+'>'+v+'</option>').join("")+'</select></details>';
    card.querySelectorAll("[data-agent]").forEach(el=>el.oninput=()=>{r.agent=r.agent||{...a};r.agent[el.dataset.agent]=el.dataset.agent==="temp"?Number(el.value):el.value;workflowDraftDirty=true;});
    card.querySelectorAll("[data-field]").forEach(el=>el.oninput=()=>{r[el.dataset.field]=el.value;workflowDraftDirty=true;card.classList.remove("invalid");card.querySelector(".stage-badge").textContent=stageLabel(r.stage);});
    card.querySelector('[data-field="agentId"]').onchange=e=>{r.agentId=e.target.value;delete r.agent;separateWorkflowAgents(workflowDraft,agents);workflowDraftDirty=true;renderWorkflowRoles();};
    card.querySelector('[data-action="up"]').disabled=index===0;
    card.querySelector('[data-action="down"]').disabled=index===workflowDraft.roles.length-1;
    card.querySelector('[data-action="remove"]').disabled=workflowDraft.roles.length<=2;
    card.querySelector('[data-action="up"]').onclick=()=>moveWorkflowRole(index,-1);
    card.querySelector('[data-action="down"]').onclick=()=>moveWorkflowRole(index,1);
    card.querySelector('[data-action="remove"]').onclick=()=>removeWorkflowRole(index);
    wrap.appendChild(card);
  });
}
function moveWorkflowRole(index,delta){
  const next=index+delta;if(next<0||next>=workflowDraft.roles.length)return;
  [workflowDraft.roles[index],workflowDraft.roles[next]]=[workflowDraft.roles[next],workflowDraft.roles[index]];
  workflowDraftDirty=true;workflowDraft.template="custom";$("#wfTemplate").value="custom";renderWorkflowRoles();
}
function removeWorkflowRole(index){
  if(workflowDraft.roles.length<=2)return;
  workflowDraft.roles.splice(index,1);workflowDraftDirty=true;workflowDraft.template="custom";$("#wfTemplate").value="custom";renderWorkflowRoles();
}
function syncWorkflowDraftHeader(){
  workflowDraft.emoji=$("#wfEmoji").value.trim();
  workflowDraft.name=$("#wfName").value.trim()||"Workflow";
  workflowDraft.template=$("#wfTemplate").value;
  workflowDraft.historyLimit=$("#wfHistory").value;
}
function openWorkflowEditor(id){
  editingWorkflowId=id;
  workflowDraft=id?cloneWorkflow(workflows.find(w=>w.id===id)):makeWorkflowPreset("research",agents,uid);
  workflowDraftDirty=false;
  const activeRun=id?store.run(id):null;
  if(!canEditWorkflowRun(activeRun)){toast("Finish or cancel the active run before editing");return;}
  $("#wfTitle").textContent=id?"Edit workflow":"New workflow";
  $("#wfEmoji").value=workflowDraft.emoji;$("#wfName").value=workflowDraft.name;$("#wfTemplate").value=workflowDraft.template||"custom";$("#wfHistory").value=workflowDraft.historyLimit??"";
  $("#delWorkflow").style.display=id?"":"none";
  renderWorkflowRoles();closeAll();openSheet("#workflowEditor");
}
$("#addWorkflow").onclick=()=>{
  if(!agents.length){toast("Create an agent first");return;}
  openWorkflowEditor(null);
};
$("#wfTemplate").onchange=()=>{
  const template=$("#wfTemplate").value;if(template==="custom"){workflowDraft.template="custom";workflowDraftDirty=true;return;}
  if(workflowDraftDirty&&!confirm("Replace the current roles with the selected template?")){$("#wfTemplate").value=workflowDraft.template||"custom";return;}
  const preset=makeWorkflowPreset(template,agents,uid),id=workflowDraft.id;
  workflowDraft={...preset,id};workflowDraftDirty=false;
  $("#wfEmoji").value=preset.emoji;$("#wfName").value=preset.name;renderWorkflowRoles();
};
$("#addWfRole").onclick=()=>{
  if(workflowDraft.roles.length>=5){toast("A workflow can have at most 5 roles");return;}
  const synthIndex=workflowDraft.roles.findIndex(r=>r.stage==="synthesis"),at=synthIndex<0?workflowDraft.roles.length:synthIndex;
  workflowDraft.roles.splice(at,0,{id:uid(),name:"Critic",instruction:"Challenge earlier work and recommend concrete corrections.",stage:"critique",agentId:agents[at%agents.length]?.id||""});
  workflowDraft.template="custom";workflowDraftDirty=true;$("#wfTemplate").value="custom";renderWorkflowRoles();
};
const workflowErrorText={
  "agent-settings":"Enter a model and a temperature between 0 and 2 in independent agent settings",
  "role-count":"Use between 2 and 5 roles","role-name":"Every role needs a name","missing-agent":"Assign an existing agent to every role",
  "invalid-stage":"Choose a valid stage","missing-work":"Add at least one work role","missing-critique":"Add at least one critique role",
  "synthesis-count":"The final role must be the only synthesizer","stage-order":"Place all work roles before critique roles"
};
$("#saveWorkflow").onclick=()=>{
  syncWorkflowDraftHeader();
  const errors=validateWorkflow(workflowDraft,agents);
  $("#wfRoles").querySelectorAll(".invalid").forEach(c=>c.classList.remove("invalid"));
  if(errors.length){
    const first=errors[0];if(first.roleId)$("#wfRoles").querySelector('[data-role-id="'+first.roleId+'"]')?.classList.add("invalid");
    toast(workflowErrorText[first.code]||"Fix the workflow configuration");return;
  }
  if(editingWorkflowId&&!canEditWorkflowRun(store.run(editingWorkflowId))){toast("Finish or cancel the active run before editing");closeAll();return;}
  const saved=cloneWorkflow(workflowDraft);
  if(editingWorkflowId)Object.assign(workflows.find(w=>w.id===editingWorkflowId),saved);
  else{workflows.push(saved);currentKind="workflow";currentId=saved.id;store.kind="workflow";store.cur=saved.id;}
  store.workflows=workflows;renderAgents();loadConv();closeAll();toast("Workflow saved");
};
$("#delWorkflow").onclick=()=>{
  if(!editingWorkflowId)return;
  const doomed=workflows.find(w=>w.id===editingWorkflowId);if(!confirmDelete(doomed?.name||"this workflow",store.conv(editingWorkflowId).length))return;
  forgetItem(editingWorkflowId);
  workflows=workflows.filter(w=>w.id!==editingWorkflowId);store.workflows=workflows;store.clearConv(editingWorkflowId);store.clearRun(editingWorkflowId);
  if(currentKind==="workflow"&&currentId===editingWorkflowId){currentKind="agent";currentId=agents[0].id;store.kind="agent";store.cur=currentId;}
  renderAgents();loadConv();closeAll();toast("Workflow deleted");
};

/* ---------- Web search (Exa) ---------- */
function webSearchWanted(agent,meta){
  return !!store.exaKey&&!meta.workflowRoleId&&!meta.noSearch&&(store.webOn||!!agent?.webSearch||!!meta.forceSearch);
}
let lastWebSearch=null; // reused when several group members answer the same message
async function runWebSearch(apiMessages,signal){
  const fallback=lastUserText(apiMessages);if(!fallback)return null;
  const key=currentId+"\n"+fallback;
  if(lastWebSearch?.key===key&&Date.now()-lastWebSearch.at<10*60*1000)return lastWebSearch.found;
  let query=fallback;
  try{query=cleanSearchQuery(await quickCompletion(searchQueryMessages(apiMessages,Date.now()),signal,60),fallback);}
  catch(e){if(signal?.aborted)throw e;}
  const found={query,results:await exaSearch(query,signal)};
  lastWebSearch={key,at:Date.now(),found};
  return found;
}
// Direct API first; when the browser blocks it (Exa's CORS allow-list), use Exa's MCP endpoint and remember that.
let exaViaMcp=false;try{exaViaMcp=localStorage.getItem("ds_exa_mcp")==="1";}catch(e){} // remembered per device
async function exaSearch(query,signal){
  if(!exaViaMcp){
    try{
      const res=await fetch("https://api.exa.ai/search",{method:"POST",signal,headers:{"Content-Type":"application/json","x-api-key":store.exaKey},body:JSON.stringify(exaSearchBody(query,5))});
      if(!res.ok){
        let detail="";try{detail=(await res.json()).error||"";}catch(e){}
        throw new Error(res.status===401||res.status===403?"Exa rejected the key. Check it in Settings.":res.status===402?"Your Exa credits have run out.":"Exa search failed (HTTP "+res.status+")"+(detail?": "+detail:""));
      }
      return exaResults(await res.json());
    }catch(e){
      if(!(e instanceof TypeError)||signal?.aborted)throw e;
      exaViaMcp=true;try{localStorage.setItem("ds_exa_mcp","1");}catch(err){}
    }
  }
  const call=async url=>{
    const res=await fetch(url,{method:"POST",signal,headers:{"Content-Type":"application/json","Accept":"application/json, text/event-stream","x-api-key":store.exaKey},body:JSON.stringify(exaMcpRequest(query,5))});
    if(res.status===401||res.status===403)throw new Error("Exa rejected the key. Check it in Settings.");
    if(!res.ok)throw new Error("Exa search failed (HTTP "+res.status+")");
    return exaMcpResults(await res.text());
  };
  try{return await call("https://mcp.exa.ai/mcp");}
  catch(e){
    // Older MCP deployments read the key only from the URL.
    if(signal?.aborted||!/rate limit/i.test(e.message))throw e;
    return call("https://mcp.exa.ai/mcp?exaApiKey="+encodeURIComponent(store.exaKey));
  }
}
function renderWebBtn(){
  const b=$("#webBtn");b.hidden=!store.exaKey||isWorkflow();
  b.classList.toggle("on",store.webOn);b.setAttribute("aria-pressed",String(store.webOn));
  $("#webBtnLabel").textContent="Web";
  $("#toolsBtn").classList.toggle("web-on",!!store.exaKey&&store.webOn&&!isWorkflow());
  b.title=store.webOn?"Web search on: replies search the web first. Tap to turn off.":"Web search off. Tap to search the web before each reply.";
  b.disabled=!!controller;
}
/* ---------- Composer tools tray (＋) ---------- */
function setToolsOpen(open){$("#composerTools").hidden=!open;$("#toolsBtn").setAttribute("aria-expanded",String(open));}
$("#toolsBtn").onclick=()=>setToolsOpen($("#composerTools").hidden);
// Any tool closes the tray; so does going back to typing.
$("#composerTools").addEventListener("click",e=>{if(e.target.closest("button"))setTimeout(()=>setToolsOpen(false),0);});
document.getElementById("input").addEventListener("focus",()=>{setToolsOpen(false);document.body.classList.add("typing");});
document.getElementById("input").addEventListener("blur",()=>setTimeout(()=>{if(document.activeElement!==document.getElementById("input"))document.body.classList.remove("typing");},150));
// Keep the whole app above the on-screen keyboard (iOS and browsers without interactive-widget support).
// Phone profile (Settings → Phone, saved per phone). Only Honor / Other change anything; Automatic and Samsung
// keep the original behaviour exactly.
function devicePref(){try{return localStorage.getItem("ds_device")||"auto";}catch(e){return "auto";}}
function safeDevice(){return devicePref()==="honor"||devicePref()==="other";}
const SAFE_VIEWPORT="width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
const ORIGINAL_VIEWPORT=document.querySelector('meta[name="viewport"]')?.getAttribute("content")||"";
function applyDeviceProfile(){
  const safe=safeDevice(),root=document.documentElement,meta=document.querySelector('meta[name="viewport"]');
  root.classList.toggle("dev-safe",safe);
  if(meta)meta.setAttribute("content",safe?SAFE_VIEWPORT:ORIGINAL_VIEWPORT);
  if(safe)root.style.removeProperty("--app-h");else fitToViewport();
}
let lastViewportH=window.visualViewport?.height||0;
function fitToViewport(){
  const vv=window.visualViewport;if(!vv)return;
  if(safeDevice())return; // Honor / Other: the browser handles the keyboard on its own
  const shrank=lastViewportH-vv.height>80;lastViewportH=vv.height;
  document.documentElement.style.setProperty("--app-h",Math.round(vv.height)+"px");
  if(window.scrollY)window.scrollTo(0,0);
  // Keyboard opening: keep the newest message in view if the user was at the bottom.
  if(shrank&&typeof chatFollowing!=="undefined"&&chatFollowing){const chat=document.getElementById("chat");if(chat)requestAnimationFrame(()=>{chat.scrollTop=chat.scrollHeight;});}
}
applyDeviceProfile();
$("#deviceSelect").value=devicePref();
// New-device password screen and the Settings helper that makes the code.
if(!GATE_OPEN){
  document.body.classList.add("gated");$("#gateScreen").hidden=false;setTimeout(()=>$("#gatePass").focus(),300);
  let fails=0,waitUntil=0;
  $("#gateForm").onsubmit=async e=>{
    e.preventDefault();
    if(Date.now()<waitUntil){$("#gateMsg").textContent="Too many tries. Wait a moment.";return;}
    $("#gateGo").disabled=true;$("#gateMsg").textContent="";
    const ok=await gatePasses($("#gatePass").value,gateConfig()).catch(()=>false);
    $("#gateGo").disabled=false;
    if(ok){try{localStorage.setItem("ds_gate_ok","1");localStorage.removeItem("ds_gate_wait");}catch(err){}location.reload();return;}
    fails++;if(fails>=5){waitUntil=Date.now()+30000;fails=0;}
    $("#gatePass").value="";$("#gateMsg").textContent=Date.now()<waitUntil?"Too many tries. Wait 30 seconds.":"Wrong password.";
  };
}
$("#gateStatus").textContent=gateConfig()?"On. New phones and browsers ask for the password once; this one is remembered.":"Off. New phones and browsers open the app without a password.";
$("#gateMake").onclick=()=>{$("#gateNew").value=$("#gateNew2").value="";$("#gateOut").hidden=true;closeAll();openSheet("#gateSheet");};
$("#gateMakeGo").onclick=async()=>{
  const p=$("#gateNew").value;
  if(p.length<8){toast("Use at least 8 characters, ideally a few words.");return;}
  if(p!==$("#gateNew2").value){toast("The two passwords don't match.");return;}
  $("#gateMakeGo").disabled=true;
  try{$("#gateCode").value=await makeGateCode(p);$("#gateOut").hidden=false;$("#gateNew").value=$("#gateNew2").value="";}
  catch(e){toast("This browser can't make the code.");}
  $("#gateMakeGo").disabled=false;
};
$("#gateCopy").onclick=async()=>{toast(await copyMessageText($("#gateCode").value)?"Code copied":"Select the code and copy it.");};
$("#deviceSelect").onchange=e=>{
  try{localStorage.setItem("ds_device",e.target.value);}catch(err){}
  applyDeviceProfile();toast("Saved for this phone. Reload the page to apply it fully.");
};
if(window.visualViewport){visualViewport.addEventListener("resize",fitToViewport);visualViewport.addEventListener("scroll",fitToViewport);fitToViewport();}
// Keyboard up: a drag that starts where nothing can scroll (the message box, header, chips) would scroll the page
// itself and leave a gap above the keyboard, so it is ignored. Lists, sheets, long text and pinch-zoom still work.
function canScrollFrom(el){
  for(;el&&el!==document.body&&el.nodeType===1;el=el.parentElement){
    if(el.matches?.('input[type="range"]'))return true;
    const cs=getComputedStyle(el);
    if(/(auto|scroll)/.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+1)return true;
    if(/(auto|scroll)/.test(cs.overflowX)&&el.scrollWidth>el.clientWidth+1)return true;
    if(el.tagName==="TEXTAREA"&&el.scrollHeight>el.clientHeight+1)return true;
  }
  return false;
}
document.addEventListener("touchmove",e=>{
  if(e.touches.length!==1||!document.body.classList.contains("typing")||safeDevice())return;
  if(!canScrollFrom(e.target))e.preventDefault();
},{passive:false});
$("#webBtn").onclick=()=>{store.webOn=!store.webOn;renderWebBtn();toast(store.webOn?"🌐 Web search on — replies will search the web and cite sources":"Web search off");};
// Folded by default: one small line at the end of the reply; tap it to see the list.
function sourcesHtml(m){
  const n=m.sources.length;
  return '<summary>'+icon("globe")+'<span>'+(n?n+" source"+(n===1?"":"s"):"No web results")+'</span></summary>'+
    (m.searchQuery?'<div class="sources-query">Searched: '+esc(m.searchQuery)+'</div>':"")+
    (n?'<ol>'+m.sources.map(s=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener"><b>'+esc(s.title)+'</b><small>'+esc(sourceHost(s.url))+'</small></a></li>').join("")+'</ol>':"");
}

try{applyAppearance();}catch(e){}
/* ---------- Providers: DeepSeek (default) plus any OpenAI-compatible API, chosen per agent ---------- */
function defaultProvider(){return {id:"",name:providerKind(store.base)==="deepseek"?"DeepSeek":"Default",base:store.base,key:store.k,model:store.model};}
function providerById(id){return (id&&store.providers.find(p=>p.id===id))||defaultProvider();}
function providerFor(agent){return providerById(agent?.provider);}
function providerReady(provider){return !!provider.key||isLocalBase(provider.base);}
function anyProviderReady(){return providerReady(defaultProvider())||store.providers.some(providerReady);}
// Helper requests (summaries, Auto, Write my reply) use the default provider, or the first other ready one.
function helperProvider(){const d=defaultProvider();return providerReady(d)?d:(store.providers.find(providerReady)||d);}
async function fetchModels(provider){
  const res=await fetch(String(provider.base).replace(/\/+$/,"")+"/models",{headers:provider.key?{Authorization:"Bearer "+provider.key}:{}});
  if(!res.ok){let detail="";try{detail=(await res.json()).error?.message||"";}catch(e){}throw new Error(friendlyApiError(res.status,detail));}
  const ids=modelIdsFrom(await res.json());
  try{store.modelCache={...store.modelCache,[provider.id||"default"]:ids.slice(0,800)};}catch(e){}
  return ids;
}
function fillModelList(listId,providerId){
  const ids=store.modelCache[providerId||"default"]||(providerId?[]:["deepseek-flash"]);
  $("#"+listId).innerHTML=ids.map(id=>'<option value="'+esc(id)+'"></option>').join("");
}
function renderProviderList(){
  const list=$("#providerList"),providers=store.providers;
  list.innerHTML=providers.length?"":'<div class="hint" style="margin:0">No other providers yet.</div>';
  for(const p of providers){
    const row=document.createElement("div");row.className="provider-row";
    row.innerHTML='<div class="provider-meta"><b>'+esc(p.name)+'</b><small>'+esc(p.base)+(providerReady(p)?"":" · no key")+'</small></div>'+
      '<button class="btn" type="button">Edit</button>';
    row.querySelector("button").onclick=()=>openProviderSheet(p.id);
    list.appendChild(row);
  }
}
let editingProviderId=null,draftProviderId=null;
function openProviderSheet(id){
  editingProviderId=id;draftProviderId=id||"p-"+uid();
  const p=id?store.providers.find(x=>x.id===id):null,preset=PROVIDER_PRESETS[0];
  $("#pvPreset").innerHTML=PROVIDER_PRESETS.map(x=>'<option value="'+x.id+'">'+esc(x.name)+'</option>').join("");
  $("#pvPreset").value=p?.preset||"custom";$("#pvPresetRow").hidden=!!p;
  $("#pvName").value=p?p.name:preset.name;$("#pvBase").value=p?p.base:preset.base;$("#pvKey").value=p?.key||"";$("#pvModel").value=p?.model||"";
  if(!p)$("#pvPreset").value=preset.id;
  $("#pvTitle").textContent=p?"Edit provider":"Add provider";$("#pvDelete").hidden=!p;$("#pvStatus").textContent="";
  updatePresetHint();fillModelList("pvModels",id);
  closeAll();openSheet("#providerSheet");
}
function updatePresetHint(){
  const preset=PROVIDER_PRESETS.find(x=>x.id===$("#pvPreset").value);
  $("#pvHint").innerHTML=preset?esc(preset.hint)+(preset.keyUrl?' <a href="'+esc(preset.keyUrl)+'" target="_blank" rel="noopener">Get a key ↗</a>':""):"";
}
$("#pvPreset").onchange=()=>{
  const preset=PROVIDER_PRESETS.find(x=>x.id===$("#pvPreset").value);if(!preset)return;
  $("#pvName").value=preset.name;$("#pvBase").value=preset.base;$("#pvModel").value="";updatePresetHint();
};
function providerFromSheet(){
  return {id:draftProviderId,preset:editingProviderId?(store.providers.find(x=>x.id===editingProviderId)?.preset||"custom"):$("#pvPreset").value,
    name:$("#pvName").value.trim()||"Provider",base:$("#pvBase").value.trim().replace(/\/+$/,""),key:$("#pvKey").value.trim(),model:$("#pvModel").value.trim()};
}
$("#pvLoad").onclick=async()=>{
  const p=providerFromSheet();if(!p.base){$("#pvStatus").textContent="Enter the base URL first.";return;}
  $("#pvStatus").textContent="Checking…";
  try{const ids=await fetchModels(p);$("#pvModels").innerHTML=ids.map(id=>'<option value="'+esc(id)+'"></option>').join("");
    $("#pvStatus").textContent="✓ Connected · "+ids.length+" models available. Tap Default model to pick one.";}
  catch(e){$("#pvStatus").textContent="✗ "+(e instanceof TypeError?"Could not reach "+p.base+". Check the URL (and that the server allows browser requests).":e.message);}
};
$("#pvSave").onclick=()=>{
  const p=providerFromSheet();
  if(!/^https?:\/\//i.test(p.base)){toast("Enter a base URL starting with https://");return;}
  const list=store.providers.filter(x=>x.id!==p.id);
  try{store.providers=[...list,p];}catch(e){toast("Could not save the provider.");return;}
  closeAll();renderProviderList();$("#setBtn").click();toast(p.name+" saved");
};
$("#pvDelete").onclick=()=>{
  const p=store.providers.find(x=>x.id===editingProviderId);if(!p)return;
  const users=agents.filter(a=>a.provider===p.id);
  if(!confirm("Delete “"+p.name+"”?"+(users.length?" "+users.length+" agent"+(users.length===1?"":"s")+" will switch to the default provider.":"")))return;
  try{store.providers=store.providers.filter(x=>x.id!==p.id);agents.forEach(a=>{if(a.provider===p.id)delete a.provider;});store.agents=agents;}catch(e){}
  closeAll();renderProviderList();$("#setBtn").click();refreshHeader();toast("Provider deleted");
};
$("#addProvider").onclick=()=>openProviderSheet(null);
// Agent editor: provider picker and model list for the chosen provider.
function fillProviderSelect(selected){
  const providers=store.providers;
  $("#edProvider").innerHTML='<option value="">'+esc(defaultProvider().name)+' (default)</option>'+providers.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join("");
  $("#edProvider").value=providers.some(p=>p.id===selected)?selected:"";
  $("#edProviderRow").hidden=!providers.length;
  onProviderPicked();
}
function onProviderPicked(){
  const p=providerById($("#edProvider").value);
  fillModelList("edModelList",$("#edProvider").value);
  $("#edModel").placeholder=p.model?"Provider default ("+p.model+")":"Model id, e.g. from Load models";
}
$("#edProvider").onchange=()=>{
  // DeepSeek model ids mean nothing to other providers; start the model field fresh.
  if(providerKind(providerById($("#edProvider").value).base)!=="deepseek"&&/^deepseek-/.test($("#edModel").value))$("#edModel").value="";
  onProviderPicked();
};
$("#edLoadModels").onclick=async()=>{
  const id=$("#edProvider").value,p=providerById(id);
  try{const ids=await fetchModels(p);fillModelList("edModelList",id);toast(ids.length+" models loaded. Tap Model to choose.");}
  catch(e){toast(e instanceof TypeError?"Could not reach "+p.name+".":e.message);}
};
/* ---------- Settings ---------- */
function refreshConnPill(){const p=$("#connPill");if(store.k){p.textContent="key saved";p.style.color="var(--ok)";}else{p.textContent="not set";p.style.color="var(--muted)";}}
async function refreshStorageInfo(){
  const el=$("#storageInfo");
  try{const {usage,quota}=await navigator.storage.estimate();el.textContent=formatBytes(usage)+" of "+formatBytes(quota)+(store.records?" · IndexedDB":" · localStorage");}
  catch(e){el.textContent=store.records?"IndexedDB":"localStorage";}
  const last=Number(localStorage.getItem("ds_last_backup"))||0;
  $("#lastBackup").textContent=last?messageTime(last):"never";
}
function formatBytes(n){if(!Number.isFinite(n))return "?";const u=["B","KB","MB","GB","TB"];let i=0;while(n>=1024&&i<u.length-1){n/=1024;i++;}return (i?n.toFixed(n>=100?0:1):n)+" "+u[i];}
$("#checkKey").onclick=async()=>{
  const key=$("#apiKey").value.trim(),base=($("#baseUrl").value.trim()||"https://api.deepseek.com").replace(/\/+$/,""),out=$("#keyStatus");
  if(!key){out.textContent="Enter a key first.";return;}
  out.textContent="Checking…";
  const get=path=>fetch(base+path,{headers:{"Authorization":"Bearer "+key}});
  try{
    let res=await get("/user/balance");
    if(res.ok){
      const data=await res.json(),info=(data.balance_infos||[]).map(b=>b.total_balance+" "+b.currency).join(" · ");
      out.textContent="✓ Key works"+(info?" · Balance: "+info:"")+(data.is_available===false?" · balance too low to send requests":"");return;
    }
    if(res.status===404){res=await get("/models");if(res.ok){out.textContent="✓ Key works (this provider does not report a balance).";return;}}
    let detail="";try{detail=(await res.json()).error?.message||"";}catch(e){}
    out.textContent="✗ "+friendlyApiError(res.status,detail);
  }catch(e){out.textContent="✗ Could not reach "+base+". Check the base URL and your connection.";}
};
/* ---------- Story clock (roleplay groups that opt in) ---------- */
function clockWanted(meta){return !meta.workflowRoleId&&!meta.noSearch&&isGroup()&&isRoleplayGroup(curGroup())&&!!curGroup().clock;}

/* ---------- Relationship meter ---------- */
function bondWanted(agent,meta){
  if(meta.workflowRoleId||meta.noSearch||isWorkflow())return false;
  if(isGroup()){const g=curGroup();return !!(g&&isRoleplayGroup(g)&&g.bond);}
  return !!agent?.bond;
}
function lastBond(list,agentId){
  for(let i=list.length-1;i>=0;i--){const m=list[i];if(m.role==="assistant"&&m.bond&&(!agentId||m.agentId===agentId))return m.bond.level;}
  return undefined;
}

/* ---------- Inner thoughts (roleplay groups and single agents that opt in) ---------- */
function thoughtsWanted(agent,meta){
  if(meta.workflowRoleId||meta.noSearch||isWorkflow())return false;
  if(isGroup()){const g=curGroup();return !!(g&&isRoleplayGroup(g)&&g.thoughts);}
  return !!agent?.thoughts;
}

/* ---------- Appearance: accent, text size, font, spacing, bubbles ---------- */
function themeIsLight(){const t=document.documentElement.dataset.theme;return t==="light"||(!t&&matchMedia("(prefers-color-scheme: light)").matches);}
function applyAppearance(){
  const a=store.appearance,root=document.documentElement;
  for(const k of ACCENT_VARS)root.style.removeProperty(k);
  for(const [k,v] of Object.entries(accentVars(a.accent,themeIsLight())))root.style.setProperty(k,v);
  root.style.setProperty("--msg-size",a.size+"px");
  if(FONT_STACKS[a.font])root.style.setProperty("--msg-font",FONT_STACKS[a.font]);else root.style.removeProperty("--msg-font");
  root.dataset.density=a.density;document.body.classList.toggle("bubbles",a.bubbles);
  const light=themeIsLight();
  if(light)delete root.dataset.dark;else root.dataset.dark=a.dark;
  if(!light)for(const [k,v] of Object.entries(darkBubbleVars(a.dark)))root.style.setProperty(k,v);
  const dlg=typeof dialogueColorValue==="function"?dialogueColorValue(a.dialogueColor,light):"";
  if(dlg)root.style.setProperty("--dialogue-text",dlg);else root.style.removeProperty("--dialogue-text");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content",light?"#f5f6fa":(DARK_STYLES[a.dark]||DARK_STYLES.charcoal).bg);
  document.body.classList.toggle("show-tech",a.tech);
  if(typeof refreshHeader==="function"&&typeof currentId!=="undefined"&&currentId)try{refreshHeader();}catch(e){}
}
function renderAppearanceControls(){
  const a=store.appearance;
  $("#accentRow").innerHTML=Object.entries(ACCENT_PALETTES).map(([id,p])=>{
    const color=p?p[themeIsLight()?"light":"dark"][1]:(themeIsLight()?"#3653d4":"#4363e6");
    return '<button type="button" class="swatch'+(a.accent===id?" on":"")+'" data-accent="'+id+'" style="--sw:'+color+'" aria-label="'+(p?p.name:"Blue")+'" aria-pressed="'+(a.accent===id)+'"></button>';
  }).join("");
  $("#accentRow").querySelectorAll(".swatch").forEach(b=>b.onclick=()=>{store.appearance={...store.appearance,accent:b.dataset.accent};applyAppearance();renderAppearanceControls();});
  if($("#dialogueRow")){
    const light=themeIsLight();
    $("#dialogueRow").innerHTML='<button type="button" class="swatch auto'+(a.dialogueColor?"":" on")+'" data-dlg="" aria-label="Off (default text)" title="Off" aria-pressed="'+(!a.dialogueColor)+'"></button>'+
      Object.entries(DIALOGUE_COLORS).map(([id,c])=>'<button type="button" class="swatch'+(a.dialogueColor===id?" on":"")+'" data-dlg="'+id+'" style="--sw:'+(light?c.light:c.dark)+'" aria-label="'+c.name+'" title="'+c.name+'" aria-pressed="'+(a.dialogueColor===id)+'"></button>').join("");
    $("#dialogueRow").querySelectorAll(".swatch").forEach(b=>b.onclick=()=>{store.appearance={...store.appearance,dialogueColor:b.dataset.dlg};applyAppearance();renderAppearanceControls();});
  }
  $("#textSize").value=String(a.size);$("#msgFont").value=a.font;$("#density").value=a.density;$("#bubbles").checked=a.bubbles;
  $("#darkStyle").value=a.dark;$("#showTech").checked=a.tech;
}
$("#darkStyle").onchange=e=>{store.appearance={...store.appearance,dark:e.target.value};applyAppearance();};
$("#showTech").onchange=e=>{store.appearance={...store.appearance,tech:e.target.checked};applyAppearance();};
for(const [id,key,cast] of [["#textSize","size",Number],["#msgFont","font",String],["#density","density",String]])
  $(id).onchange=e=>{store.appearance={...store.appearance,[key]:cast(e.target.value)};applyAppearance();};
$("#bubbles").onchange=e=>{store.appearance={...store.appearance,bubbles:e.target.checked};applyAppearance();};
try{matchMedia("(prefers-color-scheme: light)").addEventListener("change",()=>applyAppearance());}catch(e){}

/* ---------- Chat backgrounds: a photo or a preset behind each chat ---------- */
function chatBackground(id){
  let own=null,all=null;
  try{own=JSON.parse(store.raw("ds_bg_"+id)||"null");}catch(e){}
  try{all=JSON.parse(store.raw("ds_bg__all")||"null");}catch(e){}
  return effectiveBackground(own,all);
}
function renderChatBg(){
  const bg=currentId&&!isWorkflow()?chatBackground(currentId):null,image=backgroundImage(bg),layer=$("#chatBg");
  layer.style.backgroundImage=image;layer.style.setProperty("--bg-dim",String(bg?.dim??.45));
  document.body.classList.toggle("has-bg",!!image);
}
function saveChatBg(value){
  try{if(value)store.setRaw("ds_bg_"+currentId,JSON.stringify(value));else store.removeRaw("ds_bg_"+currentId);}
  catch(e){toast("Not enough browser storage for this background.");}
  renderChatBg();renderBgSheet();
}
function ownChatBg(){try{return normalizeBackground(JSON.parse(store.raw("ds_bg_"+currentId)||"null"));}catch(e){return null;}}
function renderBgSheet(){
  const own=ownChatBg(),current=chatBackground(currentId);
  const tile=(key,label,style,on,inner="")=>'<button type="button" class="bg-tile'+(on?" on":"")+'" data-bg="'+key+'" aria-pressed="'+on+'"><span style="'+style+'">'+inner+'</span><small>'+esc(label)+'</small></button>';
  $("#bgTiles").innerHTML=tile("default","Default","",!own)+tile("none","None","background:var(--bg)",own?.kind==="none")+
    Object.entries(BG_PRESETS).map(([k,p])=>tile(k,p.name,"background:"+p.css,own?.kind==="preset"&&own.value===k)).join("")+
    tile("photo",own?.kind==="photo"?"Your photo":"Choose photo…",own?.kind==="photo"?"background-image:url('"+own.value+"');background-size:cover;background-position:center":"",own?.kind==="photo",own?.kind==="photo"?"":icon("plus"));
  $("#bgTiles").querySelectorAll(".bg-tile").forEach(b=>b.onclick=()=>{
    const key=b.dataset.bg,dim=Number($("#bgDim").value)/100;
    if(key==="photo"){$("#bgFile").click();return;}
    saveChatBg(key==="default"?null:key==="none"?{kind:"none",dim}:{kind:"preset",value:key,dim});
  });
  $("#bgDim").value=String(Math.round((current?.dim??.45)*100));$("#bgDimValue").textContent=$("#bgDim").value+"%";
  $("#bgDimRow").hidden=!current||current.kind==="none";
}
function openBgSheet(){
  if(isWorkflow()){toast("Backgrounds work in agent and group chats.");return;}
  renderBgSheet();closeAll();openSheet("#bgSheet");
}
$("#bgDim").oninput=e=>{$("#bgDimValue").textContent=e.target.value+"%";$("#chatBg").style.setProperty("--bg-dim",String(Number(e.target.value)/100));};
$("#bgDim").onchange=e=>{
  const own=ownChatBg(),dim=Number(e.target.value)/100;
  if(own)saveChatBg({...own,dim});
  else{const all=chatBackground(currentId);if(all){try{store.setRaw("ds_bg__all",JSON.stringify({...all,dim}));}catch(err){}renderChatBg();}}
};
$("#bgFile").onchange=async e=>{
  const file=e.target.files?.[0];e.target.value="";if(!file)return;
  try{const image=await prepareImage(file);if(!/^data:image\/(jpeg|png|webp);base64,/.test(image.url))throw new Error("Choose a JPEG, PNG or WebP photo.");
    saveChatBg({kind:"photo",value:image.url,dim:Number($("#bgDim").value)/100||.45});toast("Background set");}
  catch(err){toast(err.message||"Could not use this photo.");}
};
$("#bgForAll").onclick=()=>{
  const own=ownChatBg();
  try{if(own)store.setRaw("ds_bg__all",JSON.stringify(own));else store.removeRaw("ds_bg__all");}catch(e){toast("Could not save.");return;}
  renderChatBg();renderBgSheet();toast(own?"Used for every chat without its own background":"Default background removed");
};
$("#bgMenu").onclick=openBgSheet;

/* ---------- Quick model switcher: tap the chat title ---------- */
let quickAgentId=null;
function modelSummary(a){
  const p=providerFor(a);
  return (a.provider&&p.id?p.name+" · ":"")+(a.model||p.model||store.model)+" · "+(a.think&&a.think!=="off"?"thinking "+a.think:"temp "+a.temp);
}
function openQuickModel(){
  if(isWorkflow()||controller)return;
  if(isGroup()){
    const g=curGroup();
    $("#qmTitle").textContent="Models · "+g.name;$("#qmAgent").hidden=true;$("#qmMembers").hidden=false;$("#qmSave").hidden=true;
    $("#qmMembers").innerHTML="";
    for(const a of groupMembers(g)){
      const row=document.createElement("button");row.type="button";row.className="world-row";
      row.innerHTML='<span class="av">'+avatarInner(a)+'</span><span class="world-meta"><b>'+esc(memberLabel(g,a))+'</b><small>'+esc(modelSummary(a))+'</small></span>';
      row.onclick=()=>showQuickAgent(a.id);$("#qmMembers").appendChild(row);
    }
  }else showQuickAgent(curAgent().id);
  closeAll();openSheet("#modelSheet");
}
function showQuickAgent(id){
  const a=agents.find(x=>x.id===id);if(!a)return;quickAgentId=id;
  $("#qmTitle").textContent=a.name;$("#qmMembers").hidden=true;$("#qmAgent").hidden=false;$("#qmSave").hidden=false;
  const providers=store.providers;
  $("#qmProvider").innerHTML='<option value="">'+esc(defaultProvider().name)+' (default)</option>'+providers.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join("");
  $("#qmProvider").value=providers.some(p=>p.id===a.provider)?a.provider:"";$("#qmProviderRow").hidden=!providers.length;
  $("#qmModel").value=a.model||"";$("#qmThink").value=a.think||"off";$("#qmTemp").value=String(a.temp??1);
  quickProviderPicked();syncQuickTemp();
}
function quickProviderPicked(){
  const id=$("#qmProvider").value,p=providerById(id);fillModelList("qmModelList",id);
  $("#qmModel").placeholder=p.model?"Provider default ("+p.model+")":id?"Model id":"Settings default ("+store.model+")";
}
function syncQuickTemp(){const off=$("#qmThink").value==="off";$("#qmTempRow").hidden=!off;$("#qmTempVal").textContent=Number($("#qmTemp").value).toFixed(1);}
$("#qmProvider").onchange=()=>{if(providerKind(providerById($("#qmProvider").value).base)!=="deepseek"&&/^deepseek-/.test($("#qmModel").value))$("#qmModel").value="";quickProviderPicked();};
$("#qmThink").onchange=syncQuickTemp;$("#qmTemp").oninput=syncQuickTemp;
$("#qmLoad").onclick=async()=>{
  const id=$("#qmProvider").value,p=providerById(id);
  try{const ids=await fetchModels(p);fillModelList("qmModelList",id);toast(ids.length+" models loaded. Tap Model to choose.");}
  catch(e){toast(e instanceof TypeError?"Could not reach "+p.name+".":e.message);}
};
$("#qmSave").onclick=()=>{
  const a=agents.find(x=>x.id===quickAgentId);if(!a)return;
  a.provider=$("#qmProvider").value||undefined;a.model=$("#qmModel").value.trim();a.think=$("#qmThink").value;a.temp=parseFloat($("#qmTemp").value);
  try{store.agents=agents;}catch(e){toast("Could not save.");return;}
  closeAll();refreshHeader();renderAgents();toast(a.name+" · "+modelSummary(a));
};
$(".title").addEventListener("click",openQuickModel);
$(".title").addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openQuickModel();}});

/* ---------- Export an agent as a character card (PNG) ---------- */
async function cardImageBytes(agent){
  const canvas=document.createElement("canvas");canvas.width=512;canvas.height=768;const g=canvas.getContext("2d");
  const grad=g.createLinearGradient(0,0,0,768);grad.addColorStop(0,"#1b2140");grad.addColorStop(1,"#4a2350");g.fillStyle=grad;g.fillRect(0,0,512,768);
  if(agent.avatar){
    try{const img=new Image();img.src=agent.avatar;await img.decode();
      const s=Math.max(512/img.width,768/img.height),w=img.width*s,h=img.height*s;g.drawImage(img,(512-w)/2,(768-h)/2,w,h);}
    catch(e){}
  }else{
    g.textAlign="center";g.textBaseline="middle";g.font="220px system-ui, 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif";const ic=iconKind(agent);if(ic==="emoji")g.fillText(agent.emoji.trim(),256,330);else{g.font="700 190px system-ui, sans-serif";g.fillStyle=characterColor({id:String(agent.name||"")},true)[0];g.fillText(ic==="text"?agent.emoji.trim():initialsOf(agent.name),256,330);}
    g.font="600 44px system-ui, sans-serif";g.fillStyle="#fff";g.fillText(String(agent.name||"").slice(0,22),256,560);
  }
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("Could not draw the card.")),"image/png"));
  return new Uint8Array(await blob.arrayBuffer());
}
async function exportAgentCard(agent){
  try{
    const first=store.conv(agent.id).find(m=>m.role==="assistant"&&m.content&&!m.error);
    const card=agentToCard(agent,first?.content||"");
    const png=pngWithTextChunk(await cardImageBytes(agent),"chara",utf8ToBase64(JSON.stringify(card)));
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([png],{type:"image/png"}));a.download=chatFileName(agent.name,"png").replace(/-\d{4}-\d{2}-\d{2}\.png$/,".png");
    document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    toast("Card saved · import it here or in SillyTavern / Janitor");
  }catch(e){toast("Could not export the card: "+e.message);}
}
$("#edExportCard").onclick=()=>{const a=agents.find(x=>x.id===editingId);if(a)exportAgentCard(a);else toast("Save the agent first.");};

/* ---------- Edge swipe: drag the chat list in from the left, drag it back to close ---------- */
(()=>{
  const drawer=document.getElementById("drawer"),scrim=document.getElementById("scrim");
  let drag=null;
  const width=()=>drawer.offsetWidth||Math.min(innerWidth*0.88,320);
  document.addEventListener("touchstart",e=>{
    if(e.touches.length!==1||!document.getElementById("lockScreen").hidden)return;
    const open=drawer.classList.contains("on");
    if(!open&&document.querySelector(".sheet.on"))return;      // another sheet is up
    const t=e.touches[0],header=document.querySelector("header");
    const kind=drawerSwipeStart(t.clientX,t.clientY,{open,headerBottom:header?header.getBoundingClientRect().bottom:0,width:innerWidth});
    if(!kind)return;
    if(e.target.closest("input,select,textarea"))return;
    if(kind==="close"&&!e.target.closest("#drawer,#scrim"))return;
    drag={kind,x:t.clientX,y:t.clientY,t:Date.now(),dx:0,active:false};
  },{passive:true});
  document.addEventListener("touchmove",e=>{
    if(!drag)return;
    const t=e.touches[0],dx=t.clientX-drag.x,dy=t.clientY-drag.y;
    if(!drag.active){
      if(Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)){drag=null;return;}  // a scroll, not a swipe
      if(Math.abs(dx)<10)return;
      if(drag.kind==="open"&&dx<0||drag.kind==="close"&&dx>0){drag=null;return;}
      drag.active=true;drawer.style.transition="none";scrim.style.transition="none";drawer.style.visibility="visible";scrim.style.visibility="visible";
      if(drag.kind==="open"){$("#drawerSort").value=store.sort;renderAgents();scrim.classList.add("on");}
    }
    drag.dx=dx;
    const w=width(),offset=drag.kind==="open"?Math.min(0,-w+dx):Math.min(0,dx);
    drawer.style.transform="translateX("+offset+"px)";scrim.style.opacity=String(Math.max(0,Math.min(1,1+offset/w)));
  },{passive:true});
  const finish=e=>{
    if(!drag)return;const d=drag;drag=null;
    if(!d.active)return;
    const velocity=Math.abs(d.dx)/Math.max(1,Date.now()-d.t),open=drawerSwipeEnd(d.kind,d.dx,velocity,width());
    drawer.style.transition="";scrim.style.transition="";drawer.style.transform="";scrim.style.opacity="";drawer.style.visibility="";scrim.style.visibility="";
    if(open){closeAll();openSheet("#drawer");}else closeAll();
  };
  document.addEventListener("touchend",finish);document.addEventListener("touchcancel",finish);
})();

/* ---------- Swipe replies (phones): left = next version or a new reply, right = previous version ---------- */
(()=>{
  let start=null;
  const chat=document.getElementById("chat");
  chat.addEventListener("touchstart",e=>{
    const row=e.target.closest(".msg.bot");
    if(!row||e.touches.length!==1||controller||isWorkflow()||e.touches[0].clientX<=EDGE_ZONE||e.target.closest("button,a,details,summary,pre,input,textarea")){start=null;return;}
    start={x:e.touches[0].clientX,y:e.touches[0].clientY,row,decided:false,horizontal:false};
  },{passive:true});
  chat.addEventListener("touchmove",e=>{
    if(!start)return;
    const dx=e.touches[0].clientX-start.x,dy=e.touches[0].clientY-start.y;
    if(!start.decided&&(Math.abs(dx)>12||Math.abs(dy)>12)){start.decided=true;start.horizontal=Math.abs(dx)>Math.abs(dy)*1.4;}
    if(start.horizontal){start.row.style.transform="translateX("+Math.max(-90,Math.min(90,dx*0.6))+"px)";start.row.classList.add("swiping");}
  },{passive:true});
  chat.addEventListener("touchend",e=>{
    if(!start)return;const s=start;start=null;
    s.row.classList.remove("swiping");s.row.classList.add("snapping");s.row.style.transform="";
    setTimeout(()=>s.row.classList.remove("snapping"),220);
    if(!s.horizontal)return;
    const t=e.changedTouches[0],message=s.row._message,isLast=messages.at(-1)===message;
    const action=swipeAction(message,isLast,t.clientX-s.x,t.clientY-s.y);
    if(!action)return;
    try{navigator.vibrate?.(8);}catch(err){}
    if(action.type==="version")selectMessageVersion(message,action.target);
    else regenerateMessage(message);
  });
  chat.addEventListener("touchcancel",()=>{if(start){start.row.style.transform="";start.row.classList.remove("swiping");start=null;}});
})();

/* ---------- Chat stats ---------- */
function openStats(){
  if(isWorkflow()){toast("Stats work in agent and group chats.");return;}
  const s=chatStats(messages),n=v=>Number(v).toLocaleString();
  const user=isGroup()&&isRoleplayGroup(curGroup())?curGroup().roleplay.user.name||"You":"You";
  const tile=(value,label)=>'<div class="stat"><b>'+value+'</b><small>'+esc(label)+'</small></div>';
  const speakers=Object.entries(s.speakers).sort((a,b)=>b[1]-a[1]);
  const top=speakers.length?speakers[0][1]:1;
  $("#statsBody").innerHTML='<div class="stat-grid">'+
    tile(n(s.you.messages+s.ai.messages),"messages")+tile(n(s.you.words+s.ai.words),"words")+
    tile(n(s.days),s.days===1?"day":"days")+tile(n(s.longest),"words in the longest reply")+
    tile(formatTokens(s.tokensIn),"tokens read by the AI")+tile(formatTokens(s.tokensOut),"tokens written by the AI")+'</div>'+
    '<div class="stat-split"><div><b>'+esc(user)+'</b><span>'+n(s.you.messages)+' messages · '+n(s.you.words)+' words</span></div><div><b>AI</b><span>'+n(s.ai.messages)+' replies · '+n(s.ai.words)+' words</span></div></div>'+
    (speakers.length>1?'<label>Who talks most</label>'+speakers.map(([name,count])=>'<div class="stat-bar"><span>'+esc(name)+'</span><i style="--w:'+Math.round(count/top*100)+'%"></i><small>'+count+'</small></div>').join(""):"")+
    (s.first?'<div class="hint">Started '+esc(longDate(s.first))+', last message '+esc(messageTime(s.last))+'.</div>':"");
  closeAll();openSheet("#statsSheet");
}
$("#statsMenu").onclick=openStats;

/* ---------- Bookmarks: star messages and jump back to them ---------- */
function toggleBookmark(m){
  if(isWorkflow())return;
  m.starred=!m.starred;if(!m.starred)delete m.starred;
  try{store.saveConv(currentId,messages);}catch(e){toast("Could not save the bookmark.");return;}
  renderChat();toast(m.starred?"★ Bookmarked · ⋯ → Bookmarks to find it again":"Bookmark removed");
}
function openBookmarks(){
  if(isWorkflow()){toast("Bookmarks work in agent and group chats.");return;}
  const list=bookmarkList(messages),user=isGroup()&&isRoleplayGroup(curGroup())?curGroup().roleplay.user.name:"You",other=isGroup()?"":curAgent()?.name;
  $("#bookmarkList").innerHTML=list.length?"":'<div class="hint" style="margin:0">No bookmarks yet. Tap a message, then ☆ to bookmark it.</div>';
  for(const b of list){
    const row=document.createElement("button");row.type="button";row.className="world-row";
    row.innerHTML='<span class="star-mark">★</span><span class="world-meta"><b>'+esc(b.role==="user"?user:(b.who||other||"Reply"))+(b.at?' · <small style="display:inline">'+esc(messageTime(b.at))+'</small>':"")+'</b><small style="white-space:normal">'+esc(b.preview)+'</small></span>';
    row.onclick=()=>{closeAll();setTimeout(()=>focusMessage(b.index),250);};
    $("#bookmarkList").appendChild(row);
  }
  closeAll();openSheet("#bookmarkSheet");
}
$("#bookmarkMenu").onclick=openBookmarks;

/* ---------- Versions: every message with ‹ › versions, to jump back to a fork ---------- */
$("#versionsMenu").onclick=()=>{
  if(isWorkflow()){toast("Versions work in agent and group chats.");return;}
  const list=versionList(messages),user=isGroup()&&isRoleplayGroup(curGroup())?curGroup().roleplay.user.name:"You",other=isGroup()?"":curAgent()?.name;
  $("#versionsList").innerHTML=list.length?"":'<div class="hint" style="margin:0">No other versions yet. Regenerate, rewrite or edit a message and its versions show here.</div>';
  for(const v of list.reverse()){
    const row=document.createElement("button");row.type="button";row.className="world-row";
    row.innerHTML='<span class="version-badge">'+v.current+'/'+v.count+'</span><span class="world-meta"><b>'+esc(v.role==="user"?user:(v.who||other||"Reply"))+(v.at?' · <small style="display:inline">'+esc(messageTime(v.at))+'</small>':"")+'</b><small style="white-space:normal">'+esc(v.preview)+'</small></span>';
    row.onclick=()=>{closeAll();setTimeout(()=>focusMessage(v.index),250);};
    $("#versionsList").appendChild(row);
  }
  closeAll();openSheet("#versionsSheet");
};

/* ---------- Chapters: named breaks in long stories ---------- */
function chaptersFor(id){try{return normalizeChapters(JSON.parse(localStorage.getItem("ds_chap_"+id)));}catch(e){return [];}}
function saveChapters(id,list){
  try{if(list.length)localStorage.setItem("ds_chap_"+id,JSON.stringify(normalizeChapters(list)));else localStorage.removeItem("ds_chap_"+id);}catch(e){toast("Could not save chapters.");}
}
function chapterDivider(ch){
  let el=chatChapterEls.get(ch.id);
  if(!el){el=document.createElement("div");el.className="chapter-divider";el.setAttribute("role","separator");chatChapterEls.set(ch.id,el);}
  const label=chapterLabel(ch);if(el._label!==label){el.innerHTML='<span>'+esc("Chapter "+ch.number)+'</span>'+(ch.title?'<b>'+esc(ch.title)+'</b>':"");el._label=label;}
  return el;
}
function renderChapterSheet(){
  const list=chaptersFor(currentId),placed=placeChapters(list,messages),index=new Map();
  for(const [i,chs] of placed.byIndex)for(const ch of chs)index.set(ch.id,i);
  $("#chapterList").innerHTML=list.length?"":'<div class="hint" style="margin:0">No chapters yet. Start one when the story moves on: a new day, a new place, a turning point.</div>';
  list.forEach((ch,n)=>{
    const i=index.get(ch.id),row=document.createElement("div");row.className="provider-row";
    row.innerHTML='<div class="provider-meta"><b>'+esc("Chapter "+(n+1)+(ch.title?" · "+ch.title:""))+'</b><small>'+(i===undefined?"Starts with the next message":esc(messageTime(ch.at)))+'</small></div>'+
      (i===undefined?"":'<button class="btn" type="button" data-jump>Go</button>')+'<button class="icon-btn" type="button" data-edit aria-label="Rename or delete">'+icon("pencil")+'</button>';
    row.querySelector("[data-jump]")?.addEventListener("click",()=>{closeAll();setTimeout(()=>focusMessage(i),250);});
    row.querySelector("[data-edit]").onclick=()=>{
      const title=prompt("Rename this chapter (clear the name and tap OK to delete it):",ch.title);if(title===null)return;
      const all=chaptersFor(currentId);
      if(!title.trim()&&confirm("Delete Chapter "+(n+1)+"? Messages are not affected."))saveChapters(currentId,all.filter(c=>c.id!==ch.id));
      else if(title.trim())saveChapters(currentId,all.map(c=>c.id===ch.id?{...c,title:title.trim()}:c));
      renderChapterSheet();renderChat();
    };
    $("#chapterList").appendChild(row);
  });
}
function openChapterSheet(){
  if(isWorkflow()){toast("Chapters work in agent and group chats.");return;}
  $("#chapterTitle").value="";renderChapterSheet();closeAll();openSheet("#chapterSheet");
}
$("#chapterStart").onclick=()=>{
  const list=chaptersFor(currentId),pending=placeChapters(list,messages).pending;
  if(pending.length){toast("Chapter "+pending[0].number+" is already waiting for the next message.");return;}
  const at=Math.max(Date.now(),(messages.at(-1)?.at||0)+1);
  saveChapters(currentId,[...list,{id:"ch-"+uid(),title:$("#chapterTitle").value.trim(),at}]);
  closeAll();renderChat();toast("📖 Chapter "+(list.length+1)+" begins with the next message");
};
$("#chapterMenu").onclick=openChapterSheet;

/* ---------- World info: keyword-triggered lore for an agent or a group ---------- */
let worldEditIndex=-1;
function worldOwner(){return memoryOwner();}
function worldBook(){const o=worldOwner();return o?.lorebook?.entries?o.lorebook:{name:"",entries:[]};}
function saveWorld(book){
  const o=worldOwner();if(!o)return false;
  o.lorebook=book.entries.length?book:undefined;
  try{if(isGroup())store.groups=groups;else store.agents=agents;return true;}catch(e){toast("Could not save world info.");return false;}
}
function renderWorldList(){
  const book=worldBook(),recent=messages.filter(isContextMessage).slice(-6).map(m=>messageText(m.content)).join("\n").toLowerCase();
  $("#worldList").innerHTML=book.entries.length?"":'<div class="hint" style="margin:0">No entries yet. Add places, factions, history or secrets; each is sent only when one of its keywords comes up in the last few messages.</div>';
  book.entries.forEach((e,i)=>{
    const live=e.always||(!e.constant&&(e.keys||[]).some(k=>recent.includes(k.toLowerCase())));
    const row=document.createElement("button");row.type="button";row.className="world-row";
    row.innerHTML='<span class="world-dot'+(live?" live":"")+'" title="'+(live?"Sent with the next reply":"Waiting for a keyword")+'"></span><span class="world-meta"><b>'+esc(e.name||"Entry")+'</b><small>'+
      esc(e.always?"Always included":e.constant?"From the character card (in the prompt)":(e.keys||[]).join(", "))+'</small></span>';
    row.onclick=()=>openWorldEntry(i);$("#worldList").appendChild(row);
  });
  const o=worldOwner();$("#worldTitle").textContent="World info · "+(o?.name||"chat");
}
function openWorldSheet(){
  if(!worldOwner()){toast("World info works in agent and group chats.");return;}
  renderWorldList();closeAll();openSheet("#worldSheet");
}
function openWorldEntry(index){
  worldEditIndex=index;const e=index>=0?worldBook().entries[index]:null;
  $("#weName").value=e?.name||"";$("#weKeys").value=(e?.keys||[]).join(", ");$("#weContent").value=e?.content||"";$("#weAlways").checked=!!e?.always;
  $("#weTitle").textContent=e?"Edit entry":"New entry";$("#weDelete").hidden=!e;
  closeAll();openSheet("#worldEntrySheet");setTimeout(()=>$(e?"#weContent":"#weName").focus(),250);
}
$("#weSave").onclick=()=>{
  const book=worldBook(),old=worldEditIndex>=0?book.entries[worldEditIndex]:null;
  let entry;try{entry=makeWorldEntry({name:$("#weName").value,keys:$("#weKeys").value,content:$("#weContent").value,always:$("#weAlways").checked,constant:old?.constant&&!$("#weAlways").checked&&!parseKeywords($("#weKeys").value).length});}
  catch(e){toast(e.message);return;}
  const entries=[...book.entries];if(old)entries[worldEditIndex]=entry;else entries.push(entry);
  if(saveWorld({...book,entries})){renderWorldList();closeAll();openSheet("#worldSheet");toast("Saved");}
};
$("#weDelete").onclick=()=>{
  const book=worldBook();if(worldEditIndex<0)return;
  if(!confirm("Delete this entry?"))return;
  const entries=book.entries.filter((_,i)=>i!==worldEditIndex);
  if(saveWorld({...book,entries})){renderWorldList();closeAll();openSheet("#worldSheet");}
};
$("#weBack").onclick=()=>{renderWorldList();closeAll();openSheet("#worldSheet");};
$("#worldAdd").onclick=()=>openWorldEntry(-1);
$("#worldMenu").onclick=openWorldSheet;

/* ---------- Story memory sheet: edit facts from the chat, and let the AI suggest new ones ---------- */
function renderLearnedMemory(){
  const wrap=$("#memLearned"),entries=learnedMemoryEntries(messages).reverse();
  const review=messages.findLast(m=>m.memoryAuditReviewed&&!m.error&&!m.streaming);
  $("#memAuditStatus").textContent=review?"Last memory review: "+(review.memoryUpdates?.length||0)+" adjustment"+(review.memoryUpdates?.length===1?"":"s")+". Earlier versions remain recoverable in the chat.":"Existing learned memories are reviewed every 24 messages (yours and the characters’). Pinned facts are never rewritten.";
  wrap.replaceChildren();
  $("#memLearnedCount").textContent=entries.length?"Learned automatically · "+entries.length:"Learned automatically";
  if(!entries.length){wrap.textContent="Nothing saved yet. Significant facts and events appear here after a reply.";return;}
  for(const {fact,recipient,key,pinned} of entries){
    const row=document.createElement("div"),label=document.createElement("span"),forget=document.createElement("button");
    row.className="learned-fact";
    label.textContent=(pinned?"Pinned · ":"")+(recipient?(agentById(recipient)?.name||"One character")+" only · "+fact:fact);
    forget.type="button";forget.className="btn";forget.textContent="Forget";
    forget.onclick=()=>forgetLearnedMemory(key);
    row.append(label,forget);wrap.append(row);
  }
}
function forgetLearnedMemory(key){
  if(controller||sequence){toast("Wait for the reply to finish.");return;}
  const next=forgetLearnedFact(messages,key);
  try{store.saveConv(currentId,next);}catch(e){toast("Could not forget this memory.");return;}
  messages=next;renderLearnedMemory();renderChat();
}
function openMemorySheet(){
  const owner=memoryOwner();if(!owner){toast("Story memory works in agent and group chats.");return;}
  $("#memText").value=(owner.memory||[]).join("\n");$("#memSuggestions").innerHTML="";$("#memAddPicked").hidden=true;
  $("#memTitle").textContent="Story memory · "+(owner.name||"chat");
  $("#memAuto").checked=owner.autoMemory!==false;
  renderLearnedMemory();renderMemoryLinks();
  closeAll();openSheet("#memorySheet");
}
$("#memSuggest").onclick=async()=>{
  if(!anyProviderReady()){toast("Add your API key in Settings");return;}
  if(!messages.some(m=>m.content&&!m.error)){toast("Chat a little first, then ask for suggestions.");return;}
  const b=$("#memSuggest"),label=b.innerHTML;b.disabled=true;b.innerHTML=icon("sparkle")+"Reading the story…";
  try{
    const roleplay=isGroup()&&isRoleplayGroup(curGroup())?curGroup().roleplay:null;
    const shared=messages.filter(m=>!m.whisperTo&&(!isGroup()||curGroup().members.every(id=>visibleTo(m,id))));
    const existing=[...memoryLines($("#memText").value),...learnedMemoryEntries(shared).filter(entry=>!entry.recipient).map(entry=>entry.fact)];
    const facts=parseFactLines(await quickCompletion(memoryExtractMessages(shared,existing,roleplay?.user?.name),undefined,700),existing);
    $("#memSuggestions").innerHTML=facts.length?facts.map((f,i)=>'<label class="toggle-row fact"><input type="checkbox" checked data-i="'+i+'" /><span>'+esc(f)+'</span></label>').join(""):'<div class="hint">Nothing new worth remembering yet.</div>';
    $("#memSuggestions")._facts=facts;$("#memAddPicked").hidden=!facts.length;
  }catch(e){toast("Could not get suggestions: "+e.message);}
  finally{b.disabled=false;b.innerHTML=label;}
};
$("#memAddPicked").onclick=()=>{
  const facts=$("#memSuggestions")._facts||[],picked=[...$("#memSuggestions").querySelectorAll("input:checked")].map(x=>facts[Number(x.dataset.i)]);
  const lines=memoryLines($("#memText").value);
  $("#memText").value=[...lines,...picked.filter(f=>!lines.includes(f))].join("\n");
  $("#memSuggestions").innerHTML="";$("#memAddPicked").hidden=true;toast(picked.length+" fact"+(picked.length===1?"":"s")+" added · tap Save");
};
$("#memSave").onclick=()=>{
  const owner=memoryOwner();if(!owner)return;
  owner.memory=memoryLines($("#memText").value);
  owner.autoMemory=$("#memAuto").checked;
  try{if(isGroup())store.groups=groups;else store.agents=agents;}catch(e){toast("Could not save the memory.");return;}
  closeAll();toast("Story memory saved · "+owner.memory.length+" fact"+(owner.memory.length===1?"":"s"));
};
$("#memMenu").onclick=openMemorySheet;

/* ---------- Scene director: next-reply direction and author's note, per chat ---------- */
function directionFor(id){try{return normalizeDirection(JSON.parse(localStorage.getItem("ds_dir_"+id)));}catch(e){return normalizeDirection(null);}}
function saveDirection(id,d){
  const v=normalizeDirection(d);
  try{if(v.next||v.note||v.plan||v.chars)localStorage.setItem("ds_dir_"+id,JSON.stringify(v));else localStorage.removeItem("ds_dir_"+id);}catch(e){toast("Could not save the direction.");}
}
function renderDirectorBar(){
  const bar=$("#directorBar"),d=currentId&&!isWorkflow()?directionFor(currentId):{next:"",note:""};
  bar.hidden=!d.next&&!d.note&&!d.plan;if(bar.hidden){bar.innerHTML="";return;}
  bar.innerHTML=(d.next?'<button type="button" class="dir-pill next" data-open>'+icon("clapper")+'<span><b>Next reply:</b> '+esc(d.next)+'</span></button><button type="button" class="dir-x" data-clear-next aria-label="Remove next-reply direction">'+icon("x")+'</button>':"")+
    (d.note?'<button type="button" class="dir-pill note" data-open>'+icon("note")+'<span><b>Note</b></span></button>':"")+
    (d.plan?'<button type="button" class="dir-pill plan" data-open>'+icon("book")+'<span><b>'+(d.beat<d.plan.length?"Plan "+(d.beat+1)+"/"+d.plan.length:"Plan done")+'</b></span></button>':"");
  bar.querySelectorAll("[data-open]").forEach(b=>b.onclick=openDirector);
  const x=bar.querySelector("[data-clear-next]");if(x)x.onclick=()=>{saveDirection(currentId,{...directionFor(currentId),next:""});renderDirectorBar();toast("Direction removed");};
}
let presetEditing=false;
function directorPresets(){try{return normalizePresets(JSON.parse(localStorage.getItem("ds_dir_presets")||"null"));}catch(e){return normalizePresets(null);}}
function saveDirectorPresets(p){try{localStorage.setItem("ds_dir_presets",JSON.stringify(normalizePresets(p)));return true;}catch(e){toast("Could not save the preset.");return false;}}
function presetLine(text){const rp=isGroup()&&isRoleplayGroup(curGroup())?curGroup().roleplay:null;return String(text).replace("{{user}}",rp?.user?.name||"the user");}
// Built-in and saved presets for one box ("next" or "note"); in edit mode hidden ones show too, and a tap hides/deletes.
function renderPresetRow(kind){
  const p=directorPresets(),builtIn=kind==="next"?NEXT_PRESETS:NOTE_PRESETS,box=$(kind==="next"?"#dirNextPresets":"#dirPresets");
  const items=[...builtIn.map(([label,text])=>({label,text,own:false,hidden:p.hidden[kind].includes(label)})),...p[kind].map(([label,text])=>({label,text,own:true,hidden:false}))]
    .filter(item=>presetEditing||!item.hidden);
  const note=$("#dirNote").value;
  box.innerHTML=items.map((item,i)=>{
    const on=kind==="note"&&!presetEditing&&noteHasLine(note,presetLine(item.text));
    return '<button type="button" class="chip-btn all'+(on?" on":"")+(item.hidden?" dim":"")+(item.own?" own":"")+'" data-i="'+i+'" aria-pressed="'+on+'"><span>'+esc(item.label)+'</span>'+(presetEditing?'<i aria-hidden="true">'+(item.hidden?"＋":"×")+'</i>':"")+'</button>';
  }).join("");
  box.querySelectorAll("button").forEach(b=>b.onclick=()=>{
    const item=items[Number(b.dataset.i)];
    if(presetEditing){
      const next=directorPresets();
      if(item.own)next[kind]=next[kind].filter(([l,t])=>!(l===item.label&&t===item.text));
      else next.hidden[kind]=item.hidden?next.hidden[kind].filter(l=>l!==item.label):[...next.hidden[kind],item.label];
      if(saveDirectorPresets(next))renderPresetRow(kind);
      return;
    }
    const line=presetLine(item.text);
    if(kind==="next")$("#dirNext").value=line;
    else{$("#dirNote").value=toggleNoteLine($("#dirNote").value,line);renderPresetRow("note");}
  });
}
function renderPlanNow(d){
  const box=$("#dirPlanNow");
  if(!d.plan){box.hidden=true;box.innerHTML="";return;}
  box.hidden=false;
  box.innerHTML=(d.beat<d.plan.length?'<span><b>Now: beat '+(d.beat+1)+' of '+d.plan.length+'</b> · '+esc(d.plan[d.beat])+'</span>':'<span><b>Plan done</b> · all '+d.plan.length+' beats reached</span>')+
    '<span class="dir-plan-move"><button type="button" class="btn ghost" data-beat="-1"'+(d.beat<=0?" disabled":"")+'>‹ Back</button><button type="button" class="btn ghost" data-beat="1"'+(d.beat>=d.plan.length?" disabled":"")+'>Skip ›</button></span>';
  box.querySelectorAll("[data-beat]").forEach(b=>b.onclick=()=>{
    const cur=directionFor(currentId);if(!cur.plan)return;
    const next={...cur,beat:Math.min(cur.plan.length,Math.max(0,cur.beat+Number(b.dataset.beat)))};
    saveDirection(currentId,next);renderPlanNow(normalizeDirection(next));renderDirectorBar();
  });
}
function renderCharNotes(d){
  const group=isGroup()?curGroup():null,mems=group?groupMembers(group):[];
  $("#dirCharsBox").hidden=!group||mems.length<2;
  $("#dirChars").innerHTML=mems.map(a=>{
    const name=memberLabel(group,a);
    return '<label for="dirChar-'+esc(a.id)+'">'+esc(name)+'</label><textarea class="field dir-char" rows="2" id="dirChar-'+esc(a.id)+'" data-id="'+esc(a.id)+'" placeholder="e.g. '+esc(name)+' is suspicious of you but hides it">'+esc(d.chars?.[a.id]||"")+'</textarea>';
  }).join("");
}
// The latest beat this chat has reached moves on once (a regenerate of the same reply does not skip two).
function advanceBeat(convId,fromBeat){
  const d=directionFor(convId);if(!d.plan||d.beat!==fromBeat)return;
  saveDirection(convId,{...d,beat:fromBeat+1});
  if(convId===currentId)renderDirectorBar();
  toast(fromBeat+1<d.plan.length?"🎬 Story plan: beat "+(fromBeat+1)+" reached · next: "+d.plan[fromBeat+1]:"🎬 Story plan: all beats reached");
}
function openDirector(){
  if(isWorkflow()){toast("The director works in agent and group chats.");return;}
  const d=directionFor(currentId);$("#dirNext").value=d.next;$("#dirNote").value=d.note;$("#dirPlan").value=(d.plan||[]).join("\n");
  presetEditing=false;$("[data-edit-presets]").textContent="Edit presets";$("#dirTwistOptions").innerHTML="";
  renderPresetRow("next");renderPresetRow("note");renderPlanNow(d);renderCharNotes(d);
  closeAll();openSheet("#directorSheet");
}
$("#dirNote").addEventListener("input",()=>{if(!presetEditing)renderPresetRow("note");});
$("[data-edit-presets]").onclick=e=>{presetEditing=!presetEditing;e.target.textContent=presetEditing?"Done":"Edit presets";renderPresetRow("next");renderPresetRow("note");if(presetEditing)toast("Tap × to hide or delete a preset, ＋ to bring one back");};
document.querySelectorAll("[data-save-preset]").forEach(b=>b.onclick=()=>{
  const kind=b.dataset.savePreset,text=$(kind==="next"?"#dirNext":"#dirNote").value.trim();
  const line=kind==="note"?(text.split("\n").map(s=>s.trim()).filter(Boolean).pop()||""):text;
  if(!line){toast("Write something in the box first.");return;}
  const p=directorPresets();
  if(p[kind].some(([,t])=>t===line)){toast("That preset is already saved.");return;}
  p[kind]=[...p[kind],[presetLabel(line),line]];
  if(saveDirectorPresets(p)){renderPresetRow(kind);toast("Saved as a preset for every chat");}
});
$("#dirSave").onclick=()=>{
  const old=directionFor(currentId),plan=$("#dirPlan").value.split("\n").map(s=>s.trim()).filter(Boolean);
  // A changed current beat restarts at the first beat that differs; an unchanged plan keeps its place.
  let beat=old.beat||0;
  if(old.plan){const same=old.plan.findIndex((b,i)=>plan[i]!==b);if(same!==-1&&same<=beat)beat=same;}else beat=0;
  const chars={};document.querySelectorAll("#dirChars .dir-char").forEach(t=>{if(t.value.trim())chars[t.dataset.id]=t.value;});
  saveDirection(currentId,{next:$("#dirNext").value,note:$("#dirNote").value,plan,beat,chars});closeAll();renderDirectorBar();toast("🎬 Direction saved");
};
$("#dirClear").onclick=()=>{$("#dirNext").value="";$("#dirNote").value="";$("#dirPlan").value="";document.querySelectorAll("#dirChars .dir-char").forEach(t=>t.value="");saveDirection(currentId,{});renderDirectorBar();renderPresetRow("note");renderPlanNow({});};
$("#dirTwist").onclick=async()=>{
  if(!anyProviderReady()){toast("Add your API key in Settings");return;}
  const b=$("#dirTwist");b.disabled=true;const label=b.innerHTML;b.innerHTML=icon("dice")+"Thinking…";
  try{
    const roleplay=isGroup()&&isRoleplayGroup(curGroup())?curGroup().roleplay:null;
    const text=await quickCompletion(twistMessages(messages,roleplay?.user?.name,(chaptersFor(currentId).at(-1)||{}).title||"",isGroup()?"":curAgent()?.name,3),undefined,320);
    const options=parseTwists(text);
    if(!options.length){toast("No idea came back. Try again.");return;}
    $("#dirTwistOptions").innerHTML=options.map((t,i)=>'<button type="button" class="chip-btn all twist-option" data-i="'+i+'"><span>'+esc(t)+'</span></button>').join("");
    $("#dirTwistOptions").querySelectorAll("button").forEach(b=>b.onclick=()=>{$("#dirNext").value=options[Number(b.dataset.i)];$("#dirTwistOptions").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));});
  }catch(e){toast("Could not get a twist: "+e.message);}
  finally{b.disabled=false;b.innerHTML=label;}
};
$("#dirMenu").onclick=openDirector;

/* ---------- Banned phrases: in every chat, plus extra ones for this chat ---------- */
// The list for every chat: the default list until the user saves their own (an emptied list stays empty).
function globalBanned(){
  try{const saved=localStorage.getItem("ds_banned");return saved===null?[...DEFAULT_BANNED]:repairBanned(parseBanned(saved));}catch(e){return [...DEFAULT_BANNED];}
}
function bannedListFor(){
  const global=globalBanned();
  const owner=isWorkflow()?null:chatOwner();
  return parseBanned([...global,...(owner?.banned||[])]);
}
$("#bannedMenu").onclick=()=>{
  if(isWorkflow()){toast("Banned phrases work in agent and group chats.");return;}
  $("#bannedGlobal").value=globalBanned().join("\n");$("#bannedChat").value=(chatOwner()?.banned||[]).join("\n");
  closeAll();openSheet("#bannedSheet");
};
// Brings back any default phrase that is missing, keeping the user's own.
$("#bannedDefaults").onclick=()=>{
  const now=parseBanned($("#bannedGlobal").value),missing=DEFAULT_BANNED.filter(p=>!now.some(q=>q.toLowerCase()===p.toLowerCase()));
  $("#bannedGlobal").value=[...now,...missing].join("\n");
  toast(missing.length?missing.length+" default phrases added · tap Save":"All default phrases are already in the list");
};
$("#bannedSave").onclick=()=>{
  const global=parseBanned($("#bannedGlobal").value),chat=parseBanned($("#bannedChat").value);
  try{localStorage.setItem("ds_banned",global.join("\n"));localStorage.setItem("ds_banned_at",String(Date.now()));}catch(e){toast("Could not save.");return;}
  if(!saveChatOption({banned:chat.length?chat:undefined}))return;
  closeAll();toast(global.length+chat.length?"Banned phrases saved · "+(global.length+chat.length)+" in this chat":"No banned phrases");
};

/* ---------- Ask about the story: an out-of-character question, nothing added to the chat ---------- */
let oocAsking=false,oocChat="";
$("#oocMenu").onclick=()=>{
  if(isWorkflow()){toast("Ask about the story works in agent and group chats.");return;}
  const chat=currentKind+":"+currentId;if(oocChat!==chat){$("#oocAnswers").innerHTML="";oocChat=chat;}
  closeAll();openSheet("#oocSheet");setTimeout(()=>$("#oocText").focus(),250);
};
$("#oocGo").onclick=async()=>{
  const question=$("#oocText").value.trim();
  if(!question){toast("Write your question first.");return;}
  if(!anyProviderReady()){toast("Add your API key in Settings");return;}
  if(oocAsking)return;oocAsking=true;$("#oocGo").disabled=true;
  const card=document.createElement("div");card.className="ooc-item";
  card.innerHTML='<p class="ooc-q">'+esc(question)+'</p><div class="ooc-a"><span class="typing-dots"><i></i><i></i><i></i><span>Thinking…</span></span></div>';
  $("#oocAnswers").prepend(card);
  try{
    const input=continuityInput({turns:40,thoughts:true,shared:true}),d=directionFor(currentId);
    const charNotes=Object.entries(d.chars||{}).map(([id,text])=>{const a=agentById(id);return a?"Note for "+(isGroup()?memberLabel(curGroup(),a):a.name)+" only: "+text:"";});
    input.direction=[d.note&&"Author's note: "+d.note,...charNotes,d.plan&&"Story plan: "+d.plan.map((b,i)=>(i===d.beat?"[now] ":"")+b).join(" → ")].filter(Boolean).join("\n");
    const answer=(await quickCompletion(oocMessages(input,question),undefined,700)).trim();
    card.querySelector(".ooc-a").innerHTML=answer?md(answer):"No answer came back. Try again.";
    $("#oocText").value="";
  }catch(e){card.querySelector(".ooc-a").textContent="Could not ask: "+e.message;}
  finally{oocAsking=false;$("#oocGo").disabled=false;}
};

/* ---------- Relationships between characters (roleplay groups) ---------- */
// The other characters this speaker should report feelings about, or null when the group does not track them.
function pairNamesFor(agent,meta){
  if(meta?.workflowRoleId||meta?.noSearch||!isGroup())return null;
  const group=curGroup();if(!group?.pairBonds||!isRoleplayGroup(group))return null;
  const others=groupMembers(group).filter(a=>a.id!==agent.id).map(a=>roleplayCharacter(group,a).name).filter(Boolean);
  return others.length?others:null;
}
function renderRelationships(){
  const group=curGroup();$("#relOn").checked=!!group?.pairBonds;
  const map=pairFeelings(messages),rows=[];
  for(const [who,targets] of Object.entries(map))for(const [target,v] of Object.entries(targets)){
    rows.push('<div class="rel-row"><span class="rel-who"><b>'+esc(who)+'</b> → '+esc(target)+'</span><span class="rel-bar"><i style="width:'+v.level+'%"></i></span><span class="rel-val">'+v.level+' · '+esc(bondLabel(v.level))+(v.change?' <em class="'+(v.change>0?"up":"down")+'">'+(v.change>0?"+":"")+v.change+'</em>':"")+'</span></div>');
  }
  $("#relList").innerHTML=rows.length?rows.join(""):'<div class="hint" style="margin:0">'+(group?.pairBonds?"Feelings appear after the characters' next replies.":"Turn this on and each character's feelings toward the others start with their next reply.")+'</div>';
}
$("#relMenu").onclick=()=>{if(!isGroup())return;closeAll();renderRelationships();openSheet("#relSheet");};
$("#relOn").onchange=e=>{
  const group=curGroup();if(!group)return;
  group.pairBonds=e.target.checked||undefined;
  try{store.groups=groups;}catch(err){toast("Could not save.");return;}
  renderRelationships();
};

/* ---------- Shared memory between chats ---------- */
function renderMemoryLinks(){
  const owner=memoryOwner(),box=$("#memLinks");if(!owner){box.innerHTML="";return;}
  const links=new Set(owner.memoryLinks||[]);
  const others=[...agents.map(a=>({item:a,kind:"agent"})),...groups.map(g=>({item:g,kind:"group"}))].filter(({item})=>item.id!==owner.id);
  box.innerHTML=others.map(({item,kind})=>'<label class="toggle-row"><input type="checkbox" data-id="'+esc(item.id)+'" data-kind="'+kind+'"'+(links.has(item.id)?" checked":"")+' /><span>'+esc((item.emoji?item.emoji+" ":"")+shownName(item))+(kind==="group"?' <small>(group)</small>':"")+'</span></label>').join("");
  box.querySelectorAll("input").forEach(input=>input.onchange=()=>{
    const on=input.checked,otherId=input.dataset.id,ownerKind=isGroup()?"group":"agent";
    let nextAgents=agents,nextGroups=groups;
    if(ownerKind==="agent"&&input.dataset.kind==="agent")nextAgents=linkMemory(agents,owner.id,otherId,on);
    else if(ownerKind==="group"&&input.dataset.kind==="group")nextGroups=linkMemory(groups,owner.id,otherId,on);
    else{
      nextAgents=linkMemory(agents,ownerKind==="agent"?owner.id:otherId,ownerKind==="agent"?otherId:owner.id,on);
      nextGroups=linkMemory(groups,ownerKind==="group"?owner.id:otherId,ownerKind==="group"?otherId:owner.id,on);
    }
    try{store.agents=nextAgents;store.groups=nextGroups;}catch(e){toast("Could not save.");input.checked=!on;return;}
    agents=nextAgents;groups=normalizeStoredGroups(nextGroups,agents);
    toast(on?"Memory shared with "+input.parentElement.textContent.trim():"No longer sharing memory");
  });
}

/* ---------- Rewrite a reply with a quick instruction ---------- */
let rewriteTarget=null;
function openRewrite(m){
  if(controller||!m||m.streaming||m.role!=="assistant"){toast("Wait for the reply to finish.");return;}
  rewriteTarget=m;$("#rwText").value="";$("#rwBan").value="";$("#rwBanBox").open=false;
  $("#rwPresets").innerHTML=REWRITE_PRESETS.map(([label],i)=>'<button type="button" class="chip-btn all" data-i="'+i+'"><span>'+esc(label)+'</span></button>').join("");
  $("#rwPresets").querySelectorAll("button").forEach(b=>b.onclick=()=>runRewrite(REWRITE_PRESETS[Number(b.dataset.i)][1]));
  closeAll();openSheet("#rewriteSheet");
}
function runRewrite(how,label){
  const m=rewriteTarget,text=String(how||"").trim();
  if(!text){toast("Pick a change or write how to rewrite it.");return;}
  rewriteTarget=null;closeAll();
  if(m&&messages.includes(m))regenerateMessage(m,{rewrite:text,rewriteLabel:label});
}
$("#rwGo").onclick=()=>runRewrite($("#rwText").value);
// Ban a phrase (for every chat or just this one) and rewrite the reply without it, in one step.
$("#rwBanGo").onclick=()=>{
  const phrase=parseBanned($("#rwBan").value)[0];
  if(!phrase){toast("Write the phrase to ban first.");return;}
  const same=p=>p.toLowerCase()===phrase.toLowerCase();
  if($("#rwBanScope").value==="chat"){
    const own=chatOwner()?.banned||[];
    if(!own.some(same)&&!saveChatOption({banned:[...own,phrase]}))return;
  }else{
    const global=globalBanned();
    if(!global.some(same))try{localStorage.setItem("ds_banned",[...global,phrase].join("\n"));localStorage.setItem("ds_banned_at",String(Date.now()));}catch(e){toast("Could not save.");return;}
  }
  toast("“"+phrase.replace(/\*+/g,"…")+"” banned"+($("#rwBanScope").value==="chat"?" in this chat":" in every chat"));
  runRewrite("Write it again without \""+phrase.replace(/\*+/g,"…")+"\" or anything like it; keep everything else as close to the original as you can.","banned “"+phrase.replace(/\*+/g,"…")+"”");
};

/* ---------- Continuity check: one request compares the recent story with memory, world info and the cast ---------- */
let continuityRunning=false;
function continuityInput(options={}){
  const owner=memoryOwner(),group=isGroup()?curGroup():null,rp=group&&isRoleplayGroup(group)?group.roleplay:null,soloPersona=!group?activePersonaFor():null;
  const cast=group?groupMembers(group).map(a=>{const c=rp?roleplayCharacter(group,a):null;return (c?.name||a.name)+": "+String(c?.description||a.prompt||"").slice(0,1500);}).join("\n\n")
    :curAgent().name+": "+String(curAgent().prompt||"").slice(0,3000);
  const shared=options.shared?(owner?.memoryLinks||[]).flatMap(id=>{const other=agents.find(a=>a.id===id)||groups.find(g=>g.id===id);return other?[...(other.memory||[]),...learnedMemoryEntries(store.conv(id),null).map(e=>e.fact)].map(f=>"("+shownName(other)+") "+f):[];}):[];
  const facts=[...new Set([...(owner?.memory||[]),...learnedMemoryEntries(messages,null).map(e=>e.fact),...shared])];
  const books=[owner?.lorebook,...(group?groupMembers(group).map(a=>a.lorebook):[])].filter(Boolean);
  const lore=books.flatMap(b=>b.entries||[]).map(e=>(e.name?e.name+": ":"")+e.content);
  const nameOf=id=>{const a=agentById(id);return a?(group?memberLabel(group,a):a.name):"";};
  const members=group?groupMembers(group).map(a=>a.id):[];
  const userName=rp?.user?.name||soloPersona?.name||"User";
  const turns=messages.filter(isContextMessage).slice(-(options.turns||30)).map(m=>{
    const who=m.role==="user"?userName:(m.characterName||m.agentName||curAgent()?.name||"Character");
    // Who could know this line: a whisper is between two people; a scene line only reached those present.
    const missing=group&&!m.whisperTo&&Array.isArray(m.seenBy)?members.filter(id=>!m.seenBy.includes(id)):[];
    const note=m.whisperTo?" (whispered privately; only "+(m.role==="user"?nameOf(m.whisperTo):(rp?.user?.name||"the user"))+" heard it)"
      :missing.length?" (witnessed only by: "+(m.seenBy.map(nameOf).filter(Boolean).join(", ")||"nobody else")+")":"";
    return who+note+": "+messageText(m.content).slice(0,900)+(options.thoughts&&m.thoughts?"\n("+who+"'s private thoughts: "+String(m.thoughts).slice(0,400)+")":"");
  }).join("\n\n");
  const userInfo=rp?rp.user.name+" — "+(rp.user.description||""):soloPersona?(soloPersona.name||"User")+(soloPersona.description?" — "+soloPersona.description:""):"";
  return {characters:cast,user:userInfo,facts,lore,turns};
}
function addFactToMemory(fact){
  const owner=memoryOwner();if(!owner||!fact)return false;
  owner.memory=[...(owner.memory||[]).filter(f=>f!==fact),fact];
  try{if(isGroup())store.groups=groups;else store.agents=agents;return true;}catch(e){toast("Could not save to memory.");return false;}
}
async function runContinuityCheck(){
  if(continuityRunning)return;
  const list=$("#continuityList");
  if(!messages.some(isContextMessage)){list.innerHTML='<div class="hint" style="margin:0">Nothing to check yet. Write a few messages first.</div>';return;}
  if(!anyProviderReady()){toast("Add your API key in Settings");return;}
  continuityRunning=true;$("#continuityRun").disabled=true;
  list.innerHTML='<span class="typing-dots"><i></i><i></i><i></i><span>Reading the story…</span></span>';
  try{
    const text=await quickCompletion(continuityMessages(continuityInput()),undefined,900);
    const issues=parseContinuity(text);
    if(!issues.length){list.innerHTML=/^\s*NONE\b/i.test(text)||!text.trim()?'<div class="continuity-ok">'+icon("check")+'No contradictions found.</div>':'<div class="hint" style="margin:0">The check did not return a clear answer. Try again.</div>';return;}
    list.innerHTML="";
    for(const item of issues){
      const card=document.createElement("div");card.className="continuity-item";
      card.innerHTML='<p>'+esc(item.issue)+'</p><p class="fix"><b>Fix:</b> '+esc(item.fix)+'</p><button type="button" class="btn">'+icon("plus")+'Add fix to story memory</button>';
      const button=card.querySelector("button");
      button.onclick=()=>{if(addFactToMemory(item.fix)){button.disabled=true;button.innerHTML=icon("check")+"Added to story memory";}};
      list.appendChild(card);
    }
  }catch(e){list.innerHTML='<div class="hint" style="margin:0">Could not run the check: '+esc(e.message)+'</div>';}
  finally{continuityRunning=false;$("#continuityRun").disabled=false;}
}
$("#continuityMenu").onclick=()=>{if(isWorkflow()){toast("The continuity check works in agent and group chats.");return;}closeAll();openSheet("#continuitySheet");runContinuityCheck();};
$("#continuityRun").onclick=runContinuityCheck;

/* ---------- Chat options menu: download as text / Markdown, share, duplicate, clear ---------- */
function chatOwner(){return isWorkflow()?curWorkflow():isGroup()?curGroup():curAgent();}
function saveChatOption(patch){
  const owner=chatOwner(),list=isWorkflow()?workflows:isGroup()?groups:agents;
  const next=list.map(item=>item.id===owner.id?{...item,...patch}:item);
  try{
    if(isWorkflow())store.workflows=next;else if(isGroup())store.groups=next;else store.agents=next;
  }catch(e){toast("Could not save this chat setting.");return false;}
  if(isWorkflow())workflows=next;else if(isGroup())groups=next;else agents=next;
  return true;
}
function renderContextMenu(){
  const clock=chatOwner()?.realClock===true;
  $("#clockMenu").setAttribute("aria-pressed",String(clock));
  $("#clockMenuState").textContent=clock?"On":"Off";
  $("#presenceMenu").hidden=!isGroup();
  $("#presenceMenu").disabled=!!controller||!!sequence;
}
$("#clockMenu").onclick=()=>{
  const realClock=chatOwner()?.realClock!==true;
  if(saveChatOption({realClock}))toast("Real-time clock "+(realClock?"on":"off"));
};
let presenceTarget=null;
function openPresence(){
  if(!isGroup()||controller||sequence){toast("Finish the current reply before changing who’s here.");return;}
  const group=curGroup(),here=new Set(presentIds(group));
  presenceTarget=group.id;
  const list=$("#presenceList");list.replaceChildren();
  for(const agent of groupMembers(group)){
    const label=document.createElement("label"),check=document.createElement("input"),name=document.createElement("span");
    label.className="toggle-row";check.type="checkbox";check.checked=here.has(agent.id);check.dataset.agentId=agent.id;
    name.textContent=memberLabel(group,agent);label.append(check,name);list.append(label);
  }
  closeAll();openSheet("#presenceSheet");
}
$("#presenceMenu").onclick=openPresence;
$("#savePresence").onclick=()=>{
  if(!isGroup()||currentId!==presenceTarget||controller||sequence)return;
  const present=[...$("#presenceList").querySelectorAll("input:checked")].map(el=>el.dataset.agentId);
  if(!saveChatOption({present}))return;
  renderResponders();renderWhisper();refreshHeader();closeAll();toast(present.length+" character"+(present.length===1?"":"s")+" in the scene");
};
function currentChatExport(){
  const item=isWorkflow()?curWorkflow():isGroup()?curGroup():curAgent();
  const roleplay=isGroup()&&isRoleplayGroup(curGroup())?curGroup().roleplay:null;
  return {item,title:((item.emoji||"")+" "+(item.name||"Chat")).trim(),userName:roleplay?.user?.name||"",assistantName:isGroup()||isWorkflow()?"":item.name,intro:roleplay?.opening?"Opening scene:\n"+roleplay.opening:""};
}
function chatAsText(){const c=currentChatExport();return {name:chatFileName(c.item.name,"txt"),text:chatToText(c.title,messages,{userName:c.userName,assistantName:c.assistantName,intro:c.intro,chapters:chaptersFor(currentId)})};}
function textFileFor(){const {name,text}=chatAsText();try{return new File([text],name,{type:"text/plain"});}catch(e){return null;}}
$("#chatMenuBtn").onclick=()=>{
  const c=currentChatExport();$("#chatMenuTitle").textContent=c.title;
  $("#copyToGroupBtn").hidden=currentKind!=="agent";
  $("#copyToGroupBtn").disabled=!!controller||!!sequence||!!readingImages;
  const file=messages.length?textFileFor():null;
  $("#shareTxt").hidden=!(file&&navigator.canShare?.({files:[file]}));
  for(const id of ["#dlTxt","#shareTxt","#dlMd","#dlStory"])$(id).disabled=!messages.length;
  renderReplyMode();
  renderContextMenu();
  closeAll();openSheet("#chatMenu");
};
// Menu actions close the sheet first, so confirmations and toasts show over the chat.
$("#chatMenu").addEventListener("click",e=>{if(e.target.closest(".menu-item:not(:disabled)"))closeAll();},true);
$("#dlTxt").onclick=()=>{
  if(!messages.length){toast("This chat is empty.");return;}
  const {name,text}=chatAsText();downloadFile(name,text,"text/plain;charset=utf-8");toast("Saved "+name);
};
$("#shareTxt").onclick=async()=>{
  const file=textFileFor();if(!file)return;
  try{await navigator.share({files:[file],title:file.name});}catch(e){if(e.name!=="AbortError")toast("Sharing failed. Use Download as text instead.");}
};
$("#dlMd").onclick=()=>$("#exportChat").click();
$("#dlStory").onclick=()=>{
  if(!messages.length){toast("This chat is empty.");return;}
  const c=currentChatExport(),name=chatFileName(c.item.name+" story","txt");
  downloadFile(name,chatToText(c.title,messages,{userName:c.userName,assistantName:c.assistantName,intro:c.intro,chapters:chaptersFor(currentId),clean:true}),"text/plain;charset=utf-8");
  toast("Saved "+name);
};
$("#exportChat").onclick=()=>{
  if(!messages.length){toast("This chat is empty.");return;}
  const item=isWorkflow()?curWorkflow():isGroup()?curGroup():curAgent();
  const userName=isGroup()&&isRoleplayGroup(curGroup())?curGroup().roleplay.user.name:"";
  downloadFile(chatFileName(item.name,"md"),chatToMarkdown(((item.emoji||"")+" "+item.name).trim(),messages,userName),"text/markdown");
  toast("Chat exported");
};
function downloadFile(name,text,type){
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
// Optional message buttons, hidden with one class on <body> so existing rows update at once.
function applyMessageButtons(){
  document.body.classList.toggle("hide-speak",!store.showSpeak);
  document.body.classList.toggle("hide-pin",!store.showPin);
  document.body.classList.toggle("hide-star",!store.showStar);$("#showStar").checked=store.showStar;
  $("#showSpeak").checked=store.showSpeak;$("#autoSpeak").checked=store.autoSpeak;syncLockSettings();$("#matureDefault").checked=matureDefault();$("#recapOn").checked=recapOn();$("#deviceSelect").value=devicePref();$("#notifyReplies").checked=store.notifyReplies&&globalThis.Notification?.permission==="granted";$("#showPin").checked=store.showPin;
}
$("#notifyReplies").onchange=async e=>{
  if(!e.target.checked){store.notifyReplies=false;return;}
  if(!("Notification" in window)||!navigator.serviceWorker){e.target.checked=false;toast("This browser can't show notifications.");return;}
  let permission=Notification.permission;
  if(permission==="default")permission=await Notification.requestPermission();
  if(permission!=="granted"){e.target.checked=false;store.notifyReplies=false;toast("Notifications are blocked. Allow them in the browser's site settings for this app.");return;}
  store.notifyReplies=true;toast("🔔 You'll get a notification when a reply finishes in the background");
};
$("#autoSpeak").onchange=e=>{try{store.autoSpeak=e.target.checked;}catch(err){}if(!e.target.checked)globalThis.speechSynthesis?.cancel();else toast("New replies will be read aloud");};
$("#showSpeak").onchange=e=>{try{store.showSpeak=e.target.checked;}catch(err){}applyMessageButtons();if(!e.target.checked)globalThis.speechSynthesis?.cancel();};
$("#showPin").onchange=e=>{try{store.showPin=e.target.checked;}catch(err){}applyMessageButtons();};
$("#showStar").onchange=e=>{try{store.showStar=e.target.checked;}catch(err){}applyMessageButtons();};
applyMessageButtons();
$("#themeSelect").onchange=e=>{applyTheme(e.target.value);try{localStorage.setItem("ds_theme",e.target.value);}catch(err){}applyAppearance();renderAppearanceControls();};
// These two save as soon as they change, like the switches around them.
$("#ctxLimit").addEventListener("change",()=>{store.ctxLimit=Number($("#ctxLimit").value)||0;toast("Saved");});
$("#ctxSummary").addEventListener("change",()=>{store.ctxSummary=$("#ctxSummary").checked;toast("Saved");});
// App version: read from this page's own app.js?v= stamp, so it changes with every update.
function appVersion(){const s=[...document.scripts].map(x=>x.src).find(src=>/app\.js\?v=/.test(src));return s?appVersionLabel(new URL(s).searchParams.get("v")):"";}
$("#appVersion").textContent=appVersion()||"–";
$("#setBtn").onclick=()=>{renderProviderList();renderPersonaList();$("#syncSummary").textContent=syncPrefs.ready?"Set up · tap to upload or get chats":"Not set up";renderAppearanceControls();try{$("#themeSelect").value=localStorage.getItem("ds_theme")||"";}catch(e){}refreshStorageInfo();$("#keyStatus").textContent="";$("#ctxLimit").value=String(store.ctxLimit);$("#ctxSummary").checked=store.ctxSummary;$("#apiKey").value=store.k;$("#exaKey").value=store.exaKey;$("#baseUrl").value=store.base;$("#defModel").value=store.model;refreshConnPill();closeAll();openSheet("#settings");};
$("#saveSettings").onclick=()=>{
  store.k=$("#apiKey").value.trim();
  store.exaKey=$("#exaKey").value.trim();renderWebBtn();
  store.base=($("#baseUrl").value.trim()||"https://api.deepseek.com").replace(/\/+$/,"");
  store.model=$("#defModel").value.trim()||"deepseek-flash";
  store.ctxLimit=Number($("#ctxLimit").value)||0;store.ctxSummary=$("#ctxSummary").checked;
  refreshConnPill();renderChat();closeAll();toast("Saved");
};
$("#exportBackup").onclick=()=>{
  const records=Object.fromEntries(store.bigKeys().map(k=>[k,store.raw(k)]));
  records.ds_provider_list=JSON.stringify(store.providers.map(({key,...rest})=>rest));
  downloadFile("deepseek-agents-"+new Date().toISOString().slice(0,10)+".json",JSON.stringify(makeBackup(localStorage,records)),"application/json");
  try{localStorage.setItem("ds_last_backup",String(Date.now()));}catch(e){}
  refreshStorageInfo();toast("Backup exported");
};
$("#importBackup").onclick=()=>{if(controller){toast("Stop the current response first");return;}$("#backupFile").click();};
$("#backupFile").onchange=async e=>{
  const file=e.target.files[0];e.target.value="";if(!file)return;
  let backup;try{backup=JSON.parse(await file.text());}catch(error){toast("Could not read this file.");return;}
  if(!confirm("Replace all agents, groups, workflows, and chats with this backup? Your API key is kept."))return;
  try{
    if(!store.records){restoreBackup(localStorage,backup);}
    else{
      // Settings go to localStorage (with rollback); conversations replace IndexedDB in one transaction.
      const data=backup?.data&&typeof backup.data==="object"?backup.data:{};
      const big=Object.entries(data).filter(([k,v])=>store.isBigKey(k)&&typeof v==="string");
      const small={...backup,data:Object.fromEntries(Object.entries(data).filter(([k])=>!store.isBigKey(k)))};
      const previous=makeBackup(localStorage);
      restoreBackup(localStorage,small);
      try{await store.replaceBig(big);}
      catch(error){restoreBackup(localStorage,previous);throw new Error("Could not store the backup's conversations. Nothing was changed.");}
    }
  }catch(error){toast(error.message);return;}
  // Providers come back without keys; keep keys already saved on this device for the same provider.
  try{
    const listed=JSON.parse(localStorage.getItem("ds_provider_list")||"null");
    if(Array.isArray(listed)){const current=store.providers;store.providers=listed.map(p=>({...p,key:current.find(c=>c.id===p.id)?.key||""}));}
    localStorage.removeItem("ds_provider_list");
  }catch(e){}
  location.reload();
};
$("#moodBtn").onclick=openMoodSheet;
$("#menuBtn").onclick=()=>{$("#drawerSort").value=store.sort;renderAgents();closeAll();openSheet("#drawer");};
$("#clearBtn").onclick=()=>{if(controller){toast("Stop the current response before clearing");return;}
  if(!messages.length)return;
  // No confirm dialog: the cleared chat can be restored from the toast until you leave this chat.
  const id=currentId,kind=currentKind,saved=["ds_conv_","ds_run_","ds_sum_"].map(p=>[p+id,store.raw(p+id)]);
  store.clearConv(id);
  if(isWorkflow()){store.clearRun(id);currentRun=null;}
  loadConv();
  toast("Chat cleared",{label:"Undo",run(){
    if(currentId!==id||currentKind!==kind||controller)return;
    try{for(const [k,v] of saved)if(v!==null)store.setRaw(k,v);}catch(e){toast("Could not restore: browser storage is full.");return;}
    loadConv();toast("Chat restored");
  }});
};

/* ---------- Composer ---------- */
const input=$("#input");
let pendingImages=[],readingImages=false;
function renderAttachments(){
  const tray=$("#attachments");tray.innerHTML="";
  pendingImages.forEach((image,index)=>{
    const item=document.createElement("div");item.className="attachment"+(image.url?"":" file");
    if(image.url){const img=document.createElement("img");img.src=image.url;img.alt=image.name;item.append(img);}
    else{item.innerHTML=icon("note")+'<span class="file-meta"><b></b><small></small></span>';item.querySelector("b").textContent=image.name;item.querySelector("small").textContent=fileSizeLabel(image.size)+(image.truncated?" · cut off":"");}
    const remove=document.createElement("button");remove.type="button";remove.innerHTML=icon("x");remove.setAttribute("aria-label","Remove "+image.name);
    remove.onclick=()=>{pendingImages.splice(index,1);renderAttachments();};item.append(remove);tray.append(item);
  });
  if(readingImages){const wait=document.createElement("div");wait.className="attachment file reading";wait.textContent="Reading…";tray.append(wait);}
  $("#attachBtn").disabled=readingImages||!!controller;
  $("#draftBtn").disabled=readingImages||!!controller;$("#draftBtn").hidden=isWorkflow();
  $("#ideasBtn").disabled=readingImages||!!controller;$("#ideasBtn").hidden=isWorkflow();
  $("#whisperBtn").hidden=!isGroup();$("#whisperBtn").disabled=readingImages||!!controller;renderWebBtn();renderDirectorBar();
  $("#attachBtn").title="Attach photos, PDFs, Word or text files";
}
async function prepareImage(file){
  if(!/^image\/(jpeg|png|webp|gif)$/.test(file.type))throw new Error("Choose a JPEG, PNG, WebP, or GIF image.");
  if(file.size>20*1024*1024)throw new Error("Choose images smaller than 20 MB each.");
  const url=URL.createObjectURL(file),img=new Image();
  try{
    img.src=url;await img.decode();
    const scale=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));
    const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
    const ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
    let data=canvas.toDataURL("image/jpeg",0.85);
    if(data.length>700000)data=canvas.toDataURL("image/jpeg",0.55);
    if(data.length>1000000)throw new Error("Image is too detailed to store. Crop it or choose a smaller image.");
    return {name:file.name||"Pasted image",url:data};
  }finally{URL.revokeObjectURL(url);}
}
// PDFs are read with Mozilla's pdf.js, loaded from jsDelivr only the first time a PDF is attached.
const PDFJS_BASE="https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/";
let pdfjsLib=null;
async function pdfToText(file){
  if(!pdfjsLib){
    try{pdfjsLib=await import(PDFJS_BASE+"pdf.min.mjs");}catch(e){throw new Error("Reading PDFs needs an internet connection the first time.");}
    pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS_BASE+"pdf.worker.min.mjs";
  }
  let doc;try{doc=await pdfjsLib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;}
  catch(e){throw new Error(/password/i.test(e?.name||e?.message||"")?(file.name+" is password-protected."):(file.name+" could not be opened as a PDF."));}
  const pages=[];let length=0;
  for(let i=1;i<=doc.numPages&&length<=FILE_TEXT_LIMIT;i++){
    const content=await(await doc.getPage(i)).getTextContent();
    const text=content.items.map(it=>(it.str||"")+(it.hasEOL?"\n":"")).join("").trim();
    pages.push("[Page "+i+"]\n"+text);length+=text.length;
  }
  const empty=pages.every(p=>!p.replace(/^\[Page \d+\]\n?/,"").trim());
  doc.destroy?.();
  return empty?"":pages.join("\n\n")+(pages.length<doc.numPages?"\n\n[Pages "+(pages.length+1)+"–"+doc.numPages+" were not read: too long.]":"");
}
async function readDocument(file){
  const name=file.name||"File",kind=fileKind(name,file.type);
  if(file.size>30*1024*1024)throw new Error(name+" is over 30 MB.");
  let text;
  if(kind==="pdf")text=await pdfToText(file);
  else if(kind==="docx")text=await docxToText(new Uint8Array(await file.arrayBuffer()));
  else{
    const bytes=new Uint8Array(await file.arrayBuffer());
    if(looksBinary(bytes))throw new Error(name+": this kind of file can't be read. Use a PDF, Word (.docx) or text file.");
    text=decodeText(bytes);
  }
  if(!String(text||"").trim())throw new Error(kind==="pdf"?name+" has no selectable text (it may be a scan). Send the pages as photos instead.":name+" is empty.");
  const clip=clipFileText(text);
  if(clip.truncated)toast(name+" is very long: only the first part was attached.");
  return {name,size:file.size,text:clip.text,...(clip.truncated?{truncated:true}:{})};
}
async function addImages(files){
  if(readingImages||controller)return;
  const conversation=currentId;readingImages=true;renderAttachments();
  try{
    for(const file of files){
      const image=fileKind(file.name,file.type)==="image";
      if(image&&pendingImages.filter(x=>x.url).length>=4){toast("Up to 4 images per message");continue;}
      if(!image&&pendingImages.filter(x=>!x.url).length>=5){toast("Up to 5 files per message");continue;}
      const item=image?await prepareImage(file):await readDocument(file);
      if(currentId!==conversation)break;
      pendingImages.push(item);renderAttachments();
    }
  }catch(error){toast(error.message||"Could not read this file");}
  finally{readingImages=false;$("#imageFiles").value="";renderAttachments();}
}
$("#attachBtn").onclick=()=>$("#imageFiles").click();
/* ---------- Write my reply: draft the user's next message in their own voice ---------- */
async function draftMyReply(){
  if(controller||readingImages||isWorkflow())return;
  if(!anyProviderReady()){toast("Add your API key in Settings");$("#setBtn").click();return;}
  const usable=messages.filter(isContextMessage);
  if(!usable.length){toast("Start the conversation first, then I can draft your replies.");return;}
  const persona=activePersonaFor();
  const name=persona?.name||"the user",other=isGroup()?"":curAgent().name;
  const transcript=usable.slice(-40).map(m=>"["+(m.role==="user"?name:(m.characterName||m.agentName||other||"Assistant"))+"]: "+messageText(m.content)).join("\n\n");
  const idea=input.value.trim();
  const system="You write the next message for "+name+" in an ongoing conversation."+(persona?.description?" About "+name+": "+persona.description:"")+
    " Match how "+name+" has been writing (tone, length, *asterisk actions* if they use them). Write only "+name+"'s own words and actions; never speak or act for anyone else. Usually one to three sentences. Output only the message, with no name label or quotes around it.";
  toast("Drafting your reply…");
  try{
    const draft=await withBusy(signal=>quickCompletion([{role:"system",content:system},
      {role:"user",content:"Conversation so far:\n\n"+transcript+"\n\nWrite "+name+"'s next message."+(idea?" Build it from this idea: "+idea:"")}],signal,400));
    const clean=draft.trim().replace(/^\[[^\]]{1,40}\]:\s*/,"").replace(/^"([\s\S]*)"$/,"$1");
    if(!clean){toast("No draft came back. Try again.");return;}
    input.value=clean;input.dispatchEvent(new Event("input"));input.focus();
    toast("Draft ready. Edit it or send it.");
  }catch(error){if(error.name!=="AbortError")toast("Could not draft a reply: "+(error.message||"try again"));}
}
$("#draftBtn").onclick=draftMyReply;
/* ---------- App lock (PIN) ---------- */
const lockState={failures:0,until:0,entry:"",hiddenAt:0,unlocked:false,setup:null};
function currentLock(){try{return normalizeLock(JSON.parse(localStorage.getItem("ds_lock")));}catch(e){return null;}}
async function pinHash(pin,salt){
  const data=new TextEncoder().encode(salt+":"+pin),digest=await crypto.subtle.digest("SHA-256",data);
  return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,"0")).join("");
}
function renderLockDots(){
  const lock=currentLock(),n=lockState.setup?Math.max(4,lockState.entry.length):lock?.length||4;
  $("#lockDots").innerHTML=Array.from({length:n},(_,i)=>'<i class="'+(i<lockState.entry.length?"on":"")+'"></i>').join("");
}
function showLock(mode){
  // mode: "unlock" | "new" | "confirm"
  lockState.entry="";lockState.mode=mode;
  $("#lockTitle").textContent=mode==="new"?"Choose a PIN (4–8 digits)":mode==="confirm"?"Enter the PIN again":"Enter your PIN";
  $("#lockMsg").textContent=mode==="new"?"You'll need it to open the app.":"";
  $("#lockForgot").hidden=mode!=="unlock";$("#lockCancel").hidden=mode==="unlock";$("#lockOk").hidden=mode==="unlock";
  $("#lockScreen").hidden=false;document.body.classList.add("locked");renderLockDots();
}
function hideLock(){$("#lockScreen").hidden=true;document.body.classList.remove("locked");lockState.entry="";lockState.setup=null;}
async function lockKey(key){
  const now=Date.now();
  if(lockState.mode==="unlock"&&now<lockState.until){$("#lockMsg").textContent="Too many tries. Wait "+Math.ceil((lockState.until-now)/1000)+" s.";return;}
  if(key==="del"){lockState.entry=lockState.entry.slice(0,-1);renderLockDots();return;}
  if(key==="ok"){await lockSubmit();return;}
  if(lockState.entry.length>=8)return;
  lockState.entry+=key;renderLockDots();try{navigator.vibrate?.(5);}catch(e){}
  const lock=currentLock();
  if(lockState.mode==="unlock"&&lock&&lockState.entry.length===lock.length)await lockSubmit();
}
async function lockSubmit(){
  const lock=currentLock(),pin=lockState.entry;
  if(lockState.mode==="unlock"){
    if(lock&&await pinHash(pin,lock.salt)===lock.hash){lockState.failures=0;lockState.unlocked=true;hideLock();return;}
    lockState.failures++;lockState.until=Date.now()+lockCooldown(lockState.failures);lockState.entry="";
    $("#lockMsg").textContent=lockCooldown(lockState.failures)?"Too many tries. Wait "+Math.round(lockCooldown(lockState.failures)/1000)+" s.":"Wrong PIN.";
    $("#lockDots").classList.remove("shake");void $("#lockDots").offsetWidth;$("#lockDots").classList.add("shake");renderLockDots();return;
  }
  if(!validPin(pin)){$("#lockMsg").textContent="Use 4 to 8 digits.";return;}
  if(lockState.mode==="new"){lockState.setup=pin;showLock("confirm");lockState.setup=pin;return;}
  if(pin!==lockState.setup){$("#lockMsg").textContent="The PINs don't match. Start again.";lockState.setup=null;setTimeout(()=>showLock("new"),900);return;}
  const salt=crypto.getRandomValues(new Uint32Array(4)).join("-");
  try{localStorage.setItem("ds_lock",JSON.stringify({salt,hash:await pinHash(pin,salt),after:Number($("#lockAfter").value)||1,length:pin.length}));}catch(e){toast("Could not save the PIN.");return;}
  lockState.unlocked=true;hideLock();syncLockSettings();toast("🔒 App lock is on");
}
$("#lockPad").addEventListener("click",e=>{const k=e.target.closest("button[data-k]");if(k)lockKey(k.dataset.k);});
// Escape closes an open panel on a laptop or desktop (the PIN screen keeps its own keys).
document.addEventListener("keydown",e=>{
  if(e.key!=="Escape"||e.defaultPrevented||!$("#lockScreen").hidden)return;
  if(document.querySelector(".sheet.on")){e.preventDefault();closeAll();}
});
document.addEventListener("keydown",e=>{if($("#lockScreen").hidden)return;if(/^\d$/.test(e.key))lockKey(e.key);else if(e.key==="Backspace")lockKey("del");else if(e.key==="Enter")lockKey("ok");});
$("#lockCancel").onclick=()=>{hideLock();syncLockSettings();};
$("#lockForgot").onclick=()=>{
  if(!confirm("Remove the app lock? For safety this takes 30 seconds; your chats are not touched."))return;
  let left=30;$("#lockForgot").disabled=true;
  const t=setInterval(()=>{left--;$("#lockMsg").textContent="Removing the lock in "+left+" s…";
    if(left<=0){clearInterval(t);localStorage.removeItem("ds_lock");$("#lockForgot").disabled=false;lockState.unlocked=true;hideLock();syncLockSettings();toast("App lock removed");}},1000);
};
function syncLockSettings(){const lock=currentLock();$("#lockOn").checked=!!lock;$("#lockAfterRow").hidden=!lock;if(lock)$("#lockAfter").value=String(lock.after);}
$("#lockOn").onchange=e=>{
  if(e.target.checked){closeAll();showLock("new");}
  else{localStorage.removeItem("ds_lock");syncLockSettings();toast("App lock off");}
};
$("#lockAfter").onchange=e=>{const lock=currentLock();if(!lock)return;try{localStorage.setItem("ds_lock",JSON.stringify({...lock,after:Number(e.target.value)}));}catch(err){}};
document.addEventListener("visibilitychange",()=>{
  const lock=currentLock();if(!lock)return;
  if(document.hidden){lockState.hiddenAt=Date.now();if(lock.after===0)showLock("unlock");}
  else if(lockDue(lock,lockState.hiddenAt,Date.now()))showLock("unlock");
});
if(currentLock())showLock("unlock");

/* ---------- 💡 Ideas: three suggested replies above the message box ---------- */
async function suggestIdeas(){
  if(controller||readingImages||isWorkflow())return;
  if(!anyProviderReady()){toast("Add your API key in Settings");$("#setBtn").click();return;}
  const usable=messages.filter(isContextMessage);
  if(!usable.length){toast("Start the conversation first, then ask for ideas.");return;}
  const persona=activePersonaFor();
  const name=persona?.name||"the user",other=isGroup()?"":curAgent().name;
  const transcript=usable.slice(-30).map(m=>"["+(m.role==="user"?name:(m.characterName||m.agentName||other||"Assistant"))+"]: "+messageText(historyText(m)||m.content)).join("\n\n");
  const row=$("#ideaRow");row.hidden=false;document.body.classList.add("ideas-open");row.innerHTML='<span class="typing-dots"><i></i><i></i><i></i><span>Thinking of ideas…</span></span>';
  try{
    const text=await withBusy(signal=>quickCompletion([{role:"system",content:ideaInstruction(name,persona?.description)},
      {role:"user",content:"Conversation so far:\n\n"+transcript+"\n\nThree options for "+name+"'s next message:"}],signal,500));
    const ideas=parseIdeas(text);
    if(!ideas.length){hideIdeas();toast("No ideas came back. Try again.");return;}
    row.innerHTML="";
    for(const idea of ideas){
      const b=document.createElement("button");b.type="button";b.className="idea";b.innerHTML=md(idea);
      b.onclick=()=>{input.value=idea;input.dispatchEvent(new Event("input"));hideIdeas();input.focus();};
      row.appendChild(b);
    }
    const close=document.createElement("button");close.type="button";close.className="idea-x";close.innerHTML=icon("x");close.setAttribute("aria-label","Hide ideas");close.onclick=hideIdeas;
    row.appendChild(close);
  }catch(error){hideIdeas();if(error.name!=="AbortError")toast("Could not get ideas: "+(error.message||"try again"));}
}
function hideIdeas(){$("#ideaRow").hidden=true;document.body.classList.remove("ideas-open");}
$("#ideasBtn").onclick=suggestIdeas;


$("#imageFiles").onchange=e=>addImages(Array.from(e.target.files));
input.addEventListener("paste",e=>{
  const files=Array.from(e.clipboardData?.files||[]);
  if(files.length){e.preventDefault();addImages(files);}
});
function commitComposer(extra={}){
  if(readingImages){toast("Wait for the attachments to finish loading");return false;}
  const text=input.value.trim();
  if(!text&&!pendingImages.length)return false;
  const pics=pendingImages.filter(x=>x.url),docs=pendingImages.filter(x=>!x.url);
  const message={role:"user",content:text,at:Date.now(),...(pics.length?{images:pics}:{}),...(docs.length?{files:docs}:{}),...(isGroup()?{seenBy:presentIds(curGroup())}:{}),...extra};
  const base=messages.length===1&&messages[0].blankStart&&!messages[0].content?[]:messages;
  try{store.saveConv(currentId,[...base,message]);}
  catch(error){toast("Browser storage is full. Remove an attachment or clear an old chat first.");return false;}
  if(base!==messages)messages=[];
  messages.push(message);pendingImages=[];input.value="";clearDraft();autoGrow();renderAttachments();renderChat();
  if(typeof showRecap==="function")showRecap("");
  return true;
}
// Unsent text is kept per chat, so switching chats never carries a draft into the wrong conversation.
function draftKey(){return "ds_draft_"+currentKind+":"+currentId;}
function clearDraft(){try{localStorage.removeItem(draftKey());}catch(e){}}
function autoGrow(){
  const before=input.offsetHeight;
  input.style.height="auto";const cap=window.innerHeight*0.38;input.style.height=Math.min(input.scrollHeight,cap)+"px";input.style.overflowY=input.scrollHeight>cap?"auto":"hidden";
  if(input.offsetHeight!==before&&typeof chatFollowing!=="undefined"&&chatFollowing){const chat=document.getElementById("chat");if(chat)chat.scrollTop=chat.scrollHeight;}
}
input.addEventListener("input",()=>{autoGrow();try{if(input.value)localStorage.setItem(draftKey(),input.value);else clearDraft();}catch(e){/* Draft is still in the box. */}});
input.addEventListener("keydown",e=>{
  // Touch-first devices keep Enter for new lines; a hardware keyboard with a fine pointer sends.
  if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&!matchMedia("(pointer:coarse)").matches){
    e.preventDefault();send();
  }
});
$("#sendBtn").onclick=()=>{ if(controller){if(!(input.value.trim()&&!isWorkflow()&&queueMessage()))controller.abort();} else {send();} };
input.addEventListener("input",()=>{if(controller)updateSendButton();});

function setSending(on){
  updateSendButton();
  if(!on)refreshHeader();
  renderWorkflowUi();
  renderAttachments();
  if(!on)setTimeout(flushQueuedMessage,250);
}
// While a reply streams: Stop with an empty box, or ⏳ to queue what you typed for right after it.
function updateSendButton(){
  const b=$("#sendBtn"),busy=!!controller,queue=busy&&!!input.value.trim()&&!isWorkflow();
  b.classList.toggle("stop",busy&&!queue);b.classList.toggle("queue",queue);
  b.innerHTML=icon(queue?"clock":busy?"stop":"send");
  b.setAttribute("aria-label",queue?"Send after this reply":busy?"Stop generating":"Send message");
}
/* ---------- Type while it's replying: one queued message, sent when the reply finishes ---------- */
let queuedMessage=null;
function renderQueue(){
  const bar=$("#queueBar");
  if(!queuedMessage||queuedMessage.conv!==currentId){bar.hidden=true;bar.innerHTML="";return;}
  bar.hidden=false;
  bar.innerHTML='<span class="whisper-pill">⏳ Sends after this reply: '+esc(queuedMessage.text.slice(0,60))+(queuedMessage.text.length>60?"…":"")+'</span><button type="button" class="dir-x" aria-label="Cancel queued message">'+icon("x")+'</button>';
  bar.querySelector("button").onclick=()=>{const q=queuedMessage;queuedMessage=null;renderQueue();if(q&&!input.value.trim()){input.value=q.text;autoGrow();}};
}
function queueMessage(){
  const text=input.value.trim();if(!text)return false;
  if(queuedMessage&&queuedMessage.conv===currentId)queuedMessage.text+="\n\n"+text;
  else queuedMessage={text,conv:currentId};
  input.value="";clearDraft();autoGrow();updateSendButton();renderQueue();
  return true;
}
function flushQueuedMessage(){
  if(!queuedMessage||controller||sequence||readingImages)return;
  if(queuedMessage.conv!==currentId){return;}
  const q=queuedMessage;queuedMessage=null;renderQueue();
  const draft=input.value;input.value=q.text;send();
  if(input.value===q.text)input.value=draft; // not sent (e.g. no key): put things back
}

/* ---------- Build OpenAI-compatible message list for a given responder ---------- */
function withRetrievedHistory(apiMessages,agent){
  if(isWorkflow())return apiMessages;
  const limit=currentHistoryLimit();
  if(!limit)return apiMessages;
  const responder=agent||(!isGroup()?curAgent():null);
  if(!responder)return apiMessages;
  const visible=messages.filter(isContextMessage).filter(m=>!isGroup()||visibleTo(m,responder.id));
  const latestUsers=visible.filter(m=>m.role==="user").slice(-2);
  const query=(latestUsers.length?latestUsers:visible.slice(-3)).map(m=>messageText(m.content)).join("\n");
  const found=retrieveOldMessages(messages,query,limit,isGroup()?responder.id:undefined);
  const userName=activePersonaFor(responder)?.name||"User";
  const block=retrievedHistoryBlock(found,userName,responder.name);
  return block?[...apiMessages,{role:"system",content:block}]:apiMessages;
}
function runtimeContext(agent,meta,list){
  const owner=chatOwner(),blocks=[];
  if(owner?.realClock){
    const zone=Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC";
    blocks.push(realClockInstruction(Date.now(),zone));
  }
  if(!meta.workflowRoleId){
    if(isGroup())blocks.push(presenceInstruction(curGroup(),agents));
    if(thoughtsWanted(agent,meta))blocks.push(privateThoughtsBlock(list,isGroup()?agent.id:undefined));
    const mood=meta.moodTracked?moodOptions(agent):null;
    if(mood)blocks.push(moodInstruction(mood.current,mood.mature));
    const readable=list.filter(m=>!m.whisperTo||m.whisperTo===meta.whisperTo);
    blocks.push(repetitionInstruction(readable,isGroup()?agent.id:undefined));
  }
  return blocks.filter(Boolean).join("\n\n");
}
function buildApiMessages(agent,options={}){
  const sys=[];
  if(isGroup()){
    return buildGroupApiMessages(curGroup(),agent,messages,{...options,mood:null,memory:typeof memoryFor==="function"?memoryFor(agent):""});
  }
  const memory=typeof memoryFor==="function"?memoryFor(agent):"";
  const persona=typeof activePersonaFor==="function"?activePersonaFor(agent):null;
  const instructions=agentInstructions(agent,persona)+(memory?"\n\n"+memory:"");
  const grounded=groundSystem(instructions,messages);
  if(grounded) sys.push({role:"system",content:grounded});
  const hist=messages.filter(m=>(m.role==="user"||m.role==="assistant")&&isContextMessage(m)).map(m=>({role:m.role,content:speakerContent(m.role==="user"?"user":"char",m.role==="user"?(typeof fileText==="function"?fileText(m.content,m.files):m.content):historyText(m),m.role==="user"?m.images:undefined)}));
  return [...sys,...hist];
}

/* ---------- Stream one response ---------- */
async function streamCompletion(agent,apiMessages,meta={}){
  const provider=typeof providerFor==="function"?providerFor(agent):{name:"DeepSeek",base:store.base,key:store.k,model:store.model};
  if(!provider.key&&!isLocalBase(provider.base)){toast("Add an API key for "+provider.name+" in Settings");$("#setBtn").click();return false;}
  if(!meta.workflowRoleId&&typeof isGroup==="function"&&isGroup()&&!presentIds(curGroup()).includes(agent.id)){toast(agent.name+" is away from this scene.");return false;}
  if(!modelSeesImages(agent.model||provider.model||store.model)&&apiMessages.some(m=>Array.isArray(m.content)&&m.content.some(p=>p.type==="image_url"))){toast("This chat contains images. Set this agent's model to deepseek-flash for vision.");return false;}
  const convId=currentId,conversationMessages=messages;
  const search=webSearchWanted(agent,meta);
  const bot={role:"assistant",content:"",reasoning:"",streaming:true,at:Date.now(),...meta};
  const group=!meta.workflowRoleId&&typeof isGroup==="function"&&isGroup()?curGroup():null;
  if(group)bot.seenBy=presentIds(group);
  const memory=typeof memoryOwner==="function"?memoryOwner():null;
  let auditPlan=null;
  if(!meta.workflowRoleId&&memory&&memory.autoMemory!==false){
    // A reply that has private context can only contribute memory for its own character.
    if(meta.whisperTo||conversationMessages.some(m=>visibleTo(m,agent.id)&&(m.whisperTo||m.memoryForAgent===agent.id||group&&Array.isArray(m.seenBy)&&group.members.some(id=>!m.seenBy.includes(id)))))bot.memoryForAgent=meta.whisperTo||agent.id;
    if(autoMemoryDue(conversationMessages))bot.memoryTracked=true;
    if(memoryAuditDue(conversationMessages,bot.memoryForAgent||null)){
      bot.memoryAuditTracked=true;
      auditPlan=memoryAuditPlan(conversationMessages,group?agent.id:undefined,bot.memoryForAgent,memory.memory||[]);
    }
  }
  delete bot.noSearch;delete bot.forceSearch;delete bot.opener;delete bot.continueTurn;delete bot.redirect;delete bot.autoRetry;delete bot.rewrite;delete bot.bannedRetry;if(search)bot.searching=true;if(meta.proactive)bot.proactive=true;
  if(typeof thoughtsWanted==="function"&&thoughtsWanted(agent,meta))bot.thoughtsTracked=true;
  let bondBefore;
  if(typeof clockWanted==="function"&&clockWanted(meta))bot.sceneTracked=true;
  if(typeof bondWanted==="function"&&bondWanted(agent,meta)){bot.bondTracked=true;bondBefore=lastBond(conversationMessages,isGroup()?agent.id:null);}
  messages.push(bot);
  renderChat();

  // Each provider gets its own dialect: DeepSeek thinking, OpenRouter reasoning, OpenAI max_completion_tokens…
  const request=buildChatRequest(provider,agent,apiMessages,store.model),payload=request.body;

  controller=new AbortController();
  const signal=controller.signal;
  setSending(true);renderResponders();renderChat();acquireWakeLock();
  let aborted=false,usedNext=false,sentDirectionNext="",sentBeat=-1;
  const waitTicker=typeof setInterval==="function"?setInterval(()=>{if(bot.streaming&&!bot.content&&!bot.reasoning)scheduleStreamPaint(bot);else clearInterval(waitTicker);},1000):null;
  try{
    if(search){
      try{
        const found=await runWebSearch(apiMessages,signal);
        if(found){
          bot.searchQuery=found.query;bot.sources=found.results.map(({title,url})=>({title,url}));
          if(found.results.length)payload.messages=withSearchResults(apiMessages,searchResultsBlock(found.query,found.results));
        }
      }catch(e){if(signal.aborted)throw e;toast("🌐 "+(e instanceof TypeError?"Could not reach Exa.":e.message)+" Replying without search.");}
      bot.searching=false;scheduleStreamPaint(bot);
    }
    if(bot.thoughtsTracked)payload.messages=[...payload.messages,{role:"system",content:THOUGHTS_INSTRUCTION}];
    if(meta.opener)payload.messages=[...payload.messages,{role:"user",content:OPENER_NUDGE}];
    if(meta.continueTurn)payload.messages=[...payload.messages,{role:"system",content:"The user pressed Continue and did not write a new message. Take a fresh turn that naturally follows the conversation. Build on the last exchange without repeating it or writing dialogue or actions for the user. If the chat has just opened, start naturally from the character or scene setup."}];
    if(meta.proactive){const rp=isGroup()&&isRoleplayGroup(curGroup())?curGroup().roleplay:null;payload.messages=[...payload.messages,{role:"system",content:proactiveInstruction(meta.proactive.hours,rp?.user?.name)}];}
    if(meta.whisperTo)payload.messages=[...payload.messages,{role:"system",content:meta.continueTurn?"PRIVATE: continue quietly with the user alone.":"PRIVATE: the user just whispered to you alone; the others did not hear it. Answer quietly, just to them."}];
    if(bot.sceneTracked)payload.messages=[...payload.messages,{role:"system",content:clockInstruction(latestScene(conversationMessages.slice(0,-1)))}];
    if(bot.bondTracked){const rp=isGroup()&&isRoleplayGroup(curGroup())?curGroup().roleplay:null;payload.messages=[...payload.messages,{role:"system",content:bondInstruction(bondBefore,rp?.user?.name)}];}
    const chapterLine=!meta.workflowRoleId&&typeof chaptersFor==="function"?chapterNote(chaptersFor(convId)):"";
    if(chapterLine)payload.messages=[...payload.messages,{role:"system",content:chapterLine}];
    if(bot.memoryTracked)payload.messages=[...payload.messages,{role:"system",content:LEARN_MEMORY_INSTRUCTION}];
    if(auditPlan){const auditInstruction=memoryAuditInstruction(auditPlan);if(auditInstruction)payload.messages=[...payload.messages,{role:"system",content:auditInstruction}];}
    if(typeof runtimeContext==="function"){
      const context=runtimeContext(agent,meta,conversationMessages.slice(0,-1));
      if(context)payload.messages=[...payload.messages,{role:"system",content:context}];
    }
    // Apply the scene direction last, with the author and replying character explicitly identified.
    const lengthLine=meta.workflowRoleId||typeof replyLengthLine!=="function"?"":replyLengthLine(agent);
    if(lengthLine)payload.messages=[...payload.messages,{role:"system",content:lengthLine}];
    const bannedLine=meta.workflowRoleId||typeof bannedInstruction!=="function"?"":bannedInstruction(typeof bannedListFor==="function"?bannedListFor():[],meta.bannedRetry);
    if(bannedLine)payload.messages=[...payload.messages,{role:"system",content:bannedLine}];
    if(agent.style==="texting"&&!meta.workflowRoleId&&typeof TEXTING_STYLE==="string"){bot.texting=true;payload.messages=[...payload.messages,{role:"system",content:TEXTING_STYLE}];}
    const pairNames=typeof pairNamesFor==="function"?pairNamesFor(agent,meta):null;
    if(pairNames){
      bot.feelingsTracked=true;
      const speaker=meta.characterName||agent.name,previous={};
      for(const [target,v] of Object.entries(pairFeelings(conversationMessages.slice(0,-1))[speaker]||{}))previous[target]=v.level;
      payload.messages=[...payload.messages,{role:"system",content:pairInstruction(pairNames,previous)}];
    }
    if(meta.rewrite&&typeof rewriteInstruction==="function"){bot.rewritten=meta.rewrite.label||meta.rewrite.how;payload.messages=[...payload.messages,{role:"system",content:rewriteInstruction(meta.rewrite)}];}
    // A regenerated reply keeps the instruction it was first written with; a newer one stays waiting for the next reply.
    const savedDirection=meta.workflowRoleId?null:directionFor(convId);
    const direction=savedDirection&&meta.redirect?{...savedDirection,next:meta.redirect}:savedDirection;
    if(direction&&(typeof hasDirection==="function"?hasDirection(direction,agent.id):direction.note||direction.next)){
      const userName=typeof isGroup==="function"&&isGroup()?curGroup()?.roleplay?.user?.name:undefined;
      payload.messages=withDirection(payload.messages,direction,{includeNext:!meta.noSearch,actorName:meta.characterName||agent.name,userName,actorId:agent.id});
      if(!meta.noSearch&&direction.plan&&direction.beat<direction.plan.length){bot.planTracked=true;sentBeat=direction.beat;}
      if(!meta.noSearch&&direction.next){
        bot.directed=direction.next;bot.directedTracked=true;
        const last=payload.messages.at(-1);
        payload.messages=[...payload.messages.slice(0,-1),{...last,content:last.content+"\n\n"+DIRECTED_INSTRUCTION}];
      }
      usedNext=!meta.redirect&&!meta.noSearch&&!!direction.next;
      sentDirectionNext=usedNext?direction.next:"";
    }
    // Enough to rebuild this reply if it finishes after the page was closed (workflows simply resume instead).
    const jobMeta=meta.workflowRoleId?{workflow:true}:{convId,at:bot.at,fields:Object.fromEntries(
      ["agentId","agentName","agentEmoji","characterName","moodTracked","moodMature","thoughtsTracked","bondTracked","sceneTracked","memoryTracked","memoryAuditTracked","memoryForAgent","whisperTo","seenBy","sources","searchQuery","directed","directedTracked","texting","rewritten","feelingsTracked","planTracked"].filter(k=>bot[k]!==undefined).map(k=>[k,bot[k]]))};
    if(auditPlan)jobMeta.memoryAuditPlan=auditPlan;
    if(usedNext)jobMeta.directorNext=sentDirectionNext;
    if(bot.planTracked)jobMeta.planBeat=sentBeat;
    if(!meta.workflowRoleId&&store.notifyReplies&&globalThis.Notification?.permission==="granted")jobMeta.notify=(bot.characterName||bot.agentName||agent.name||"Your agent")+" replied";
    if(jobMeta.notify&&currentLock())jobMeta.notifyPrivate=true;
    const res=await fetchWithRetry(()=>backgroundFetch(request.url,{
      method:"POST",
      headers:request.headers,
      body:JSON.stringify(payload),
      signal,
    },jobMeta),signal);
    if(!res.ok){
      let detail="";try{const j=await res.json();detail=j.error?.message||JSON.stringify(j);}catch(e){detail=await res.text().catch(()=>"");}
      throw new Error(friendlyApiError(res.status,detail));
    }
    const reader=res.body.getReader();
    const dec=new TextDecoder();
    let buf="",parsedEvents=0;
    const handleLine=raw=>{
      const line=raw.trim();
      // ": keep-alive" means the provider accepted the request but has not started writing (busy servers).
      if(line.startsWith(":")){if(!bot.content){bot.keepAlives=(bot.keepAlives||0)+1;bot.waitingOn=provider.name;scheduleStreamPaint(bot);}return;}
      if(!line.startsWith("data:"))return;
      const data=line.slice(5).trim();
      if(data==="[DONE]")return;
      let j;try{j=JSON.parse(data);}catch(e){return;/* ignore keep-alive/partial */}
      if(j.error)throw new Error(j.error.message||"The provider reported an error mid-reply.");
      const choice=j.choices?.[0],d=choice?.delta||{},finish=choice?.finish_reason;
      if(finish&&finish!=="stop"&&finish!=="tool_calls"){
        if(finish!=="length")bot.finish=finish;
        if(finish!=="content_filter")bot.truncated=true;
      }
      if(j.usage)bot.usage={prompt:j.usage.prompt_tokens||0,completion:j.usage.completion_tokens||0};
      const thought=d.reasoning_content||d.reasoning;if(typeof thought==="string")bot.reasoning+=thought;
      if(d.content) bot.content+=d.content;
      scheduleStreamPaint(bot);
    };
    while(true){
      const {value,done}=await reader.read();
      if(done)break;
      buf+=dec.decode(value,{stream:true});
      let idx;
      while((idx=buf.indexOf("\n"))>=0){
        const line=buf.slice(0,idx);buf=buf.slice(idx+1);
        handleLine(line);
        // Cached/buffered SSE data can otherwise monopolize the microtask queue.
        if(++parsedEvents%100===0){
          await new Promise(resolve=>setTimeout(resolve,0));
          if(signal.aborted){const stopped=new Error("Stopped");stopped.name="AbortError";throw stopped;}
        }
      }
    }
    handleLine(buf+dec.decode()); // a final event without a trailing newline
    bot.streaming=false;
    if(!bot.content&&!bot.reasoning){bot.content="(empty response)";}
  }catch(err){
    if(waitTicker)clearInterval(waitTicker);
    bot.streaming=false;bot.searching=false;delete bot.keepAlives;delete bot.waitingOn;
    if(err.name==="AbortError"){aborted=true;bot.stopped=true;bot.content=bot.content||"⏹ stopped.";}
    // A dropped connection keeps everything already written; Continue can finish it.
    else if(bot.content){bot.interrupted=String(err.message||"Connection lost");bot.truncated=true;}
    else{bot.error=true;bot.content="⚠️ "+err.message;}
  }finally{
    if(waitTicker)clearInterval(waitTicker);
    delete bot.keepAlives;delete bot.waitingOn;
    // A leading "[char]:" speaker label is display noise; keep it out of the saved text, exports and notifications.
    if(!bot.error&&bot.content)bot.content=bot.content.replace(/^(?:\s*\[char\]\s*:\s*)+/i,"");
    const auditSource=bot.content;
    if(bot.memoryAuditTracked)bot.content=stripMemoryAudit(bot.content);
    if(bot.memoryTracked)applyLearnedMemory(bot,!aborted&&!bot.error&&!bot.interrupted&&!bot.truncated&&!bot.finish,conversationMessages,memory?.memory);
    if(bot.thoughtsTracked&&!bot.error)applyThoughtsTag(bot);
    if(bot.directedTracked&&!bot.error)applyDirectedTag(bot);
    if(bot.thoughtsTracked&&!bot.moodTracked)bot.content=stripPartialMoodTag(bot.content);
    if(bot.bondTracked&&!bot.error)applyBondTag(bot,bondBefore);
    if(bot.feelingsTracked&&!bot.error)applyFeelingsTag(bot,typeof pairNamesFor==="function"?pairNamesFor(agent,meta)||[]:[]);
    if(bot.sceneTracked&&!bot.error)applySceneTag(bot);
    if(bot.moodTracked&&!bot.error)applyMoodTag(bot);
    if(bot.memoryAuditTracked)applyMemoryAudit(bot,!aborted&&!bot.error&&!bot.interrupted&&!bot.truncated&&!bot.finish,auditPlan,conversationMessages.slice(0,-1),memory?.memory||[],auditSource);
    if(bot.planTracked&&!bot.error&&typeof BEAT_DONE!=="undefined"&&BEAT_DONE.test(bot.content||"")){bot.beatReached=true;bot.content=bot.content.replace(BEAT_DONE,"");}
    if(!bot.error&&bot.content&&typeof stripStrayTags==="function")bot.content=stripStrayTags(bot.content);
    if(!bot.content&&!bot.reasoning)bot.content="(empty response)";
    cancelStreamPaint();releaseWakeLock();
    controller=null;setSending(false);
    renderChat();try{store.saveConv(convId,conversationMessages);}catch(error){toast("Response received, but browser storage is full. This reply is not saved.");}renderResponders();
  }
  // A blank reply, or one where the character slipped into assistant talk, is written again once by itself.
  const canRetry=!aborted&&!bot.error&&!bot.interrupted&&!meta.autoRetry&&!meta.workflowRoleId&&!meta.noSearch;
  const retryReason=canRetry&&typeof badReplyReason==="function"?badReplyReason(bot.content):"";
  const bannedUsed=canRetry&&!retryReason&&typeof bannedPhrasesIn==="function"?bannedPhrasesIn(bot.content,typeof bannedListFor==="function"?bannedListFor():[]):[];
  if((retryReason||bannedUsed.length)&&convId===currentId&&messages===conversationMessages&&messages.at(-1)===bot){
    messages.pop();
    try{store.saveConv(convId,messages);}catch(e){}
    renderChat();
    toast(retryReason==="blank"?"The reply came back empty. Writing it again…":retryReason?"The character stepped out of the story. Writing it again…":"Used a banned phrase (“"+bannedUsed[0].replace(/\*+$/,"…")+"”). Writing it again…");
    return streamCompletion(agent,apiMessages,{...meta,autoRetry:true,...(bannedUsed.length?{bannedRetry:bannedUsed}:{})});
  }
  // Auto-read: new replies in the open chat are read aloud with the character's voice.
  if(store.autoSpeak&&!aborted&&!bot.error&&bot.content&&!REPLY_PLACEHOLDERS.has(bot.content)&&convId===currentId&&!meta.workflowRoleId&&!meta.noSearch&&globalThis.document?.visibilityState!=="hidden")
    try{speakMessage(bot,true);}catch(e){}
  if(bot.beatReached&&!aborted&&!bot.error&&sentBeat>=0)advanceBeat(convId,sentBeat);
  // A one-shot direction is used up once a reply has actually been written.
  if(usedNext&&!aborted&&!bot.error&&!bot.interrupted&&!bot.truncated&&!bot.finish&&bot.content&&!REPLY_PLACEHOLDERS.has(bot.content)){
    const d=directionFor(convId);
    if(d.next===sentDirectionNext){saveDirection(convId,{...d,next:""});if(convId===currentId)renderDirectorBar();}
  }
  return {ok:!aborted&&!bot.error&&!bot.interrupted,aborted,bot};
}
// Runs the request in the service worker when one controls the page, so the reply keeps streaming while the app
// is hidden or closed; the worker's chunks are replayed here as an ordinary Response. Falls back to fetch.
function backgroundFetch(url,init,jobMeta){
  const worker=globalThis.navigator?.serviceWorker?.controller;
  if(!worker||typeof BroadcastChannel==="undefined"||typeof ReadableStream==="undefined")return fetch(url,init);
  const id="job-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8);
  return new Promise((resolve,reject)=>{
    const channel=new BroadcastChannel("ds-jobs"),encoder=new TextEncoder();
    let sink=null,started=false,finished=false;
    const body=new ReadableStream({start(c){sink=c;}});
    const finish=()=>{if(finished)return;finished=true;channel.close();worker.postMessage({type:"forget",id});};
    const fail=error=>{if(!started)reject(error);else{try{sink.error(error);}catch(e){}}finish();};
    init.signal?.addEventListener("abort",()=>{worker.postMessage({type:"abort",id});const e=new Error("Stopped");e.name="AbortError";fail(e);},{once:true});
    channel.onmessage=e=>{
      const m=e.data||{};if(m.id!==id||finished)return;
      if(m.type==="head"){started=true;resolve(new Response(body,{status:m.status,headers:{"Content-Type":m.contentType||"text/event-stream"}}));}
      else if(m.type==="chunk")sink.enqueue(encoder.encode(m.chunk));
      else if(m.type==="end"){try{sink.close();}catch(err){}finish();}
      else if(m.type==="fail"){const err=m.aborted?Object.assign(new Error("Stopped"),{name:"AbortError"}):new TypeError(m.error||"Network error");fail(err);}
    };
    worker.postMessage({type:"generate",id,url,headers:init.headers,body:init.body,meta:jobMeta||null});
  });
}
// Retries busy/overloaded responses and network failures before any text arrives (2 retries, backing off).
async function fetchWithRetry(request,signal){
  for(let attempt=0;;attempt++){
    let res;
    try{res=await request();}
    catch(error){if(error.name==="AbortError"||attempt>=2)throw error;}
    if(res&&(res.ok||!isRetryableStatus(res.status)||attempt>=2))return res;
    toast("DeepSeek is busy — retrying ("+(attempt+1)+"/2)…");
    await new Promise((resolve,reject)=>{
      const timer=setTimeout(resolve,attempt?4000:1500);
      signal.addEventListener("abort",()=>{clearTimeout(timer);const e=new Error("Stopped");e.name="AbortError";reject(e);},{once:true});
    });
  }
}
// Keeps a phone screen awake while a reply streams, so long replies are not cut off by auto-lock.
let wakeLock=null;
async function acquireWakeLock(){
  try{
    if(wakeLock||!globalThis.navigator?.wakeLock||document.visibilityState!=="visible")return;
    const lock=await navigator.wakeLock.request("screen");
    if(controller)wakeLock=lock;else lock.release();
  }catch(e){/* Not supported or not allowed; streaming works without it. */}
}
function releaseWakeLock(){try{wakeLock?.release();}catch(e){}wakeLock=null;}

/* ---------- Stream one response from a specific agent ---------- */
// returns true if it completed normally, false if aborted
async function runAgent(agent,options={}){
  return didResponseComplete(await runAgentResult(agent,options));
}
async function runAgentResult(agent,options={}){
  const character=isGroup()&&isRoleplayGroup(curGroup())?roleplayCharacter(curGroup(),agent):null;
  const mood=moodOptions(agent);
  const meta={...(isGroup()?{agentId:agent.id,agentName:agent.name,agentEmoji:agent.emoji,...(character?{characterName:character.name}:{})}:{}),...moodMeta(mood),...(options.extraMeta||{})};
  const context=await prepareContext(buildApiMessages(agent,{...options,mood}),agent);
  if(!context)return {ok:false,aborted:true};
  const result=await streamCompletion(agent,context,meta);
  afterMoodReply(agent,result);
  return result;
}

/* ---------- Emotion tracking (roleplay groups, and single agents that opt in) ---------- */
function moodSettings(agent){
  if(isWorkflow())return null;
  if(isGroup()){const g=curGroup();return isRoleplayGroup(g)&&g.moods!==false?{owner:g,key:agent.id,mature:g.roleplay.mature===true,save:()=>{store.groups=groups;}}:null;}
  const a=curAgent();return a?.moods?{owner:a,key:a.id,mature:a.matureMoods===true,save:()=>{store.agents=agents;}}:null;
}
function moodHistory(agentId){
  return messages.filter(m=>m.role==="assistant"&&m.mood&&(!isGroup()||m.agentId===agentId)).map(m=>m.mood);
}
// The user's steer wins for the next reply; otherwise the character's latest reported mood carries on.
function currentMood(agent){
  const s=moodSettings(agent);if(!s)return null;
  const steer=s.owner.moodSteer?.[s.key];
  if(steer)return {...steer,steered:true};
  const last=moodHistory(agent.id).at(-1);return last?{...last}:null;
}
function moodOptions(agent){const s=moodSettings(agent);return s?{track:true,mature:s.mature,current:currentMood(agent)}:null;}
// Flags copied onto a reply so its tag is parsed with the same vocabulary it was asked for.
function moodMeta(mood){return mood?{moodTracked:true,...(mood.mature?{moodMature:true}:{})}:{};}
function afterMoodReply(agent,result){
  const s=moodSettings(agent);
  if(!s||!result?.bot?.mood||!s.owner.moodSteer?.[s.key])return;
  delete s.owner.moodSteer[s.key];try{s.save();}catch(e){/* The steer simply stays for one more reply. */}
}
/* ---------- Read aloud with the device's own voices (free, works offline) ---------- */
let speakingMessage=null;
function speechVoices(){return globalThis.speechSynthesis?.getVoices?.()||[];}
// The agent's chosen voice, or a stable automatic pick in the device language so each character sounds different.
function voiceFor(agent){
  const voices=speechVoices();if(!voices.length)return null;
  const chosen=voices.find(v=>v.voiceURI===agent?.voice);if(chosen)return chosen;
  const lang=(navigator.language||"en").slice(0,2).toLowerCase(),local=voices.filter(v=>(v.lang||"").toLowerCase().startsWith(lang));
  // Characters here are usually women, so prefer voices the device labels or names as female when there are any.
  const female=/female|woman|zira|samantha|victoria|karen|moira|tessa|fiona|susan|hazel|aria|jenny|emma|ava|allison|serena|kate|libby|sonia|natasha|clara|heather|joanna|salli|kimberly|ivy|amy|olivia|ioana|elena|paulina|monica|alice|amelie|anna|sara|laura/i;
  const base=local.length?local:voices,women=base.filter(v=>female.test(v.name)),pool=women.length?women:base,hash=[...String(agent?.id||agent?.name||"x")].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,7);
  return pool[hash%pool.length];
}
function speakMessage(m,queued=false){
  const synth=globalThis.speechSynthesis;if(!synth){if(!queued)toast("This browser can't read aloud.");return;}
  if(!queued&&speakingMessage===m){synth.cancel();speakingMessage=null;return;}
  // Auto-read queues behind a reply that is still being read (several characters in a row).
  if(!queued)synth.cancel();
  const text=cleanCharacterReply(m.content||"").replace(/```[\s\S]*?```/g," (code) ").replace(/[*_#>`|]/g,"").replace(/\s+/g," ").trim();
  if(!text){if(!queued)toast("Nothing to read in this message.");return;}
  const utterance=new SpeechSynthesisUtterance(text),agent=isGroup()?agentById(m.agentId):curAgent(),voice=voiceFor(agent);
  if(voice){utterance.voice=voice;utterance.lang=voice.lang;}
  utterance.onend=utterance.onerror=()=>{if(speakingMessage===m)speakingMessage=null;};
  speakingMessage=m;synth.speak(utterance);
}
function fillVoiceSelect(selected){
  const select=$("#edVoice"),voices=speechVoices();
  select.innerHTML='<option value="">Automatic</option>'+voices.map(v=>'<option value="'+esc(v.voiceURI)+'">'+esc(v.name+" ("+v.lang+")")+'</option>').join("");
  select.value=voices.some(v=>v.voiceURI===selected)?selected:"";
  $("#edVoiceRow").hidden=!globalThis.speechSynthesis;
}
if(globalThis.speechSynthesis)speechSynthesis.addEventListener?.("voiceschanged",()=>{if($("#editor").classList.contains("on"))fillVoiceSelect($("#edVoice").value);});
$("#edVoiceTest").onclick=()=>{
  const synth=globalThis.speechSynthesis;if(!synth)return;synth.cancel();
  const name=$("#edName").value.trim()||"this agent",u=new SpeechSynthesisUtterance("Hi, I'm "+name+". This is how I sound.");
  const v=speechVoices().find(x=>x.voiceURI===$("#edVoice").value)||voiceFor(agents.find(a=>a.id===editingId)||{name});
  if(v){u.voice=v;u.lang=v.lang;}synth.speak(u);
};
/* ---------- Avatars: a picture when the agent has one, otherwise its emoji ---------- */
function avatarInner(item,fallback){
  const url=item?.avatar;
  if(typeof url==="string"&&/^data:image\/(jpeg|png|webp);base64,/.test(url))return '<img src="'+url+'" alt="">';
  if(!item)return esc(fallback||"🤖");
  const kind=iconKind(item);
  if(kind==="emoji")return esc(item.emoji.trim());
  // No emoji: letters in a colour taken from the name.
  const text=kind==="text"?item.emoji.trim():initialsOf(item.name),c=characterColor({id:String(item.name||text)},true);
  return '<span class="initials'+(Array.from(text).length>2?" long":"")+'" style="--ini-d:'+c[0]+';--ini-l:'+c[1]+'">'+esc(text)+'</span>';
}
function agentById(id){return agents.find(a=>a.id===id);}
// Square, centre-cropped thumbnail so pictures stay small in storage.
async function makeAvatar(blob,size=160){
  const url=URL.createObjectURL(blob),img=new Image();
  try{
    img.src=url;await img.decode();
    const side=Math.min(img.naturalWidth,img.naturalHeight),canvas=document.createElement("canvas");canvas.width=canvas.height=size;
    canvas.getContext("2d").drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,0,0,size,size);
    return canvas.toDataURL("image/jpeg",0.82);
  }finally{URL.revokeObjectURL(url);}
}
function moodLabel(m){return m.mood.charAt(0).toUpperCase()+m.mood.slice(1)+" "+m.level;}
function moodChip(m,tag="span"){
  return "<"+tag+' class="mood mood-'+esc(m.mood)+'" style="--lvl:'+(m.level*10)+'%"><i></i>'+esc(moodLabel(m))+"</"+tag+">";
}
function moodCharacters(){
  if(isGroup())return groupMembers(curGroup()).map(a=>({agent:a,name:memberLabel(curGroup(),a)}));
  const a=curAgent();return a?[{agent:a,name:a.name}]:[];
}
function renderMoodSheet(){
  const list=$("#moodList");list.innerHTML="";
  for(const {agent,name} of moodCharacters()){
    const s=moodSettings(agent);if(!s)continue;
    const history=moodHistory(agent.id),now=history.at(-1),steer=s.owner.moodSteer?.[s.key];
    const card=document.createElement("div");card.className="mood-card";
    card.innerHTML='<div class="mood-head"><span class="av">'+avatarInner(agent)+'</span><b>'+esc(name)+'</b>'+(now?moodChip(now):'<span class="hint" style="margin:0">No mood yet</span>')+'</div>'+
      (history.length>1?'<div class="mood-trail" aria-label="Recent moods, oldest first">'+history.slice(-8).map(m=>moodChip(m)).join('<span aria-hidden="true">›</span>')+'</div>':"")+
      bondPanel(bondHistory(messages,isGroup()?agent.id:null))+
      '<label>'+(steer?"Set for the next reply: "+esc(moodLabel(steer)):"Set a mood for the next reply")+'</label>'+
      '<div class="mood-steer"><select class="field" aria-label="Mood">'+moodNames(s.mature).map(n=>'<option value="'+n+'"'+((steer||now)?.mood===n?" selected":"")+'>'+n.charAt(0).toUpperCase()+n.slice(1)+'</option>').join("")+'</select>'+
      '<input type="range" min="1" max="10" step="1" aria-label="Intensity" value="'+((steer||now)?.level||5)+'"><output>'+((steer||now)?.level||5)+'</output></div>'+
      '<div class="mood-actions"><button type="button" class="btn primary" data-set>'+icon("heart")+'Set mood</button>'+(steer?'<button type="button" class="btn ghost" data-clear>Clear</button>':"")+'</div>';
    const range=card.querySelector('input[type="range"]'),out=card.querySelector("output");
    range.oninput=()=>{out.textContent=range.value;};
    card.querySelector("[data-set]").onclick=()=>{
      s.owner.moodSteer={...(s.owner.moodSteer||{}),[s.key]:normalizeMood(card.querySelector("select").value,range.value,s.mature)};
      try{s.save();}catch(e){toast("Could not save the mood. Browser storage may be full.");return;}
      renderMoodSheet();toast(name+" will feel "+moodLabel(s.owner.moodSteer[s.key]).toLowerCase()+" in the next reply");
    };
    const clear=card.querySelector("[data-clear]");
    if(clear)clear.onclick=()=>{delete s.owner.moodSteer[s.key];try{s.save();}catch(e){}renderMoodSheet();};
    list.appendChild(card);
  }
  if(!list.children.length)list.innerHTML='<div class="hint">Mood tracking is off for this chat. Turn it on in the agent or group editor.</div>';
}
// ❤ closeness: current level, what it means, the change since the start, and a small line of how it moved.
function bondPanel(levels){
  if(!levels.length)return "";
  const now=levels.at(-1),change=now-levels[0],points=sparkPoints(levels,120,28);
  return '<div class="bond-panel"><span class="bond-now">❤ '+now+'</span><span class="bond-text"><b>'+esc(bondLabel(now))+'</b><small>'+
    (levels.length>1?(change>0?"+":"")+change+" since the first reply":"First impression")+'</small></span>'+
    (points?'<svg class="bond-spark" viewBox="0 0 120 28" aria-hidden="true"><polyline points="'+points+'"/></svg>':"")+'</div>';
}
function openMoodSheet(){if(controller){toast("Wait for the reply to finish.");return;}renderMoodSheet();closeAll();openSheet("#moodSheet");}

/* ---------- Small helper requests (summaries, speaker picking) ---------- */
// Runs a short task with the same Stop button and busy state as a streamed reply.
async function withBusy(task){
  controller=new AbortController();setSending(true);renderResponders();
  try{return await task(controller.signal);}
  finally{controller=null;setSending(false);renderResponders();}
}
async function quickCompletion(apiMessages,signal,maxTokens){
  const provider=helperProvider(),request=buildChatRequest(provider,{model:provider.model||store.model,think:"off",temp:0.2},apiMessages,store.model);
  const body={...request.body,stream:false,max_tokens:maxTokens};delete body.stream_options;
  const res=await fetch(request.url,{method:"POST",signal,headers:request.headers,body:JSON.stringify(body)});
  if(!res.ok)throw new Error("HTTP "+res.status);
  const data=await res.json();
  return String(data.choices?.[0]?.message?.content||"");
}
const SUMMARY_STEP=10;
function currentHistoryLimit(){
  const item=isWorkflow()?curWorkflow():isGroup()?curGroup():curAgent();
  return effectiveHistoryLimit(item?.historyLimit,store.ctxLimit);
}
// Applies the "history sent to AI" setting. Returns null when the user stopped a summary request.
async function prepareContext(apiMessages,agent){
  const {kept,dropped}=limitApiHistory(apiMessages,currentHistoryLimit());
  const contextual=typeof withRetrievedHistory==="function"?withRetrievedHistory(kept,agent):kept;
  if(!dropped.length||!store.ctxSummary)return contextual;
  // A shared summary cannot safely cache different characters' private histories.
  if(isGroup()&&messages.some(m=>m.whisperTo||Array.isArray(m.seenBy)&&curGroup().members.some(id=>!m.seenBy.includes(id))))return contextual;
  const convId=currentId;let summary=store.summary(convId);
  if(summary&&summary.covered>dropped.length)summary=null; // history was cleared or rewound; rebuild
  if(!summary||dropped.length-summary.covered>=SUMMARY_STEP){
    const fresh=dropped.slice(summary?.covered||0);
    toast("Summarizing older messages…");
    try{
      const text=await withBusy(signal=>quickCompletion([
        {role:"system",content:"You maintain a compact running summary of a conversation for a model that cannot see older messages. Keep names, facts, decisions, commitments, preferences, and open threads. Write at most 200 words of plain prose. Output only the summary."},
        {role:"user",content:(summary?"Existing summary:\n"+summary.text+"\n\n":"")+"Messages to fold in:\n"+fresh.map(m=>(m.role==="assistant"?"[assistant] ":"")+messageText(m.content)).join("\n")}
      ],signal,400));
      summary={covered:dropped.length,text:text.trim()};
      try{store.saveSummary(convId,summary);}catch(e){/* Reused next time if storage allows. */}
    }catch(error){
      if(error.name==="AbortError")return null;
      toast("Could not summarize older messages; sending recent ones only.");
    }
  }
  return withSummary(contextual,summary?.text);
}

/* ---------- Group sequences: Everyone, Discuss, @mentions ---------- */
let sequence=null;
async function runSequence(list,options={}){
  if(!list.length)return;
  sequence={list,index:0,skip:false};renderResponders();
  try{
    for(let i=0;i<list.length;i++){
      sequence.index=i;sequence.skip=false;renderResponders();
      const result=await runAgentResult(list[i],options);
      if(sequence.skip){dropSkippedReply(result);continue;}
      if(!didResponseComplete(result))break; // user hit stop
    }
  }finally{sequence=null;renderResponders();}
}
function skipCurrentSpeaker(){if(!sequence||!controller)return;sequence.skip=true;controller.abort();}
// A skipped speaker leaves nothing behind unless they had already written something.
function dropSkippedReply(result){
  const bot=result?.bot;if(!bot||(bot.content&&!REPLY_PLACEHOLDERS.has(bot.content)))return;
  const i=messages.indexOf(bot);if(i<0)return;
  messages.splice(i,1);try{store.saveConv(currentId,messages);}catch(e){/* The placeholder is excluded from context anyway. */}
  renderChat();
}
function groupRounds(group){return Math.min(10,Math.max(1,Number(group?.discussRounds)||2));}
function lastSpeakerId(){return [...messages].reverse().find(m=>m.role==="assistant"&&m.agentId)?.agentId||null;}
function mentionCandidates(group){
  const mems=presentMembers(group),list=mems.map(a=>({id:a.id,name:memberLabel(group,a)}));
  return isRoleplayGroup(group)?list.concat(mems.map(a=>({id:a.id,name:a.name}))):list;
}
async function pickNextSpeaker(group){
  const mems=presentMembers(group),ids=mems.map(a=>a.id),last=lastSpeakerId();
  const candidates=mems.map(a=>({id:a.id,name:memberLabel(group,a)}));
  const recent=messages.filter(isContextMessage).filter(m=>!m.whisperTo).filter(m=>mems.every(a=>visibleTo(m,a.id))).slice(-12).map(m=>"["+(m.role==="user"?"User":(m.characterName||m.agentName||"Agent"))+"]: "+messageText(m.content).slice(0,600)).join("\n");
  try{
    const answer=await withBusy(signal=>quickCompletion([
      {role:"system",content:"You choose who speaks next in a group conversation. Answer with exactly one participant name from the list and nothing else."},
      {role:"user",content:"Participants: "+candidates.map(c=>c.name).join(", ")+"\n\nRecent conversation:\n"+recent+"\n\nWho should reply next? Prefer whoever was addressed or whose role fits best. Avoid the most recent speaker unless they were addressed."}
    ],signal,20));
    return parseSpeakerChoice(answer,candidates)||fallbackNextSpeaker(ids,last);
  }catch(error){
    if(error.name==="AbortError")return null;
    toast("Couldn't pick automatically; using the next member in order.");
    return fallbackNextSpeaker(ids,last);
  }
}

/* ---------- Continue a reply cut off by the length limit ---------- */
async function continueMessage(message){
  if(controller||isWorkflow()||messages.at(-1)!==message)return;
  const agent=isGroup()?agents.find(a=>a.id===message.agentId):curAgent();
  if(!agent){toast("The original agent is no longer available.");return;}
  const mood=moodOptions(agent);
  const base=await prepareContext(buildApiMessages(agent,{mood}),agent);if(!base)return;
  const payload=[...base,{role:"user",content:"Continue your previous reply exactly where it stopped. Do not repeat anything already written and do not add a preamble."}];
  const meta={noSearch:true};for(const key of ["agentId","agentName","agentEmoji","characterName","whisperTo"])if(message[key])meta[key]=message[key];
  Object.assign(meta,moodMeta(mood));
  const result=await streamCompletion(agent,payload,meta);
  if(!result)return;
  const bot=result.bot,i=messages.indexOf(bot);if(i>=0)messages.splice(i,1);
  if(bot.error)toast(bot.content);
  else if(bot.content&&!REPLY_PLACEHOLDERS.has(bot.content)){
    message.content+=bot.content;
    if(bot.reasoning)message.reasoning=(message.reasoning?message.reasoning+"\n\n":"")+bot.reasoning;
    message.stopped=!!bot.stopped;message.truncated=!!bot.truncated;message.interrupted=bot.interrupted||null;message.finish=bot.finish||null;
    if(bot.mood){message.mood=bot.mood;message.moodTracked=true;}
    if(bot.thoughts)message.thoughts=bot.thoughts;
    if(bot.memoryReviewed)message.memoryReviewed=true;
    if(bot.memoryAuditReviewed){message.memoryAuditReviewed=true;message.memoryUpdates=bot.memoryUpdates;}
    if(bot.learnedMemory){
      message.learnedMemory=[...(message.learnedMemory||[]),...bot.learnedMemory];
      if(bot.memoryForAgent)message.memoryForAgent=bot.memoryForAgent;
    }
    if(bot.usage)message.usage={prompt:(message.usage?.prompt||0)+bot.usage.prompt,completion:(message.usage?.completion||0)+bot.usage.completion};
  }
  try{store.saveConv(currentId,messages);}catch(e){toast("Browser storage is full. The continuation is not saved.");}
  renderChat();refreshHeader();
}

/* ---------- Workflow execution ---------- */
function saveCurrentRun(){if(isWorkflow()&&currentRun)store.saveRun(currentId,currentRun);}
function workflowMessageMeta(workflow,run,role,agent){
  return {agentId:agent.id,agentName:agent.name,agentEmoji:agent.emoji,workflowRoleId:role.id,workflowRoleName:role.name,workflowStage:role.stage,runId:run.id};
}
// Earlier conversation given to a new workflow task; follows the workflow's history setting (0 = all of it).
function workflowHistorySnapshot(){
  const list=messages.filter(m=>(m.role==="user"||m.role==="assistant")&&isContextMessage(m)&&m.content),limit=currentHistoryLimit();
  return (limit?list.slice(-limit):list).map(m=>({role:m.role,content:m.content}));
}
async function startWorkflowRun(task){
  const workflow=curWorkflow(),errors=validateWorkflow(workflow,agents);
  if(errors.length){toast(workflowErrorText[errors[0].code]||"Fix the workflow configuration");openWorkflowEditor(workflow.id);return;}
  if(!anyProviderReady()){toast("Add your API key in Settings");$("#setBtn").click();return;}
  if(currentRun&&currentRun.status!=="complete"){toast("Finish or cancel the current run first");return;}
  const images=pendingImages.filter(x=>x.url),files=pendingImages.filter(x=>!x.url);
  const incompatible=workflow.roles.find(r=>!modelSeesImages(workflowAgent(r,agents)?.model||store.model));
  if(images.length&&incompatible){toast("Set "+incompatible.name+" to deepseek-flash in its independent agent settings to use images.");openWorkflowEditor(workflow.id);return;}
  $("#reviewGuidance").value="";
  const nextRun=newRun(workflow,task,Date.now(),uid);
  nextRun.images=images;if(files.length)nextRun.files=files;
  nextRun.history=workflowHistorySnapshot();
  const nextMessages=[...messages,{role:"user",content:task,images,...(files.length?{files}:{}),runId:nextRun.id,at:Date.now()}];
  const previousRun=store.raw("ds_run_"+currentId);
  try{store.saveRun(currentId,nextRun);store.saveConv(currentId,nextMessages);}
  catch(e){
    if(previousRun===null)store.removeRaw("ds_run_"+currentId);else store.setRaw("ds_run_"+currentId,previousRun);
    toast("Browser storage is full. Remove an attachment or clear an old chat first.");return;
  }
  currentRun=nextRun;messages=nextMessages;
  pendingImages=[];input.value="";clearDraft();autoGrow();renderAttachments();
  renderChat();renderWorkflowUi();
  await continueWorkflowRun();
}
async function continueWorkflowRun(){
  if(controller||!isWorkflow()||!currentRun)return;
  const workflow=curWorkflow();
  if(currentRun.status!=="synthesizing")currentRun={...currentRun,status:"running",updatedAt:Date.now()};
  saveCurrentRun();renderWorkflowUi();refreshHeader();
  while(isWorkflow()&&currentRun){
    const action=nextWorkflowAction(workflow,currentRun);
    currentRun=action.run;saveCurrentRun();renderWorkflowUi();refreshHeader();
    if(action.type==="review"||action.type==="complete"){
      renderChat();return;
    }
    const role=action.role,agent=workflowAgent(role,agents);
    if(!agent){
      currentRun=recordRoleFailure(currentRun,role,{content:"Assigned agent no longer exists.",reasoning:""},Date.now());
      saveCurrentRun();renderChat();renderWorkflowUi();return;
    }
    const runId=currentRun.id;
    const result=await streamCompletion(agent,buildWorkflowMessages(workflow,currentRun,role,agent),workflowMessageMeta(workflow,currentRun,role,agent));
    if(!currentRun||currentRun.id!==runId)return;
    if(result===false){currentRun={...currentRun,status:"stopped"};saveCurrentRun();renderWorkflowUi();return;}
    if(result.aborted||result.bot.error||result.bot.interrupted){
      currentRun=recordRoleFailure(currentRun,role,result.bot,Date.now());
      saveCurrentRun();renderChat();renderWorkflowUi();refreshHeader();return;
    }
    currentRun=recordRoleOutput(currentRun,role,result.bot,Date.now());
    saveCurrentRun();renderWorkflowUi();refreshHeader();
  }
}
async function approveWorkflowSynthesis(guidance){
  if(!currentRun||currentRun.status!=="review")return;
  currentRun={...currentRun,status:"synthesizing",guidance:String(guidance||"").trim(),updatedAt:Date.now()};
  saveCurrentRun();renderWorkflowUi();await continueWorkflowRun();
}
function removeRoleMessagesFrom(roleId){
  const workflow=curWorkflow(),index=workflow.roles.findIndex(r=>r.id===roleId);
  if(index<0)return;
  const remove=new Set(workflow.roles.slice(index).map(r=>r.id)),runId=currentRun.id;
  messages=messages.filter(m=>!(m.runId===runId&&remove.has(m.workflowRoleId)));
  store.saveConv(currentId,messages);
}
async function retryRoleFromUi(roleId){
  if(controller||!currentRun)return;
  removeRoleMessagesFrom(roleId);
  currentRun=retryWorkflowRole(curWorkflow(),currentRun,roleId,Date.now());saveCurrentRun();renderChat();renderWorkflowUi();
  currentRun=prepareRunResume(curWorkflow(),currentRun,Date.now());saveCurrentRun();
  await continueWorkflowRun();
}
async function resumeWorkflow(){
  if(controller||!currentRun||currentRun.status!=="stopped")return;
  const role=curWorkflow().roles[currentRun.nextRoleIndex];
  if(role){removeRoleMessagesFrom(role.id);currentRun=retryWorkflowRole(curWorkflow(),currentRun,role.id,Date.now());}
  currentRun=prepareRunResume(curWorkflow(),currentRun,Date.now());saveCurrentRun();
  await continueWorkflowRun();
}
function cancelWorkflow(){
  if(controller)controller.abort();
  if(!currentRun)return;
  currentRun={...currentRun,status:"complete",cancelled:true,updatedAt:Date.now()};saveCurrentRun();renderChat();renderWorkflowUi();refreshHeader();toast("Workflow cancelled");
}
$("#approveSynthesis").onclick=()=>approveWorkflowSynthesis($("#reviewGuidance").value);
$("#resumeWorkflow").onclick=resumeWorkflow;
$("#cancelWorkflow").onclick=cancelWorkflow;

/* ---------- Composer send ---------- */
const CONTINUE_TURN={extraMeta:{continueTurn:true}};
function continueChat(){
  if(!isGroup()){runAgent(curAgent(),CONTINUE_TURN);return;}
  const members=presentMembers(curGroup());
  if(!members.length){toast("Bring a character into the scene with ⋯ → Who’s here.");return;}
  if(whisperTarget){
    const agent=members.find(a=>a.id===whisperTarget);
    if(agent)runAgent(agent,{extraMeta:{continueTurn:true,whisperTo:agent.id}});
    return;
  }
  if(replyAsChosen(true))return;
  const last=messages.findLast(m=>m.role==="assistant"&&!m.whisperTo&&isContextMessage(m)&&members.some(a=>a.id===m.agentId));
  const agent=members.find(a=>a.id===last?.agentId)||members[0];
  if(agent)runAgent(agent,CONTINUE_TURN);
}
function send(){
  if(controller&&!isWorkflow()&&input.value.trim()){queueMessage();return;}
  if(controller||readingImages)return;
  const text=input.value.trim();
  const empty=!text&&!pendingImages.length;
  if(empty&&(isWorkflow()||sequence))return;
  if(!anyProviderReady()){toast("Add your API key in Settings");$("#setBtn").click();return;}
  if(empty){continueChat();return;}
  if(isWorkflow()){startWorkflowRun(text);return;}
  if(isGroup()&&!presentMembers(curGroup()).length){toast("Bring a character into the scene with ⋯ → Who’s here.");return;}
  if(isGroup()&&whisperTarget){
    const agent=agents.find(a=>a.id===whisperTarget);
    if(agent&&commitComposer({whisperTo:agent.id}))runAgent(agent,{extraMeta:{whisperTo:agent.id}});
    return;
  }
  if(!commitComposer())return;
  if(isGroup()){
    // "@Name" picks responders directly; otherwise you choose who replies.
    const group=curGroup(),ids=findMentions(text,mentionCandidates(group));
    if(ids.length){runSequence(ids.map(id=>agents.find(a=>a.id===id)).filter(Boolean));return;}
    // A one-character scene (for example an imported card) simply replies.
    const only=presentMembers(group);if(only.length===1){runSequence(only);return;}
    if(replyAsChosen())return;
    renderResponders();return;
  }
  runAgent(curAgent());
}

// Runs the group's saved "Who replies" choice; false when the buttons are in charge.
function replyAsChosen(empty){
  const group=curGroup(),mems=presentMembers(group),mode=replyModeOf(group,mems.map(a=>a.id));
  if(mode.kind==="buttons")return false;
  const options=empty?CONTINUE_TURN:undefined;
  if(mode.kind==="agent")groupRespond(agents.find(a=>a.id===mode.id),options);
  else if(mode.kind==="everyone")everyoneRespond(options);
  else if(mode.kind==="auto")autoRespond(options);
  else if(mode.kind==="discuss")discussRespond(options);
  return true;
}
function renderReplyMode(){
  const box=$("#replyModeBox"),group=isGroup()?curGroup():null,mems=group?groupMembers(group):[];
  box.hidden=!group||mems.length<2;
  const roleplay=group&&isRoleplayGroup(group);
  $("#moodMenu").hidden=!(roleplay&&group.moods!==false&&mems.length);
  $("#relMenu").hidden=!(roleplay&&mems.length>1);
  if(box.hidden)return;
  const options=[["buttons","Buttons — I choose each time"],["everyone",roleplay?"Continue scene — everyone in turn":"Everyone — in turn"],
    ["auto","Auto — the right one replies"],["discuss","Discuss ×"+groupRounds(group)+" — they talk to each other"],
    ...mems.map(a=>["agent:"+a.id,"Only "+memberLabel(group,a)])];
  const current=replyModeOf(group,mems.map(a=>a.id)),value=current.kind==="agent"?"agent:"+current.id:current.kind;
  $("#replyMode").innerHTML=options.map(([v,label])=>'<option value="'+esc(v)+'"'+(v===value?" selected":"")+'>'+esc(label)+'</option>').join("");
  $("#replyModeHint").textContent=value==="buttons"?"Buttons under the chat pick who speaks.":"Replies start by themselves; send with an empty box to let them carry on. Use @name to pick someone once.";
}
$("#replyMode").onchange=e=>{
  const group=curGroup();if(!group)return;
  group.replyMode=e.target.value==="buttons"?undefined:e.target.value;
  try{store.groups=groups;}catch(err){toast("Could not save.");return;}
  renderReplyMode();renderResponders();
};
$("#moodMenu").onclick=()=>openMoodSheet();

/* ---------- Find in this chat ---------- */
const findState={hits:[],pos:-1,timer:null};
function clearFindMarks(){document.querySelectorAll("#chat mark.find-hit").forEach(m=>{const t=document.createTextNode(m.textContent);m.replaceWith(t);t.parentNode?.normalize();});}
function markInRow(row,query){
  const box=row?.querySelector(".message-text");if(!box)return;
  const q=foldText(query).trim();if(!q)return;
  const walker=document.createTreeWalker(box,NodeFilter.SHOW_TEXT),nodes=[];
  while(walker.nextNode())nodes.push(walker.currentNode);
  for(const node of nodes){
    if(node.parentElement.closest("pre,code,mark"))continue;
    const text=node.nodeValue,folded=foldText(text);let at=folded.indexOf(q);if(at<0)continue;
    const frag=document.createDocumentFragment();let last=0;
    while(at>=0){
      frag.append(text.slice(last,at));
      const mk=document.createElement("mark");mk.className="find-hit";mk.textContent=text.slice(at,at+q.length);frag.append(mk);
      last=at+q.length;at=folded.indexOf(q,last);
    }
    frag.append(text.slice(last));node.replaceWith(frag);
  }
}
function showFindHit(){
  const n=findState.hits.length;
  $("#findCount").textContent=n?(findState.pos+1)+" of "+n:($("#findInput").value.trim().length>1?"No matches":"");
  $("#findPrev").disabled=$("#findNext").disabled=n<2;
  clearFindMarks();if(!n)return;
  const index=findState.hits[findState.pos];focusMessage(index);
  markInRow(chatRows.get(messages[index]),$("#findInput").value);
}
function runFind(){
  findState.hits=findMatches(messages,$("#findInput").value);
  findState.pos=findState.hits.length-1;  // start from the most recent match
  showFindHit();
}
function openFind(){
  if(isWorkflow()&&!messages.length)return;
  closeAll();$("#findBar").hidden=false;$("#findInput").value="";$("#findCount").textContent="";
  setTimeout(()=>$("#findInput").focus(),60);
}
function closeFind(){$("#findBar").hidden=true;clearFindMarks();findState.hits=[];findState.pos=-1;}
$("#findInput").addEventListener("input",()=>{clearTimeout(findState.timer);findState.timer=setTimeout(runFind,180);});
$("#findInput").addEventListener("keydown",e=>{
  if(e.key==="Enter"){e.preventDefault();if(!findState.hits.length)return;findState.pos=(findState.pos+(e.shiftKey?1:-1)+findState.hits.length)%findState.hits.length;showFindHit();}
  else if(e.key==="Escape")closeFind();
});
$("#findPrev").onclick=()=>{if(!findState.hits.length)return;findState.pos=(findState.pos-1+findState.hits.length)%findState.hits.length;showFindHit();};
$("#findNext").onclick=()=>{if(!findState.hits.length)return;findState.pos=(findState.pos+1)%findState.hits.length;showFindHit();};
$("#findClose").onclick=closeFind;
$("#findMenu").onclick=openFind;
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="f"&&!document.querySelector(".sheet.on")&&$("#lockScreen").hidden){e.preventDefault();openFind();}});

/* ---------- First message from the agent (single-agent chats) ---------- */
let opening=false;
async function maybeOpen(){
  if(opening||controller||isGroup()||isWorkflow()||!currentId)return false;
  const agent=curAgent(),mode=shouldOpen(agent,messages);if(!mode)return false;
  if(mode==="text"){
    const list=agentGreetings(agent);
    const m=(list.length>1||agent.greetings?.length)?greetingMessage(list,0,Date.now()):{role:"assistant",content:list[0],at:Date.now()};
    try{store.saveConv(currentId,[...messages,m]);}catch(e){return false;}
    messages.push(m);renderChat();return true;
  }
  if(!anyProviderReady())return false;
  opening=true;
  try{await runAgentResult(agent,{extraMeta:{opener:true}});refreshHeader();}
  catch(e){/* Try again next time the chat opens. */}
  finally{opening=false;}
  return true;
}

/* ---------- "Previously on…" recap when you come back to a long chat ---------- */
function recapOn(){try{return localStorage.getItem("ds_recap")!=="0";}catch(e){return true;}}
function cachedRecap(id){try{return JSON.parse(localStorage.getItem("ds_recap_"+id));}catch(e){return null;}}
function showRecap(text,loading){
  const card=$("#recapCard");
  if(!text&&!loading){card.hidden=true;card.innerHTML="";return;}
  card.hidden=false;
  card.innerHTML='<div class="recap-head">'+icon("book")+'<b>Previously…</b><button type="button" class="dir-x" aria-label="Hide recap">'+icon("x")+'</button></div>'+
    (loading?'<span class="typing-dots"><i></i><i></i><i></i><span>Catching you up…</span></span>':'<p>'+esc(text)+'</p>');
  card.querySelector("button").onclick=()=>{card.hidden=true;try{const c=cachedRecap(currentId);if(c)localStorage.setItem("ds_recap_"+currentId,JSON.stringify({...c,dismissed:true}));}catch(e){}};
}
let recapping=false;
async function maybeRecap(){
  if(recapping||isWorkflow()||!recapOn()||!currentId){showRecap("");return;}
  const id=currentId,cached=cachedRecap(id),due=recapDue(messages,Date.now(),cached);
  if(!due){showRecap("");return;}
  if(due.cached){if(cached.dismissed)showRecap("");else showRecap(cached.text);return;}
  if(!anyProviderReady()){showRecap("");return;}
  recapping=true;showRecap("",true);
  try{
    const rp=isGroup()&&isRoleplayGroup(curGroup())?curGroup().roleplay:null;
    const text=(await quickCompletion(recapMessages(messages,rp?.user?.name,isGroup()?"":curAgent()?.name),undefined,260)).trim();
    if(id!==currentId)return;
    if(!text){showRecap("");return;}
    try{localStorage.setItem("ds_recap_"+id,JSON.stringify({at:due.lastAt,text}));}catch(e){}
    showRecap(text);
  }catch(e){if(id===currentId)showRecap("");}
  finally{recapping=false;}
}
$("#matureDefault").onchange=e=>{
  try{localStorage.setItem("ds_mature_default",e.target.checked?"1":"0");}catch(err){}
  if(e.target.checked){agents=agents.map(a=>({...a,matureMoods:true}));store.agents=agents;groups=groups.map(g=>g.roleplay?{...g,roleplay:{...g.roleplay,mature:true}}:g);store.groups=groups;toast("Mature content on for every agent and roleplay group");}
  else toast("New agents and groups start without mature mode; existing ones keep their setting");
};
$("#recapOn").onchange=e=>{try{localStorage.setItem("ds_recap",e.target.checked?"1":"0");}catch(err){}if(!e.target.checked)showRecap("");};

/* ---------- Characters who message first (when you come back after a while) ---------- */
let reachingOut=false;
async function maybeReachOut(){
  if(reachingOut||controller||sequence||isWorkflow()||document.hidden||!anyProviderReady())return;
  const owner=isGroup()?curGroup():curAgent();if(!owner||!owner.initiative)return;
  const hit=shouldReachOut(owner.initiative,messages,Date.now());if(!hit)return;
  const agent=isGroup()?agents.find(a=>a.id===pickInitiator(messages,presentMembers(owner).map(a=>a.id))):owner;
  if(!agent)return;
  reachingOut=true;
  try{await runAgentResult(agent,{extraMeta:{proactive:hit}});refreshHeader();renderResponders();}
  catch(e){/* Try again next time. */}
  finally{reachingOut=false;}
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)setTimeout(async()=>{await maybeRecap();maybeReachOut();},900);});

/* ---------- Whisper (groups): a private line to one character ---------- */
let whisperTarget=null;
function renderWhisper(){
  const bar=$("#whisperBar"),agent=whisperTarget&&isGroup()?presentMembers(curGroup()).find(a=>a.id===whisperTarget):null;
  if(!agent){whisperTarget=null;bar.hidden=true;bar.innerHTML="";input.placeholder=isGroup()?(isRoleplayGroup(curGroup())?"Continue the scene, or @name…":"Message the group, or @name…"):input.placeholder;return;}
  const name=memberLabel(curGroup(),agent);
  bar.hidden=false;bar.innerHTML='<span class="whisper-pill">🤫 Only '+esc(name)+' hears this</span><button type="button" class="dir-x" aria-label="Stop whispering">'+icon("x")+'</button>';
  bar.querySelector("button").onclick=()=>{whisperTarget=null;renderWhisper();};
  input.placeholder="Whisper to "+name+"…";
}
function chooseWhisper(){
  if(!isGroup()){toast("Whisper works in group chats.");return;}
  const group=curGroup(),members=presentMembers(group);
  const row=$("#ideaRow");row.hidden=false;document.body.classList.add("ideas-open");
  row.innerHTML='<div class="whisper-pick"><b>🤫 Whisper to…</b>'+members.map(a=>'<button type="button" class="chip-btn" data-id="'+esc(a.id)+'"><span class="av">'+avatarInner(a)+'</span><span>'+esc(memberLabel(group,a))+'</span></button>').join("")+'</div>';
  row.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>{whisperTarget=b.dataset.id;hideIdeas();renderWhisper();input.focus();});
  const close=document.createElement("button");close.type="button";close.className="idea-x";close.innerHTML=icon("x");close.setAttribute("aria-label","Cancel");close.onclick=hideIdeas;row.appendChild(close);
}
$("#whisperBtn").onclick=chooseWhisper;

/* ---------- Group: one agent replies ---------- */
function groupRespond(agent,options){
  if(controller||readingImages)return;
  const text=input.value.trim();
  if((text||pendingImages.length)&&!commitComposer())return;
  runAgent(agent,options);
}

/* ---------- Group: every member replies once, in order ---------- */
async function everyoneRespond(options){
  if(controller||readingImages)return;
  const text=input.value.trim();
  if((text||pendingImages.length)&&!commitComposer())return;
  await runSequence(presentMembers(curGroup()),options);
}

/* ---------- Group: agents discuss among themselves for N rounds ---------- */
async function discussRespond(options){
  if(controller||readingImages)return;
  const text=input.value.trim();
  if((text||pendingImages.length)&&!commitComposer())return;
  const group=curGroup(),ids=discussionOrder(presentMembers(group).map(a=>a.id),groupRounds(group),lastSpeakerId());
  await runSequence(ids.map(id=>agents.find(a=>a.id===id)).filter(Boolean),{...options,discussion:true});
}

/* ---------- Group: a quick model call picks the next speaker ---------- */
async function autoRespond(options){
  if(controller||readingImages)return;
  const text=input.value.trim();
  if((text||pendingImages.length)&&!commitComposer())return;
  const id=await pickNextSpeaker(curGroup());if(!id)return;
  const agent=agents.find(a=>a.id===id);if(agent)await runSequence([agent],options);
}

/* ---------- Arrivals from Android: the share sheet and home-screen shortcuts ---------- */
async function takeSharedContent(){
  let cache;try{cache=await caches.open("ds-share");}catch(e){return;}
  const meta=await cache.match("share.json");if(!meta)return;
  let info={};try{info=await meta.json();}catch(e){}
  const files=[];
  for(let i=0;i<Math.min(4,info.count||0);i++){
    const r=await cache.match("image-"+i);if(!r)continue;
    const blob=await r.blob();files.push(new File([blob],decodeURIComponent(r.headers.get("X-Name")||"shared.png"),{type:blob.type||"image/png"}));
  }
  await Promise.all((await cache.keys()).map(k=>cache.delete(k)));
  if(isWorkflow()&&files.length){toast("Open an agent or group chat to use shared images.");}
  if(info.text){input.value=(input.value.trim()?input.value.trim()+"\n\n":"")+info.text;autoGrow();try{localStorage.setItem(draftKey(),input.value);}catch(e){}}
  if(files.length&&!isWorkflow())await addImages(files);
  toast("📥 Shared "+(files.length?files.length+" image"+(files.length===1?"":"s"):"")+(files.length&&info.text?" and ":"")+(info.text?"text":"")+" added. Pick a chat with ☰ if needed, then send.");
}
function handleArrival(){
  const params=new URLSearchParams(location.search);
  if(!params.has("shared")&&!params.has("open"))return;
  const open=params.get("open");
  history.replaceState(null,"",location.pathname+location.hash);
  if(params.has("shared"))takeSharedContent().catch(()=>toast("Could not read what was shared."));
  else if(open==="library")setTimeout(()=>$("#openLibrary").click(),300);
  else if(open==="import")setTimeout(()=>$("#importCard").click(),300);
}

/* ---------- Sync between devices (encrypted, through a private GitHub Gist in the user's account) ---------- */
const syncPrefs={
  get token(){return localStorage.getItem("ds_sync_token")||"";},get pass(){return localStorage.getItem("ds_sync_pass")||"";},
  get gist(){return localStorage.getItem("ds_sync_gist")||"";},get device(){return localStorage.getItem("ds_sync_device")||"";},
  get ready(){return !!(this.token&&this.pass);},
  get auto(){return localStorage.getItem("ds_sync_auto")!=="0";}
};
function syncSet(key,value){try{if(value)localStorage.setItem(key,value);else localStorage.removeItem(key);}catch(e){}}
async function gh(path,options={}){
  const res=await fetch("https://api.github.com"+path,{...options,headers:{"Accept":"application/vnd.github+json","Authorization":"Bearer "+syncPrefs.token,...(options.body?{"Content-Type":"application/json"}:{})}});
  if(res.status===401)throw new Error("GitHub did not accept the token. Check it in Sync settings.");
  if(res.status===403||res.status===404&&path.startsWith("/gists?"))throw new Error("The token can't use Gists. Create it with the “gist” permission.");
  if(res.status===422)throw new Error("GitHub refused the upload (it may be too large: remove big images from chats).");
  if(!res.ok)throw new Error("GitHub error (HTTP "+res.status+").");
  return res.status===204?null:res.json();
}
async function findSyncGist(){
  if(syncPrefs.gist){try{return await gh("/gists/"+syncPrefs.gist);}catch(e){if(!/HTTP 404/.test(e.message))throw e;syncSet("ds_sync_gist","");}}
  for(let page=1;page<=5;page++){
    const list=await gh("/gists?per_page=100&page="+page);
    const hit=(list||[]).find(g=>g.files&&g.files[SYNC_FILE]);
    if(hit){syncSet("ds_sync_gist",hit.id);return gh("/gists/"+hit.id);}
    if(!list||list.length<100)break;
  }
  return null;
}
async function readSyncFile(gist){
  const f=gist?.files?.[SYNC_FILE];if(!f)return null;
  const text=f.truncated||!f.content?await (await fetch(f.raw_url)).text():f.content;
  return JSON.parse(text);
}
function localSyncData(){
  const data={};
  for(const k of store.bigKeys())if(isSyncKey(k)){const v=store.raw(k);if(typeof v==="string")data[k]=v;}
  for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(isSyncKey(k))data[k]=localStorage.getItem(k);}
  data.ds_provider_list=JSON.stringify(store.providers.map(({key,...rest})=>rest));
  for(const key of Object.keys(data))if(key.startsWith("ds_rev_")){
    const conversation="ds_conv_"+key.slice(7);
    if(!(conversation in data))data[conversation]="[]";
  }
  return data;
}
let autoSyncTimer=null,lastAutoSnapshot=null,hiddenSyncSent=false;
function acceptSyncResult(result){
  if(!syncPrefs.ready)return;
  if(result.at&&result.at<Number(localStorage.getItem("ds_sync_last")))return;
  if(result.ok){
    syncSet("ds_sync_gist",result.gist);syncSet("ds_sync_last",String(result.at));syncSet("ds_sync_error","");
    if(localStorage.getItem("ds_sync_pending")===result.requestId)syncSet("ds_sync_pending","");
    $("#syncSummary").textContent="Encrypted backup · "+messageTime(result.at);
  }else{
    lastAutoSnapshot=null;syncSet("ds_sync_error",result.error||"Sync failed");
    $("#syncSummary").textContent="Backup pending · check Sync settings";
  }
}
function uploadSyncSnapshot(data){
  const snapshot={data,token:syncPrefs.token,pass:syncPrefs.pass,gist:syncPrefs.gist,device:syncPrefs.device};
  const requestId=Date.now().toString(36)+"-"+uid();
  syncSet("ds_sync_pending",requestId);
  const direct=async()=>{
    const upload=()=>uploadEncryptedSync(snapshot);
    const result=navigator.locks?await navigator.locks.request("ds-sync-upload",upload):await upload();
    return {ok:true,requestId,...result};
  };
  const worker=navigator.serviceWorker?.controller;
  const task=worker&&typeof MessageChannel!=="undefined"?new Promise((resolve,reject)=>{
    const channel=new MessageChannel();
    let started=false;
    const timeout=setTimeout(()=>{channel.port1.close();reject(new Error("Backup is pending; check again when the app reopens."));},120000);
    const fallback=setTimeout(()=>{
      if(started)return;
      clearTimeout(timeout);channel.port1.close();direct().then(resolve,reject);
    },2000);
    channel.port1.onmessage=e=>{
      if(e.data?.type==="sync-started"){started=true;clearTimeout(fallback);return;}
      if(e.data?.type!=="sync-result")return;
      clearTimeout(timeout);clearTimeout(fallback);channel.port1.close();
      if(e.data.ok)resolve(e.data);else reject(new Error(e.data.error||"Sync failed"));
    };
    worker.postMessage({type:"sync-backup",requestId,snapshot},[channel.port2]);
  }):direct();
  return task.then(result=>{acceptSyncResult(result);return result;},error=>{
    acceptSyncResult({ok:false,requestId,error:error.message,at:Date.now()});throw error;
  });
}
function runAutoSync(force=false){
  if(!syncPrefs.ready||!syncPrefs.auto)return;
  if(navigator.onLine===false){syncSet("ds_sync_error","Offline. The backup will retry when connected.");return;}
  clearTimeout(autoSyncTimer);
  const data=localSyncData(),serialized=JSON.stringify(data);
  if(!force&&serialized===lastAutoSnapshot)return;
  lastAutoSnapshot=serialized;
  uploadSyncSnapshot(data).catch(()=>{});
}
function scheduleAutoSync(){
  clearTimeout(autoSyncTimer);
  autoSyncTimer=setTimeout(()=>runAutoSync(),5000);
}
document.addEventListener("visibilitychange",()=>{
  if(document.hidden){hiddenSyncSent=true;runAutoSync(true);}
  else{hiddenSyncSent=false;scheduleAutoSync();}
});
addEventListener("pagehide",()=>{if(!hiddenSyncSent)runAutoSync(true);});
addEventListener("online",()=>{lastAutoSnapshot=null;scheduleAutoSync();});
setInterval(()=>runAutoSync(),60000);
$("#syAuto").onchange=e=>{
  syncSet("ds_sync_auto",e.target.checked?"1":"0");
  if(e.target.checked)scheduleAutoSync();else clearTimeout(autoSyncTimer);
};
function syncStatusText(file){
  if(!syncPrefs.ready)return "Not set up on this device.";
  if(!file)return "Set up. Nothing uploaded yet.";
  return "Synced copy from "+(file.device||"a device")+", "+messageTime(file.at)+" · "+(file.chats??"?")+" chat"+(file.chats===1?"":"s")+".";
}
$("#setBtn").addEventListener("click",()=>{
  if(!syncPrefs.ready)return;
  const last=Number(localStorage.getItem("ds_sync_last"));
  if(localStorage.getItem("ds_sync_error"))$("#syncSummary").textContent="Backup pending · check Sync settings";
  else if(last)$("#syncSummary").textContent="Encrypted backup · "+messageTime(last);
});
async function refreshSyncStatus(){
  $("#syncStatus").textContent=syncStatusText(null);$("#syncSummary").textContent=syncStatusText(null);
  $("#syncReady").hidden=!syncPrefs.ready;$("#syncSetup").hidden=syncPrefs.ready;$("#syForget").hidden=!syncPrefs.ready;
  $("#syAuto").checked=syncPrefs.auto;
  if(!syncPrefs.ready)return;
  $("#syncStatus").textContent="Checking GitHub…";
  try{const file=await readSyncFile(await findSyncGist());const t=syncStatusText(file);$("#syncStatus").textContent=t;$("#syncSummary").textContent=t;if(localStorage.getItem("ds_sync_error"))$("#syncStatus").textContent+=" Last automatic backup failed: "+localStorage.getItem("ds_sync_error");}
  catch(e){$("#syncStatus").textContent="⚠ "+e.message;}
}
function openSyncSheet(){
  $("#syDevice").value=syncPrefs.device||(localStorage.getItem("ds_device")==="honor"?"Honor Magic 8 Lite":localStorage.getItem("ds_device")==="samsung"?"Samsung Galaxy S25+":"");
  $("#syToken").value="";$("#syPass").value="";$("#syChoice").hidden=true;
  closeAll();openSheet("#syncSheet");refreshSyncStatus();
}
$("#syncOpen").onclick=openSyncSheet;
$("#sySave").onclick=async()=>{
  const device=$("#syDevice").value.trim(),token=$("#syToken").value.trim()||syncPrefs.token,pass=$("#syPass").value;
  if(!device){toast("Give this device a name, e.g. Honor or Laptop.");return;}
  if(!token){toast("Paste your GitHub token.");return;}
  if(!pass&&!syncPrefs.pass){toast("Choose a sync password.");return;}
  if(pass&&pass.length<8){toast("Use a sync password of at least 8 characters.");return;}
  syncSet("ds_sync_device",device);syncSet("ds_sync_token",token);if(pass)syncSet("ds_sync_pass",pass);
  $("#syToken").value="";$("#syPass").value="";
  await refreshSyncStatus();
  scheduleAutoSync();
  if(!/⚠/.test($("#syncStatus").textContent))toast("Sync is set up on this device");
};
$("#syUp").onclick=async()=>{
  if(controller){toast("Wait for the reply to finish.");return;}
  const b=$("#syUp");b.disabled=true;$("#syncStatus").textContent="Encrypting and uploading…";
  try{
    const file=await uploadSyncSnapshot(localSyncData());
    $("#syncStatus").textContent=syncStatusText(file);$("#syncSummary").textContent=syncStatusText(file);
    toast("⬆ Uploaded "+file.chats+" chat"+(file.chats===1?"":"s")+" (encrypted)");
  }catch(e){$("#syncStatus").textContent="⚠ "+e.message;}
  finally{b.disabled=false;}
};
let pendingSync=null;
$("#syDown").onclick=async()=>{
  if(controller){toast("Wait for the reply to finish.");return;}
  $("#syncStatus").textContent="Downloading and decrypting…";
  try{
    const file=await readSyncFile(await findSyncGist());
    if(!file){$("#syncStatus").textContent="Nothing uploaded yet. Upload from your other device first.";return;}
    const opened=await openSync(file.env,syncPrefs.pass);
    pendingSync={file,data:opened.data||{}};
    $("#syncStatus").textContent=syncStatusText(file);
    $("#syChoiceText").textContent="This device has "+countChats(localSyncData())+" chat(s); the synced copy has "+countChats(pendingSync.data)+".";
    $("#syChoice").hidden=false;
  }catch(e){$("#syncStatus").textContent="⚠ "+e.message;}
};
async function applySync(mode){
  if(!pendingSync)return;
  const local=localSyncData();
  const target=mode==="replace"?Object.fromEntries(Object.entries(pendingSync.data).filter(([k,v])=>isSyncKey(k)&&typeof v==="string")):mergeSyncData(local,pendingSync.data).data;
  if(mode==="replace"&&!confirm("Replace this device's chats, agents and groups with the synced copy? Anything only on this device will be gone."))return;
  const plan=syncPlan(local,target);
  try{
    for(const [k,v] of Object.entries(plan.set)){if(k==="ds_provider_list")continue;if(store.isBigKey(k))store.setRaw(k,v);else localStorage.setItem(k,v);}
    for(const k of plan.remove){if(k==="ds_provider_list")continue;if(store.isBigKey(k))store.removeRaw(k);else localStorage.removeItem(k);}
    const listed=JSON.parse(target.ds_provider_list||"null");
    if(Array.isArray(listed)){const current=store.providers;store.providers=listed.map(p=>({...p,key:current.find(c=>c.id===p.id)?.key||""}));}
    localStorage.removeItem("ds_previews");
  }catch(e){toast("Could not apply the synced copy: "+e.message);return;}
  pendingSync=null;toast(mode==="replace"?"Replaced with the synced copy":"Merged");
  setTimeout(()=>location.reload(),500);
}
$("#syMerge").onclick=()=>applySync("merge");
$("#syReplace").onclick=()=>applySync("replace");
$("#syForget").onclick=()=>{
  if(!confirm("Turn off sync on this device? Your chats stay here, and the synced copy on GitHub is not deleted."))return;
  for(const k of ["ds_sync_token","ds_sync_pass","ds_sync_gist","ds_sync_device"])syncSet(k,"");
  refreshSyncStatus();toast("Sync turned off on this device");
};

/* ---------- Boot ---------- */
store.onWriteError=()=>toast("Browser storage refused the last save. Free space or export a backup.");
// One-time cleanup of old "[char]:" labels in saved replies (kept on screen hidden, but they leaked into exports).
function cleanCharLabelsOnce(){
  try{if(localStorage.getItem("ds_mig_charlabel")==="1")return;}catch(e){return;}
  let fixed=0;
  for(const key of store.bigKeys()){
    if(!key.startsWith("ds_conv_"))continue;
    let list;try{list=JSON.parse(store.raw(key));}catch(e){continue;}
    const result=stripCharLabels(list);
    if(result.changed){try{store.setRaw(key,JSON.stringify(result.list));fixed++;}catch(e){return;}}
  }
  try{localStorage.setItem("ds_mig_charlabel","1");}catch(e){}
  if(fixed&&currentId){messages=store.conv(currentId);renderChat();}
}
store.init().finally(()=>{
  renderAgents();loadConv();refreshConnPill();
  if(!anyProviderReady()){setTimeout(()=>{$("#setBtn").click();},400);}
  else remindBackup();
  recoverBackgroundReplies();
  cleanCharLabelsOnce();
  scheduleAutoSync();
  handleArrival();
  // Opened from a reply notification: go to that chat.
  const fromHash=/^#chat=(.+)$/.exec(location.hash);if(fromHash){openChatById(decodeURIComponent(fromHash[1]));history.replaceState(null,"",location.pathname+location.search);}
});
function openChatById(id){
  if(!id||controller||id===currentId)return;
  if(agents.some(a=>a.id===id))selectAgent(id);else if(groups.some(g=>g.id===id))selectGroup(id);
}
navigator.serviceWorker?.addEventListener("message",e=>{if(e.data?.type==="open-chat")openChatById(e.data.convId);});
/* ---------- Replies that finished (or are still finishing) while the app was closed ---------- */
function jobsDb(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open("ds-jobs",1);
    request.onupgradeneeded=()=>request.result.createObjectStore("jobs",{keyPath:"id"});
    request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
  });
}
async function readJobs(){
  const db=await jobsDb();
  try{return await new Promise((resolve,reject)=>{const r=db.transaction("jobs").objectStore("jobs").getAll();r.onsuccess=()=>resolve(r.result||[]);r.onerror=()=>reject(r.error);});}
  finally{db.close();}
}
async function dropJob(id){
  try{const db=await jobsDb(),tx=db.transaction("jobs","readwrite");tx.objectStore("jobs").delete(id);await new Promise(r=>{tx.oncomplete=tx.onerror=tx.onabort=r;});db.close();}catch(e){}
}
// Adds a background reply to its chat, unless the page already saved it (same timestamp).
function adoptJob(job,interrupted){
  const meta=job.meta;
  if(!meta?.convId||meta.workflow||job.httpStatus<200||job.httpStatus>=300)return false;
  const r=parseSseText(job.raw);if(!r.content&&!r.reasoning)return false;
  const list=store.conv(meta.convId);
  if(list.some(m=>m.role==="assistant"&&m.at===meta.at))return false;
  const bot={role:"assistant",content:r.content||"(empty response)",reasoning:r.reasoning,at:meta.at||Date.now(),...(meta.fields||{})};
  if(r.usage)bot.usage=r.usage;
  if(r.finish){if(r.finish!=="length")bot.finish=r.finish;if(r.finish!=="content_filter")bot.truncated=true;}
  if(interrupted||job.status!=="done"){bot.interrupted="The app was closed before this reply finished";bot.truncated=true;}
  const auditSource=bot.content;
  if(bot.memoryAuditTracked)bot.content=stripMemoryAudit(bot.content);
  if(bot.memoryTracked){
    const owner=agents.find(a=>a.id===meta.convId)||groups.find(g=>g.id===meta.convId);
    applyLearnedMemory(bot,owner?.autoMemory!==false&&autoMemoryDue(list)&&!bot.interrupted&&!bot.truncated&&!r.error&&!r.finish,list,owner?.memory);
  }
  if(bot.thoughtsTracked)applyThoughtsTag(bot);
  if(bot.directedTracked)applyDirectedTag(bot);
  if(bot.thoughtsTracked&&!bot.moodTracked)bot.content=stripPartialMoodTag(bot.content);
  if(bot.bondTracked)applyBondTag(bot,lastBond(list,bot.agentId));
  if(bot.feelingsTracked)applyFeelingsTag(bot);
  if(bot.sceneTracked)applySceneTag(bot);
  if(bot.moodTracked)applyMoodTag(bot);
  if(bot.memoryAuditTracked){
    const owner=agents.find(a=>a.id===meta.convId)||groups.find(g=>g.id===meta.convId);
    applyMemoryAudit(bot,owner?.autoMemory!==false&&!bot.interrupted&&!bot.truncated&&!r.error&&!r.finish,meta.memoryAuditPlan,list,owner?.memory||[],auditSource);
  }
  if(bot.planTracked&&typeof BEAT_DONE!=="undefined"&&BEAT_DONE.test(bot.content||"")){bot.beatReached=true;bot.content=bot.content.replace(BEAT_DONE,"");}
  if(bot.content&&typeof stripStrayTags==="function")bot.content=stripStrayTags(bot.content);
  if(!bot.content&&!bot.reasoning)bot.content="(empty response)";
  try{store.saveConv(meta.convId,[...list,bot]);}catch(e){return false;}
  if(bot.beatReached&&Number.isInteger(meta.planBeat))advanceBeat(meta.convId,meta.planBeat);
  if(meta.directorNext&&!bot.interrupted&&!bot.truncated&&!r.error&&!r.finish&&bot.content&&!REPLY_PLACEHOLDERS.has(bot.content)){
    const direction=directionFor(meta.convId);
    if(direction.next===meta.directorNext)saveDirection(meta.convId,{...direction,next:""});
  }
  return meta.convId;
}
function refreshIfShowing(convId){
  if(convId!==currentId||controller||sequence)return;
  const images=pendingImages,draft=input.value;loadConv();pendingImages=images;input.value=draft;renderAttachments();
}
async function recoverBackgroundReplies(){
  if(typeof indexedDB==="undefined")return;
  let jobs=[];try{jobs=await readJobs();}catch(e){return;}
  let added=0;
  for(const job of jobs){
    if(job.id==="sync-status"){acceptSyncResult(job);continue;}
    // A recent heartbeat means the worker is still streaming it: wait for it to finish.
    if(job.status==="running"&&Date.now()-(job.heartbeat||0)<15000){watchJob(job.id);continue;}
    const convId=adoptJob(job,job.status==="running");
    if(convId){added++;refreshIfShowing(convId);}
    await dropJob(job.id);
  }
  if(added){renderAgents();toast(added===1?"A reply arrived while you were away":added+" replies arrived while you were away");}
}
function watchJob(id){
  toast("Finishing a reply in the background…");
  const channel=new BroadcastChannel("ds-jobs");
  channel.onmessage=async e=>{
    if(e.data?.id!==id||(e.data.type!=="end"&&e.data.type!=="fail"))return;
    channel.close();
    const job=(await readJobs().catch(()=>[])).find(j=>j.id===id);if(!job)return;
    const convId=adoptJob(job,false);await dropJob(id);
    if(convId){refreshIfShowing(convId);renderAgents();toast("A reply arrived while you were away");}
  };
}
// Another open tab (or the installed app) saved something: mirror it instead of later overwriting it.
if(store.channel)store.channel.onmessage=e=>{
  const {k,v,reload}=e.data||{};
  if(reload){location.reload();return;}
  if(!store.records||typeof k!=="string")return;
  if(v===null)store.records.delete(k);else store.records.set(k,v);
  if(!controller&&!sequence&&(k==="ds_conv_"+currentId||k==="ds_run_"+currentId)){
    const images=pendingImages,draft=input.value;loadConv();pendingImages=images;input.value=draft;renderAttachments();
  }
};
addEventListener("storage",e=>{
  if(controller||sequence||!["ds_agents","ds_groups","ds_workflows"].includes(e.key))return;
  agents=store.agents||agents;groups=normalizeStoredGroups(store.groups,agents);workflows=store.workflows;
  const list=currentKind==="group"?groups:currentKind==="workflow"?workflows:agents;
  if(!list.some(item=>item.id===currentId)){currentKind="agent";currentId=agents[0].id;loadConv();}
  renderAgents();refreshHeader();renderResponders();
});
// Everything lives only in this browser, so nudge (at most every 3 days) when there is no recent backup.
function remindBackup(){
  try{
    const now=Date.now(),last=Number(localStorage.getItem("ds_last_backup"))||0,nagged=Number(localStorage.getItem("ds_backup_nag"))||0;
    if(now-last<14*864e5||now-nagged<3*864e5||!store.bigKeys().some(k=>k.startsWith("ds_conv_")))return;
    localStorage.setItem("ds_backup_nag",String(now));
    setTimeout(()=>toast(last?"No backup in over 2 weeks.":"Your chats exist only in this browser.",{label:"Back up",run:()=>$("#exportBackup").click()}),1500);
  }catch(e){/* Reminder only. */}
}
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
