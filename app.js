"use strict";

/* Covered
   Two modes:
   - Preview mode (no real config.js): data lives only in this
     browser's localStorage. NOT shared, NOT private. For looking.
   - Live mode (config.js filled in): Supabase Auth magic-link
     sign-in + Postgres Row Level Security. Only the two
     allowlisted emails in the database can read or write.
   Sealed note bodies are never sent to the recipient's browser
   until they open the note (enforced by RPCs in schema.sql). */

const NAMES = { toy: "You", kt: "Your person" };
const OTHER = { toy: "kt", kt: "toy" };

const QUESTIONS = [
  "What is one thing you want me to always be honest with you about, even when it is hard?",
  "When life gets heavy, what actually helps you — space, closeness, words, or quiet company?",
  "What is something small I do that makes you feel cared for?",
  "What are you carrying right now that you have not said out loud?",
  "What does feeling chosen look like to you, in everyday life?",
  "What is a fear you have about us that you want us to handle gently?",
  "When do you feel most at peace with me?",
  "What is one way I can support your dreams without adding pressure?",
  "What did love look like in the home you grew up in — and what do you want to do differently?",
  "What is something you are proud of that nobody claps for?",
  "How do you like to be comforted when you are stressed?",
  "What is one thing you need more of from me, and one thing you need less of?",
  "What does a good, ordinary day together look like to you?",
  "What is a memory of us you replay when you need a smile?",
  "Where do you hope we are a year from now — honestly, no pressure?",
  "What is something you have never told anyone that you might tell me someday?",
  "How can we disagree without it turning into distance?",
  "What makes you feel respected by me?",
  "What is one burden you wish you did not have to carry alone?",
  "When you pull away, what is usually going on underneath?",
  "What is a small ritual you would love for us to have?",
  "What do you want me to understand about your past that shapes you now?",
  "How do you know when you are truly loved — what proves it to you?",
  "What is one thing we do well already that you never want us to lose?",
  "If money and time were handled, what would we do this month?",
  "What does rest look like for you, and how can I protect it?",
  "What is something you want us to pray about, hope for, or work toward together?",
  "Finish this sentence: I feel closest to you when…"
];


const DAILY_WORD = [
  { verse: "Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee.", reference: "Isaiah 41:10", prayer: "Lord, remind us today that we are not facing this alone." },
  { verse: "God is our refuge and strength, a very present help in trouble.", reference: "Psalm 46:1", prayer: "God, be our safe place when life feels heavy." },
  { verse: "Come unto me, all ye that labour and are heavy laden, and I will give you rest.", reference: "Matthew 11:28", prayer: "Jesus, teach our hearts how to rest in You." },
  { verse: "Cast thy burden upon the Lord, and he shall sustain thee.", reference: "Psalm 55:22", prayer: "Lord, we place what we cannot carry into Your hands." },
  { verse: "Casting all your care upon him; for he careth for you.", reference: "1 Peter 5:7", prayer: "Thank You for caring about every detail of our lives." },
  { verse: "Be strong and of a good courage; be not afraid, neither be thou dismayed: for the Lord thy God is with thee whithersoever thou goest.", reference: "Joshua 1:9", prayer: "God, give us courage for the next step, not just the whole road." },
  { verse: "The Lord is nigh unto them that are of a broken heart; and saveth such as be of a contrite spirit.", reference: "Psalm 34:18", prayer: "Lord, stay close to the tender places in us." },
  { verse: "They that wait upon the Lord shall renew their strength; they shall mount up with wings as eagles.", reference: "Isaiah 40:31", prayer: "Renew our strength while we wait on You." },
  { verse: "The Lord is my shepherd; I shall not want.", reference: "Psalm 23:1", prayer: "Shepherd us gently through today." },
  { verse: "It is of the Lord’s mercies that we are not consumed, because his compassions fail not. They are new every morning.", reference: "Lamentations 3:22–23", prayer: "Thank You for fresh mercy this morning." },
  { verse: "I will lift up mine eyes unto the hills, from whence cometh my help. My help cometh from the Lord.", reference: "Psalm 121:1–2", prayer: "Help us lift our eyes above the stress." },
  { verse: "Now the God of hope fill you with all joy and peace in believing, that ye may abound in hope.", reference: "Romans 15:13", prayer: "Fill our home and our hearts with hope again." },
  { verse: "For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.", reference: "2 Timothy 1:7", prayer: "Quiet our anxious thoughts and settle our minds." },
  { verse: "Hope thou in God: for I shall yet praise him, who is the health of my countenance, and my God.", reference: "Psalm 42:11", prayer: "Even here, Lord, we choose hope." },
  { verse: "Two are better than one; because they have a good reward for their labour. For if they fall, the one will lift up his fellow.", reference: "Ecclesiastes 4:9–10", prayer: "Teach us to lift each other with patience and love." },
  { verse: "Charity suffereth long, and is kind; charity envieth not; charity vaunteth not itself, is not puffed up.", reference: "1 Corinthians 13:4", prayer: "Make our love patient, kind, and steady." },
  { verse: "Above all these things put on charity, which is the bond of perfectness.", reference: "Colossians 3:14", prayer: "Bind our hearts together in love." },
  { verse: "Commit thy way unto the Lord; trust also in him; and he shall bring it to pass.", reference: "Psalm 37:5", prayer: "We trust You with what we cannot control." },
  { verse: "Trust in the Lord with all thine heart; and lean not unto thine own understanding.", reference: "Proverbs 3:5", prayer: "Guide us when we do not understand the way." },
  { verse: "Thou wilt keep him in perfect peace, whose mind is stayed on thee: because he trusteth in thee.", reference: "Isaiah 26:3", prayer: "Keep our minds in Your perfect peace." },
  { verse: "Truly my soul waiteth upon God: from him cometh my salvation.", reference: "Psalm 62:1", prayer: "Help us wait without losing heart." },
  { verse: "He hath shewed thee, O man, what is good; and what doth the Lord require of thee, but to do justly, and to love mercy, and to walk humbly with thy God?", reference: "Micah 6:8", prayer: "Help us walk humbly and love mercifully today." },
  { verse: "Bear ye one another’s burdens, and so fulfil the law of Christ.", reference: "Galatians 6:2", prayer: "Show us how to carry this season together." },
  { verse: "Let the beauty of the Lord our God be upon us: and establish thou the work of our hands upon us.", reference: "Psalm 90:17", prayer: "Bless the work of our hands and the dreams in our hearts." },
  { verse: "The Lord thy God in the midst of thee is mighty; he will save, he will rejoice over thee with joy.", reference: "Zephaniah 3:17", prayer: "Remind us that we are loved and delighted in." },
  { verse: "Let the words of my mouth, and the meditation of my heart, be acceptable in thy sight, O Lord, my strength, and my redeemer.", reference: "Psalm 19:14", prayer: "Guard our words and soften our hearts toward each other." },
  { verse: "The Lord bless thee, and keep thee: the Lord make his face shine upon thee, and be gracious unto thee.", reference: "Numbers 6:24–25", prayer: "Bless us, keep us, and cover our relationship with grace." },
  { verse: "Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.", reference: "Philippians 4:6", prayer: "We bring our worries to You with grateful hearts." }
];

const DATE_IDEAS = {
  sweet: [
    "Sunset drive with your favorite playlist and no destination.",
    "Coffee and a slow walk somewhere pretty, phones away.",
    "Write each other a short note and trade them over dessert.",
    "Strawberries, something sparkling, and a blanket under the sky.",
    "Visit a bookstore and pick a book for each other.",
    "Golden-hour photos of each other, just because.",
    "Breakfast date before the world wakes up.",
    "Slow dance in the kitchen to one song that is yours."
  ],
  fun: [
    "Arcade rematch — loser buys ice cream.",
    "Thrift-store challenge: best outfit for each other under $15.",
    "Mini golf with ridiculous stakes.",
    "Try a cuisine neither of you has had before.",
    "Karaoke duet, full commitment, no judgment.",
    "Farmers market scavenger hunt for tonight's dinner.",
    "Bowling, but every strike earns a compliment.",
    "Tourist day in your own city — photos at every landmark."
  ],
  flirty: [
    "Candlelit dinner at home, dressed up like it is a reservation.",
    "Dessert first, somewhere dim and pretty.",
    "Slow evening, good music, and questions you have never asked.",
    "A drive at night with the windows down and hands held.",
    "Cook something indulgent together and feed each other bites.",
    "Rooftop or patio drinks as the city lights come on.",
    "Trade massages with a timer — no phones, soft music.",
    "Get ready separately and meet like it is the first date."
  ],
  "stay-in": [
    "Blanket fort, takeout, and a movie one of you loved as a kid.",
    "Cook a comfort meal together, slowly, with music on.",
    "Board game or card game tournament, best of five.",
    "Stargazing from the yard or balcony with hot drinks.",
    "Spa night at home — face masks, foot soaks, zero rushing.",
    "Rewatch the first thing you ever watched together.",
    "Breakfast for dinner and an early night, no alarms.",
    "Build a playlist for each other and just listen, together."
  ]
};

const MOODS = ["Good", "Okay", "Tired", "Stressed", "Heavy", "Hopeful", "Quiet", "Need you"];

const $ = (id) => document.getElementById(id);
const config = window.JUST_US_CONFIG || {};
const configReady =
  typeof config.supabaseUrl === "string" &&
  config.supabaseUrl.startsWith("https://") &&
  !config.supabaseUrl.includes("YOUR-PROJECT") &&
  typeof config.supabaseAnonKey === "string" &&
  config.supabaseAnonKey.length > 20 &&
  !config.supabaseAnonKey.includes("YOUR-");

let preview = !configReady;
let supabase = null;
let me = preview ? (localStorage.getItem("just-us-preview-role") || "toy") : null;

let data = {
  settings: { countdown_label: "", countdown_date: null },
  taps: [],
  moods: [],
  encouragements: [],
  voiceNotes: [],
  notes: [],
  answers: [],
  savedIdeas: [],
  memories: [],
  songs: [],
  prayers: []
};

let selectedMood = "";
let selectedVibe = "sweet";
let currentIdea = "";

function esc(value) {
  return String(value == null ? "" : value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function questionForToday() {
  const dayNumber = Math.floor(Date.now() / 86400000);
  return QUESTIONS[((dayNumber % QUESTIONS.length) + QUESTIONS.length) % QUESTIONS.length];
}

function formatWhen(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" }) +
    " · " + date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

function say(message) {
  $("global-message").textContent = message || "";
}

/* ---------------- Preview store (browser-only) ---------------- */

const PREVIEW_KEY = "just-us-preview-v1";

function previewLoad() {
  try {
    const raw = localStorage.getItem(PREVIEW_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* fresh preview */ }
  return {
    settings: { countdown_label: "", countdown_date: null },
    taps: [], moods: [], encouragements: [], notes: [],
    answers: [], savedIdeas: [], memories: [], songs: [], prayers: []
  };
}

function previewSave() {
  localStorage.setItem(PREVIEW_KEY, JSON.stringify(data));
}

function uid() {
  return (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());
}

/* ---- Repeat protection ----
   Display-only: never deletes data. Collapses the same row id, and
   exact copies from the same person saved within 2 minutes of each
   other (the double-tap / slow-connection duplicate). The same words
   sent again later on purpose still show. */
const DEDUPE_WINDOW_MS = 2 * 60 * 1000;
function dedupeRows(rows, keyOf) {
  const seenIds = new Set();
  const kept = [];
  for (const row of rows || []) {
    if (row && row.id != null) {
      if (seenIds.has(row.id)) continue;
      seenIds.add(row.id);
    }
    const key = keyOf(row);
    const when = Date.parse(row && row.created_at) || 0;
    const isRepeat = key && kept.some((k) => k.key === key && Math.abs(k.when - when) <= DEDUPE_WINDOW_MS);
    if (isRepeat) continue;
    kept.push({ key, when, row });
  }
  return kept.map((k) => k.row);
}
const normText = (v) => String(v == null ? "" : v).trim().replace(/\s+/g, " ").toLowerCase();
function dedupeAll() {
  data.taps = dedupeRows(data.taps, (r) => `${r.from_role}|tap|${r.kind}`);
  data.encouragements = dedupeRows(data.encouragements, (r) => isTagged(r.body, "[voice") ? "" : `${r.from_role}|${normText(r.body)}`);
  data.prayers = dedupeRows(data.prayers, (r) => `${r.from_role}|${normText(r.body)}`);
  data.notes = dedupeRows(data.notes, (r) => r.body ? `${r.from_role}|${r.to_role}|${normText(r.body)}` : "");
  data.memories = dedupeRows(data.memories, (r) => `${r.created_by}|${normText(r.title)}|${normText(r.story)}`);
  data.songs = dedupeRows(data.songs, (r) => `${r.added_by}|${normText(r.title)}|${normText(r.artist)}|${normText(r.why)}`);
  data.savedIdeas = dedupeRows(data.savedIdeas, (r) => `${r.saved_by}|${normText(r.idea)}`);
  data.moods = dedupeRows(data.moods, (r) => `${r.from_role}|${normText(r.mood)}|${normText(r.note)}`);
}

/* In-flight guard: one save at a time per form/button, button shows
   "Saving…" and cannot be tapped again until it finishes. */
const inFlight = new Set();
function guard(key, fn) {
  return async (event) => {
    if (inFlight.has(key)) return;
    inFlight.add(key);
    const form = event && event.target && event.target.tagName === "FORM" ? event.target : null;
    const btn = form ? form.querySelector('button[type="submit"], button:not([type])')
      : (event && event.currentTarget && event.currentTarget.tagName === "BUTTON" ? event.currentTarget : null);
    const label = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "Saving…"; }
    try { await fn(event); }
    finally {
      inFlight.delete(key);
      if (btn) { btn.disabled = false; btn.textContent = label; }
    }
  };
}

/* ---------------- Data loading ---------------- */

async function loadAll() {
  if (preview) {
    const stored = previewLoad();
    data = stored;
    // Simulate sealed behavior in preview: recipient sees no body.
    data.notes = stored.notes.map((n) => ({
      ...n,
      body: (n.opened_at || n.from_role === me) ? n.body : null,
      _sealedBody: n.body
    }));
    data.voiceNotes = (stored.encouragements || []).filter((n) => isTagged(n.body, "[voice-note]") || isTagged(n.body, "[voice] ")).map((n) => ({ ...n, kind: isTagged(n.body, "[voice-note]") ? "data" : "legacy" }));
    renderAll();
    return;
  }

  const [settings, taps, moods, encouragements, voiceData, voiceLegacy, notes, answers, ideas, memories, songs] =
    await Promise.all([
      supabase.from("settings").select("*").eq("id", 1).single(),
      supabase.from("taps").select("*").order("created_at", { ascending: false }).limit(60),
      supabase.from("mood_checkins").select("*").order("created_at", { ascending: false }).limit(20),
      supabase.from("encouragement_notes").select("*").not("body", "like", "[voice%").not("body", "like", "[vc]%").order("created_at", { ascending: false }).limit(30),
      supabase.from("encouragement_notes").select("id,from_role,created_at,body").like("body", "[voice-note]%").order("created_at", { ascending: false }).limit(20),
      supabase.from("encouragement_notes").select("id,from_role,created_at,body").like("body", "[voice] %").order("created_at", { ascending: false }).limit(20),
      supabase.rpc("list_love_notes"),
      supabase.from("question_answers").select("*").eq("day", todayKey()),
      supabase.from("saved_date_ideas").select("*").order("created_at", { ascending: false }).limit(30),
      supabase.from("memories").select("*").order("created_at", { ascending: false }).limit(50),
      supabase.from("songs").select("*").order("created_at", { ascending: false }).limit(50)
    ]);

  const firstError = [settings, taps, moods, encouragements, voiceData, voiceLegacy, notes, answers, ideas, memories, songs]
    .find((r) => r.error);
  if (firstError) throw firstError.error;

  data.settings = settings.data || { countdown_label: "", countdown_date: null };
  data.taps = taps.data || [];
  data.moods = moods.data || [];
  data.encouragements = encouragements.data || [];
  data.voiceNotes = [...(voiceData.data || []).map((n) => ({ ...n, kind: "data" })),
    ...(voiceLegacy.data || []).map((n) => ({ ...n, kind: "legacy" }))]
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  data.notes = notes.data || [];
  data.answers = answers.data || [];
  data.savedIdeas = ideas.data || [];
  data.memories = memories.data || [];
  data.songs = songs.data || [];
  const prayers = await supabase.from("prayer_requests").select("*").order("created_at", { ascending: false }).limit(30);
  data.prayers = prayers.error ? [] : (prayers.data || []);
  data.prayersReady = !prayers.error;
  renderAll();
}

async function notifyPartner(kind) {
  if (preview || !supabase) return;
  try {
    await supabase.functions.invoke("notify-partner", { body: { kind } });
  } catch (e) { /* alerts are a bonus; never block the moment */ }
}

async function refresh(message) {
  try {
    await loadAll();
    if (message) say(message);
  } catch (err) {
    say("Something hiccuped loading your space. " + (err.message || ""));
  }
}

/* ---------------- Rendering ---------------- */

let countdownTimer = null;
function renderCountdown() {
  const { countdown_label, countdown_date, countdown_at } = data.settings || {};
  const line = $("countdown-line");
  const label = countdown_label || "Us";
  if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
  if (countdown_at) {
    const target = new Date(countdown_at);
    const tick = () => {
      const diff = target - new Date();
      if (diff <= 0) {
        line.textContent = `It’s time: ${label} 🤎`;
        if (countdownTimer) clearInterval(countdownTimer);
        return;
      }
      const totalMinutes = Math.floor(diff / 60000);
      const days = Math.floor(totalMinutes / 1440);
      const hours = Math.floor((totalMinutes % 1440) / 60);
      const minutes = totalMinutes % 60;
      const parts = [];
      if (days) parts.push(`${days} day${days === 1 ? "" : "s"}`);
      if (hours) parts.push(`${hours} hour${hours === 1 ? "" : "s"}`);
      parts.push(`${minutes} minute${minutes === 1 ? "" : "s"}`);
      line.textContent = `${parts.join(", ")} until ${label} 🤎`;
    };
    tick();
    countdownTimer = setInterval(tick, 30000);
  } else if (!countdown_date) {
    line.textContent = "No countdown set — and that’s okay. Being here is enough.";
  } else {
    const target = new Date(countdown_date + "T12:00:00");
    const now = new Date();
    const days = Math.round((target - new Date(todayKey(now) + "T12:00:00")) / 86400000);
    if (days > 1) line.textContent = `${days} days until ${label} 🤎`;
    else if (days === 1) line.textContent = `Tomorrow: ${label} 🤎`;
    else if (days === 0) line.textContent = `Today is the day: ${label} 🤎`;
    else line.textContent = `${label} — a memory worth keeping 🤎`;
  }
  $("countdown-label").value = countdown_label || "";
  $("countdown-date").value = countdown_date || (countdown_at ? todayKey(new Date(countdown_at)) : "");
  if ($("countdown-time")) {
    $("countdown-time").value = countdown_at
      ? new Date(countdown_at).toTimeString().slice(0, 5)
      : "";
  }
}

function renderTaps() {
  const today = todayKey();
  const todays = data.taps.filter((t) => todayKey(new Date(t.created_at)) === today);
  const count = (role, kind) => todays.filter((t) => t.from_role === role && t.kind === kind).length;
  const parts = [];
  for (const role of ["toy", "kt"]) {
    const thinking = count(role, "thinking");
    const support = count(role, "support");
    if (thinking) parts.push(`${NAMES[role]} thought of you ${thinking}× today`);
    if (support) parts.push(`${NAMES[role]} said “I’m here” ${support}× today`);
  }
  $("tap-counts").textContent = parts.length ? parts.join(" · ") : "No taps yet today. The first one is yours to send.";
}

function entryHtml(meta, bodyHtml, extraHtml = "") {
  return `<article class="entry"><p class="meta">${esc(meta)}</p>${bodyHtml}${extraHtml}</article>`;
}

const isTagged = (body, tag) => String(body || "").startsWith(tag);
function renderEncouragements() {
  const rows = data.encouragements.filter((n) => !isTagged(n.body, "[gratitude]") && !isTagged(n.body, "[voice]"));
  $("encouragement-list").innerHTML = rows.length
    ? rows.map((n) => entryHtml(
        `${NAMES[n.from_role]} · ${formatWhen(n.created_at)}`,
        `<p>${esc(n.body)}</p>`,
        n.from_role === me ? `<button class="btn btn-ghost" data-action="delete-encouragement" data-id="${esc(n.id)}" type="button">Remove</button>` : ""
      )).join("")
    : `<p class="soft">Nothing here yet. The first kind word could be yours.</p>`;
}

function renderMoods() {
  const latest = {};
  for (const mood of data.moods.filter((m) => !String(m.mood).startsWith("Heavy "))) {
    if (!latest[mood.from_role]) latest[mood.from_role] = mood;
  }
  const roles = ["toy", "kt"].filter((r) => latest[r]);
  $("mood-latest").innerHTML = roles.length
    ? roles.map((r) => entryHtml(
        `${NAMES[r]} · ${formatWhen(latest[r].created_at)}`,
        `<p><strong>${esc(latest[r].mood)}</strong>${latest[r].note ? ` — ${esc(latest[r].note)}` : ""}</p>`
      )).join("")
    : `<p class="soft">No check-ins yet. No rush.</p>`;
}

function renderSealedBanner() {
  const waiting = data.notes.filter((n) => !n.opened_at && n.from_role !== me);
  const banner = $("sealed-banner");
  const badge = $("notes-badge");
  const quickBadge = $("quick-notes-badge");
  if (!banner || !badge) return;
  if (!waiting.length) {
    banner.dataset.waiting = "";
    banner.hidden = true;
    badge.hidden = true;
    if (quickBadge) quickBadge.hidden = true;
    return;
  }
  const first = waiting[0];
  $("sealed-banner-heading").textContent = `${NAMES[first.from_role]} sealed a note for you`;
  $("sealed-banner-copy").textContent = waiting.length > 1
    ? `${waiting.length} sealed notes are waiting. Open them whenever you’re ready. No rush, ever.`
    : "Open it whenever you’re ready. No rush, ever.";
  $("sealed-banner-open").dataset.id = first.id;
  banner.dataset.waiting = sessionStorage.getItem("just-us-sealed-later") === first.id ? "" : "1";
  banner.hidden = !banner.dataset.waiting || activeTab !== "today";
  badge.textContent = String(waiting.length);
  badge.hidden = false;
  if (quickBadge) quickBadge.hidden = false;
}

function renderNotes() {
  renderSealedBanner();
  $("notes-list").innerHTML = data.notes.length
    ? data.notes.map((n) => {
        const mine = n.from_role === me;
        const sealedForMe = !n.opened_at && !mine;
        if (sealedForMe) {
          return `<article class="entry sealed">
            <p class="meta">Sealed for you · from ${esc(NAMES[n.from_role])} · ${esc(formatWhen(n.created_at))}</p>
            <p>Something written just for you is waiting. Open it whenever your heart is ready — there is no deadline on love.</p>
            <button class="btn btn-gold" data-action="open-note" data-id="${esc(n.id)}" type="button">Open when you’re ready</button>
          </article>`;
        }
        const status = n.opened_at ? `Opened ${formatWhen(n.opened_at)}` : "Sealed, waiting for them";
        return entryHtml(
          `${NAMES[n.from_role]} → ${NAMES[n.to_role]} · ${status}`,
          `<p>${esc(n.body || "")}</p>`,
          mine ? `<button class="btn btn-ghost" data-action="delete-note" data-id="${esc(n.id)}" type="button">Remove</button>` : ""
        );
      }).join("")
    : `<p class="soft">No sealed notes yet.</p>`;
}


function renderDailyWord() {
  const now = new Date();
  const dayNumber = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
  const word = DAILY_WORD[((dayNumber % DAILY_WORD.length) + DAILY_WORD.length) % DAILY_WORD.length];
  $("daily-verse").textContent = `“${word.verse}”`;
  $("daily-reference").textContent = word.reference;
  $("daily-prayer").textContent = word.prayer;
}

function renderQuestion() {
  $("question-text").textContent = questionForToday();
  const byRole = {};
  for (const a of data.answers) byRole[a.from_role] = a;
  $("question-answers").innerHTML = ["toy", "kt"].map((role) => byRole[role]
    ? entryHtml(`${NAMES[role]} answered`, `<p>${esc(byRole[role].body)}</p>`)
    : entryHtml(`${NAMES[role]}`, `<p class="soft">Hasn’t answered — and that’s allowed.</p>`)
  ).join("");
  if (byRole[me] && document.activeElement !== $("question-body")) {
    $("question-body").value = byRole[me].body;
  }
}

function renderIdeas() {
  $("date-saved").innerHTML = data.savedIdeas.length
    ? data.savedIdeas.map((i) => entryHtml(
        `Kept idea · ${i.vibe} · saved by ${NAMES[i.saved_by]}`,
        `<p>${esc(i.idea)}</p>`,
        `<button class="btn btn-ghost" data-action="delete-idea" data-id="${esc(i.id)}" type="button">Remove</button>`
      )).join("")
    : "";
}

function renderMemories() {
  $("memories-list").innerHTML = data.memories.length
    ? data.memories.map((m) => entryHtml(
        `${m.memory_date || formatWhen(m.created_at)} · kept by ${NAMES[m.created_by]}`,
        `<p><strong>${esc(m.title)}</strong></p>${m.story ? `<p>${esc(m.story)}</p>` : ""}`,
        m.created_by === me ? `<button class="btn btn-ghost" data-action="delete-memory" data-id="${esc(m.id)}" type="button">Remove</button>` : ""
      )).join("")
    : `<p class="soft">Your first memory together goes here, whenever you’re ready.</p>`;
}

function renderSongs() {
  const rows = data.songs.filter((x) => !isTagged(x.why, "[song-of-day]"));
  $("songs-list").innerHTML = rows.length
    ? rows.map((s) => {
        const safeUrl = /^https?:\/\//i.test(s.url || "") ? s.url : "";
        return entryHtml(
          `Added by ${NAMES[s.added_by]}`,
          `<p><strong>${esc(s.title)}</strong>${s.artist ? ` — ${esc(s.artist)}` : ""}</p>
           ${s.why ? `<p>${esc(s.why)}</p>` : ""}
           ${safeUrl ? `<p><a href="${esc(safeUrl)}" target="_blank" rel="noopener noreferrer">Listen together</a></p>` : ""}`,
          s.added_by === me ? `<button class="btn btn-ghost" data-action="delete-song" data-id="${esc(s.id)}" type="button">Remove</button>` : ""
        );
      }).join("")
    : `<p class="soft">No songs yet. Add the one that sounds like y’all.</p>`;
}


function renderPrayers() {
  const list = $("prayer-list");
  if (!list) return;
  if (!preview && data.prayersReady === false) {
    list.innerHTML = `<p class="soft">Prayer requests are almost ready — one small setup step is left.</p>`;
    return;
  }
  const prayerRows = (data.prayers || []).filter((x) => !isTagged(x.body, "[answered]"));
  list.innerHTML = prayerRows.length
    ? prayerRows.map((p) => {
        const prayed = p.prayed_at
          ? `<p class="soft small">${esc(NAMES[p.prayed_by] || "Your person")} prayed for this · ${esc(formatWhen(p.prayed_at))}</p>`
          : "";
        const action = p.from_role !== me && !p.prayed_at
          ? `<button class="btn btn-gold" data-action="prayed" data-id="${esc(p.id)}" type="button">I prayed for you</button>`
          : "";
        const remove = p.from_role === me
          ? `<button class="btn btn-ghost" data-action="delete-prayer" data-id="${esc(p.id)}" type="button">Remove</button>`
          : "";
        return entryHtml(
          `${NAMES[p.from_role]} asked for prayer · ${formatWhen(p.created_at)}`,
          `<p>${esc(p.body)}</p>${prayed}`,
          action + remove
        );
      }).join("")
    : `<p class="soft">No prayer requests yet. This is a safe place to ask.</p>`;
}


function renderHeavy() {
  const el = $("heavy-latest"); if (!el) return;
  const latest = {};
  for (const m of data.moods) if (String(m.mood).startsWith("Heavy ") && !latest[m.from_role]) latest[m.from_role] = m;
  const roles = ["toy", "kt"].filter((r) => latest[r]);
  el.innerHTML = roles.length ? roles.map((r) => entryHtml(
    `${NAMES[r]} · ${formatWhen(latest[r].created_at)}`,
    `<p>🌙 Today feels <strong>${esc(latest[r].mood.replace("Heavy ", ""))}</strong> heavy.</p>`)).join("")
    : `<p class="soft">Nobody has shared yet. No pressure to.</p>`;
}
function renderGratitude() {
  const rows = data.encouragements.filter((n) => isTagged(n.body, "[gratitude]"));
  $("gratitude-count").textContent = rows.length ? `${rows.length} little good thing${rows.length === 1 ? "" : "s"} in the jar` : "Every note stays between the two of you";
  $("gratitude-list").innerHTML = rows.length ? rows.map((n) => entryHtml(
    `${NAMES[n.from_role]} · ${formatWhen(n.created_at)}`,
    `<p>✨ ${esc(n.body.replace("[gratitude] ", ""))}</p>`,
    n.from_role === me ? `<button class="btn btn-ghost" data-action="delete-encouragement" data-id="${esc(n.id)}" type="button">Remove</button>` : ""
  )).join("") : `<p class="soft">The jar is empty for now. One small good thing starts it.</p>`;
}
function renderAnswered() {
  const rows = (data.prayers || []).filter((x) => isTagged(x.body, "[answered]"));
  $("answered-list").innerHTML = rows.length ? rows.map((x) => entryHtml(
    `${NAMES[x.from_role]} · ${formatWhen(x.created_at)}`,
    `<p>🙏🏾 <strong>Answered.</strong> ${esc(x.body.replace("[answered] ", ""))}</p>`,
    x.from_role === me ? `<button class="btn btn-ghost" data-action="delete-prayer" data-id="${esc(x.id)}" type="button">Remove</button>` : ""
  )).join("") : `<p class="soft">When a prayer is answered, mark it here together.</p>`;
}
function renderSongDay() {
  const rows = data.songs.filter((x) => isTagged(x.why, "[song-of-day]"));
  const latest = rows[0];
  $("song-day-latest").innerHTML = latest ? entryHtml(
    `${NAMES[latest.added_by]} dedicated · ${formatWhen(latest.created_at)}`,
    `<p>🎵 <strong>${esc(latest.title)}</strong>${latest.artist ? ` — ${esc(latest.artist)}` : ""}</p>${latest.why.replace("[song-of-day] ", "") ? `<p>${esc(latest.why.replace("[song-of-day] ", ""))}</p>` : ""}`,
    latest.added_by === me ? `<button class="btn btn-ghost" data-action="delete-song" data-id="${esc(latest.id)}" type="button">Remove</button>` : ""
  ) : `<div class="feature-item"><span>🎵</span><div><strong>No song yet today</strong><small>Leave one for your person</small></div></div>`;
}
function parseVoiceHeader(body) {
  const parts = String(body || "").replace("[voice-note] ", "").split("|");
  return { voiceId: parts[0] || "", mime: parts[1] || "audio/webm", total: Number(parts[2]) || 0 };
}
async function renderVoice() {
  const rows = data.voiceNotes || [];
  const el = $("voice-list"); if (!el) return;
  if (!rows.length) { el.innerHTML = `<p class="soft">No voice notes yet. Hearing each other is one tap away.</p>`; return; }
  el.innerHTML = rows.map((n) => entryHtml(
    `${NAMES[n.from_role]} · ${formatWhen(n.created_at)}`,
    n.kind === "legacy"
      ? `<p>🎙️ A voice note is waiting</p><audio controls preload="none" data-voice-path="${esc(String(n.body || "").replace("[voice] ", ""))}"></audio>`
      : `<p>🎙️ A voice note is waiting</p><button class="btn btn-gold" data-action="play-voice" data-id="${esc(n.id)}" type="button">▶ Play voice note</button><audio controls preload="none" hidden data-voice-audio="${esc(n.id)}"></audio><p class="message" data-voice-msg="${esc(n.id)}" role="status"></p>`,
    n.from_role === me ? (n.kind === "data"
      ? `<button class="btn btn-ghost" data-action="delete-voice" data-id="${esc(n.id)}" data-voice-id="${esc(parseVoiceHeader(n.body).voiceId)}" type="button">Remove</button>`
      : `<button class="btn btn-ghost" data-action="delete-encouragement" data-id="${esc(n.id)}" type="button">Remove</button>`) : ""
  )).join("");
  if (!preview && supabase) {
    for (const audio of el.querySelectorAll("audio[data-voice-path]")) {
      const { data: signed } = await supabase.storage.from("voice-notes").createSignedUrl(audio.dataset.voicePath, 3600);
      if (signed && signed.signedUrl) audio.src = signed.signedUrl;
    }
  }
}
async function playVoiceNote(id, btn) {
  const audio = document.querySelector(`audio[data-voice-audio="${CSS.escape(id)}"]`);
  const msg = document.querySelector(`[data-voice-msg="${CSS.escape(id)}"]`);
  const header = (data.voiceNotes || []).find((n) => String(n.id) === String(id));
  if (!audio || !header) return;
  try {
    if (btn) { btn.disabled = true; btn.textContent = "Loading…"; }
    const { voiceId, mime, total } = parseVoiceHeader(header.body);
    let chunkRows = [];
    if (preview) {
      chunkRows = (data.encouragements || []).filter((n) => isTagged(n.body, `[vc] ${voiceId}|`));
    } else {
      const { data: rows, error } = await supabase.from("encouragement_notes")
        .select("body").like("body", `[vc] ${voiceId}|%`).limit(1000);
      if (error) throw error;
      chunkRows = rows || [];
    }
    const chunks = chunkRows.map((n) => {
      const rest = n.body.slice(`[vc] ${voiceId}|`.length);
      const sep = rest.indexOf("|");
      return { idx: Number(rest.slice(0, sep)), data: rest.slice(sep + 1) };
    }).sort((a, b) => a.idx - b.idx);
    if (!chunks.length || (total && chunks.length !== total)) throw new Error("incomplete");
    audio.src = `data:${mime};base64,${chunks.map((c) => c.data).join("")}`;
    audio.hidden = false;
    if (btn) btn.hidden = true;
    await audio.play().catch(() => {});
  } catch (err) {
    if (msg) msg.textContent = "That voice note didn't load. Tap Play to try again.";
    if (btn) { btn.disabled = false; btn.textContent = "▶ Play voice note"; }
  }
}
async function deleteVoiceNote(id, voiceId) {
  if (!window.confirm("Remove this voice note? This cannot be undone.")) return;
  try {
    if (preview) {
      data.encouragements = data.encouragements.filter((n) => String(n.id) !== String(id) && !isTagged(n.body, `[vc] ${voiceId}|`));
      previewSave(); await loadAll();
    } else {
      const delChunks = await supabase.from("encouragement_notes").delete().like("body", `[vc] ${voiceId}|%`);
      if (delChunks.error) throw delChunks.error;
      const delHeader = await supabase.from("encouragement_notes").delete().eq("id", id);
      if (delHeader.error) throw delHeader.error;
      await refresh();
    }
    say("Removed.");
  } catch (err) { say("Couldn't remove that. " + (err.message || "")); }
}
function renderNewFeatures() { renderHeavy(); renderGratitude(); renderAnswered(); renderSongDay(); renderVoice(); }


/* Simple tabs preview: one calm screen at a time */
const TAB_SECTIONS = {
  today: ["waiting", "sealed-banner", "quick-actions", "scripture", "taps", "heavy"],
  us: ["prayer", "question", "voice", "encouragement", "mood", "gratitude", "prayer-answered", "calm"],
  notes: ["notes", "open-when"],
  more: ["date-jar", "memories", "songs", "song-day", "countdown"]
};
let activeTab = "today";

function assignTabs() {
  const byHeading = {
    "encouragement-heading": "encouragement",
    "mood-heading": "mood",
    "calm-heading": "calm",
    "memories-heading": "memories",
    "songs-heading": "songs",
    "countdown-heading": "countdown"
  };
  document.querySelectorAll("#app > section").forEach((section) => {
    if (!section.id && byHeading[section.getAttribute("aria-labelledby")]) {
      section.id = byHeading[section.getAttribute("aria-labelledby")];
    }
    if (section.classList.contains("quick-actions")) section.id = "quick-actions";
    for (const [tab, ids] of Object.entries(TAB_SECTIONS)) {
      if (ids.includes(section.id)) section.dataset.tab = tab;
    }
  });
}

function showTab(tab, targetId) {
  activeTab = tab;
  document.querySelectorAll("#app > section").forEach((section) => {
    const inTab = section.dataset.tab === tab;
    if (section.id === "sealed-banner") {
      section.hidden = !inTab || !section.dataset.waiting;
    } else {
      section.hidden = !inTab;
    }
  });
  document.querySelectorAll("[data-tab-target]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.tabTarget === tab));
  });
  const auth = $("auth-card");
  if (auth && document.body.classList.contains("signed-in")) {
    auth.hidden = tab !== "more";
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (targetId) {
    setTimeout(() => document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  }
}

function renderWaiting() {
  const list = $("waiting-list");
  if (!list || !me) return;
  const sealed = data.notes.filter((n) => !n.opened_at && n.from_role !== me).length;
  const prayers = (data.prayers || []).filter((p) => p.from_role !== me && !p.prayed_by).length;
  const questionWaiting = !(data.answers || []).some((a) => a.from_role === me);
  const items = [];
  if (sealed) items.push(["notes", "notes", `${sealed} sealed note${sealed === 1 ? "" : "s"} waiting`, "Open when you’re ready"]);
  if (prayers) items.push(["us", "prayer", `${prayers} prayer request${prayers === 1 ? "" : "s"}`, "Cover them in prayer"]);
  if (questionWaiting) items.push(["us", "question", "Today’s question", "Only if you feel like it"]);
  list.innerHTML = items.length
    ? items.map(([tab, target, title, sub]) => `<button class="waiting-item" type="button" data-go-tab="${tab}" data-go-target="${target}"><span>${esc(title)}</span><small>${esc(sub)}</small></button>`).join("")
    : `<p class="soft">Nothing needs you right now. Breathe easy.</p>`;
}

function renderAll() {
  dedupeAll();
  renderCountdown();
  renderTaps();
  renderDailyWord();
  renderPrayers();
  renderEncouragements();
  renderMoods();
  renderNotes();
  renderQuestion();
  renderIdeas();
  renderMemories();
  renderSongs();
  renderNewFeatures();
  renderWaiting();
  showTab(activeTab);
  $("preview-toy").setAttribute("aria-pressed", String(me === "toy"));
  $("preview-kt").setAttribute("aria-pressed", String(me === "kt"));
}

/* ---------------- Actions ---------------- */

async function sendTap(kind) {
  const status = $("tap-status");
  try {
    if (preview) {
      data.taps.unshift({ id: uid(), from_role: me, kind, created_at: new Date().toISOString() });
      previewSave(); renderTaps();
    } else {
      const { error } = await supabase.from("taps").insert({ from_role: me, kind });
      if (error) throw error;
      await refresh();
    }
    status.textContent = kind === "thinking"
      ? `Sent. ${NAMES[OTHER[me]]} will see you were thinking of them. 🤎`
      : `Sent. ${NAMES[OTHER[me]]} knows you’re here — no reply owed. 🤎`;
    notifyPartner("tap");
  } catch (err) {
    status.textContent = "That tap didn’t go through. " + (err.message || "");
  }
}


async function submitPrayerRequest(body) {
  const clean = String(body || "").trim();
  if (!clean) return;
  try {
    if (preview) {
      data.prayers = data.prayers || [];
      data.prayers.unshift({ id: uid(), from_role: me, body: clean, prayed_by: null, prayed_at: null, created_at: new Date().toISOString() });
      previewSave(); renderPrayers();
    } else {
      const { error } = await supabase.from("prayer_requests").insert({ from_role: me, body: clean });
      if (error) throw error;
      await refresh();
    }
    $("prayer-body").value = "";
    $("prayer-status").textContent = `Left for ${NAMES[OTHER[me]]}. You don’t have to carry this alone. 🤎`;
    notifyPartner("prayer");
  } catch (err) {
    $("prayer-status").textContent = "That prayer request didn’t save yet. " + (err.message || "");
  }
}

async function markPrayed(id) {
  try {
    if (preview) {
      const item = (data.prayers || []).find((p) => p.id === id);
      if (item) { item.prayed_by = me; item.prayed_at = new Date().toISOString(); }
      previewSave(); renderPrayers();
    } else {
      const { error } = await supabase.from("prayer_requests")
        .update({ prayed_by: me, prayed_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
      await refresh();
    }
    $("prayer-status").textContent = `Covered in prayer. ${NAMES[OTHER[me]]} will see you prayed. 🤎`;
  } catch (err) {
    $("prayer-status").textContent = "That didn’t save yet. " + (err.message || "");
  }
}

async function submitEncouragement(event) {
  event.preventDefault();
  const body = $("encouragement-body").value.trim();
  if (!body) return;
  try {
    if (preview) {
      data.encouragements.unshift({ id: uid(), from_role: me, body, created_at: new Date().toISOString() });
      previewSave(); renderEncouragements();
    } else {
      const { error } = await supabase.from("encouragement_notes").insert({ from_role: me, body });
      if (error) throw error;
      await refresh();
    }
    $("encouragement-body").value = "";
    say("Encouragement left where they’ll find it. 🤎"); notifyPartner("encouragement");
  } catch (err) { say("Couldn’t save that. " + (err.message || "")); }
}

async function submitMood(event) {
  event.preventDefault();
  if (!selectedMood) { say("Pick the word that fits today — one tap is enough."); return; }
  const note = $("mood-note").value.trim();
  try {
    if (preview) {
      data.moods.unshift({ id: uid(), from_role: me, mood: selectedMood, note, created_at: new Date().toISOString() });
      previewSave(); renderMoods();
    } else {
      const { error } = await supabase.from("mood_checkins").insert({ from_role: me, mood: selectedMood, note });
      if (error) throw error;
      await refresh();
    }
    $("mood-note").value = "";
    say("Checked in. Thank you for being honest here.");
  } catch (err) { say("Couldn’t check in. " + (err.message || "")); }
}

async function submitNote(event) {
  event.preventDefault();
  const body = $("note-body").value.trim();
  if (!body) return;
  try {
    if (preview) {
      data.notes.unshift({
        id: uid(), from_role: me, to_role: OTHER[me], body,
        opened_at: null, created_at: new Date().toISOString()
      });
      previewSave();
      await loadAll();
    } else {
      const { error } = await supabase.rpc("create_love_note", { p_body: body });
      if (error) throw error;
      await refresh();
    }
    $("note-body").value = "";
    say(`Sealed for ${NAMES[OTHER[me]]}. It stays hidden until they choose to open it. 💌`); notifyPartner("sealed-note");
  } catch (err) { say("Couldn’t seal that note. " + (err.message || "")); }
}

async function openNote(id) {
  try {
    if (preview) {
      const stored = previewLoad();
      const note = stored.notes.find((n) => n.id === id);
      if (note && !note.opened_at) note.opened_at = new Date().toISOString();
      localStorage.setItem(PREVIEW_KEY, JSON.stringify(stored));
      await loadAll();
    } else {
      const { error } = await supabase.rpc("open_love_note", { p_note_id: id });
      if (error) throw error;
      await refresh();
    }
    say("Opened. Take your time with those words. 🤎");
  } catch (err) { say("Couldn’t open that note. " + (err.message || "")); }
}

async function submitAnswer(event) {
  event.preventDefault();
  const body = $("question-body").value.trim();
  if (!body) return;
  const day = todayKey();
  const question = questionForToday();
  try {
    if (preview) {
      data.answers = data.answers.filter((a) => !(a.day === day && a.from_role === me));
      data.answers.push({ day, from_role: me, question_text: question, body });
      previewSave(); renderQuestion();
    } else {
      const { error } = await supabase.from("question_answers").upsert(
        { day, from_role: me, question_text: question, body, updated_at: new Date().toISOString() },
        { onConflict: "day,from_role" }
      );
      if (error) throw error;
      await refresh();
    }
    say("Answer saved. Honest beats perfect, every time.");
  } catch (err) { say("Couldn’t save your answer. " + (err.message || "")); }
}

function drawIdea() {
  const list = DATE_IDEAS[selectedVibe];
  let next = list[Math.floor(Math.random() * list.length)];
  if (list.length > 1) {
    while (next === currentIdea) next = list[Math.floor(Math.random() * list.length)];
  }
  currentIdea = next;
  $("date-idea").textContent = currentIdea;
  $("date-save").hidden = false;
}

async function saveIdea() {
  if (!currentIdea) return;
  try {
    if (preview) {
      data.savedIdeas.unshift({ id: uid(), vibe: selectedVibe, idea: currentIdea, saved_by: me, created_at: new Date().toISOString() });
      previewSave(); renderIdeas();
    } else {
      const { error } = await supabase.from("saved_date_ideas")
        .insert({ vibe: selectedVibe, idea: currentIdea, saved_by: me });
      if (error) throw error;
      await refresh();
    }
    say("Kept in the Date Jar for whenever. 🤎");
  } catch (err) { say("Couldn’t keep that idea. " + (err.message || "")); }
}

async function submitMemory(event) {
  event.preventDefault();
  const title = $("memory-title").value.trim();
  if (!title) { say("Give the memory a little title first."); return; }
  const payload = {
    title,
    story: $("memory-story").value.trim(),
    memory_date: $("memory-date").value || null,
    created_by: me
  };
  try {
    if (preview) {
      data.memories.unshift({ id: uid(), ...payload, created_at: new Date().toISOString() });
      previewSave(); renderMemories();
    } else {
      const { error } = await supabase.from("memories").insert(payload);
      if (error) throw error;
      await refresh();
    }
    event.target.reset();
    say("Memory kept. 🤎");
  } catch (err) { say("Couldn’t keep that memory. " + (err.message || "")); }
}

async function submitSong(event) {
  event.preventDefault();
  const title = $("song-title").value.trim();
  if (!title) { say("What’s the song called?"); return; }
  const payload = {
    title,
    artist: $("song-artist").value.trim(),
    why: $("song-why").value.trim(),
    url: $("song-url").value.trim(),
    added_by: me
  };
  try {
    if (preview) {
      data.songs.unshift({ id: uid(), ...payload, created_at: new Date().toISOString() });
      previewSave(); renderSongs();
    } else {
      const { error } = await supabase.from("songs").insert(payload);
      if (error) throw error;
      await refresh();
    }
    event.target.reset();
    say("Added to Our Soundtrack. 🎶");
  } catch (err) { say("Couldn’t add that song. " + (err.message || "")); }
}

async function saveCountdown(label, date, time = "") {
  try {
    if (preview) {
      data.settings = { countdown_label: label, countdown_date: date, countdown_at: date && time ? new Date(`${date}T${time}:00`).toISOString() : null };
      previewSave(); renderCountdown();
    } else {
      const { error } = await supabase.from("settings")
        .update({ countdown_label: label, countdown_date: date, countdown_at: date && time ? new Date(`${date}T${time}:00`).toISOString() : null, updated_by: me, updated_at: new Date().toISOString() })
        .eq("id", 1);
      if (error) throw error;
      await refresh();
    }
    say(date ? "Countdown saved. Something sweet to look toward. 🤎" : "Countdown cleared. No pressure, ever.");
  } catch (err) { say("Couldn’t save the countdown. " + (err.message || "")); }
}

async function deleteRow(action, id) {
  if (!window.confirm("Remove this message? This cannot be undone.")) return;
  const tables = {
    "delete-encouragement": ["encouragement_notes", "encouragements"],
    "delete-prayer": ["prayer_requests", "prayers"],
    "delete-idea": ["saved_date_ideas", "savedIdeas"],
    "delete-memory": ["memories", "memories"],
    "delete-song": ["songs", "songs"]
  };
  if (action === "delete-note" && !preview) {
    say("Sealed-note removal needs one private setup step first, so nothing was deleted.");
    return;
  }
  if (action === "delete-note") {
    data.notes = data.notes.filter((row) => row.id !== id);
    previewSave(); renderAll(); say("Removed."); return;
  }
  const [table, key] = tables[action];
  try {
    if (preview) {
      data[key] = data[key].filter((row) => row.id !== id); data.voiceNotes = (data.voiceNotes || []).filter((row) => row.id !== id);
      previewSave(); renderAll();
    } else {
      const { error } = await supabase.from(table).delete().eq("id", id);
      if (error) throw error;
      await refresh();
    }
    say("Removed.");
  } catch (err) { say("Couldn’t remove that. " + (err.message || "")); }
}


async function insertTagged(kind, payload, previewApply, doneMessage, statusId) {
  try {
    if (preview) { previewApply(); previewSave(); renderAll(); }
    else {
      const { error } = await supabase.from(payload.table).insert(payload.row);
      if (error) throw error;
      await refresh();
    }
    if (statusId) $(statusId).textContent = doneMessage; else say(doneMessage);
    notifyPartner(kind);
    return true;
  } catch (err) {
    const msg = "That didn’t save yet. " + (err.message || "");
    if (statusId) $(statusId).textContent = msg; else say(msg);
    return false;
  }
}
async function shareHeavy() {
  const value = $("heavy-slider").value;
  await insertTagged("heavy",
    { table: "mood_checkins", row: { from_role: me, mood: `Heavy ${value}/10`, note: "" } },
    () => data.moods.unshift({ id: uid(), from_role: me, mood: `Heavy ${value}/10`, note: "", created_at: new Date().toISOString() }),
    "Shared quietly. No reply owed. 🌙", "heavy-status");
}
async function submitGratitude(event) {
  event.preventDefault();
  const body = $("gratitude-body").value.trim(); if (!body) return;
  const ok = await insertTagged("gratitude",
    { table: "encouragement_notes", row: { from_role: me, body: `[gratitude] ${body}` } },
    () => data.encouragements.unshift({ id: uid(), from_role: me, body: `[gratitude] ${body}`, created_at: new Date().toISOString() }),
    "Added to the jar. ✨");
  if (ok) $("gratitude-body").value = "";
}
async function submitAnswered(event) {
  event.preventDefault();
  const body = $("answered-body").value.trim() || "Thank You, Lord.";
  const ok = await insertTagged("prayer-answered",
    { table: "prayer_requests", row: { from_role: me, body: `[answered] ${body}` } },
    () => { data.prayers = data.prayers || []; data.prayers.unshift({ id: uid(), from_role: me, body: `[answered] ${body}`, created_at: new Date().toISOString() }); },
    "Marked answered. Thank You, Lord. 🙏🏾");
  if (ok) $("answered-body").value = "";
}
async function submitSongDay(event) {
  event.preventDefault();
  const raw = $("dedication-song").value.trim(); if (!raw) { say("What song are you dedicating?"); return; }
  const [title, ...rest] = raw.split("—").map((x) => x.trim());
  const why = `[song-of-day] ${$("dedication-why").value.trim()}`.trim();
  const row = { title: title.slice(0, 160), artist: rest.join(" — ").slice(0, 160), why: why.slice(0, 500), url: "", added_by: me };
  const ok = await insertTagged("song-of-day", { table: "songs", row },
    () => data.songs.unshift({ id: uid(), ...row, created_at: new Date().toISOString() }),
    "Song dedicated for today. 🎵");
  if (ok) event.target.reset();
}
async function submitOpenWhen(event) {
  event.preventDefault();
  const occasion = $("open-when-occasion").value;
  const words = $("open-when-body").value.trim(); if (!words) return;
  const body = `Open when ${occasion}\n\n${words}`;
  try {
    if (preview) {
      data.notes.unshift({ id: uid(), from_role: me, to_role: OTHER[me], body, opened_at: null, created_at: new Date().toISOString() });
      previewSave(); await loadAll();
    } else {
      const { error } = await supabase.rpc("create_love_note", { p_body: body });
      if (error) throw error;
      await refresh();
    }
    $("open-when-body").value = "";
    $("open-when-status").textContent = "Sealed for exactly that moment. ✉️";
    notifyPartner("sealed-note");
  } catch (err) { $("open-when-status").textContent = "Couldn’t seal that envelope. " + (err.message || ""); }
}

/* Voice notes: record low-bitrate, save in small [vc] chunks + a [voice-note] header in the
   existing private encouragement_notes table (same RLS, 1000-char
   body cap respected). No storage bucket / extra setup. Audio
   chunks are fetched only when Play is tapped. */
let voiceRecorder = null, voiceChunks = [], voiceBlob = null, voiceTimer = null;
async function toggleVoiceRecord() {
  const btn = $("voice-record"), status = $("voice-status");
  if (voiceRecorder && voiceRecorder.state === "recording") { voiceRecorder.stop(); return; }
  if (!navigator.mediaDevices || !window.MediaRecorder) { status.textContent = "Recording isn’t available in this browser. Try opening Covered in Chrome or Safari."; return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
    voiceChunks = []; voiceBlob = null;
    try { voiceRecorder = new MediaRecorder(stream, { audioBitsPerSecond: 16000 }); } catch (e) { voiceRecorder = new MediaRecorder(stream); }
    voiceRecorder.ondataavailable = (e) => { if (e.data.size) voiceChunks.push(e.data); };
    voiceRecorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      clearTimeout(voiceTimer);
      voiceBlob = new Blob(voiceChunks, { type: voiceRecorder.mimeType || "audio/webm" });
      const previewEl = $("voice-preview");
      previewEl.src = URL.createObjectURL(voiceBlob); previewEl.hidden = false;
      $("voice-send").hidden = false;
      btn.textContent = "● Record again";
      status.textContent = "Listen back first. Send when it sounds like you. 🤎";
    };
    voiceRecorder.start();
    btn.textContent = "■ Stop recording";
    status.textContent = "Recording… tap stop when you’re done (60 seconds max).";
    voiceTimer = setTimeout(() => { if (voiceRecorder.state === "recording") voiceRecorder.stop(); }, 60000);
  } catch (err) { status.textContent = "Microphone permission is needed to record. " + (err.message || ""); }
}
function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error("Could not read the recording."));
    reader.readAsDataURL(blob);
  });
}
async function sendVoiceNote() {
  const status = $("voice-status");
  if (!voiceBlob) return;
  const voiceId = uid();
  try {
    status.textContent = "Sending your voice…";
    const dataUrl = await blobToDataUrl(voiceBlob);
    const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
    if (base64.length > 600000) {
      status.textContent = "That recording is a little too long to send. Record a shorter one, under a minute, and tap Send again.";
      return;
    }
    const mime = (voiceBlob.type || "audio/webm").split(";")[0];
    const CHUNK = 900; // body column caps at 1000 chars; prefix + chunk stays under it
    const rows = [];
    for (let i = 0, idx = 0; i < base64.length; i += CHUNK, idx++) {
      rows.push({ from_role: me, body: `[vc] ${voiceId}|${idx}|${base64.slice(i, i + CHUNK)}` });
    }
    const header = { from_role: me, body: `[voice-note] ${voiceId}|${mime}|${rows.length}` };
    if (preview) {
      const now = new Date().toISOString();
      data.encouragements.unshift({ id: uid(), ...header, created_at: now },
        ...rows.map((r) => ({ id: uid(), ...r, created_at: now })));
      previewSave(); await loadAll();
    } else {
      // Chunks first, header last: a note only becomes visible once complete.
      for (let i = 0; i < rows.length; i += 50) {
        const { error } = await supabase.from("encouragement_notes").insert(rows.slice(i, i + 50));
        if (error) throw error;
      }
      const { error } = await supabase.from("encouragement_notes").insert(header);
      if (error) throw error;
      await refresh();
    }
    voiceBlob = null; $("voice-send").hidden = true; $("voice-preview").hidden = true;
    status.textContent = "Voice note sent. They'll hear you when they're ready. 🎙️";
    notifyPartner("voice-note");
  } catch (err) {
    if (!preview && supabase) {
      try { await supabase.from("encouragement_notes").delete().like("body", `[vc] ${voiceId}|%`); } catch (e) {}
    }
    status.textContent = "Not sent yet — your recording is still here. Tap Send voice note to try again. " + (err.message || "");
  }
}

/* ---------------- Breathing ---------------- */

let breathTimers = [];
let breathInterval = null;

function stopBreathing(finished) {
  breathTimers.forEach(clearTimeout);
  breathTimers = [];
  if (breathInterval) clearInterval(breathInterval);
  breathInterval = null;
  const circle = $("breath-circle");
  circle.className = "breath-circle";
  $("breath-text").textContent = finished ? "You did it. 🤎" : "Ready when you are";
  $("breath-timer").textContent = finished
    ? "Sixty seconds, just for you. Whatever today holds, you don’t carry it alone."
    : "";
  $("breath-start").hidden = false;
  $("breath-stop").hidden = true;
}

function startBreathing() {
  stopBreathing(false);
  $("breath-start").hidden = true;
  $("breath-stop").hidden = false;
  const circle = $("breath-circle");
  const text = $("breath-text");
  const startedAt = Date.now();
  const totalMs = 60000;

  breathInterval = setInterval(() => {
    const left = Math.max(0, Math.ceil((totalMs - (Date.now() - startedAt)) / 1000));
    $("breath-timer").textContent = left > 0 ? `${left} seconds of quiet left` : "";
  }, 250);

  const phases = [
    ["inhale", "Breathe in…", 4000],
    ["hold", "Hold, gently…", 4000],
    ["exhale", "Let it go…", 6000]
  ];

  function runPhase(index, elapsed) {
    if (elapsed >= totalMs) { stopBreathing(true); return; }
    const [cls, label, duration] = phases[index % phases.length];
    circle.className = "breath-circle " + cls;
    text.textContent = label;
    const wait = Math.min(duration, totalMs - elapsed);
    breathTimers.push(setTimeout(() => runPhase(index + 1, elapsed + duration), wait));
  }
  runPhase(0, 0);
}

/* ---------------- Auth ---------------- */

function showSignedIn(email) {
  document.body.classList.add("signed-in");
  $("auth-body").hidden = true;
  $("session-body").hidden = false;
  $("session-line").textContent =
    `You’re in as ${NAMES[me]} (${email}). This space is only for the two of you.`;
  $("app").hidden = false;
}

function showSignedOut(message) {
  document.body.classList.remove("signed-in");
  $("auth-card").hidden = false;
  $("auth-body").hidden = false;
  $("session-body").hidden = true;
  $("app").hidden = true;
  if (message) $("auth-message").textContent = message;
}

async function handleSession(session) {
  if (!session) { showSignedOut(); return; }
  const email = (session.user.email || "").toLowerCase();
  const { data: rows, error } = await supabase.rpc("get_my_role");
  if (error || !rows || rows.length === 0) {
    me = null;
    $("auth-body").hidden = true;
    $("session-body").hidden = false;
    $("session-line").textContent =
      `You signed in as ${email}, but this little place is private. If that’s you, ask your person to check the email on the allowlist.`;
    $("app").hidden = true;
    return;
  }
  me = rows[0].role;
  showSignedIn(email);
  await refresh();
}

async function submitLogin(event) {
  event.preventDefault();
  const email = $("email").value.trim().toLowerCase();
  const password = $("password").value;
  $("auth-message").textContent = "Opening your private space…";
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    $("auth-message").textContent = "That didn’t open. Check your email and password and try again.";
  }
}

async function submitMagicLink() {
  const email = $("email").value.trim().toLowerCase();
  if (!email) {
    $("auth-message").textContent = "Put your email in first, then I’ll send your sign-in link.";
    return;
  }
  const allowed = [config.toyEmail, config.ktEmail]
    .filter((e) => e && !e.includes("example.com"))
    .map((e) => e.toLowerCase());
  if (allowed.length && !allowed.includes(email)) {
    $("auth-message").textContent =
      "This little place is private, so that email can’t come in. Double-check the spelling?";
    return;
  }
  $("auth-message").textContent = "Sending your private sign-in link…";
  const redirectTo = window.location.origin + window.location.pathname;
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: redirectTo }
  });
  $("auth-message").textContent = error
    ? "That link didn’t send. " + error.message
    : "Check your email — your sign-in link is on its way. It only works for you, so don’t forward it. 🤎";
}

/* ---------------- Wiring ---------------- */

function buildChips() {
  $("mood-chips").innerHTML = MOODS.map((mood) =>
    `<button class="chip" type="button" data-mood="${esc(mood)}" aria-pressed="false">${esc(mood)}</button>`
  ).join("");
  $("mood-chips").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-mood]");
    if (!btn) return;
    selectedMood = btn.dataset.mood;
    document.querySelectorAll("#mood-chips .chip").forEach((chip) =>
      chip.setAttribute("aria-pressed", String(chip === btn)));
  });

  const vibes = [["sweet", "Sweet"], ["fun", "Fun"], ["flirty", "Flirty"], ["stay-in", "Stay in"]];
  $("date-vibes").innerHTML = vibes.map(([value, label]) =>
    `<button class="chip" type="button" data-vibe="${value}" aria-pressed="${value === selectedVibe}">${label}</button>`
  ).join("");
  $("date-vibes").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-vibe]");
    if (!btn) return;
    selectedVibe = btn.dataset.vibe;
    document.querySelectorAll("#date-vibes .chip").forEach((chip) =>
      chip.setAttribute("aria-pressed", String(chip === btn)));
  });
}

function wire() {
  assignTabs();
  document.querySelectorAll("[data-tab-target]").forEach((btn) => {
    btn.addEventListener("click", () => showTab(btn.dataset.tabTarget));
  });
  document.addEventListener("click", (event) => {
    const go = event.target.closest("[data-go-tab]");
    if (go) showTab(go.dataset.goTab, go.dataset.goTarget);
    const quick = event.target.closest(".quick-action[href^='#']");
    if (quick) {
      event.preventDefault();
      const target = quick.getAttribute("href").slice(1);
      const tab = Object.entries(TAB_SECTIONS).find(([, ids]) => ids.includes(target))?.[0] || "today";
      showTab(tab, target);
    }
  });
  buildChips();
  $("tap-thinking").addEventListener("click", guard("tap-thinking", () => sendTap("thinking")));
  $("tap-support").addEventListener("click", guard("tap-support", () => sendTap("support")));
  $("pray-for-me").addEventListener("click", guard("pray-for-me", () => submitPrayerRequest("Please pray for me today.")));
  $("prayer-form").addEventListener("submit", guard("prayer", (event) => {
    event.preventDefault();
    return submitPrayerRequest($("prayer-body").value);
   }));
  $("encouragement-form").addEventListener("submit", guard("encouragement", submitEncouragement));
  $("mood-form").addEventListener("submit", guard("mood", submitMood));
  $("note-form").addEventListener("submit", guard("note", submitNote));
  $("question-form").addEventListener("submit", guard("question", submitAnswer));
  $("date-draw").addEventListener("click", drawIdea);
  $("date-save").addEventListener("click", guard("date-save", saveIdea));
  $("memory-form").addEventListener("submit", guard("memory", submitMemory));
  $("song-form").addEventListener("submit", guard("song", submitSong));
  $("countdown-form").addEventListener("submit", (event) => {
    event.preventDefault();
    saveCountdown($("countdown-label").value.trim(), $("countdown-date").value || null, $("countdown-time").value || "");
  });
  $("countdown-clear").addEventListener("click", () => saveCountdown("", null));
  $("heavy-slider").addEventListener("input", (e) => { $("heavy-value").textContent = e.target.value; });
  $("heavy-share").addEventListener("click", guard("heavy", shareHeavy));
  $("gratitude-form").addEventListener("submit", guard("gratitude", submitGratitude));
  $("answered-form").addEventListener("submit", guard("answered", submitAnswered));
  $("song-day-form").addEventListener("submit", guard("song-day", submitSongDay));
  $("open-when-form").addEventListener("submit", guard("open-when", submitOpenWhen));
  $("voice-record").addEventListener("click", toggleVoiceRecord);
  $("voice-send").addEventListener("click", guard("voice-send", sendVoiceNote));
  $("envelope-grid").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-occasion]"); if (!btn) return;
    $("open-when-occasion").value = btn.dataset.occasion;
    document.getElementById("notes").scrollIntoView({ behavior: "smooth" });
    say("Sealed notes are here — open one whenever you’re ready, or seal an envelope for that moment above.");
  });
  $("breath-start").addEventListener("click", startBreathing);
  $("breath-stop").addEventListener("click", () => stopBreathing(false));

  document.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-action]");
    if (!btn) return;
    if (btn.dataset.action === "play-voice") playVoiceNote(btn.dataset.id, btn);
    else if (btn.dataset.action === "delete-voice") deleteVoiceNote(btn.dataset.id, btn.dataset.voiceId);
    else if (btn.dataset.action === "open-note") openNote(btn.dataset.id);
    else if (btn.dataset.action === "prayed") markPrayed(btn.dataset.id);
    else deleteRow(btn.dataset.action, btn.dataset.id);
  });

  $("sealed-banner-open").addEventListener("click", (event) => openNote(event.currentTarget.dataset.id));
  $("sealed-banner-later").addEventListener("click", (event) => {
    sessionStorage.setItem("just-us-sealed-later", $("sealed-banner-open").dataset.id || "later");
    $("sealed-banner").hidden = true;
  });
  $("preview-toy").addEventListener("click", () => setPreviewRole("toy"));
  $("preview-kt").addEventListener("click", () => setPreviewRole("kt"));
}

function setPreviewRole(role) {
  me = role;
  localStorage.setItem("just-us-preview-role", role);
  loadAll();
  say(`Previewing as ${NAMES[role]}.`);
}

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

async function enableAlerts() {
  const msg = $("easy-access-message");
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    msg.textContent = "Add Covered to your Home Screen first, open it from that icon, then tap Turn on alerts.";
    return;
  }
  if (!config.vapidPublicKey) {
    msg.textContent = "Alerts are built and waiting on the final private key setup.";
    return;
  }
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      msg.textContent = "Alerts are off. You can turn them on here anytime.";
      return;
    }
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(config.vapidPublicKey)
    });
    const json = subscription.toJSON();
    const { error } = await supabase.from("push_subscriptions").upsert({
      role: me,
      endpoint: json.endpoint,
      p256dh: json.keys.p256dh,
      auth: json.keys.auth,
      user_agent: navigator.userAgent,
      updated_at: new Date().toISOString()
    }, { onConflict: "endpoint" });
    if (error) throw error;
    msg.textContent = "Alerts are on. You’ll get a gentle nudge, never the private words.";
  } catch (err) {
    msg.textContent = "Alerts didn’t turn on yet. Try again from the Home Screen icon.";
  }
}

async function init() {
  wire();
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  if (preview) {
    $("preview-banner").hidden = false;
    $("auth-body").hidden = true;
    $("auth-heading").textContent = "A peek inside";
    $("app").hidden = false;
    await loadAll();
    return;
  }

  try {
    const module = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
    supabase = module.createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        experimental: { passkey: true }
      }
    });
  } catch (err) {
    showSignedOut("We couldn’t reach the sign-in service. Check your connection and refresh.");
    return;
  }

  $("login-form").addEventListener("submit", submitLogin);
  $("passkey-sign-in").addEventListener("click", async () => {
    $("auth-message").textContent = "Use your fingerprint or phone unlock…";
    try {
      const { error } = await supabase.auth.signInWithPasskey();
      if (error) throw error;
    } catch (err) {
      $("auth-message").textContent = "Fingerprint sign-in isn’t set up yet. Come in with your password once, then tap Set up fingerprint.";
    }
  });
  $("register-passkey").addEventListener("click", async () => {
    $("easy-access-message").textContent = "Setting up fingerprint / phone unlock…";
    try {
      const { error } = await supabase.auth.registerPasskey();
      if (error) throw error;
      $("easy-access-message").textContent = "Done. Next time, tap Use fingerprint / phone unlock.";
    } catch (err) {
      $("easy-access-message").textContent = "Fingerprint setup didn’t finish. Your password still works.";
    }
  });
  $("enable-alerts").addEventListener("click", enableAlerts);
  $("magic-link").addEventListener("click", submitMagicLink);
  $("set-password").addEventListener("click", async () => {
    const password = $("new-password").value;
    if (password.length < 6) {
      $("password-message").textContent = "Use at least 6 characters, baby.";
      return;
    }
    const { error } = await supabase.auth.updateUser({ password });
    $("password-message").textContent = error
      ? "That password didn’t save. Try once more."
      : "Saved. You can use that password next time you come in.";
    if (!error) $("new-password").value = "";
  });
  $("sign-out").addEventListener("click", async () => {
    await supabase.auth.signOut();
    me = null;
    showSignedOut("Signed out. Your space will be right here when you come back. 🤎");
  });

  const { data: sessionData } = await supabase.auth.getSession();
  await handleSession(sessionData.session);
  supabase.auth.onAuthStateChange((_event, session) => {
    handleSession(session);
  });
}

document.addEventListener("DOMContentLoaded", init);
