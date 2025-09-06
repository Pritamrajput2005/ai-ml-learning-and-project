import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, BarChart3, Play, Pause, RotateCcw, Globe, Moon, Sun, Mic, Volume2, VolumeX, User, Crown, Sparkles, TrendingUp, Timer, Keyboard, Database, Award, Github } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";

// --- shadcn/ui primitives (lightweight inline to avoid external setup) ---
const Button = ({ className = "", children, ...props }) => (
  <button
    className={`px-4 py-2 rounded-2xl shadow-sm border border-black/10 dark:border-white/10 hover:shadow transition active:scale-[0.98] ${className}`}
    {...props}
  >
    {children}
  </button>
);
const Card = ({ className = "", children }) => (
  <div className={`rounded-2xl shadow-md border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 ${className}`}>{children}</div>
);
const CardHeader = ({ className = "", children }) => <div className={`p-4 border-b border-black/10 dark:border-white/10 ${className}`}>{children}</div>;
const CardContent = ({ className = "", children }) => <div className={`p-4 ${className}`}>{children}</div>;
const Input = ({ className = "", ...props }) => (
  <input className={`w-full px-3 py-2 rounded-xl border bg-white dark:bg-neutral-800 border-black/10 dark:border-white/10 outline-none focus:ring-2 focus:ring-indigo-400 ${className}`} {...props} />
);
const Select = ({ value, onChange, options, className = "" }) => (
  <select value={value} onChange={onChange} className={`w-full px-3 py-2 rounded-xl border bg-white dark:bg-neutral-800 border-black/10 dark:border-white/10 outline-none focus:ring-2 focus:ring-indigo-400 ${className}`}>
    {options.map((o) => (
      <option key={o.value} value={o.value}>{o.label}</option>
    ))}
  </select>
);

// --- Utilities ---
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const now = () => new Date().toISOString();
const DAY_MS = 24 * 60 * 60 * 1000;
const uuid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

// --- Demo multilingual content bank (extendable / could be replaced by API) ---
const CONTENT_BANK = {
  en_easy: () => randomWords(35, EN_WORDS),
  en_medium: () => withPunctuation(randomWords(60, EN_WORDS)),
  en_hard: () => withSymbols(randomWords(110, EN_WORDS)),
  hi: () => HI_SENTENCES.slice(0, 5).join(" "),
  bn: () => BN_SENTENCES.slice(0, 4).join(" "),
  ta: () => TA_SENTENCES.slice(0, 4).join(" "),
  es: () => ES_SENTENCES.slice(0, 5).join(" "),
  daily: () => shortStory(90),
};

// Minimal word lists (replace with richer sets/DB)
const EN_WORDS = "ability account achieve across action activity actually add address adult affect after again against age agency agent ago agree ahead allow almost along already also although always among amount analysis animal another answer any appear apply area argue arm around arrive art article artist as ask assume at attack avoid away baby back bad bag ball bank bar base be beat become bed before begin behavior behind believe benefit best better between beyond big bill bit black blood blue board body book born both box boy break bring brother build building business but buy by call camera campaign can cancer candidate capital car card care career carry case catch cause cell center central century certain certainly chair challenge chance change character charge check child choice choose church citizen city civil claim class clear clearly close coach cold collection college color come commercial common community company compare computer concern condition conference congress consider consumer contain continue control cost could country couple course court cover create crime cultural culture cup current customer cut dark data daughter day dead deal death debate decade decide decision deep defense degree democrat democratic describe design despite detail determine develop development die difference different difficult dinner direction director discover discuss discussion disease do doctor dog door down draw dream drive drop drug during each early east easy eat economic economy edge education effect effort eight either election else employee end energy enjoy enough enter entire environment environmental especially establish even evening event ever every everybody everyone everything evidence exactly example executive exist expect experience expert explain eye face fact factor fail fall family far fast father fear federal feel feeling few field fight figure fill film final finally financial find fine finger finish fire firm first fish five floor fly focus follow food foot for force foreign forget form former forward four free friend from front full fun fund future game garden gas general generation get girl give glass go goal good government great green ground group grow growth guess gun guy hair half hand hang happen happy hard have he head health hear heart heat heavy help her here herself high him himself his history hit hold home hope hospital hot hotel hour house how however huge human hundred husband idea identify if image imagine impact important improve in include including increase indeed indicate individual industry information inside instead institution interest interesting international interview into investment involve issue it item its itself job join just keep key kid kill kind kitchen know knowledge land language large last late later laugh law lawyer lay lead leader learn least leave left leg legal less let letter level lie life light like likely line list listen little live local long look lose loss lot love low machine magazine main maintain major majority make man manage management manager many market marriage material matter may maybe me mean measure media medical meet meeting member memory mention message method middle might military million mind minute miss modern moment money month more morning most mother mouth move movement movie mr mrs much music must my myself name nation national natural nature near nearly necessary need network never new news newspaper next nice night no none nor north not note nothing notice now number occur of off offer office officer official often oh oil ok old on once one only onto open operation opportunity option or order organization other our out outside over own owner page pain painting paper parent part participant particular particularly partner party pass past patient pattern pay peace people per perform performance perhaps period person personal phone physical pick picture piece place plan plant play player PM point police policy political politics poor popular population position positive possible power practice prepare present president pressure pretty prevent price private probably problem process produce product production professional professor program project property protect prove provide public pull purpose push put quality question quickly quite race radio raise range rate rather reach read ready real reality realize really reason receive recent recently recognize record red reduce reflect region relate relationship religious remain remember remove report represent republican require research resource response responsibility rest result return reveal rich right rise risk road rock role room rule run safe same save say scene school science scientist score sea season seat second section security see seek seem sell send senior sense series serious serve service set seven several sex sexual shake share she shoot short shot should shoulder show side sign significant similar simple simply since sing single sister sit site situation six size skill skin small smile so social society soldier some somebody someone something sometimes son song soon sort sound source south southern space speak special specific speech spend sport spring staff stage stand standard star start state statement station stay step still stock stop store story strategy street strong structure student study stuff style subject success successful such suddenly suffer suggest summer support sure surface system table take talk task tax teach teacher team technology tell ten tend term test than thank that the their them themselves then theory there these they thing think third this those though thought thousand threat three through throughout throw thus time to today together tonight too top total tough toward town trade traditional training travel treat treatment tree trial trip trouble true truth try turn TV two type under understand unit until up upon us use usually value various very victim view violence visit voice vote wait walk wall want war watch water way we weat wear week weight well west western what whatever when where whether which while white who whole whom whose why wide wife will win wind window wish with within without woman wonder word work worker world worry would write writer wrong yard yeah year yes yet you young your yourself".split(" ");

const HI_SENTENCES = [
  "यह एक सरल हिंदी वाक्य है।",
  "तेज़ टाइपिंग के लिए रोज़ अभ्यास करें।",
  "सटीकता गति से अधिक महत्वपूर्ण है।",
  "कुंजीपटल पर उंगलियों की सही पकड़ रखें।",
  "धैर्य रखें और निरंतर सीखते रहें।",
];
const BN_SENTENCES = [
  "এটি একটি সহজ বাংলা বাক্য।",
  "দ্রুত টাইপিংয়ের জন্য প্রতিদিন অনুশীলন করুন।",
  "নিখুঁততা গতি থেকে বেশি গুরুত্বপূর্ণ।",
  "কীবোর্ডে সঠিক ভঙ্গি বজায় রাখুন।",
];
const TA_SENTENCES = [
  "இது ஒரு எளிய தமிழ் வாசகம்.",
  "வேகமாக தட்டச்சு செய்ய தினமும் பயிற்சி செய்யவும்.",
  "துல்லியம் வேகத்திற்கும் மேலானது.",
  "விசைப்பலகை மீது சரியான நிலையைக் கொள்ளுங்கள்.",
];
const ES_SENTENCES = [
  "Esta es una oración simple en español.",
  "Practica a diario para escribir más rápido.",
  "La precisión es más importante que la velocidad.",
  "Mantén una postura correcta en el teclado.",
];

function randomWords(n, bank) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(bank[Math.floor(Math.random() * bank.length)]);
  return out.join(" ");
}
function withPunctuation(text) {
  return text
    .split(" ")
    .map((w, i) => (i % 7 === 0 ? w + "," : i % 13 === 0 ? w + "." : w))
    .join(" ");
}
function withSymbols(text) {
  const syms = ["#", "%", "@", "&", "$", "/", "(", ")"]; 
  return text
    .split(" ")
    .map((w, i) => (i % 9 === 0 ? syms[Math.floor(Math.random() * syms.length)] + w : w))
    .join(" ");
}
function shortStory(targetWords = 90) {
  const base = randomWords(targetWords, EN_WORDS);
  return withPunctuation(base) + " " + ["The", "A", "Suddenly"].sort(() => 0.5 - Math.random())[0] + " story ends.";
}

// --- Local storage helpers ---
const LS = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
};

// --- Speech helpers ---
function speak(text) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  } catch {}
}

// --- Achievement logic ---
function computeBadges({ wpm, acc, streak }) {
  const badges = [];
  if (wpm >= 60) badges.push({ id: "fast-fingers", label: "Fast Fingers", icon: <Trophy size={16} /> });
  if (acc >= 95) badges.push({ id: "accuracy-master", label: "Accuracy Master", icon: <Award size={16} /> });
  if (streak >= 7) badges.push({ id: "7-day-streak", label: "7‑Day Streak", icon: <Crown size={16} /> });
  return badges;
}

// --- Main App ---
export default function App() {
  // theme
  const [dark, setDark] = useState(LS.get("theme", "system") === "dark");
  useEffect(() => {
    const root = document.documentElement;
    if (dark) root.classList.add("dark"); else root.classList.remove("dark");
    LS.set("theme", dark ? "dark" : "light");
  }, [dark]);

  // user
  const [username, setUsername] = useState(LS.get("username", ""));
  useEffect(() => LS.set("username", username), [username]);

  // mode & language
  const [language, setLanguage] = useState(LS.get("lang", "en"));
  const [difficulty, setDifficulty] = useState(LS.get("diff", "medium"));
  useEffect(() => { LS.set("lang", language); LS.set("diff", difficulty); }, [language, difficulty]);

  // content
  const [content, setContent] = useState("");

  // typing state
  const [startedAt, setStartedAt] = useState(null);
  const [endedAt, setEndedAt] = useState(null);
  const [input, setInput] = useState("");
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);

  // metrics/history
  const [history, setHistory] = useState(LS.get("history", [])); // {id, wpm, acc, errors, ts}
  useEffect(() => LS.set("history", history), [history]);

  // streak/xp
  const [streak, setStreak] = useState(LS.get("streak", 0));
  const [lastPlay, setLastPlay] = useState(LS.get("lastPlay", 0));
  useEffect(() => { LS.set("streak", streak); LS.set("lastPlay", lastPlay); }, [streak, lastPlay]);

  // leaderboard (local demo)
  const [leaderboard, setLeaderboard] = useState(LS.get("leaderboard", []));
  useEffect(() => LS.set("leaderboard", leaderboard), [leaderboard]);

  // generate content for selected mode
  const regenerate = () => {
    const key = language === "en" ? (difficulty === "easy" ? "en_easy" : difficulty === "hard" ? "en_hard" : "en_medium")
              : language === "hi" ? "hi" : language === "bn" ? "bn" : language === "ta" ? "ta" : language === "es" ? "es" : "daily";
    const generator = CONTENT_BANK[key] || CONTENT_BANK.en_medium;
    const txt = generator();
    setContent(txt);
    setInput("");
    setStartedAt(null);
    setEndedAt(null);
    setPaused(false);
  };
  useEffect(regenerate, []);

  // derived metrics
  const totalChars = content.length;
  const correctChars = useMemo(() => {
    let c = 0;
    for (let i = 0; i < input.length && i < content.length; i++) if (input[i] === content[i]) c++;
    return c;
  }, [input, content]);
  const errors = Math.max(0, input.length - correctChars);
  const timeSec = useMemo(() => {
    if (!startedAt) return 0;
    const end = endedAt || Date.now();
    return Math.max(0, Math.floor((end - startedAt) / 1000));
  }, [startedAt, endedAt, input]);
  const wpm = useMemo(() => {
    if (!timeSec) return 0;
    const words = input.trim().split(/\s+/).filter(Boolean).length;
    return Math.round((words / timeSec) * 60);
  }, [timeSec, input]);
  const acc = useMemo(() => (totalChars ? Math.round((correctChars / totalChars) * 100) : 0), [correctChars, totalChars]);

  // start/pause/reset handlers
  const handleInput = (v) => {
    if (!startedAt && v.length > 0) {
      setStartedAt(Date.now());
      if (!muted) speak("Three, two, one, go!");
    }
    setInput(v);
    if (v.length >= totalChars) finish();
  };
  const togglePause = () => setPaused((p) => !p);
  const reset = () => regenerate();

  // finish + save session
  const finish = () => {
    if (endedAt) return;
    const end = Date.now();
    setEndedAt(end);
    const record = { id: uuid(), user: username || "Guest", wpm, acc, errors, ts: end, lang: language, diff: difficulty };
    setHistory((h) => [record, ...h].slice(0, 100));
    // XP and streak
    const xp = Math.round((wpm * acc) / 10);
    awardStreak(end);
    // Leaderboard update (local)
    setLeaderboard((lb) => {
      const next = [...lb, record].sort((a, b) => (b.wpm === a.wpm ? b.acc - a.acc : b.wpm - a.wpm)).slice(0, 25);
      return next;
    });
    if (!muted) speak(`You typed ${wpm} words per minute with ${acc} percent accuracy.`);
  };

  // streak calculator
  const awardStreak = (endTs) => {
    const last = lastPlay ? new Date(lastPlay) : null;
    const nowD = new Date(endTs);
    if (!last) { setStreak(1); setLastPlay(endTs); return; }
    const diffDays = Math.floor((new Date(nowD.toDateString()) - new Date(new Date(last).toDateString())) / DAY_MS);
    if (diffDays === 0) { setLastPlay(endTs); return; } // same day, no change
    if (diffDays === 1) setStreak((s) => s + 1);
    else setStreak(1);
    setLastPlay(endTs);
  };

  // AI feedback
  const feedback = useMemo(() => {
    if (!endedAt) return "Finish a test to see feedback.";
    const tips = [];
    if (wpm < 30) tips.push("Short daily sprints (5–7 min) will boost your speed.");
    if (acc < 80) tips.push("Slow down slightly and aim for fewer errors—accuracy first.");
    if (wpm >= 60 && acc >= 95) tips.push("Outstanding! Consider Hard mode or Numbers/Symbols practice.");
    if (tips.length === 0) tips.push("Solid run. Keep the rhythm consistent and maintain posture.");
    return tips.join(" ");
  }, [endedAt, wpm, acc]);

  // decorate characters for UI
  const decorated = useMemo(() => {
    const out = [];
    for (let i = 0; i < content.length; i++) {
      const ch = content[i];
      const typed = input[i];
      const state = typed == null ? "pending" : typed === ch ? "correct" : "wrong";
      out.push({ ch, state });
    }
    return out;
  }, [content, input]);

  // share
  const shareText = () => {
    const text = `${username || "Guest"}'s typing: ${wpm} WPM, ${acc}% accuracy (${language.toUpperCase()}, ${difficulty}).`;
    if (navigator.share) navigator.share({ title: "Typing Score", text });
    else navigator.clipboard.writeText(text);
  };

  // keyboard focus
  const inputRef = useRef(null);
  useEffect(() => { inputRef.current?.focus(); }, [content]);

  // layout
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 transition">
      <div className="max-w-6xl mx-auto p-4 md:p-8">
        <header className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Keyboard className="" />
            <h1 className="text-2xl md:text-3xl font-bold">Pro Typing Lab</h1>
            <span className="text-xs md:text-sm opacity-60 hidden sm:inline">Advanced practice • Leaderboard • AI feedback</span>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={() => setDark((d) => !d)} aria-label="Toggle Theme">
              <div className="flex items-center gap-2">{dark ? <Sun size={16} /> : <Moon size={16} />}<span className="hidden sm:inline">{dark ? "Light" : "Dark"}</span></div>
            </Button>
            <Button className="hidden sm:flex" onClick={() => window.location.reload()}>Refresh</Button>
          </div>
        </header>

        {/* Top controls */}
        <div className="grid md:grid-cols-4 gap-4">
          <Card className="md:col-span-3">
            <CardHeader>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <User size={16} />
                  <Input placeholder="Enter your name (optional)" value={username} onChange={(e) => setUsername(e.target.value)} />
                </div>
                <div className="grid grid-cols-2 sm:flex gap-2 w-full sm:w-auto">
                  <Select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    options={[
                      { value: "en", label: "English" },
                      { value: "hi", label: "Hindi" },
                      { value: "bn", label: "Bengali" },
                      { value: "ta", label: "Tamil" },
                      { value: "es", label: "Spanish" },
                      { value: "daily", label: "Daily Challenge" },
                    ]}
                  />
                  {language === "en" && (
                    <Select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                      options={[
                        { value: "easy", label: "Easy" },
                        { value: "medium", label: "Medium" },
                        { value: "hard", label: "Hard" },
                      ]}
                    />
                  )}
                </div>
                <div className="flex items-center gap-2 ml-auto">
                  <Button onClick={() => { if (!muted) speak("Instructions: Type the text below. Press Enter to finish."); }}><Mic size={16} className="mr-2"/>Guide</Button>
                  <Button onClick={() => setMuted((m) => !m)}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Text to type */}
              <div className="rounded-2xl p-4 md:p-6 bg-neutral-100 dark:bg-neutral-800 leading-8 selection:bg-indigo-300/60 selection:text-black">
                <div className="text-base md:text-lg font-mono break-words">
                  {decorated.map((d, i) => (
                    <span
                      key={i}
                      className={
                        d.state === "pending"
                          ? "opacity-50"
                          : d.state === "correct"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "bg-rose-500/20 text-rose-700 dark:text-rose-300 rounded"
                      }
                    >
                      {d.ch}
                    </span>
                  ))}
                </div>
              </div>

              {/* Typing input */}
              <div className="mt-4 flex flex-col md:flex-row gap-2 md:items-center">
                <Input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => handleInput(e.target.value)}
                  disabled={paused}
                  placeholder="Start typing here..."
                />
                <div className="flex gap-2">
                  <Button onClick={togglePause}>{paused ? <><Play size={16} className="mr-1"/>Resume</> : <><Pause size={16} className="mr-1"/>Pause</>}</Button>
                  <Button onClick={reset}><RotateCcw size={16} className="mr-1"/>Reset</Button>
                  <Button onClick={regenerate}><Globe size={16} className="mr-1"/>New Text</Button>
                </div>
              </div>

              {/* Live stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                <Stat label="Time" value={`${timeSec}s`} icon={<Timer size={16} />} />
                <Stat label="WPM" value={wpm} icon={<TrendingUp size={16} />} />
                <Stat label="Accuracy" value={`${acc}%`} icon={<BarChart3 size={16} />} />
                <Stat label="Errors" value={errors} icon={<Database size={16} />} />
              </div>
            </CardContent>
          </Card>

          {/* Sidebar: gamification & share */}
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2 font-semibold"><Sparkles size={16}/> Gamification</div>
              </CardHeader>
              <CardContent>
                <div className="text-sm opacity-80 mb-2">Streak: <b>{streak}</b> day(s)</div>
                <BadgeList badges={computeBadges({ wpm, acc, streak })} />
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Button onClick={finish}><Trophy size={16} className="mr-1"/>Finish</Button>
                  <Button onClick={shareText}><Crown size={16} className="mr-1"/>Share</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2 font-semibold"><Award size={16}/> Daily Challenge</div>
              </CardHeader>
              <CardContent>
                <div className="text-sm opacity-80">Switch language to <b>Daily Challenge</b> for a short story (80–100 words) with bonus XP.</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Results & Feedback */}
        <AnimatePresence>
          {endedAt && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} className="mt-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2 font-semibold"><BarChart3 size={16}/> Result & AI Feedback</div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <div className="text-sm opacity-70">Summary</div>
                      <div className="text-2xl font-bold">{wpm} WPM • {acc}% Acc</div>
                      <div className="text-sm opacity-70">Errors: {errors} • Time: {timeSec}s</div>
                      <div className="mt-3 text-sm leading-6">{feedback}</div>
                    </div>
                    <div className="md:col-span-2 h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={history.slice(0, 10).reverse().map((h, i) => ({ name: `#${history.length - i}`, wpm: h.wpm, acc: h.acc }))}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Line type="monotone" dataKey="wpm" />
                          <Line type="monotone" dataKey="acc" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Leaderboard & History */}
        <div className="grid md:grid-cols-2 gap-4 mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 font-semibold"><Trophy size={16}/> Leaderboard (Local)</div>
            </CardHeader>
            <CardContent>
              <table className="w-full text-sm">
                <thead className="text-left opacity-70">
                  <tr>
                    <th className="py-2">Rank</th>
                    <th className="py-2">User</th>
                    <th className="py-2">WPM</th>
                    <th className="py-2">Acc</th>
                    <th className="py-2">Lang</th>
                    <th className="py-2">When</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((r, i) => (
                    <tr key={r.id} className="border-t border-black/5 dark:border-white/5">
                      <td className="py-2">{i + 1}</td>
                      <td className="py-2">{r.user}</td>
                      <td className="py-2 font-semibold">{r.wpm}</td>
                      <td className="py-2">{r.acc}%</td>
                      <td className="py-2 uppercase">{r.lang}</td>
                      <td className="py-2 opacity-70">{new Date(r.ts).toLocaleString()}</td>
                    </tr>
                  ))}
                  {leaderboard.length === 0 && (
                    <tr><td colSpan={6} className="text-center py-6 opacity-60">No scores yet. Finish a test to enter the board!</td></tr>
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 font-semibold"><BarChart3 size={16}/> Your Last 10 Sessions</div>
            </CardHeader>
            <CardContent>
              <div className="max-h-80 overflow-auto">
                <table className="w-full text-sm">
                  <thead className="text-left opacity-70">
                    <tr>
                      <th className="py-2">#</th>
                      <th className="py-2">WPM</th>
                      <th className="py-2">Acc</th>
                      <th className="py-2">Errors</th>
                      <th className="py-2">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.slice(0, 10).map((h, i) => (
                      <tr key={h.id} className="border-t border-black/5 dark:border-white/5">
                        <td className="py-2">{i + 1}</td>
                        <td className="py-2 font-semibold">{h.wpm}</td>
                        <td className="py-2">{h.acc}%</td>
                        <td className="py-2">{h.errors}</td>
                        <td className="py-2 opacity-70">{new Date(h.ts).toLocaleString()}</td>
                      </tr>
                    ))}
                    {history.length === 0 && (
                      <tr><td colSpan={5} className="text-center py-6 opacity-60">No sessions yet. Start typing to generate your first record.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        <footer className="mt-10 text-xs opacity-60 flex items-center justify-between">
          <div className="flex items-center gap-2"><Github size={14}/> Single‑file demo • Local storage only • Voice via Web Speech API</div>
          <div>Tip: Hit <b>Finish</b> to save score • Use <b>Daily Challenge</b> for story mode</div>
        </footer>
      </div>
    </div>
  );
}

// --- Small components ---
function Stat({ label, value, icon }) {
  return (
    <div className="rounded-2xl bg-white dark:bg-neutral-900 border border-black/10 dark:border-white/10 p-3 flex items-center justify-between">
      <div>
        <div className="text-xs opacity-60">{label}</div>
        <div className="text-xl font-semibold">{value}</div>
      </div>
      <div className="opacity-60">{icon}</div>
    </div>
  );
}

function BadgeList({ badges }) {
  return (
    <div className="flex flex-wrap gap-2">
      {badges.length ? (
        badges.map((b) => (
          <span key={b.id} className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200 border border-amber-400/40">{b.icon}{b.label}</span>
        ))
      ) : (
        <span className="text-xs opacity-60">Earn badges by hitting milestones (60+ WPM, 95%+ accuracy, 7‑day streak).</span>
      )}
    </div>
  );
}
