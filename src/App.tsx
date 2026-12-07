import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { MotionConfig, motion } from "framer-motion";
import {
  ArrowDown, ArrowLeft, ArrowRight, Check, Gift as GiftIcon, Heart,
  Home, LockKeyhole, Mail, Music2, Pause, Sparkles, Volume2, VolumeX, X
} from "lucide-react";
import { Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import type { BirthdayContent, Gift, SomedayItem } from "./types";
import { usePersistentState } from "./usePersistentState";

type SessionState = "checking" | "locked" | "unlocked" | "error";
const BirthdayContentContext = createContext<BirthdayContent | null>(null);

function useBirthdayContent(): BirthdayContent {
  const content = useContext(BirthdayContentContext);
  if (!content) throw new Error("Birthday content is unavailable before authentication.");
  return content;
}

const navItems = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/memories", label: "Memories", icon: Sparkles },
  { to: "/letters", label: "Letters", icon: Mail },
  { to: "/gifts", label: "22 Gifts", icon: GiftIcon },
  { to: "/games", label: "Games", icon: Heart },
  { to: "/someday", label: "Someday", icon: ArrowRight }
];

async function requestSession(method: "GET" | "DELETE", body?: unknown) {
  const response = await fetch("/api/session", {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });
  const result = await response.json() as { authenticated?: boolean; error?: string };
  if (!response.ok) throw new Error(result.error || "Couldn't verify your access. Please try again.");
  return result;
}

async function requestContent(): Promise<BirthdayContent> {
  const response = await fetch("/api/content");
  const result = await response.json() as BirthdayContent | { error?: string };
  if (!response.ok) {
    const message = "error" in result ? result.error : undefined;
    throw new Error(message || "Couldn't load your birthday content.");
  }
  if (!("gifts" in result)) throw new Error("The birthday content response was incomplete.");
  return result;
}

function BirthdayApp() {
  const [session, setSession] = useState<SessionState>("checking");
  const [sessionError, setSessionError] = useState("");
  const [content, setContent] = useState<BirthdayContent | null>(null);
  const location = useLocation();

  const refreshSession = async (): Promise<boolean> => {
    try {
      const result = await requestSession("GET");
      if (result.authenticated) {
        const protectedContent = await requestContent();
        setContent(protectedContent);
        setSession("unlocked");
      } else {
        setContent(null);
        setSession("locked");
      }
      setSessionError("");
      return result.authenticated === true;
    } catch (error) {
      setContent(null);
      setSession("error");
      setSessionError(error instanceof Error ? error.message : "Couldn't check your access.");
      return false;
    }
  };

  useEffect(() => {
    void refreshSession();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
    <BirthdayContentContext.Provider value={content}>
    <Routes>
      <Route
        path="/unlock"
        element={session === "unlocked" && content
          ? <Navigate to="/" replace />
          : <UnlockPage session={session} error={sessionError} onUnlocked={refreshSession} onRetry={() => void refreshSession()} />}
      />
      <Route
        element={session === "unlocked" && content
          ? <AppShell onLogout={() => { setContent(null); setSession("locked"); }} />
          : session === "locked"
            ? <Navigate to="/unlock" state={{ from: location }} replace />
            : <LoadingPage error={sessionError || (session === "unlocked" ? "Loading your little world..." : "")} onRetry={() => void refreshSession()} />}
      >
        <Route index element={<WelcomePage />} />
        <Route path="memories" element={<MemoriesPage />} />
        <Route path="letters" element={<LettersPage />} />
        <Route path="gifts" element={<GiftsPage />} />
        <Route path="games" element={<GamesPage />} />
        <Route path="someday" element={<SomedayPage />} />
        <Route path="final-surprise" element={<FinalSurprisePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </BirthdayContentContext.Provider>
    </MotionConfig>
  );
}

function UnlockPage({ session, error, onUnlocked, onRetry }: {
  session: SessionState; error: string; onUnlocked: () => Promise<boolean>; onRetry: () => void
}) {
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setFeedback("");
    try {
      const response = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Couldn't unlock your surprise.");
      if (!await onUnlocked()) throw new Error("Your password was accepted, but your birthday content couldn't be loaded.");
      navigate("/", { replace: true });
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Couldn't unlock your surprise.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="unlock-page night-sky">
      <div className="star-field" aria-hidden="true" />
      <motion.section className="unlock-card glass-card" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
        <span className="eyebrow">A LITTLE WORLD, MADE JUST FOR YOU</span>
        <div className="moon-mark"><LockKeyhole size={21} /></div>
        <h1>A little world<br /><em>has been created just for you.</em></h1>
        <p>But first, you'll need the secret key to enter.</p>
        <form onSubmit={submit}>
          <label htmlFor="password">Secret password</label>
          <div className="password-wrap">
            <input id="password" autoComplete="current-password" type={visible ? "text" : "password"} value={password}
              onChange={(event) => setPassword(event.target.value)} required disabled={busy} />
            <button type="button" className="text-button" onClick={() => setVisible((value) => !value)}
              aria-label={visible ? "Hide password" : "Show password"}>{visible ? "Hide" : "Show"}</button>
          </div>
          {feedback && <p className="form-error" role="alert">{feedback}</p>}
          {session === "error" && error && <p className="form-error" role="alert">{error}</p>}
          {session === "error" && <button className="text-button retry-button" type="button" onClick={onRetry}>Try checking again</button>}
          <button className="button button-light full-width" type="submit" disabled={busy}>
            {busy ? "Checking the key..." : "Unlock my surprise"} <ArrowRight size={17} />
          </button>
        </form>
        <span className="tiny-note">A quiet little place, just for us.</span>
      </motion.section>
    </main>
  );
}

function LoadingPage({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <main className="loading-page">
      <div className="loading-mark"><Sparkles size={24} /></div>
      <p>{error || "Checking your little world..."}</p>
      {error && <button className="button button-outline" onClick={onRetry}>Try again</button>}
    </main>
  );
}

function AppShell({ onLogout }: { onLogout: () => void }) {
  const [musicOn, setMusicOn] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.65);
  const [musicError, setMusicError] = useState("");
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.muted = muted;
    }
  }, [volume, muted]);

  async function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    if (musicOn) {
      audio.pause();
      setMusicOn(false);
      return;
    }
    try {
      await audio.play();
      setMusicOn(true);
      setMusicError("");
    } catch {
      setMusicError("Add your licensed track at public/music/birthday-song.mp3 to play music.");
      setMusicOn(false);
    }
  }

  async function logout() {
    try {
      await requestSession("DELETE");
      onLogout();
    } catch (error) {
      setMusicError(error instanceof Error ? error.message : "Couldn't lock the site.");
    }
  }

  return (
    <div className="app-shell">
      <audio ref={audioRef} src="/music/birthday-song.mp3" loop onError={() => {
        if (musicOn) setMusicError("Add your licensed track at public/music/birthday-song.mp3 to play music.");
      }} />
      <header className="topbar">
        <Link to="/" className="wordmark"><span className="wordmark-star">✦</span><span>A little world <small>of us</small></span></Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map(({ to, label, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>{label}</NavLink>)}
        </nav>
        <div className="topbar-actions">
          <button className="music-control" onClick={() => void toggleMusic()} aria-label={musicOn ? "Pause music" : "Play music"}>
            {musicOn ? <Pause size={15} /> : <Music2 size={15} />}<span>{musicOn ? "Pause" : "Our song"}</span>
          </button>
          {musicOn && <button className="icon-button volume-toggle" aria-label={muted ? "Unmute music" : "Mute music"} onClick={() => setMuted((value) => !value)}>
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>}
          {musicOn && <input className="volume-range" aria-label="Music volume" type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => setVolume(Number(event.target.value))} />}
          <button className="icon-button logout-button" onClick={() => void logout()} aria-label="Lock and log out"><LockKeyhole size={16} /></button>
        </div>
      </header>
      {musicError && <div className="music-notice" role="status">{musicError}<button onClick={() => setMusicError("")} aria-label="Dismiss message"><X size={15} /></button></div>}
      <main className="page-content"><Outlet /></main>
      <footer className="site-footer"><span>Made with love, just for you.</span><span>✦</span><span>A little world of us · 22</span></footer>
      <nav className="bottom-nav" aria-label="Mobile navigation">
        {navItems.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? "bottom-link active" : "bottom-link"}>
          <Icon size={18} strokeWidth={1.7} /><span>{label === "22 Gifts" ? "Gifts" : label}</span>
        </NavLink>)}
      </nav>
    </div>
  );
}

function WelcomePage() {
  const [opened, , storageError] = usePersistentState<number[]>("little-world-opened-gifts", []);
  return (
    <div className="night-sky welcome-page">
      <div className="star-field" aria-hidden="true" />
      <motion.section className="welcome-hero" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }}>
        <span className="eyebrow">A SPECIAL DAY FOR SOMEONE SPECIAL</span>
        <span className="birthday-orbit" aria-hidden="true"><span>22</span><i>✦</i><b>✧</b></span>
        <h1>It's your <em>22nd chapter.</em></h1>
        <p className="welcome-subtitle">Happy Birthday, my favourite human.</p>
        <p className="welcome-copy">22 years of you. A whole lot of reasons to celebrate.<br />And 22 little surprises waiting for you.</p>
        <Link className="button button-light" to="/memories">Let's celebrate <ArrowRight size={17} /></Link>
        <Link className="welcome-gifts" to="/gifts"><GiftIcon size={16} /> {opened.length} of 22 surprises discovered <ArrowDown size={14} /></Link>
        {storageError && <p className="storage-warning" role="status">{storageError}</p>}
      </motion.section>
      <div className="hero-bottom-note"><span>MADE FOR YOU</span><span>✦</span><span>WITH LOVE</span></div>
    </div>
  );
}

function PageHeading({ eyebrow, title, subtitle, dark = false }: { eyebrow: string; title: ReactNode; subtitle: string; dark?: boolean }) {
  return <div className={`page-heading ${dark ? "page-heading-dark" : ""}`}>
    <span className="eyebrow">{eyebrow}</span>
    <h1>{title}</h1>
    <p>{subtitle}</p>
  </div>;
}

function MemoriesPage() {
  const { memories } = useBirthdayContent();
  const [selected, setSelected] = useState<(typeof memories)[number] | null>(null);
  return (
    <section className="content-page memories-page">
      <PageHeading eyebrow="OUR LITTLE STORY" title={<>The little things<br /><em>that make us, us.</em></>} subtitle="A scrapbook with room for all the moments still to come." />
      <div className="timeline">
        {memories.map((memory, index) => <motion.button className={`memory-card memory-${index % 2}`} key={memory.id}
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08 }} onClick={() => setSelected(memory)}>
          <span className="memory-number">0{index + 1}</span><span className="memory-stamp">{memory.kind === "milestone" ? "A MOMENT" : "A NOTE"}</span>
          <h2>{memory.title}</h2><p>{memory.text}</p><span className="memory-date">{memory.date}</span><span className="memory-open">Open memory <ArrowRight size={14} /></span>
        </motion.button>)}
      </div>
      <p className="editorial-note"><Sparkles size={15} /> Replace these starter notes with your real stories, captions or photos in <code>server/content.ts</code>.</p>
      {selected && <Dialog title={selected.title} onClose={() => setSelected(null)}>
        <span className="eyebrow">{selected.date}</span>
        {selected.image && <img className="memory-photo" src={selected.image} alt={selected.caption || selected.title} />}
        <p className="dialog-copy">{selected.text}</p>
        {selected.caption && <p className="muted">{selected.caption}</p>}
        <p className="muted">Add a personal story, caption or photo for this memory in the editable content file.</p>
      </Dialog>}
    </section>
  );
}

function LettersPage() {
  const { letters } = useBirthdayContent();
  const [selected, setSelected] = useState<(typeof letters)[number] | null>(null);
  return (
    <section className="content-page letters-page">
      <PageHeading eyebrow="A LITTLE NOTE FOR EVERY KIND OF DAY" title={<>Letters <em>for you.</em></>} subtitle="Open one whenever the moment feels right." />
      <div className="letter-grid">
        {letters.map((letter, index) => <motion.button key={letter.id} className="letter-card" onClick={() => setSelected(letter)}
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }}>
          <span className="envelope-icon"><Mail size={27} strokeWidth={1.3} /></span><span className="letter-count">A NOTE FOR YOU · 0{index + 1}</span>
          <h2>{letter.title}</h2><p>{letter.hint}</p><span className="letter-open">Open letter <ArrowRight size={14} /></span>
        </motion.button>)}
      </div>
      <p className="editorial-note"><Mail size={15} /> Personalize the six letters in <code>server/content.ts</code>. No stories are invented for you.</p>
      {selected && <Dialog title={selected.title} onClose={() => setSelected(null)}>
        <div className="letter-paper"><span className="handwriting">For you, always.</span><p>{selected.body}</p><p className="signature">With love,</p><p className="signature">Someone who cares about you</p></div>
      </Dialog>}
    </section>
  );
}

function GiftsPage() {
  const { gifts } = useBirthdayContent();
  const [opened, setOpened, storageError] = usePersistentState<number[]>("little-world-opened-gifts", []);
  const [selected, setSelected] = useState<Gift | null>(null);
  const [celebrated, setCelebrated] = useState(false);
  const count = opened.length;

  function openGift(gift: Gift) {
    if (!opened.includes(gift.id)) {
      const next = [...opened, gift.id];
      setOpened(next);
      if (next.length === gifts.length) setCelebrated(true);
    }
    setSelected(gift);
  }

  return (
    <section className="content-page gifts-page night-sky">
      <div className="star-field" aria-hidden="true" />
      <PageHeading dark eyebrow="A SPECIAL COLLECTION" title={<>22 little gifts,<br /><em>just for you.</em></>} subtitle="Twenty-two little reasons to smile. Open them in any order." />
      <div className="gift-progress">
        <div className="progress-copy"><span>Your discoveries</span><strong>{count}<small> / 22</small></strong></div>
        <div className="progress-track" role="progressbar" aria-valuenow={count} aria-valuemin={0} aria-valuemax={22} aria-label="Gifts discovered">
          <span style={{ width: `${(count / gifts.length) * 100}%` }} />
        </div>
      </div>
      {storageError && <p className="storage-warning" role="status">{storageError}</p>}
      {celebrated && <div className="completion-banner" role="status"><Sparkles size={18} /><span>Every little gift has been discovered. Your final surprise is ready.</span><Link to="/final-surprise">See it <ArrowRight size={15} /></Link></div>}
      <div className="gift-grid">
        {gifts.map((gift, index) => {
          const isOpened = opened.includes(gift.id);
          return <motion.button key={gift.id} className={`gift-card ${isOpened ? "gift-opened" : ""}`} onClick={() => openGift(gift)}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.025 }} aria-label={`${isOpened ? "Revisit" : "Open"} gift ${gift.id}: ${gift.title}${isOpened ? ", discovered" : ""}`}>
            <span className="gift-number">{String(gift.id).padStart(2, "0")}</span>
            <span className="gift-box"><GiftIcon size={28} strokeWidth={1.4} />{isOpened && <span className="gift-check"><Check size={12} /></span>}</span>
            <span className="gift-title">{gift.title}</span><span className="gift-teaser">{gift.description}</span>
          </motion.button>;
        })}
      </div>
      <div className="page-end-link"><Link to="/final-surprise">One last thing <ArrowRight size={15} /></Link></div>
      {selected && <GiftReveal gift={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}

function GiftReveal({ gift, onClose }: { gift: Gift; onClose: () => void }) {
  return <Dialog title={gift.title} onClose={onClose} className="gift-dialog">
    <div className={`reveal-art reveal-${gift.type}`}><GiftIcon size={38} strokeWidth={1.2} /><span>✦</span></div>
    <span className="eyebrow">{gift.type.toUpperCase()} · GIFT {String(gift.id).padStart(2, "0")}</span>
    <p className="gift-reveal-description">{gift.description}</p>
    {gift.image && <img className="gift-media-image" src={gift.image} alt={`${gift.title} reveal`} />}
    {gift.mediaUrl && (gift.type === "audio" || gift.type === "music") &&
      <audio className="gift-media-player" controls preload="none" src={gift.mediaUrl}>Your browser does not support audio playback.</audio>}
    {gift.mediaUrl && gift.type === "video" &&
      <video className="gift-media-image" controls preload="metadata" poster={gift.image}><source src={gift.mediaUrl} />Your browser does not support video playback.</video>}
    {gift.mediaUrl && gift.type === "photo" &&
      <a className="button button-outline gift-media-link" href={gift.mediaUrl} target="_blank" rel="noreferrer">Open the photo <ArrowRight size={14} /></a>}
    {gift.mediaUrl && gift.type !== "audio" && gift.type !== "music" && gift.type !== "video" && gift.type !== "photo" &&
      <a className="button button-outline gift-media-link" href={gift.mediaUrl} target="_blank" rel="noreferrer">Open your surprise <ArrowRight size={14} /></a>}
    <div className="gift-content"><p>{gift.content}</p>
      {(gift.type === "photo" || gift.type === "video" || gift.type === "audio" || gift.type === "music") &&
        <p className="muted">Media is optional. Add only files or links you own and intend to share.</p>}
      {gift.type === "physical" && <p className="muted">This is an editable clue placeholder; no physical gift is implied.</p>}
    </div>
  </Dialog>;
}

function GamesPage() {
  return <section className="content-page games-page">
    <PageHeading eyebrow="A LITTLE BIRTHDAY ARCADE" title={<>Let's play <em>a little game.</em></>} subtitle="A few playful moments, ready for your own inside jokes." />
    <div className="games-grid">
      <QuizGame />
      <MemoryGame />
      <SurprisePicker />
    </div>
  </section>;
}

function QuizGame() {
  const { quizQuestions } = useBirthdayContent();
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [chosen, setChosen] = useState<number | null>(null);
  const [best, setBest, storageError] = usePersistentState<number>("little-world-quiz-best", 0);

  function answer(option: number) {
    if (chosen !== null) return;
    setChosen(option);
    const nextScore = score + (option === quizQuestions[index].answer ? 1 : 0);
    setScore(nextScore);
    window.setTimeout(() => {
      if (index + 1 === quizQuestions.length) {
        setFinished(true);
        setBest(Math.max(best, nextScore));
      } else {
        setIndex((value) => value + 1);
        setChosen(null);
      }
    }, 350);
  }

  function restart() {
    setIndex(0); setScore(0); setChosen(null); setFinished(false);
  }

  return <article className="game-card">
    <span className="game-icon"><Heart size={20} /></span><span className="eyebrow">01 · THE QUIZ</span>
    <h2>How well do you know us?</h2>
    {finished ? <div className="game-result"><strong>{score} <small>/ {quizQuestions.length}</small></strong><p>A score to make your own. Add your questions in <code>server/content.ts</code>.</p>{best > 0 && <span className="best-score">Best: {best}</span>}<button className="button button-outline" onClick={restart}>Play again</button></div>
      : <><p className="muted">Question {index + 1} of {quizQuestions.length}</p><div className="quiz-progress"><span style={{ width: `${((index + 1) / quizQuestions.length) * 100}%` }} /></div>
        <h3 className="quiz-question">{quizQuestions[index].prompt}</h3>
        <div className="quiz-options">{quizQuestions[index].options.map((option, optionIndex) => <button key={`${index}-${optionIndex}`} disabled={chosen !== null} onClick={() => answer(optionIndex)} className={chosen === optionIndex ? "chosen-option" : ""}>{option}<ArrowRight size={14} /></button>)}</div></>}
    {storageError && <p className="storage-warning" role="status">{storageError}</p>}
  </article>;
}

function MemoryGame() {
  const [revealed, setRevealed] = useState(false);
  const [guess, setGuess] = useState("");
  return <article className="game-card">
    <span className="game-icon"><Sparkles size={20} /></span><span className="eyebrow">02 · THE MEMORY</span>
    <h2>Guess the memory</h2>
    <p className="memory-clue">{revealed ? "Add a real shared memory and its reveal in server/content.ts." : "A tiny clue is waiting. What real memory does it bring to mind?"}</p>
    <label className="sr-only" htmlFor="memory-guess">Your memory guess</label>
    <input id="memory-guess" className="game-input" placeholder="Type your guess..." value={guess} onChange={(event) => setGuess(event.target.value)} />
    {!revealed ? <button className="button button-outline full-width" onClick={() => setRevealed(true)}>Reveal the memory <ArrowRight size={15} /></button>
      : <button className="button button-outline full-width" onClick={() => { setRevealed(false); setGuess(""); }}>Try another <ArrowRight size={15} /></button>}
  </article>;
}

function SurprisePicker() {
  const { surprisePicks } = useBirthdayContent();
  const [selection, setSelection] = useState<number | null>(null);
  const [saved, setSaved, storageError] = usePersistentState<number[]>("little-world-picked-surprises", []);
  return <article className="game-card">
    <span className="game-icon"><GiftIcon size={20} /></span><span className="eyebrow">03 · THE SURPRISE</span>
    <h2>Choose your surprise</h2>
    <p className="muted">Pick a little box. Add your own reveal in <code>src/App.tsx</code>.</p>
    <div className="surprise-options">{surprisePicks.map((pick, index) => <button key={pick} className={selection === index ? "selected-surprise" : ""} onClick={() => setSelection(index)} aria-label={`Choose surprise ${index + 1}`}>
      {selection === index ? <span className="surprise-reveal">{pick}</span> : <span className="mystery-box"><GiftIcon size={21} /><small>0{index + 1}</small></span>}
    </button>)}</div>
    <button className="button button-outline full-width" disabled={selection === null} onClick={() => { if (selection !== null) setSaved([...saved, selection]); }}>Choose this one <ArrowRight size={15} /></button>
    {saved.length > 0 && <p className="muted">Surprises chosen: {saved.length}</p>}
    {storageError && <p className="storage-warning" role="status">{storageError}</p>}
    {selection !== null && <button className="text-button replay-link" onClick={() => setSelection(null)}>Reset and choose again</button>}
  </article>;
}

function SomedayPage() {
  const { somedayCategories, starterSomedayItems } = useBirthdayContent();
  const [items, setItems, storageError] = usePersistentState<SomedayItem[]>("little-world-someday", starterSomedayItems);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(somedayCategories[0]);
  const completed = items.filter((item) => item.completed).length;

  function addItem(event: FormEvent) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    setItems([...items, { id: crypto.randomUUID(), title: trimmed, category, completed: false }]);
    setTitle("");
  }

  function toggle(id: string) {
    setItems(items.map((item) => item.id === id ? { ...item, completed: !item.completed } : item));
  }

  return <section className="content-page someday-page">
    <PageHeading eyebrow="FOR ALL THE DAYS STILL TO COME" title={<>Our someday <em>list.</em></>} subtitle="Little plans, big dreams, and everywhere in between." />
    <div className="someday-progress"><div><span>Our little list</span><strong>{completed} / {items.length} <small>done together</small></strong></div><div className="progress-track"><span style={{ width: `${items.length ? completed / items.length * 100 : 0}%` }} /></div></div>
    <form className="add-someday-form" onSubmit={addItem}>
      <label className="sr-only" htmlFor="someday-title">Add a someday idea</label>
      <input id="someday-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Add a little someday idea..." />
      <select aria-label="Choose a category" value={category} onChange={(event) => setCategory(event.target.value)}>{somedayCategories.map((name) => <option key={name}>{name}</option>)}</select>
      <button className="button button-dark" type="submit">Add idea <ArrowRight size={15} /></button>
    </form>
    {storageError && <p className="storage-warning" role="status">{storageError}</p>}
    <div className="someday-categories">
      {somedayCategories.map((name, index) => {
        const categoryItems = items.filter((item) => item.category === name);
        return <article className="someday-category" key={name}>
          <div className="category-heading"><span className="category-number">0{index + 1}</span><h2>{name}</h2><span className="category-count">{categoryItems.filter((item) => item.completed).length}/{categoryItems.length}</span></div>
          <div className="someday-items">{categoryItems.length ? categoryItems.map((item) => <label key={item.id} className={`someday-item ${item.completed ? "completed" : ""}`}>
            <input type="checkbox" checked={item.completed} onChange={() => toggle(item.id)} /><span className="custom-check"><Check size={13} /></span><span>{item.title}</span>
          </label>) : <p className="empty-category">Add your own idea above.</p>}</div>
        </article>;
      })}
    </div>
  </section>;
}

function FinalSurprisePage() {
  const { gifts, finalClosingLine, finalLetter } = useBirthdayContent();
  const [opened, , storageError] = usePersistentState<number[]>("little-world-opened-gifts", []);
  const [isOpen, setIsOpen] = useState(false);
  const complete = opened.length === gifts.length;
  return <section className="final-page night-sky">
    <div className="star-field" aria-hidden="true" />
    <motion.div className="final-content" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
      <span className="eyebrow">A LITTLE SOMETHING TO END ON</span><span className={`final-envelope ${isOpen ? "envelope-open" : ""}`} aria-hidden="true"><Mail size={38} strokeWidth={1.2} /></span>
      <h1>One last <em>thing...</em></h1>
      <p>{complete ? "All 22 little gifts have been discovered. Here's your final birthday note." : `There are still ${gifts.length - opened.length} little ${gifts.length - opened.length === 1 ? "gift" : "gifts"} waiting, but this note is here whenever you're ready.`}</p>
      {!isOpen ? <button className="button button-light" onClick={() => setIsOpen(true)}>Open the envelope <Mail size={16} /></button>
        : <div className="final-letter"><span className="handwriting">{finalClosingLine}</span><p>{finalLetter}</p><span className="signature">Made with love, just for you.</span></div>}
      {storageError && <p className="storage-warning" role="status">{storageError}</p>}
      {isOpen && <button className="text-button final-replay" onClick={() => setIsOpen(false)}>Read it again from the beginning</button>}
      <Link to="/" className="final-home"><ArrowLeft size={14} /> Back to our little world</Link>
    </motion.div>
  </section>;
}

function Dialog({ title, children, onClose, className = "" }: { title: string; children: ReactNode; onClose: () => void; className?: string }) {
  const dialogRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus();
    };
  }, [onClose]);

  return <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <motion.section ref={dialogRef} tabIndex={-1} className={`dialog ${className}`} role="dialog" aria-modal="true" aria-label={title} initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }}>
      <button className="dialog-close icon-button" onClick={onClose} aria-label="Close dialog"><X size={18} /></button>
      <h2 className="sr-only">{title}</h2>
      {children}
    </motion.section>
  </div>;
}

export default BirthdayApp;
