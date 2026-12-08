import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";

const ease = [0.22, 1, 0.36, 1];
const BASE = import.meta.env.BASE_URL;
const M = `${BASE}m/`;
const JOB = "https://jobs.lever.co/jito/569d8044-ec9c-464c-875c-c64bb4b93cf2";
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const HERO_WORDS = ["for phones.", "in a minute.", "in Hindi too."];
const IDS = ["jitosol", "bam", "jitosol-hi"];
const TABS = { jitosol: "JitoSOL", bam: "BAM", "jitosol-hi": "JitoSOL in Hindi" };
const LEN = { jitosol: 25, bam: 25, "jitosol-hi": 26 };

/* every line on screen, when it starts, and the sentence on jito.network it comes from */
const SCENES = {
  jitosol: [
    [0, "Your SOL can earn while you hold it.", "Earn while holding.", "jito.network/jitosol"],
    [3.6, "Stake SOL. Get JitoSOL.", "Deposit SOL and receive JitoSOL, a liquid token representing your staked position.", "jito.network/jitosol"],
    [8.0, "It earns from two places.", "Earn staking rewards as well as a share of Solana's blockspace economics, including priority fees and network activity rewards.", "jito.network/jitosol"],
    [12.6, "Use it across DeFi.", "Take JitoSOL into lending markets, DEX liquidity pools, or perp margin accounts.", "jito.network/jitosol"],
    [17.0, "Swap back to SOL anytime.", "Convert back to SOL through instant unstake or the standard epoch cooldown. No penalties either way.", "jito.network/jitosol"],
  ],
  bam: [
    [0, "Who sees your trade before it lands?", "Private until execution. No hidden actors.", "jito.network/bam"],
    [3.6, "On BAM, nobody.", "Transactions remain private until execution via Trusted Execution Environments (TEEs). No front-running.", "jito.network/bam"],
    [8.0, "Then anyone can check the order.", "How blocks get built, how transactions are sequenced, how value moves through the system, all auditable after execution.", "jito.network/bam"],
    [12.4, "Every block comes with signed proof.", "Every block built through BAM produces cryptographically signed attestations that ordering followed the rules.", "jito.network/bam"],
    [16.8, "40.63% of Solana's stake runs on BAM.", "40.63% Solana network stake on BAM (the live counter, read on 8 Dec 2026).", "jito.network/bam"],
  ],
  "jitosol-hi": [
    [0, "आपका SOL रखे-रखे भी कमा सकता है।", "Earn while holding.", "jito.network/jitosol"],
    [3.8, "SOL stake करें, JitoSOL पाएं।", "Deposit SOL and receive JitoSOL, a liquid token representing your staked position.", "jito.network/jitosol"],
    [8.4, "यह दो जगह से कमाता है।", "Earn staking rewards as well as a share of Solana's blockspace economics.", "jito.network/jitosol"],
    [13.2, "इसे पूरे DeFi में इस्तेमाल करें।", "Take JitoSOL into lending markets, DEX liquidity pools, or perp margin accounts.", "jito.network/jitosol"],
    [17.8, "जब चाहें वापस SOL में बदलें।", "Convert back to SOL through instant unstake or the standard epoch cooldown.", "jito.network/jitosol"],
  ],
};
const WHY = {
  jitosol: "Your best video ever is a how-to. This is the same idea for the product most people meet first: four steps, one line each, over your own photos.",
  bam: "BAM is the hardest thing you ship to explain in a tweet. Your page already says it well. This turns those four words, private, transparent, verifiable, live, into one question and its answer.",
  "jitosol-hi": "Your site comes in seven languages, but not Hindi. India is one of the biggest crypto audiences anywhere, and Hindi explainers are rare. Same cut, Hindi words, English product names.",
};
const POSTS = {
  jitosol: "JitoSOL in 20 seconds:\n\nStake SOL, get JitoSOL.\nIt earns from staking and from a share of network fees and tips.\nUse it across DeFi.\nSwap back to SOL anytime.\n\njito.network/jitosol",
  bam: "Who sees your Solana trade before it lands?\n\nOn BAM, nobody. It stays private until it runs. Then anyone can check the order.\n\njito.network/bam",
  "jitosol-hi": "JitoSOL, आसान भाषा में:\n\nSOL stake करें, JitoSOL पाएं। यह staking rewards और network fees, दोनों से कमाता है।\n\njito.network/jitosol",
};

/* youtube.com/@jitofoundation, read 8 Dec 2026 */
const YT = [
  { id: "j6XfjnL7aK4", t: "Explainer: How to Mint JitoSOL directly in Phantom", d: "1 Jul 2024", ord: 7, v: 9174, kind: "Explainer" },
  { id: "JuRm0KDr2ew", t: "Why Use JitoSol Over Others?", d: "23 Jan 2024", ord: 3, v: 1926, kind: "Explainer" },
  { id: "DjpB38KMq7Q", t: "WTF is Jito?", d: "19 Jan 2024", ord: 1, v: 673, kind: "Explainer" },
  { id: "fYxEu8L5_uc", t: "DeFi Opportunities with Kollan", d: "26 Feb 2024", ord: 5, v: 177, kind: "Talk" },
  { id: "Wi7gvatAteE", t: "Professional Intern Anders from Marginfi Talks LST's and DeFi", d: "28 Feb 2024", ord: 6, v: 166, kind: "Talk" },
  { id: "3Q7_orEJ1Gg", t: "StakeNet Will Change Everything!", d: "23 Jan 2024", ord: 2, v: 120, kind: "Talk" },
  { id: "8-WpkK2Hwy0", t: "What surprised you most about the Jito community?", d: "23 Jan 2024", ord: 4, v: 51, kind: "Talk" },
];

const PLAN = [
  ["One explainer a week", "JitoSOL, BAM, JTO, restaking, TipRouter. Each gets a short like these, built from your own site and photos, posted to X, YouTube Shorts and Instagram."],
  ["Every changelog, in plain words", "Your BAM changelog is great for validators. For holders, I'd cut each one into a single short: what changed, and why it matters to them."],
  ["The languages you already have, plus Hindi", "Your site speaks seven languages. I'd version every short into those, plus Hindi, so each region gets the same explainer in its own words."],
  ["Bring the YouTube back", "The channel has been quiet since July 2024, and its best video is still the Phantom how-to. I'd restart it with how-tos first and measure which questions people ask."],
];

function useSmoothScroll() {
  useEffect(() => {
    if (reduced()) return;
    let lenis, id = 0, alive = true;
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      const href = a?.getAttribute("href");
      if (!a || !href || href === "#" || !lenis) return;
      const el = document.querySelector(href);
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -84 }); }
    };
    import("lenis").then(({ default: Lenis }) => {
      if (!alive) return;
      lenis = new Lenis({ lerp: 0.1 });
      const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
      id = requestAnimationFrame(raf);
    });
    document.addEventListener("click", onClick);
    return () => { alive = false; cancelAnimationFrame(id); lenis?.destroy(); document.removeEventListener("click", onClick); };
  }, []);
}

function Reveal({ children, delay = 0, className = "", y = 22, ...rest }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y, filter: "blur(8px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.9, delay, ease }} {...rest}>
      {children}
    </motion.div>
  );
}

function RotatingWord({ word }) {
  return (
    <span className="relative inline-block h-[0.98em] overflow-hidden whitespace-nowrap align-top">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={word} className="inline-block text-mute" initial={{ y: "100%", opacity: 0, filter: "blur(6px)" }} animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-100%", opacity: 0, filter: "blur(6px)", transition: { duration: 0.25, ease: "easeIn" } }} transition={{ duration: 0.55, ease }}>{word}</motion.span>
      </AnimatePresence>
    </span>
  );
}

const BTN = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[4px] transition duration-300 active:scale-[.97]";
const Arrow = () => <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 6h9M6.5 2.5 10 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>;

function ConceptStrip() {
  return (
    <div className="fixed inset-x-0 top-0 z-[60] flex h-7 items-center justify-center bg-char px-3 text-center text-[12px] leading-none text-paper">
      <span>Concept by <a href="https://dhruvpaleja.vercel.app" className="underline underline-offset-2">Dhruv Paleja</a>, not an official Jito site</span>
    </div>
  );
}

function Nav() {
  return (
    <motion.header initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className="hline fixed inset-x-0 top-7 z-50 border-b bg-cream/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-8 px-5 sm:px-8">
        <a href="#top" aria-label="Back to top" className="flex items-baseline gap-2">
          <span className="text-[21px] leading-none tracking-[-0.04em]">dhruv</span>
          <span className="mono hidden text-[12px] text-mute sm:inline">for Jito</span>
        </a>
        <nav className="mx-auto hidden items-center gap-8 text-[15px] text-mute md:flex">
          {[["#channel", "Your channel"], ["#shorts", "The shorts"], ["#proposal", "The role"], ["#me", "Me"]].map(([h, t]) => (
            <a key={h} href={h} className="transition hover:text-ink">{t}</a>
          ))}
        </nav>
        <a href={JOB} className={`${BTN} ml-auto bg-ink px-4 py-2.5 text-[14px] text-paper hover:bg-black md:ml-0`}>The open role <Arrow /></a>
      </div>
    </motion.header>
  );
}

/* live element: the phone plays each short in turn, with a progress line */
function HeroPhone() {
  const [i, setI] = useState(0);
  const [p, setP] = useState(0);
  const ref = useRef(null);
  const id = IDS[i];
  useEffect(() => { setP(0); const v = ref.current; if (v) { v.currentTime = 0; v.play?.().catch(() => {}); } }, [i]);
  return (
    <div className="relative mx-auto w-[min(70vw,300px)] lg:w-[310px]">
      <div className="phone relative aspect-[9/16] overflow-hidden bg-char">
        <video ref={ref} key={id} src={`${M}jito-${id}.mp4`} poster={`${M}jito-${id}.jpg`} muted playsInline autoPlay preload="metadata"
          onTimeUpdate={(e) => setP(e.currentTarget.currentTime / (e.currentTarget.duration || LEN[id]))}
          onEnded={() => setI((i + 1) % IDS.length)} className="h-full w-full object-cover" />
        <div className="absolute inset-x-5 top-3 h-[3px] overflow-hidden rounded-full bg-white/20"><div className="h-full bg-paper" style={{ width: `${p * 100}%` }} /></div>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2" role="tablist" aria-label="Pick a short">
        {IDS.map((x, k) => (
          <button key={x} role="tab" aria-selected={k === i} onClick={() => setI(k)}
            className={`whitespace-nowrap rounded-[4px] px-3 py-1.5 text-[13px] transition ${k === i ? "bg-ink text-paper" : "bg-ink/8 text-mute hover:bg-ink/15"}`}>{TABS[x]}</button>
        ))}
      </div>
    </div>
  );
}

function Hero() {
  const [w, setW] = useState(0);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yPhone = useTransform(scrollYProgress, [0, 1], [0, 130]);
  const yImg = useTransform(scrollYProgress, [0, 1], [0, -90]);
  useEffect(() => { if (reduced()) return; const id = setInterval(() => setW((x) => (x + 1) % HERO_WORDS.length), 2600); return () => clearInterval(id); }, []);
  const words = "Jito, explained".split(" ");
  return (
    <section id="top" ref={ref} className="relative overflow-hidden px-5 pb-20 pt-36 sm:px-8 sm:pt-40 lg:pb-24">
      <div className="relative mx-auto grid max-w-[1240px] items-center gap-14 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="mono text-[13px] text-mute">A dream job proposal, with the work already done</motion.p>
          <h1 className="mt-6 uppercase leading-[0.92] tracking-[-0.05em] [font-size:clamp(2.6rem,6.6vw,5.8rem)] [font-weight:700]">
            {words.map((wd, k) => (
              <motion.span key={k} className="inline-block whitespace-pre" initial={{ opacity: 0, y: 26, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.8, delay: 0.08 + k * 0.07, ease }}>{wd} </motion.span>
            ))}
            <br />
            <RotatingWord word={HERO_WORDS[w]} />
          </h1>
          <Reveal delay={0.5}>
            <p className="mt-8 max-w-[560px] text-[19px] leading-relaxed text-ink/75">Your one how-to short has about three times as many views as every other video on your YouTube put together. So I made three more explainers, from your own site, photos and hero film.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#shorts" className={`${BTN} bg-ink px-5 py-3 text-[15px] text-paper hover:bg-black`}>Watch the shorts <Arrow /></a>
              <a href="#channel" className={`${BTN} border border-ink/25 px-5 py-3 text-[15px] hover:bg-ink/5`}>Why explainers</a>
            </div>
          </Reveal>
          <motion.div style={{ y: yImg }} className="mt-14 hidden overflow-hidden rounded-[4px] lg:block">
            <img src={`${M}p-pipes.jpg`} alt="" className="h-44 w-full object-cover grayscale" />
          </motion.div>
        </div>
        <motion.div style={{ y: yPhone }} initial={{ opacity: 0, y: 40, filter: "blur(12px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ duration: 1.1, delay: 0.3, ease }}>
          <HeroPhone />
        </motion.div>
      </div>
    </section>
  );
}

function Marquee() {
  const items = [...Array.from({ length: 18 }, (_, k) => `st/v${k}.jpg`)];
  const row = [...items, ...items];
  return (
    <section aria-label="Stills from Jito's own hero film" className="dark overflow-hidden bg-char py-14 text-paper sm:py-16">
      <Reveal className="mx-auto mb-9 max-w-[1240px] px-5 sm:px-8">
        <p className="mono text-[12px] text-stone">From the film on jito.network</p>
        <p className="mt-3 max-w-[640px] text-[19px] leading-relaxed text-paper/80">Your homepage already has thirty seconds of beautiful footage. Right now it only plays behind a headline. It can carry every explainer you make.</p>
      </Reveal>
      <div className="flex w-max gap-4 [animation:ticker_90s_linear_infinite] hover:[animation-play-state:paused]">
        {row.map((src, n) => (
          <div key={n} className="w-[240px] shrink-0 overflow-hidden rounded-[4px] sm:w-[280px]">
            <img src={`${M}${src}`} alt="" loading="lazy" className="aspect-video w-full object-cover" />
          </div>
        ))}
      </div>
    </section>
  );
}

/* the finding, as something to poke at */
function Channel() {
  const [sort, setSort] = useState("views");
  const [sel, setSel] = useState(0);
  const list = [...YT].sort((a, b) => (sort === "views" ? b.v - a.v : a.ord - b.ord));
  const max = Math.max(...YT.map((x) => x.v));
  const cur = YT[sel];
  const rest = YT.slice(1).reduce((s, x) => s + x.v, 0);
  return (
    <section id="channel" className="px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-[1240px]">
        <Reveal>
          <p className="mono text-[12px] text-mute">youtube.com/@jitofoundation</p>
          <h2 className="mt-4 max-w-[980px] uppercase leading-[0.95] tracking-[-0.045em] [font-size:clamp(2.2rem,5vw,4.4rem)]">Your explainers get the views. Your talks don&rsquo;t.</h2>
          <p className="mt-6 max-w-[680px] text-[18px] leading-relaxed text-ink/70">Seven videos. The three that explain something hold almost every view. The Phantom how-to alone has {YT[0].v.toLocaleString("en-US")} views, against {rest.toLocaleString("en-US")} for the other six together. Then the channel went quiet in July 2024. Tap a bar.</p>
        </Reveal>
        <Reveal className="hline mt-10 grid gap-8 rounded-[6px] border bg-paper p-5 sm:p-8 lg:grid-cols-[1.5fr_1fr]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {[["views", "By views"], ["date", "By date"]].map(([k, t]) => (
                <button key={k} onClick={() => setSort(k)} aria-pressed={sort === k} className={`rounded-[4px] px-3 py-1.5 text-[13px] transition ${sort === k ? "bg-ink text-paper" : "bg-ink/8 text-mute hover:bg-ink/15"}`}>{t}</button>
              ))}
              <span className="ml-auto flex gap-4 text-[13px] text-mute"><span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-[2px] bg-ink align-middle" />Explainer</span><span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-[2px] bg-stone align-middle" />Talk</span></span>
            </div>
            <ul className="mt-5 space-y-1">
              {list.map((x) => {
                const k = YT.indexOf(x);
                return (
                  <motion.li layout key={x.id} transition={{ duration: 0.5, ease }}>
                    <button onClick={() => setSel(k)} className={`group block w-full rounded-[4px] px-2 py-2 text-left transition ${sel === k ? "bg-ink/[.06]" : "hover:bg-ink/[.04]"}`} aria-pressed={sel === k}>
                      <span className="flex items-baseline gap-3 text-[14px]"><span className="truncate">{x.t}</span><span className="tnum ml-auto shrink-0">{x.v.toLocaleString("en-US")}</span></span>
                      <span className="relative mt-1.5 block h-3 overflow-hidden rounded-[2px] bg-ink/[.06]">
                        <motion.span className={`absolute inset-y-0 left-0 block ${x.kind === "Explainer" ? "bg-ink" : "bg-stone"}`} initial={{ width: 0 }} whileInView={{ width: `${Math.max(1.2, (x.v / max) * 100)}%` }} viewport={{ once: true }} transition={{ duration: 1, ease }} />
                      </span>
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          </div>
          <AnimatePresence mode="wait">
            <motion.div className="min-w-0" key={cur.id} initial={{ opacity: 0, y: 10, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease }}>
              <img src={`${M}yt/${cur.id}.jpg`} alt="" className="aspect-video w-full rounded-[4px] object-cover" />
              <p className="mono mt-4 text-[12px] text-mute">{cur.kind} &middot; {cur.d}</p>
              <p className="mt-2 text-[22px] leading-tight tracking-[-0.02em]">{cur.t}</p>
              <p className="tnum mt-3 text-[40px] leading-none tracking-[-0.04em]">{cur.v.toLocaleString("en-US")} <span className="text-[15px] tracking-normal text-mute">views</span></p>
              <a href={`https://www.youtube.com/watch?v=${cur.id}`} className="mt-4 inline-flex items-center gap-2 text-[14px] underline underline-offset-4">Watch on YouTube <Arrow /></a>
            </motion.div>
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  );
}

function Copy({ text }) {
  const [ok, setOk] = useState(false);
  return (
    <button onClick={() => { navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1600); }); }}
      className={`${BTN} dline border px-3 py-1.5 text-[13px] text-stone hover:bg-paper hover:text-ink`}>{ok ? "Copied" : "Copy"}</button>
  );
}

/* the wow moment: every line in the short, tied to the sentence on jito.network it says in plain words. Tap a line to jump there. */
function Shorts() {
  const [i, setI] = useState(0);
  const [t, setT] = useState(0);
  const ref = useRef(null);
  const id = IDS[i];
  const sc = SCENES[id];
  let cur = 0; sc.forEach((s, k) => { if (t >= s[0]) cur = k; });
  if (t > sc[sc.length - 1][0] + 4.2) cur = -1;
  useEffect(() => { const v = ref.current; if (v) { v.currentTime = 0; v.play?.().catch(() => {}); } setT(0); }, [i]);
  const jump = (s) => { const v = ref.current; if (v) { v.currentTime = s + 0.9; v.play?.().catch(() => {}); } };
  return (
    <section id="shorts" className="dark bg-char px-3 py-20 text-paper sm:px-6 sm:py-28">
      <div className="mx-auto max-w-[1240px] px-2 sm:px-6">
        <Reveal>
          <p className="mono text-[12px] text-stone">Three shorts, ready to post</p>
          <h2 className="mt-4 max-w-[900px] uppercase leading-[0.95] tracking-[-0.045em] [font-size:clamp(2.2rem,5vw,4.4rem)]">Every line comes from your own page.</h2>
          <p className="mt-5 max-w-[640px] text-[18px] leading-relaxed text-paper/70">Nothing here is made up. Each line on screen is one sentence from jito.network, said the way a new holder would say it. Tap a line to jump to it.</p>
        </Reveal>
        <div className="mt-9 flex flex-wrap gap-2" role="tablist" aria-label="Pick a short">
          {IDS.map((x, k) => (
            <button key={x} role="tab" aria-selected={k === i} onClick={() => setI(k)}
              className={`rounded-[4px] px-4 py-2 text-[15px] transition ${k === i ? "bg-paper text-ink" : "bg-white/8 text-stone hover:bg-white/15"}`}>{TABS[x]}</button>
          ))}
        </div>
        <div className="mt-9 grid items-start gap-10 lg:grid-cols-[320px_1fr] lg:gap-14">
          <div className="mx-auto w-[min(74vw,300px)] lg:w-[320px]">
            <div className="phone relative aspect-[9/16] overflow-hidden bg-black">
              <AnimatePresence mode="wait">
                <motion.video ref={ref} key={id} src={`${M}jito-${id}.mp4`} poster={`${M}jito-${id}.jpg`} muted playsInline autoPlay loop preload="metadata"
                  onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
                  initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease }} className="h-full w-full object-cover" />
              </AnimatePresence>
            </div>
            <p className="mono mt-4 text-center text-[11px] text-stone">9:16 for Shorts, Reels and X. Silent, so the words carry it.</p>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={id} initial={{ opacity: 0, y: 14, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -8, filter: "blur(6px)" }} transition={{ duration: 0.45, ease }} className="space-y-7">
              <p className="max-w-[640px] text-[18px] leading-relaxed text-paper/75">{WHY[id]}</p>
              <ol className="space-y-2">
                {sc.map((s, k) => (
                  <li key={k}>
                    <button onClick={() => jump(s[0])} className={`dline w-full rounded-[6px] border p-4 text-left transition sm:p-5 ${cur === k ? "bg-paper text-ink" : "bg-white/[.03] hover:bg-white/[.07]"}`}>
                      <span className={`mono text-[11px] ${cur === k ? "text-mute" : "text-stone"}`}>{String(Math.floor(s[0])).padStart(2, "0")}s</span>
                      <span className={`mt-1.5 block text-[20px] leading-snug tracking-[-0.01em] ${id === "jitosol-hi" ? "[font-family:'Nirmala_UI',Aeonik,sans-serif]" : ""}`}>{s[1]}</span>
                      <span className={`mt-2 block text-[14px] leading-snug ${cur === k ? "text-ink/65" : "text-stone"}`}>Your page: &ldquo;{s[2]}&rdquo;</span>
                    </button>
                  </li>
                ))}
              </ol>
              <div className="dline rounded-[6px] border bg-white/[.03] p-4 sm:p-5">
                <div className="flex items-center gap-2"><p className="text-[14px]">Post text for X</p><span className="ml-auto"><Copy text={POSTS[id]} /></span></div>
                <p className="mt-3 whitespace-pre-line text-[16px] leading-relaxed text-paper/75">{POSTS[id]}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a href={`${M}jito-${id}.mp4`} download className={`${BTN} bg-paper px-5 py-3 text-[15px] text-ink hover:bg-white`}>Download the short</a>
                <a href={`https://${sc[0][3]}`} className={`${BTN} dline border px-5 py-3 text-[15px] hover:bg-white/8`}>Open the source page</a>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* the Lever posting asks three questions. These are the answers. */
function Proposal() {
  const qs = [
    ["What could you be doing better?", "Explaining. Your writing is sharp, but it lives in long articles and changelogs. A new SOL holder wants thirty seconds and one idea. Your own YouTube proves it: the explainers win, the talks don't, and nothing has gone up since July 2024."],
    ["What's the plan?", "I'd own short explainers across X, YouTube Shorts and Instagram. One product or one change per video, built from your site, your photos and your hero film. Each one ships in English, your other six site languages, and Hindi."],
    ["Why me?", "I already made three, above. I edit video, I've done 2 years of SEO and paid ads, and from age 15 I ran communications at Go Shoonya and did 600+ interviews. I also code: I co-founded Soul Yatri and built its backend."],
  ];
  return (
    <section id="proposal" className="px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-[1240px]">
        <Reveal>
          <p className="mono text-[12px] text-mute">Propose your dream job</p>
          <h2 className="mt-4 max-w-[900px] uppercase leading-[0.95] tracking-[-0.045em] [font-size:clamp(2.2rem,5vw,4.4rem)]">The role: Jito&rsquo;s explainer lead.</h2>
        </Reveal>
        <div className="mt-12 grid gap-px overflow-hidden rounded-[6px] bg-ink/15 lg:grid-cols-3">
          {qs.map(([q, a], k) => (
            <Reveal key={q} delay={k * 0.07} className="bg-paper p-6 sm:p-8">
              <p className="text-[24px] leading-tight tracking-[-0.025em]">{q}</p>
              <p className="mt-4 text-[16px] leading-relaxed text-ink/70">{a}</p>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-16">
          <h3 className="text-[28px] tracking-[-0.03em]">My first month</h3>
        </Reveal>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {PLAN.map(([h, p], k) => (
            <Reveal key={h} delay={k * 0.06} className="hline relative overflow-hidden rounded-[6px] border p-6 sm:p-7">
              <p className="mono text-[12px] text-mute">Week {k + 1}</p>
              <p className="mt-3 text-[21px] tracking-[-0.02em]">{h}</p>
              <p className="mt-2 text-[16px] leading-relaxed text-ink/70">{p}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Me() {
  return (
    <section id="me" className="px-3 pb-16 sm:px-6 sm:pb-24">
      <div className="dark relative mx-auto max-w-[1240px] overflow-hidden rounded-[8px] bg-char px-5 py-14 text-paper sm:px-12 sm:py-20">
        <img src={`${M}p-highway.jpg`} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20 grayscale" />
        <div className="relative grid gap-10 lg:grid-cols-[1.1fr_1fr]">
          <Reveal>
            <p className="mono text-[12px] text-stone">For Jito&rsquo;s open role</p>
            <h2 className="mt-4 uppercase leading-[0.95] tracking-[-0.045em] [font-size:clamp(2.2rem,4.8vw,4rem)]">I&rsquo;d rather show you than tell you.</h2>
            <p className="mt-5 max-w-[520px] text-[18px] leading-relaxed text-paper/75">I&rsquo;m Dhruv, 20, from Mumbai. Remote, happy on your EST calls, and I can join immediately.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={JOB} className={`${BTN} bg-paper px-5 py-3 text-[16px] text-ink hover:bg-white`}>Propose Your Dream Job <Arrow /></a>
              <a href="https://dhruvpaleja.vercel.app" className={`${BTN} dline border px-5 py-3 text-[16px] hover:bg-white/8`}>My work</a>
              <a href="https://www.linkedin.com/in/dhruvpaleja" className={`${BTN} dline border px-5 py-3 text-[16px] hover:bg-white/8`}>LinkedIn</a>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="space-y-3">
            {[
              ["I make the video", "I edit my own videos. The three shorts on this page are built frame by frame in your type and your photos."],
              ["I can get it found", "2 years of SEO, and hands-on Meta and Google ads."],
              ["I can talk to anyone", "From 15 I was Head of Communications at Go Shoonya and did 600+ interviews."],
              ["I build too", "5 years with TypeScript, React, Node and Python. I co-founded Soul Yatri and built its backend, including an AI calling agent."],
            ].map(([h, p]) => (
              <div key={h} className="dline rounded-[6px] border bg-char/60 p-4 backdrop-blur sm:p-5">
                <p className="text-[16px]">{h}</p>
                <p className="mt-1 text-[15px] leading-snug text-paper/65">{p}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  useSmoothScroll();
  return (
    <>
      <ConceptStrip />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Channel />
        <Shorts />
        <Proposal />
        <Me />
      </main>
      <footer className="px-5 pb-10 text-center text-[13px] leading-relaxed text-mute sm:px-8">
        Unsolicited concept by Dhruv Paleja, not affiliated with Jito or the Jito Foundation. The photos, hero film, logo and type belong to Jito, used from jito.network for this review; the edits are mine. Nothing here has been posted anywhere, and none of it is financial advice.
      </footer>
    </>
  );
}
