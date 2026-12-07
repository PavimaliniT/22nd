import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Mic, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import type { BirthdayContent } from "./types";
import { CartoonArt } from "./CartoonArt";

const CANDLE_COUNT = 22;
const FLOWER_COUNT = 7;

export function CakePage({ recipientName }: Pick<BirthdayContent, "recipientName">) {
  const [flames, setFlames] = useState(() => Array.from({ length: CANDLE_COUNT }, () => false));
  const [candlesReady, setCandlesReady] = useState(false);
  const [complete, setComplete] = useState(false);
  const [blowing, setBlowing] = useState(false);
  const [microphoneNote, setMicrophoneNote] = useState("");
  const [lightingCycle, setLightingCycle] = useState(0);
  const micStream = useRef<MediaStream | null>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const raf = useRef<number | null>(null);
  const timeouts = useRef<number[]>([]);

  function stopMicrophone() {
    if (raf.current !== null) cancelAnimationFrame(raf.current);
    raf.current = null;
    micStream.current?.getTracks().forEach((track) => track.stop());
    micStream.current = null;
    void audioContext.current?.close();
    audioContext.current = null;
  }

  useEffect(() => () => {
    stopMicrophone();
    timeouts.current.forEach(window.clearTimeout);
  }, []);

  useEffect(() => {
    setFlames(Array.from({ length: CANDLE_COUNT }, () => false));
    setCandlesReady(false);
    const lightingTimers = Array.from({ length: CANDLE_COUNT }, (_, index) => window.setTimeout(
      () => setFlames((current) => current.map((lit, candleIndex) => candleIndex === index ? true : lit)),
      index * 75
    ));
    lightingTimers.push(window.setTimeout(() => setCandlesReady(true), CANDLE_COUNT * 75));
    return () => lightingTimers.forEach(window.clearTimeout);
  }, [lightingCycle]);

  function extinguishCandle(index: number) {
    setFlames((current) => {
      if (!current[index]) return current;
      const next = current.map((isLit, candleIndex) => candleIndex === index ? false : isLit);
      if (next.every((isLit) => !isLit)) setComplete(true);
      return next;
    });
  }

  function blowAllCandles() {
    if (blowing || complete || !candlesReady) return;
    setBlowing(true);
    setMicrophoneNote("");
    for (let index = 0; index < CANDLE_COUNT; index += 1) {
      const timeout = window.setTimeout(() => setFlames((current) => current.map((isLit, candleIndex) => candleIndex === index ? false : isLit)), index * 75);
      timeouts.current.push(timeout);
    }
    const finish = window.setTimeout(() => {
      setComplete(true);
      setBlowing(false);
    }, CANDLE_COUNT * 75 + 100);
    timeouts.current.push(finish);
  }

  async function listenForBlow() {
    if (blowing || complete) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicrophoneNote("Mic indha device-la available illa. Button use pannalaam!");
      return;
    }

    setMicrophoneNote("Mic optional dhaan. Local-ah short sound level mattum check pannrom; record/upload edhuvum illa.");
    setBlowing(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      micStream.current = stream;
      const context = new AudioContext();
      audioContext.current = context;
      await context.resume();
      const analyser = context.createAnalyser();
      analyser.fftSize = 512;
      context.createMediaStreamSource(stream).connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      let loudFrames = 0;
      const startedAt = performance.now();

      const inspect = () => {
        analyser.getByteTimeDomainData(samples);
        const rms = Math.sqrt(samples.reduce((sum, sample) => sum + (sample - 128) ** 2, 0) / samples.length) / 128;
        loudFrames = rms > 0.13 ? loudFrames + 1 : 0;
        if (loudFrames >= 3) {
          stopMicrophone();
          setBlowing(false);
          blowAllCandles();
          return;
        }
        if (performance.now() - startedAt > 8000) {
          stopMicrophone();
          setBlowing(false);
          setMicrophoneNote("Blow sound catch aagala. Parava illa — button illa candle tap pannunga!");
          return;
        }
        raf.current = requestAnimationFrame(inspect);
      };
      raf.current = requestAnimationFrame(inspect);
    } catch {
      stopMicrophone();
      setBlowing(false);
      setMicrophoneNote("Mic permission kidaikkala; no problem. Button illa candle tap pannunga!");
    }
  }

  function replay() {
    timeouts.current.forEach(window.clearTimeout);
    timeouts.current = [];
    stopMicrophone();
    setFlames(Array.from({ length: CANDLE_COUNT }, () => false));
    setComplete(false);
    setBlowing(false);
    setMicrophoneNote("");
    setLightingCycle((cycle) => cycle + 1);
  }

  return <section className="birthday-experience cake-page night-sky">
    <div className="star-field" aria-hidden="true" />
    <motion.div className="experience-content" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
      <span className="eyebrow">22 CANDLES · ONE WISH · ZERO PRESSURE</span>
      <h1>First, make a wish,<br /><em>{recipientName === "Raj Kishore" ? "Chello" : recipientName}!</em></h1>
      <p className="experience-instruction">Kannai mooditu oru nalla wish pannu. Ready aana candles-a blow pannu!</p>
      <div className={`cake-scene ${complete ? "cake-celebrated" : ""}`}>
        <div className="cake-sparkles" aria-hidden="true">✦　✧　✦　✧　✦</div>
        <div className="cake-candles" aria-label="22 birthday candles">
          {flames.map((lit, index) => <button
            type="button"
            className={`cake-candle ${lit ? "is-lit" : "is-out"}`}
            key={index}
            disabled={!lit && !candlesReady}
            aria-label={`${lit ? "Blow out" : "Relight"} candle ${index + 1} of 22`}
            onClick={() => {
              if (lit) extinguishCandle(index);
              else {
                setComplete(false);
                setFlames((current) => current.map((value, candleIndex) => candleIndex === index ? true : value));
              }
            }}
          >
            <span className="candle-flame" aria-hidden="true" />
            <span className="candle-wick" aria-hidden="true" />
          </button>)}
        </div>
        <div className="cake-tier cake-tier-top"><span>✦　✧　✦　✧　✦</span></div>
        <div className="cake-tier cake-tier-middle"><span>22</span></div>
        <div className="cake-tier cake-tier-bottom" />
        <div className="cake-plate" />
      </div>
      {!complete ? <>
        <div className="cake-actions flex flex-wrap items-center justify-center">
          <button className="button button-light" data-sound-effect="celebrate" onClick={blowAllCandles} disabled={blowing || !candlesReady}>
            {blowing ? "Candles blow aagudhu..." : !candlesReady ? "Candles light aagudhu..." : "Blow the candles"} <Sparkles size={16} />
          </button>
          <button className="button button-mic" onClick={() => void listenForBlow()} disabled={blowing || !candlesReady}>
            <Mic size={15} /> Mic (optional)
          </button>
        </div>
        <p className="mic-privacy">Mic permission optional. Sound level device-la mattum check aagum; record, save, upload edhuvum panna maatom. Mic vendaam-na button use pannu.</p>
        <p className="tap-candles-note">Individual-ah candle tap panni blow pannalaam too.</p>
      </> : <div className="wish-complete" role="status">
        <span className="wish-confetti" aria-hidden="true">✦ ✧ ✦ ✧ ✦ ✧ ✦</span>
        <h2>Wish pannitiya? Seri, adhu nadakkanum!</h2>
        <p>Indha 22 candles-um un wish-ku witness. Ippo konjam birthday cake saapdu.</p>
        <button className="button button-light" onClick={replay}>Wish again</button>
        <Link className="experience-next" to="/flowers">Next surprise: flowers <ArrowRight size={15} /></Link>
      </div>}
      {microphoneNote && !complete && <p className="mic-note" role="status">{microphoneNote}</p>}
      <div className="cake-cartoon"><CartoonArt scene="couple" label="Two tiny cartoon friends celebrating with snacks" /></div>
    </motion.div>
  </section>;
}

function Flower({ index, open, active, onOpen }: { index: number; open: boolean; active: boolean; onOpen: () => void }) {
  const color = ["#8fb8da", "#c8b9e8", "#f1c9d5", "#9ab8d5", "#b8a9d8", "#d9b8cb", "#aac9e0"][index];
  return <button type="button" className={`bouquet-flower flower-${index + 1} ${open ? "flower-open" : ""}`} data-sound-effect="reveal" disabled={!active} onClick={onOpen} aria-label={`${open ? "Bloomed" : "Bloom"} flower ${index + 1} of ${FLOWER_COUNT}`}>
    <svg viewBox="0 0 70 70" aria-hidden="true">
      {Array.from({ length: 6 }, (_, petal) => <ellipse key={petal} className="flower-petal" cx="35" cy="18" rx="8" ry="15" fill={color} transform={`rotate(${petal * 60} 35 35)`} />)}
      <circle cx="35" cy="35" r="8" fill="#f3d28b" />
      <circle cx="32" cy="33" r="1.5" fill="#896d54" /><circle cx="38" cy="33" r="1.5" fill="#896d54" />
      <path d="M32 38q3 3 6 0" fill="none" stroke="#896d54" strokeLinecap="round" />
    </svg>
  </button>;
}

export function FlowersPage({ creatorSignOff }: Pick<BirthdayContent, "creatorSignOff">) {
  const [unwrapped, setUnwrapped] = useState(false);
  const [opened, setOpened] = useState<number[]>([]);
  const allBloomed = opened.length === FLOWER_COUNT;

  function bloom(index: number) {
    setOpened((current) => current.includes(index) ? current : [...current, index]);
  }

  function replay() {
    setUnwrapped(false);
    setOpened([]);
  }

  return <section className="birthday-experience flower-page">
    <div className="flower-background" aria-hidden="true"><span>✦</span><span>✧</span><span>✦</span><span>✧</span></div>
    <motion.div className="experience-content flower-content" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
      <span className="eyebrow">A DIGITAL BOUQUET · ZERO WATERING REQUIRED</span>
      <h1>Unakku flowers...<br /><em>because why not?</em></h1>
      <p className="experience-instruction">Real flowers kudukka mudiyala-na enna? Idho digital bouquet. Idha vaadi pogama paathuko!</p>
      <div className={`bouquet-scene ${unwrapped ? "bouquet-unwrapped" : ""} ${allBloomed ? "bouquet-all-bloomed" : ""}`}>
        <svg className="bouquet-wrap" viewBox="0 0 360 330" role="img" aria-label="An illustrated blue and lilac flower bouquet">
          <defs><linearGradient id="bouquet-paper" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#dceaf5" /><stop offset="1" stopColor="#a9c5dd" /></linearGradient></defs>
          <path className="bouquet-stem" d="M120 275Q150 185 178 113M165 277Q169 187 179 110M205 275Q190 185 181 110M245 276Q208 188 183 118M140 274Q159 196 177 144M225 274Q197 195 183 145" fill="none" stroke="#688d71" strokeLinecap="round" strokeWidth="6" />
          <path d="M164 213q-34-29-47-4 18 27 47 4m30 7q28-32 44-12-10 29-44 12" fill="#97bb91" />
          <path className="bouquet-paper-back" d="M70 154l110 24 110-24-45 143H115z" fill="url(#bouquet-paper)" stroke="#97b1c9" strokeWidth="2" />
          <path className="bouquet-paper-front" d="M91 166l89 18 89-18-35 122H126z" fill="#eaf1f7" stroke="#a9c1d7" strokeWidth="2" />
          <path d="M126 184l54 11 54-11" fill="none" stroke="#c4d6e5" strokeWidth="3" />
          <path className="bouquet-ribbon" d="M147 227q33-22 66 0-33 25-66 0zm29 4-24 34m28-34 25 34" fill="#7d9fbd" stroke="#607f9e" strokeLinejoin="round" strokeWidth="3" />
        </svg>
        <div className="bouquet-blooms">
          {Array.from({ length: FLOWER_COUNT }, (_, index) => <Flower key={index} index={index} active={unwrapped} open={opened.includes(index)} onOpen={() => bloom(index)} />)}
        </div>
        {unwrapped && <div className="falling-petals" aria-hidden="true">{Array.from({ length: 8 }, (_, index) => <span key={index}>✿</span>)}</div>}
        {!unwrapped && <button className="ribbon-button" data-sound-effect="reveal" onClick={() => setUnwrapped(true)}>Unwrap the ribbon</button>}
        {unwrapped && !allBloomed && <p className="bloom-prompt">Ippo flowers-a ovvonna tap panni bloom panna vechuko!</p>}
        {allBloomed && <div className="bouquet-note" role="status"><span>✦</span><p>Digital flowers dhaan... aana care mattum real. Idha vaadi pogama paathuko!</p><small>{creatorSignOff}</small></div>}
      </div>
      <div className="flower-actions flex flex-wrap items-center justify-center">
        {allBloomed && <button className="button button-outline" onClick={replay}>Replay the bloom</button>}
        <Link className="button button-dark" to="/memories">Namma memories paakalaam <ArrowRight size={15} /></Link>
      </div>
      <p className="flower-signature">{creatorSignOff}</p>
    </motion.div>
  </section>;
}
