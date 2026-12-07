import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { MotionConfig, motion } from "framer-motion";
import {
  ArrowDown, ArrowLeft, ArrowRight, Check, Copy, Gift as GiftIcon, Heart,
  Home, LockKeyhole, Mail, MapPin, Music2, Pause, RotateCcw, Sparkles, Star, Volume2, VolumeX, X
} from "lucide-react";
import { Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import type { BirthdayContent, Gift, Memory, SomedayItem } from "./types";
import { usePersistentState } from "./usePersistentState";
import { CartoonArt, type CartoonScene } from "./CartoonArt";
import { CakePage, FlowersPage } from "./BirthdayExperiences";

type SessionState = "checking" | "locked" | "unlocked" | "error";
const BirthdayContentContext = createContext<BirthdayContent | null>(null);
type SoundEffect = "tap" | "reveal" | "celebrate";
const SoundEffectContext = createContext<(effect?: SoundEffect) => void>(() => undefined);

function useBirthdayContent(): BirthdayContent {
  const content = useContext(BirthdayContentContext);
  if (!content) throw new Error("Birthday content is unavailable before authentication.");
  return content;
}

const navItems = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/memories", label: "Ninaivugal", icon: Sparkles },
  { to: "/letters", label: "Notes", icon: Mail },
  { to: "/gifts", label: "22 Gifts", icon: GiftIcon },
  { to: "/games", label: "Vilayaattu", icon: Heart },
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
        <Route path="cake" element={<CakeRoute />} />
        <Route path="flowers" element={<FlowersRoute />} />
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

function CakeRoute() {
  const { recipientName } = useBirthdayContent();
  return <CakePage recipientName={recipientName} />;
}

function FlowersRoute() {
  const { creatorSignOff } = useBirthdayContent();
  return <FlowersPage creatorSignOff={creatorSignOff} />;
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
      if (!response.ok) throw new Error(response.status === 401
        ? "Aiyo, idhu secret key illa! Innum oru try pannu."
        : result.error || "Surprise open aagala. Konjam neram kazhichu try pannu.");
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
        <span className="eyebrow">22 GIFTS · 22 YEARS · ORU CHELLAMAANA CELEBRATION</span>
        <CartoonArt scene="couple" className="unlock-cartoon" label="Two tiny cartoon characters peeking into the birthday world" />
        <div className="moon-mark"><LockKeyhole size={21} /></div>
        <h1>Chello, unakkaga<br /><em>oru chinna world!</em></h1>
        <p>Ulla vara secret theriyanum... guess pannama correct-ah enter pannu!</p>
        <form onSubmit={submit}>
          <label htmlFor="password">Secret password</label>
          <div className="password-wrap">
            <input id="password" autoComplete="current-password" type={visible ? "text" : "password"} value={password}
              onChange={(event) => setPassword(event.target.value)} required disabled={busy} />
            <button type="button" className="text-button" onClick={() => setVisible((value) => !value)}
              aria-label={visible ? "Password hide pannu" : "Password show pannu"}>{visible ? "Hide" : "Show"}</button>
          </div>
          {feedback && <p className="form-error" role="alert">{feedback}</p>}
          {session === "error" && error && <p className="form-error" role="alert">{error}</p>}
          {session === "error" && <button className="text-button retry-button" type="button" onClick={onRetry}>Try checking again</button>}
          <button className="button button-light full-width" type="submit" disabled={busy}>
            {busy ? "Secret check pannuren..." : "Open pannalaam"} <ArrowRight size={17} />
          </button>
        </form>
        <span className="tiny-note">Password marandha Muttakose-a kelu. Guess pannadha!</span>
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
  const { recipientNicknames, creatorName, creatorSignOff, gifts } = useBirthdayContent();
  const location = useLocation();
  const [musicOn, setMusicOn] = useState(false);
  const [muted, setMuted, muteError] = usePersistentState<boolean>("little-world-muted", true);
  const [volume, setVolume] = useState(0.65);
  const [musicError, setMusicError] = useState("");
  const audioRef = useRef<HTMLAudioElement>(null);
  const effectContext = useRef<AudioContext | null>(null);
  const [opened, , progressError] = usePersistentState<number[]>("little-world-opened-gifts", []);
  const [foundStars, setFoundStars, starError] = usePersistentState<number[]>("little-world-star-hunt", []);
  const [companionOpen, setCompanionOpen] = useState(false);
  const [companionMessage, setCompanionMessage] = useState("");
  const starRoutes: Record<string, number> = { "/": 1, "/cake": 2, "/flowers": 3, "/memories": 4, "/gifts": 5 };
  const currentStar = starRoutes[location.pathname];
  const companionLines: Record<string, string> = {
    "/": `${recipientNicknames[0]}, surprise plan perusa illa... website mattum konjam effort! 😂`,
    "/cake": "Wish mind-la pannu; naan kekka maaten. Maybe.",
    "/flowers": "Digital flowers. Watering-ku naan varamaaten!",
    "/memories": "Photos konjam dhaan; food stories full-ah irukku.",
    "/letters": "Daily romantic dialogue illa. Indha letters mattum special.",
    "/gifts": "22 boxes. Order illa. First edha venumnaalum open pannu.",
    "/games": "Pass aaganum-nu pressure illa... fail aana kalaaippen.",
    "/someday": "Checklist tick pannitu nikkaama, one by one pannalaam."
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.muted = muted;
    }
  }, [volume, muted]);

  async function playSoundEffect(effect: SoundEffect = "tap") {
    if (muted) return;
    try {
      const context = effectContext.current || new AudioContext();
      effectContext.current = context;
      if (context.state === "suspended") await context.resume();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const tones: Record<SoundEffect, { frequency: number; duration: number }> = {
        tap: { frequency: 520, duration: 0.045 },
        reveal: { frequency: 680, duration: 0.12 },
        celebrate: { frequency: 880, duration: 0.22 }
      };
      const tone = tones[effect];
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(tone.frequency, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(tone.frequency * 1.35, context.currentTime + tone.duration);
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.045, context.currentTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + tone.duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + tone.duration);
    } catch (error) {
      setMusicError(error instanceof Error ? `Sound play aagala: ${error.message}` : "Sound play aagala; mute toggle use pannalaam.");
    }
  }

  function findStar() {
    if (!currentStar) return;
    if (foundStars.includes(currentStar)) {
      setCompanionMessage("Indha star already kandupidichachu! Innum vera pages-la thedu.");
    } else {
      const next = [...foundStars, currentStar].sort((a, b) => a - b);
      setFoundStars(next);
      setCompanionMessage(next.length === 5
        ? "Five stars-um kandu pidichitta! Nee gift open pannitu irundha sari... naan scene poda maaten. 😂"
        : `${next.length}/5 stars kidaichiduchu. Vera page-layum chinna star irukku!`);
    }
    setCompanionOpen(true);
  }

  async function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    if (musicOn) {
      audio.pause();
      setMusicOn(false);
      return;
    }
    if (muted) setMuted(false);
    try {
      await audio.play();
      setMusicOn(true);
      setMusicError("");
    } catch {
      setMusicError("Unakku rights irukkura song-a public/music/birthday-song.mp3-la add pannitu play pannu.");
      setMusicOn(false);
    }
  }

  async function logout() {
    try {
      await requestSession("DELETE");
      onLogout();
    } catch (error) {
      setMusicError(error instanceof Error ? error.message : "Site lock aagala. Please try again.");
    }
  }

  return (
    <SoundEffectContext.Provider value={(effect) => { void playSoundEffect(effect); }}>
    <div className="app-shell" onClickCapture={(event) => {
      if (!muted && event.target instanceof Element && event.target.closest("button, a")) {
        const effect = event.target.closest("[data-sound-effect]")?.getAttribute("data-sound-effect");
        void playSoundEffect(effect === "reveal" || effect === "celebrate" ? effect : "tap");
      }
    }}>
      <audio ref={audioRef} src="/music/birthday-song.mp3" loop onError={() => {
        if (musicOn) setMusicError("Unakku rights irukkura song-a public/music/birthday-song.mp3-la add pannitu play pannu.");
      }} />
      <header className="topbar">
        <Link to="/" className="wordmark"><span className="wordmark-star">✦</span><span>A little world <small>of us</small></span></Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map(({ to, label, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>{label}</NavLink>)}
        </nav>
        <div className="topbar-actions">
          <Link className="quick-cake-link" to="/cake"><Sparkles size={14} /> Cake</Link>
          <span className="topbar-progress" aria-label={`${opened.length} of ${gifts.length} gifts opened`}>{opened.length}/{gifts.length}</span>
          <button className="music-control" onClick={() => void toggleMusic()} aria-label={musicOn ? "Pause music" : "Play music"}>
            {musicOn ? <Pause size={15} /> : <Music2 size={15} />}<span>{musicOn ? "Pause" : "Our song"}</span>
          </button>
          <button className="icon-button volume-toggle" aria-label={muted ? "Unmute all sound" : "Mute all sound"} aria-pressed={muted} onClick={() => setMuted((value) => !value)}>
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          {musicOn && <input className="volume-range" aria-label="Music volume" type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => setVolume(Number(event.target.value))} />}
          <button className="icon-button logout-button" onClick={() => void logout()} aria-label="Lock and log out"><LockKeyhole size={16} /></button>
        </div>
      </header>
      {musicError && <div className="music-notice" role="status">{musicError}<button onClick={() => setMusicError("")} aria-label="Dismiss message"><X size={15} /></button></div>}
      <main className="page-content"><Outlet /></main>
      <footer className="site-footer"><span>Konjam effort. Neraya care.</span><span>✦</span><span>{creatorSignOff} · 22</span></footer>
      <nav className="bottom-nav" aria-label="Mobile navigation">
        {navItems.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? "bottom-link active" : "bottom-link"}>
          <Icon size={18} strokeWidth={1.7} /><span>{label === "22 Gifts" ? "Gifts" : label === "Ninaivugal" ? "Memories" : label === "Vilayaattu" ? "Games" : label}</span>
        </NavLink>)}
      </nav>
      {currentStar && <button type="button" className={`star-hunt star-hunt-${currentStar}`} onClick={findStar} aria-label={`Find hidden birthday star ${currentStar} of 5`}>
        {foundStars.includes(currentStar) ? <Check size={17} /> : <Star size={17} />}
      </button>}
      <div className={`cartoon-companion ${companionOpen ? "companion-open" : ""}`}>
        {companionOpen && <p className="companion-bubble" role="status">{companionMessage || companionLines[location.pathname] || `${recipientNicknames[0]}, enna plan?`}</p>}
        <button type="button" className="companion-button" onClick={() => {
          setCompanionMessage(companionLines[location.pathname] || `${recipientNicknames[0]}, enna plan?`);
          setCompanionOpen((value) => !value);
        }} aria-label={`Open ${creatorName}'s cartoon companion`}>
          <CartoonArt scene={location.pathname === "/cake" ? "biryani" : location.pathname === "/memories" ? "travel" : "couple"} />
        </button>
      </div>
      {(foundStars.length === 5 || muteError || progressError || starError) && <span className="sr-only" role="status">
        {foundStars.length === 5 ? "Five hidden stars found. Bonus message unlocked." : muteError || progressError || starError}
      </span>}
    </div>
    </SoundEffectContext.Provider>
  );
}

function WelcomePage() {
  const { recipientNicknames, birthday, displayAge, creatorSignOff } = useBirthdayContent();
  const [opened, , storageError] = usePersistentState<number[]>("little-world-opened-gifts", []);
  const [tinyWish, setTinyWish] = useState("");
  const wishes = ["Nalla saapdu; idhu important.", "Unakku pidicha things ellam achieve pannu.", "Un birthday-la konjam extra cake allowed."];
  return (
    <div className="night-sky welcome-page">
      <div className="star-field" aria-hidden="true" />
      <motion.section className="welcome-hero" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }}>
        <span className="eyebrow">TODAY IS ALL ABOUT YOU</span>
        <span className="birthday-orbit" aria-hidden="true"><span>{displayAge}</span><i>✦</i><b>✧</b></span>
        <CartoonArt scene="couple" className="welcome-cartoon" label="Original cartoon illustration of two fictional birthday companions celebrating with snacks" />
        <h1>Happy {displayAge === 22 ? "22nd" : `${displayAge}th`} Birthday,<br /><em>{recipientNicknames[0]}!</em></h1>
        <p className="welcome-subtitle">{birthday} — un {displayAge}nd chapter start aagudhu!</p>
        <p className="welcome-copy">Naan perusa surprise plan panna maaten-nu theriyum... aana indha website mattum konjam effort pottu senjirukken. So enjoy panniko, {recipientNicknames[1]}!</p>
        <Link className="button button-light" to="/cake">Seri, surprise kaattu! <ArrowRight size={17} /></Link>
        <div className="home-secondary-links">
          <Link className="welcome-gifts" to="/flowers"><Sparkles size={15} /> Digital bouquet</Link>
          <Link className="welcome-gifts" to="/gifts"><GiftIcon size={15} /> {opened.length} / 22 gifts opened <ArrowDown size={14} /></Link>
        </div>
        <div className="floating-wishes" aria-label="Tap a star for a tiny birthday wish">
          {[0, 1, 2].map((index) => <button key={index} type="button" aria-label={`Birthday wish star ${index + 1}`} onClick={() => setTinyWish(wishes[index])}>
            <Star size={index === 1 ? 17 : 14} fill="currentColor" />
          </button>)}
          {tinyWish && <p role="status">{tinyWish}</p>}
        </div>
        <span className="home-signature">{creatorSignOff}</span>
        {storageError && <p className="storage-warning" role="status">{storageError}</p>}
      </motion.section>
      <div className="hero-bottom-note"><span>22 GIFTS</span><span>✦</span><span>ORU CHELLAMAANA CELEBRATION</span></div>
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
  const { memories, memoriesIntro } = useBirthdayContent();
  const [selected, setSelected] = useState<Memory | null>(null);
  const [activePlace, setActivePlace] = useState("");
  const sceneById: Record<string, CartoonScene> = {
    "food-adventures": "couple",
    "his-cooking": "cooking",
    delhi: "travel",
    snowfantasy: "snow",
    prozone: "shopping",
    "karumbu-juice": "juice",
    "50-biryani": "biryani",
    "his-house": "couple",
    "other-trips": "travel"
  };
  function openMemory(memory: Memory) {
    setActivePlace("");
    setSelected(memory);
  }
  function openMemoryJar() {
    openMemory(memories[Math.floor(Math.random() * memories.length)]);
  }
  return (
    <section className="content-page memories-page">
      <PageHeading eyebrow="OUR LITTLE STORY" title={<>Namma story-la<br /><em>food-ku special place.</em></>} subtitle={memoriesIntro} />
      <button className="button button-outline memory-jar-button" onClick={openMemoryJar}><Sparkles size={16} /> Memory jar-a shake pannu</button>
      <div className="timeline">
        {memories.map((memory, index) => <motion.button className={`memory-card memory-${index % 2}`} key={memory.id}
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }} onClick={() => openMemory(memory)}>
          <span className="memory-number">0{index + 1}</span><span className="memory-stamp">{memory.kind === "travel-card" || memory.kind === "interactive-map-card" ? "A JOURNEY" : "A MOMENT"}</span>
          <CartoonArt scene={sceneById[memory.id] || "couple"} className="memory-cartoon" label={`Original cartoon illustration for ${memory.title}`} />
          <h2>{memory.title}</h2><p>{memory.caption}</p><span className="memory-date">{memory.date || memory.timeframe}</span><span className="memory-open">Story-a open pannu <ArrowRight size={14} /></span>
        </motion.button>)}
      </div>
      <div className="memory-route-card">
        <div><span className="eyebrow">OUR LITTLE TRAVEL MAP</span><h2>Places on namma map</h2><p>Exact addresses illa; namma visits mattum. Oru pin tap panni paaru.</p></div>
        <div className="memory-map" aria-label="Stylized map of shared trips, without exact addresses">
          <svg viewBox="0 0 420 150" aria-hidden="true"><path d="M25 117C92 24 141 141 209 67s102 53 185-31" fill="none" stroke="#92b1ce" strokeDasharray="5 7" strokeWidth="3" /></svg>
          {(memories.find((memory) => memory.id === "other-trips")?.places || []).map((place, index) => <button key={place} type="button" className={`map-pin map-pin-${index + 1}`} onClick={() => setActivePlace(place)} aria-label={`Select ${place}`}>
            <MapPin size={20} /><span>{place}</span>
          </button>)}
        </div>
        {activePlace && <p className="map-place-note" role="status">{activePlace} — namma travel list-la oru chapter!</p>}
      </div>
      <p className="editorial-note"><Sparkles size={15} /> Photos later add pannalaam; personal dates invent pannala.</p>
      {selected && <Dialog title={selected.title} onClose={() => setSelected(null)}>
        <span className="eyebrow">{selected.date || selected.timeframe}</span>
        {!selected.image && <CartoonArt scene={sceneById[selected.id] || "couple"} className="memory-dialog-art" label={`Original cartoon illustration for ${selected.title}`} />}
        {selected.image && <img className="memory-photo" src={selected.image} alt={selected.caption || selected.title} />}
        <p className="dialog-copy">{selected.text}</p>
        {selected.caption && <p className="muted">{selected.caption}</p>}
        {selected.places && <div className="memory-place-list">{selected.places.map((place) => <button type="button" key={place} onClick={() => setActivePlace(place)}><MapPin size={14} /> {place}</button>)}</div>}
        {activePlace && selected.places && <p className="muted" role="status">{activePlace}: exact location share pannaama, memory-a mattum save pannirukkom.</p>}
        {!selected.image && <p className="muted">Real photo slot optional; cartoon art dhaan, fake couple photo illa.</p>}
      </Dialog>}
    </section>
  );
}

function LettersPage() {
  const { letters, lettersIntro, creatorSignOff } = useBirthdayContent();
  const [selected, setSelected] = useState<(typeof letters)[number] | null>(null);
  const [breaths, setBreaths] = useState(0);
  const [phoneTapped, setPhoneTapped] = useState(false);
  const [starsFilled, setStarsFilled] = useState(0);
  const letterScenes: Record<string, CartoonScene> = { sad: "couple", miss: "speaker", doubt: "travel", laugh: "shopping", stress: "icecream", birthday: "biryani" };
  return (
    <section className="content-page letters-page">
      <PageHeading eyebrow="OPEN WHEN..." title={<>Konjam notes.<br /><em>Daily romance illa.</em></>} subtitle={lettersIntro} />
      <div className="letter-grid">
        {letters.map((letter, index) => <motion.button key={letter.id} className="letter-card" onClick={() => { setSelected(letter); setBreaths(0); setPhoneTapped(false); setStarsFilled(0); }}
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }}>
          <span className="envelope-icon"><Mail size={27} strokeWidth={1.3} /></span><span className="letter-count">A NOTE FOR YOU · 0{index + 1}</span>
          <h2>{letter.title}</h2><p>{letter.hint}</p><span className="letter-open">Envelope open pannu <ArrowRight size={14} /></span>
        </motion.button>)}
      </div>
      <p className="editorial-note"><Mail size={15} /> Six sealed envelopes. Re-open panna anytime. Audio note optional.</p>
      {selected && <Dialog title={selected.title} onClose={() => setSelected(null)}>
        <div className={`letter-open-art letter-art-${selected.id}`}><CartoonArt scene={letterScenes[selected.id] || "couple"} label={`Original cartoon illustration for ${selected.title}`} /></div>
        <div className="letter-paper"><span className="handwriting">{selected.id === "birthday" ? "Birthday note. Screenshot eduthukko." : "Indha naal-ku oru note."}</span><p>{selected.body}</p><p className="signature">{creatorSignOff}</p></div>
        <p className="letter-interaction">{selected.interaction}</p>
        {selected.audioUrl ? <audio className="gift-media-player" controls preload="none" src={selected.audioUrl}>Audio note play aagala; text version inga irukku.</audio>
          : <p className="muted">Voice note optional; Muttakose record pannina audio link inga add pannalaam.</p>}
        {selected.id === "stress" && <div className="breathing-practice">
          <div className={`breathing-orb ${breaths > 0 ? "breathing-active" : ""}`} aria-hidden="true" />
          <p>{breaths >= 3 ? "Moonu breaths mudinjiduchu. Ippo water kudichu; one thing at a time." : `Slow-ah breathe in, breathe out. ${breaths}/3`}</p>
          <button className="button button-outline" onClick={() => setBreaths((value) => Math.min(3, value + 1))} disabled={breaths >= 3}>One slow breath</button>
        </div>}
        {selected.id === "doubt" && <div className="letter-star-practice">
          <span aria-label={`${starsFilled} of 3 encouragement stars`} className={starsFilled === 3 ? "stars-filled" : ""}>{"✦ ".repeat(starsFilled)}{"✧ ".repeat(3 - starsFilled)}</span>
          <p>{starsFilled === 3 ? "Seri, unnoda effort-ku three stars. Now keep going!" : "Unakku encouragement star venuma? Tap pannu."}</p>
          <button className="button button-outline" onClick={() => setStarsFilled((value) => Math.min(3, value + 1))} disabled={starsFilled >= 3}>Add a star</button>
        </div>}
        {selected.id === "miss" && <button className="button button-outline fake-call" onClick={() => setPhoneTapped((value) => !value)}>
          {phoneTapped ? "Phone vibration imaginary dhaan 😌" : "Tap phone for a call-style animation"} <ArrowRight size={14} />
        </button>}
      </Dialog>}
    </section>
  );
}

function GiftsPage() {
  const { gifts, giftsIntro } = useBirthdayContent();
  const [opened, setOpened, storageError] = usePersistentState<number[]>("little-world-opened-gifts", []);
  const [selected, setSelected] = useState<Gift | null>(null);
  const count = opened.length;

  function openGift(gift: Gift) {
    if (!opened.includes(gift.id)) {
      const next = [...opened, gift.id];
      setOpened(next);
    }
    setSelected(gift);
  }

  return (
    <section className="content-page gifts-page night-sky">
      <div className="star-field" aria-hidden="true" />
      <PageHeading dark eyebrow="22 GIFTS FOR 22" title={<>22 boxes irukku.<br /><em>Unakku pudichadha open pannu!</em></>} subtitle={giftsIntro} />
      <div className="gift-progress">
        <div className="gift-progress-ring" aria-hidden="true"><svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="23" /><circle className="gift-ring-fill" cx="28" cy="28" r="23" style={{ strokeDashoffset: `${144.5 * (1 - count / gifts.length)}` }} /></svg><span>{count}<small>/22</small></span></div>
        <div className="progress-copy"><span>Un open pannadhu</span><strong>{count}<small> / {gifts.length}</small></strong></div>
        <div className="progress-track" role="progressbar" aria-valuenow={count} aria-valuemin={0} aria-valuemax={22} aria-label="Gifts discovered">
          <span style={{ width: `${(count / gifts.length) * 100}%` }} />
        </div>
      </div>
      {storageError && <p className="storage-warning" role="status">{storageError}</p>}
      {count === gifts.length && <div className="completion-banner" role="status"><Sparkles size={18} /><span>22-um open pannitta! Final note ready.</span><Link to="/final-surprise">Open the last note <ArrowRight size={15} /></Link></div>}
      <div className="gift-grid">
        {gifts.map((gift, index) => {
          const isOpened = opened.includes(gift.id);
          return <motion.button key={gift.id} className={`gift-card ${isOpened ? "gift-opened" : ""}`} data-sound-effect="reveal" onClick={() => openGift(gift)}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.025 }} aria-label={`${isOpened ? "Revisit" : "Open"} gift ${gift.id}: ${gift.title}${isOpened ? ", discovered" : ""}`}>
            <span className="gift-number">{String(gift.id).padStart(2, "0")}</span>
            <span className={`gift-box gift-box-${gift.format}`}><GiftIcon size={28} strokeWidth={1.4} />{isOpened && <span className="gift-check"><Check size={12} /></span>}</span>
            <span className="gift-title">{gift.title}</span><span className="gift-teaser">{gift.teaser}</span>
            <span className={`gift-status status-${gift.status}`}>{gift.status === "ready" ? "READY" : gift.status === "planned" ? "PLANNED" : "IDEA"}</span>
          </motion.button>;
        })}
      </div>
      <div className="page-end-link"><Link to="/final-surprise">One last thing <ArrowRight size={15} /></Link></div>
      {selected && <GiftReveal gift={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}

function GiftReveal({ gift, onClose }: { gift: Gift; onClose: () => void }) {
  const [scratched, setScratched] = useState(!gift.format.includes("scratch"));
  const sceneByFormat: Record<string, CartoonScene> = {
    "animated-letter": "couple", "speaker-animation": "speaker", "interactive-choice": "couple",
    "animated-bouquet": "icecream", "mini-cake": "biryani", "scratch-coupon": "icecream",
    "interactive-invitation": "movie", "cartoon-game": "trampoline", "audio-player": "speaker",
    "polaroid-flip": "camera", "video-player": "movie", "scratch-card": "icecream",
    "mystery-reveal": "carnival", playlist: "speaker", "animated-character": "couple",
    coupon: "couple", "map-clue": "travel", "three-choice-reveal": "travel",
    "animated-scene": "carnival", "interactive-vote": "couple", "cinematic-final-reveal": "travel"
  };
  const statusText = gift.status === "ready"
    ? "READY · digital content dhaan; physical purchase claim pannala."
    : gift.status === "planned"
      ? "PLANNED · future plan; booking/purchase confirm aagala."
      : "IDEA · pesi decide pannalaam; promise illa.";
  return <Dialog title={gift.title} onClose={onClose} className="gift-dialog">
    <div className={`reveal-art reveal-${gift.format}`}><CartoonArt scene={sceneByFormat[gift.format] || "couple"} label={`Original cartoon illustration for ${gift.title}`} /><span>✦</span></div>
    <span className={`gift-status gift-dialog-status status-${gift.status}`}>{gift.status.toUpperCase()} · GIFT {String(gift.id).padStart(2, "0")}</span>
    <p className="gift-reveal-description">{gift.teaser}</p>
    {gift.image && <img className="gift-media-image" src={gift.image} alt={`${gift.title} reveal`} />}
    {gift.mediaUrl && (gift.type === "audio" || gift.type === "music") &&
      <audio className="gift-media-player" controls preload="none" src={gift.mediaUrl}>Your browser does not support audio playback.</audio>}
    {gift.mediaUrl && gift.type === "video" &&
      <video className="gift-media-image" controls preload="metadata" poster={gift.image}><source src={gift.mediaUrl} />Your browser does not support video playback.</video>}
    {gift.mediaUrl && gift.type === "photo" &&
      <a className="button button-outline gift-media-link" href={gift.mediaUrl} target="_blank" rel="noreferrer">Open the photo <ArrowRight size={14} /></a>}
    {gift.mediaUrl && gift.type !== "audio" && gift.type !== "music" && gift.type !== "video" && gift.type !== "photo" &&
      <a className="button button-outline gift-media-link" href={gift.mediaUrl} target="_blank" rel="noreferrer">Open your surprise <ArrowRight size={14} /></a>}
    <p className="gift-status-note">{statusText}</p>
    {gift.format.includes("scratch") && !scratched
      ? <button className="scratch-cover" onClick={() => setScratched(true)}>Scratch to reveal ✨</button>
      : <div className="gift-content"><p>{gift.content}</p></div>}
    {gift.options && <GiftChoicePanel gift={gift} />}
    {gift.id === 4 && <Link className="button button-outline gift-route-link" to="/flowers" onClick={onClose}>Open the full bouquet <ArrowRight size={14} /></Link>}
    {gift.id === 5 && <Link className="button button-outline gift-route-link" to="/cake" onClick={onClose}>Make a wish on the cake <ArrowRight size={14} /></Link>}
    {(gift.id === 9 || gift.id === 11) && <p className="media-placeholder-note">{gift.id === 9 ? "Voice-note upload slot: add your own audio URL in server/content.ts." : "Video upload slot: add your own video URL in server/content.ts."}</p>}
    {(gift.type === "photo" || gift.type === "video" || gift.type === "audio" || gift.type === "music") &&
      <p className="muted">Media optional. Unakku rights irukkura file/link mattum add pannu.</p>}
  </Dialog>;
}

function GiftChoicePanel({ gift }: { gift: Gift }) {
  const [choice, setChoice, storageError] = usePersistentState<string>(`little-world-choice-${gift.id}`, "");
  const [custom, setCustom] = useState("");
  const isMovie = gift.id === 7;
  const options = gift.options || [];
  function choose(value: string) {
    setChoice(value);
  }
  return <div className="gift-choice-panel">
    {isMovie ? <>
      <label>Genre choose pannu</label><div className="choice-chips">{options.slice(0, 3).map((option) => <button key={option} className={choice.startsWith(`${option} ·`) ? "choice-active" : ""} onClick={() => setChoice(`${option} · ${choice.split(" · ")[1] || "snack?"}`)} aria-pressed={choice.startsWith(`${option} ·`)}>{option}</button>)}</div>
      <label>Snack choose pannu</label><div className="choice-chips">{options.slice(3).map((option) => <button key={option} className={choice.endsWith(option) ? "choice-active" : ""} onClick={() => setChoice(`${choice.split(" · ")[0] || "Genre?"} · ${option}`)} aria-pressed={choice.endsWith(option)}>{option}</button>)}</div>
    </> : <>
      <span className="gift-choice-label">{gift.id === 21 ? "Vote pannu" : "Un choice tap pannu"}</span>
      <div className="choice-chips">{options.map((option) => <button type="button" key={option} className={choice === option ? "choice-active" : ""} onClick={() => choose(option)} aria-pressed={choice === option}>{option}</button>)}</div>
      {(gift.id === 3 || gift.id === 14) && <label className="custom-choice-label">Vera hobby idea?
        <input value={custom} onChange={(event) => setCustom(event.target.value)} placeholder="Un idea inga type pannu" />
        <button type="button" className="text-button" onClick={() => custom.trim() && choose(custom.trim())}>Save this idea</button>
      </label>}
    </>}
    {choice && <p className="choice-saved" role="status">Indha browser-la save aachu: {choice}. Creator-kku automatic-ah pogadhu.</p>}
    {storageError && <p className="storage-warning" role="status">{storageError}</p>}
  </div>;
}

function GamesPage() {
  const { gamesIntro } = useBirthdayContent();
  return <section className="content-page games-page">
    <PageHeading eyebrow="KONJAM VILAYAADALAAMA?" title={<>Small test.<br /><em>Pressure onnum illa.</em></>} subtitle={gamesIntro} />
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
  const [feedback, setFeedback] = useState("");
  const [best, setBest, storageError] = usePersistentState<number>("little-world-quiz-best", 0);
  const configuredAnswers = quizQuestions.filter((question) => question.answer !== null).length;
  const question = quizQuestions[index];

  function answer(option: number) {
    if (chosen !== null) return;
    setChosen(option);
    const correct = question.answer !== null && option === question.answer;
    const nextScore = score + (correct ? 1 : 0);
    setScore(nextScore);
    setFeedback(question.answer === null
      ? "Indha question-oda correct answer Muttakose set pannala; idhu just fun guess dhaan."
      : correct ? "Correct! Idha nee epdi nyabagam vechirka? Naan impressed." : "Aiyo, wrong! Birthday boy-ku innum practice venum. 😂");
  }

  function advance() {
    if (index + 1 === quizQuestions.length) {
      setFinished(true);
      if (configuredAnswers > 0) setBest(Math.max(best, score));
    } else {
      setIndex((value) => value + 1);
      setChosen(null);
      setFeedback("");
    }
  }

  function restart() {
    setIndex(0); setScore(0); setChosen(null); setFinished(false); setFeedback("");
  }

  return <article className="game-card">
    <span className="game-icon"><Heart size={20} /></span><span className="eyebrow">01 · THE QUIZ</span>
    <h2>What's my love language?</h2>
    {!finished ? <><p className="muted">Question {index + 1} of {quizQuestions.length}</p><div className="quiz-progress"><span style={{ width: `${((index + 1) / quizQuestions.length) * 100}%` }} /></div>
      <h3 className="quiz-question">{question.prompt}</h3>
      <div className="quiz-options">{question.options.map((option, optionIndex) => <button type="button" key={`${index}-${optionIndex}`} disabled={chosen !== null} onClick={() => answer(optionIndex)} className={chosen === optionIndex ? "chosen-option" : ""}>{option}<ArrowRight size={14} /></button>)}</div>
      {feedback && <div className="quiz-feedback" role="status"><p>{feedback}</p><button className="button button-outline" onClick={advance}>{index + 1 === quizQuestions.length ? "Score paakalaam" : "Next question"} <ArrowRight size={14} /></button></div>}
    </> : <div className="game-result"><strong>{score} <small>/ {configuredAnswers}</small></strong>
      <p>{configuredAnswers === 0 ? "Correct answers Muttakose set pannala; guesses-ku mark podala. Zero pressure!" : `Only ${configuredAnswers} answer key set pannirukkom; ${quizQuestions.length - configuredAnswers} question(s) just for fun.`}</p>
      {best > 0 && <span className="best-score">Best: {best}</span>}<button className="button button-outline" onClick={restart}>Play again</button>
    </div>}
    {storageError && <p className="storage-warning" role="status">{storageError}</p>}
  </article>;
}

function MemoryGame() {
  const { memoryClues } = useBirthdayContent();
  const [clueIndex, setClueIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [hintShown, setHintShown] = useState(false);
  const [guess, setGuess] = useState("");
  const [feedback, setFeedback] = useState("");
  const clue = memoryClues[clueIndex];
  const answerTokens = clue.answer.split(" or ").map((answer) => answer.trim().toLocaleLowerCase());
  function checkGuess() {
    const normalizedGuess = guess.trim().toLocaleLowerCase();
    if (normalizedGuess && answerTokens.some((answer) => answer.includes(normalizedGuess))) {
      setFeedback("Correct! Namma memory expert-nu prove pannitta.");
      setRevealed(true);
    } else {
      setFeedback("Hmm... innum oru try pannu. Hint venuma?");
    }
  }
  function nextClue() {
    setClueIndex((value) => (value + 1) % memoryClues.length);
    setRevealed(false);
    setHintShown(false);
    setGuess("");
    setFeedback("");
  }
  return <article className="game-card">
    <span className="game-icon"><Sparkles size={20} /></span><span className="eyebrow">02 · THE MEMORY</span>
    <h2>Guess the Memory</h2>
    <CartoonArt scene={clueIndex === 0 ? "biryani" : clueIndex === 1 ? "snow" : clueIndex === 2 ? "juice" : "travel"} className="game-cartoon" label="A small cartoon clue for a shared memory" />
    <p className="memory-clue">{revealed ? clue.answer : clue.clue}</p>
    {!revealed && <button className="text-button hint-button" onClick={() => setHintShown(true)}>Hint kaattu</button>}
    {hintShown && !revealed && <p className="memory-hint">Hint: {clue.answer.split(/\s+/).map((word) => word[0]).join(" · ")}</p>}
    <label className="sr-only" htmlFor="memory-guess">Your memory guess</label>
    {!revealed && <input id="memory-guess" className="game-input" placeholder="Un guess inga type pannu..." value={guess} onChange={(event) => setGuess(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") checkGuess(); }} />}
    {!revealed && <button className="button button-outline full-width" onClick={checkGuess}>Check pannalaam <ArrowRight size={15} /></button>}
    {feedback && <p className="game-feedback" role="status">{feedback}</p>}
    <button className="button button-outline full-width" onClick={nextClue}>{revealed ? "Next memory" : "Answer kaattu / next clue"} <ArrowRight size={15} /></button>
  </article>;
}

function SurprisePicker() {
  const { surpriseChoices } = useBirthdayContent();
  const [selection, setSelection] = useState<number | null>(null);
  const [saved, setSaved, storageError] = usePersistentState<number | null>("little-world-surprise-choice", null);
  const [shareMessage, setShareMessage] = useState("");
  async function copyChoice() {
    if (saved === null) return;
    const choice = surpriseChoices[saved];
    try {
      await navigator.clipboard.writeText(`${choice.title}: ${choice.detail}`);
      setShareMessage("Choice copy aachu. Muttakose-kku send pannu!");
    } catch {
      setShareMessage(`Copy panna mudiyala. Screenshot eduthu Muttakose-kku anuppu: ${choice.title}`);
    }
  }
  return <article className="game-card">
    <span className="game-icon"><GiftIcon size={20} /></span><span className="eyebrow">03 · THE SURPRISE</span>
    <h2>Choose Your Surprise</h2>
    <p className="muted">Three choices. Oru future plan; rendu options pesi decide pannalaam.</p>
    <div className="surprise-options">{surpriseChoices.map((choice, index) => <button type="button" key={choice.title} className={selection === index ? "selected-surprise" : ""} onClick={() => setSelection(index)} aria-pressed={selection === index}>
      <span className="surprise-number">0{index + 1}</span><strong>{choice.title}</strong><small>{choice.status}</small>
    </button>)}</div>
    {selection !== null && <div className="surprise-detail" role="status"><p>{surpriseChoices[selection].detail}</p><button className="button button-outline full-width" onClick={() => { setSaved(selection); setShareMessage("Choice indha browser-la save aachu. Creator-kku automatic-ah theriyadhu."); }}>Indha choice save pannu <ArrowRight size={15} /></button></div>}
    {saved !== null && <div className="saved-choice"><p>{surpriseChoices[saved].title} — un browser-la mattum save aachu. Muttakose-kku automatic-ah pogadhu.</p><button className="button button-outline" onClick={() => void copyChoice()}><Copy size={14} /> Copy/share</button></div>}
    {shareMessage && <p className="game-feedback" role="status">{shareMessage}</p>}
    {storageError && <p className="storage-warning" role="status">{storageError}</p>}
    {selection !== null && <button className="text-button replay-link" onClick={() => setSelection(null)}>Vera choice paakalaam</button>}
  </article>;
}

function SomedayPage() {
  const { somedayCategories, starterSomedayItems, somedayIntro } = useBirthdayContent();
  const [items, setItems, storageError] = usePersistentState<SomedayItem[]>("little-world-someday-v2", starterSomedayItems);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(somedayCategories[0]);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);
  const completed = items.filter((item) => item.completed).length;
  const progress = items.length ? Math.round(completed / items.length * 100) : 0;
  const categoryScenes: CartoonScene[] = ["icecream", "travel", "couple", "cooking"];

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
    <PageHeading eyebrow="NAMMA SOMEDAY LIST" title={<>Oru naal pannalaam.<br /><em>Slow-ah, namma maadhiri.</em></>} subtitle={somedayIntro} />
    <div className="someday-overall">
      <div className="someday-progress"><div><span>Namma little list</span><strong>{completed} / {items.length} <small>done together</small></strong></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div></div>
      <div className="travel-progress" aria-label={`${progress}% of plans completed`}><span className="travel-route" /><span className="travel-character" style={{ left: `${Math.min(progress, 94)}%` }}><CartoonArt scene="travel" /></span><span className="travel-finish">✦</span></div>
      {!confirmReset ? <button className="text-button reset-someday" onClick={() => setConfirmReset(true)}><RotateCcw size={13} /> Reset checklist</button>
        : <div className="reset-confirm" role="group" aria-label="Confirm reset checklist"><span>Checked items mattum reset aagum. Sure-ah?</span><button className="text-button" onClick={() => { setItems(starterSomedayItems); setConfirmReset(false); }}>Reset pannalaam</button><button className="text-button" onClick={() => setConfirmReset(false)}>Cancel</button></div>}
    </div>
    <form className="add-someday-form" onSubmit={addItem}>
      <label className="sr-only" htmlFor="someday-title">Add a someday idea</label>
      <input id="someday-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Innum oru plan add pannu..." />
      <select aria-label="Choose a category" value={category} onChange={(event) => setCategory(event.target.value)}>{somedayCategories.map((name) => <option key={name}>{name}</option>)}</select>
      <button className="button button-dark" type="submit">Add pannalaam <ArrowRight size={15} /></button>
    </form>
    {storageError && <p className="storage-warning" role="status">{storageError}</p>}
    <div className="someday-categories">
      {somedayCategories.map((name, index) => {
        const categoryItems = items.filter((item) => item.category === name);
        const categoryCompleted = categoryItems.filter((item) => item.completed).length;
        const isCollapsed = collapsed.includes(name);
        return <article className="someday-category" key={name}>
          <button type="button" className="category-heading" aria-expanded={!isCollapsed} onClick={() => setCollapsed((current) => current.includes(name) ? current.filter((entry) => entry !== name) : [...current, name])}>
            <CartoonArt scene={categoryScenes[index % categoryScenes.length]} className="category-cartoon" label={`${name} illustration`} />
            <span className="category-number">0{index + 1}</span><span className="category-heading-text"><strong>{name}</strong><small>{categoryCompleted}/{categoryItems.length}</small></span><span className="category-count">{isCollapsed ? "+" : "−"}</span>
          </button>
          <div className="category-progress"><span style={{ width: `${categoryItems.length ? categoryCompleted / categoryItems.length * 100 : 0}%` }} /></div>
          {!isCollapsed && <div className="someday-items">{categoryItems.length ? categoryItems.map((item) => <label key={item.id} className={`someday-item ${item.completed ? "completed" : ""}`}>
            <input type="checkbox" checked={item.completed} onChange={() => toggle(item.id)} /><span className="custom-check"><Check size={13} /></span><span>{item.title}</span>
          </label>) : <p className="empty-category">Inga un idea add pannu.</p>}</div>}
        </article>;
      })}
    </div>
  </section>;
}

function FinalSurprisePage() {
  const { gifts, finalClosingLine, finalLetter, recipientNicknames, creatorSignOff, displayAge } = useBirthdayContent();
  const [opened, , storageError] = usePersistentState<number[]>("little-world-opened-gifts", []);
  const [isOpen, setIsOpen] = useState(false);
  const complete = gifts.length === 22 && gifts.every((gift) => opened.includes(gift.id));
  return <section className="final-page night-sky">
    <div className="star-field" aria-hidden="true" />
    <motion.div className="final-content" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
      <span className="eyebrow">ONE LAST THING · KONJAM EMOTIONAL, AANA BUILD-UP KAMMI</span><span className={`final-envelope ${isOpen ? "envelope-open" : ""}`} aria-hidden="true"><Mail size={38} strokeWidth={1.2} /></span>
      <h1>One last <em>thing...</em></h1>
      <p>{complete ? `22 gifts-um open pannitta, ${recipientNicknames[0]}. Ippo indha final note unakku.` : `Innum ${gifts.length - opened.filter((id) => gifts.some((gift) => gift.id === id)).length} gifts irukku. Aana indha note-a ippo padikkalaam; wait panna sollala.`}</p>
      {!isOpen ? <button className="button button-light" data-sound-effect="celebrate" onClick={() => setIsOpen(true)}>Envelope open pannalaam <Mail size={16} /></button>
        : <div className="final-letter final-letter-reveal"><CartoonArt scene="couple" className="final-cartoon" label="Original cartoon illustration of two fictional birthday companions" /><span className="handwriting">Chello, idhu unakkaga.</span><p>{finalLetter}</p><span className="final-closing">{finalClosingLine}</span><span className="signature">{creatorSignOff}</span><span className="final-age-note">{displayAge} looks good on you. Screenshot eduthukko. 😂</span><div className="final-confetti" aria-hidden="true">✦ ✧ ✦ ✧ ✦ ✧ ✦ ✧</div></div>}
      {storageError && <p className="storage-warning" role="status">{storageError}</p>}
      {isOpen && <button className="text-button final-replay" onClick={() => setIsOpen(false)}>Envelope close panni, thirumba open pannu</button>}
      <Link to="/" className="final-home"><ArrowLeft size={14} /> Namma world-ku back</Link>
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
