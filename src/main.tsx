import { useEffect, useRef, useState, type ReactNode } from "react"
import { createRoot } from "react-dom/client"
import { AnimatePresence, MotionConfig, motion, useAnimate, useInView, useReducedMotion } from "motion/react"
import { ArrowUp, ArrowUpRight, Github, Maximize2, Menu, Pause, Play, RotateCcw, X } from "lucide-react"
import "@fontsource-variable/geist/index.css"
import "@fontsource/instrument-serif/latin-400-italic.css"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import "./styles.css"

const media = (file: string) => `${import.meta.env.BASE_URL}media/${file}`
const github = "https://github.com/xswrn/tripwire"
const changelog = github + "/releases/tag/v1"
const version = "v5.1.0-beta.1"
const installer = import.meta.env.VITE_TRIPWIRE_INSTALLER_URL?.trim() ||
  github + "/releases/download/v1/TripWire-5.1.0-Windows-x64-Setup.exe"
const downloadProps = { href: installer, download: true, rel: "noreferrer" }
const ease = [0.22, 1, 0.36, 1] as const
const spring = { type: "spring", visualDuration: 0.38, bounce: 0.08 } as const

function Brand() {
  return (
    <a href="#top" className="brand" aria-label="TripWire home">
      <img src={media("tripwire-mark.png")} alt="" width="36" height="31" />
      TripWire
    </a>
  )
}

function Mascot() {
  const [mascot, animate] = useAnimate<HTMLSpanElement>()
  const visible = useInView(mascot)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (!visible || reduced) return
    let moving = true
    let current: { stop(): void } | undefined
    function drift() {
      if (!moving) return
      // Small, independent movements keep each mark inside its pocket of space.
      const between = (limit: number) => (Math.random() * 2 - 1) * limit
      const movement = animate(mascot.current,
        { x: between(14), y: between(9), rotate: between(12) },
        { duration: 6 + Math.random() * 5, ease: "easeInOut" })
      current = movement
      movement.then(drift)
    }
    drift()
    return () => {
      moving = false
      current?.stop()
    }
  }, [visible, reduced, animate, mascot])

  return (
    <span ref={mascot} className="mascot" aria-hidden="true" data-moving={visible && !reduced}>
      <img src={media("ghost-blink.png")} width="2688" height="192" alt="" />
    </span>
  )
}

const links = [
  ["How it works", "#how-it-works"],
  ["Focus sessions", "#focus"],
  ["Models", "#models"],
]

function Header() {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  return (
    <header id="top" onKeyDown={event => {
      if (event.key === "Escape" && open) {
        setOpen(false)
        toggle.current?.focus()
      }
    }}>
      <div className="wrap header-inner">
        <Brand />
        <nav id="navigation" aria-label="Main" data-open={open}>
          {links.map(([title, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>{title}</a>
          ))}
        </nav>
        <div className="header-links">
          <a className="github" href={github} target="_blank" rel="noopener noreferrer"
            aria-label="TripWire on GitHub" title="TripWire on GitHub" onClick={() => setOpen(false)}>
            <Github size={21} aria-hidden="true" />
          </a>
        </div>
        <button className="menu-toggle" ref={toggle} aria-label={open ? "Close menu" : "Open menu"}
          aria-controls="navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}

// The line enters from the edge, curls like the logo and settles behind the content.
const curves = {
  left: "M -28 87 C 98 65 249 279 150 302 C 68 321 58 160 200 195 C 274 213 259 349 402 364",
  right: "M 434 296 C 220 320 141 95 266 83 C 389 71 387 257 208 247 C 110 241 113 351 -4 383",
  divider: "M -16 91 C 120 160 172 86 264 75 C 379 62 382 180 291 169 C 219 160 241 24 375 60 C 480 88 497 158 621 128",
}

function Wire({ kind }: { kind: keyof typeof curves }) {
  const reduced = useReducedMotion()
  return (
    <motion.svg aria-hidden="true" className={`wire wire-${kind}`}
      viewBox={kind === "divider" ? "0 0 600 200" : "0 0 400 400"} fill="none"
      initial={reduced ? "drawn" : "rest"} whileInView="drawn" viewport={{ once: true, amount: 0.15 }}>
      <motion.path d={curves[kind]} stroke="currentColor" strokeLinecap="round" strokeWidth="4"
        variants={{ rest: { pathLength: 0, opacity: 0 }, drawn: { pathLength: 1, opacity: 1 } }}
        transition={{ duration: 1.15, delay: kind === "right" ? 0.16 : 0, ease: [0.55, 0, 0.18, 1] }} />
      {!reduced && (
        <motion.path d={curves[kind]} stroke="#8bffbf" strokeLinecap="round" strokeWidth="6"
          variants={{
            rest: { opacity: 0, pathLength: 0, pathOffset: 0 },
            drawn: { opacity: [0, 1, 0], pathLength: [0, 0.11, 0], pathOffset: [0, 0.45, 1] },
          }}
          transition={{ duration: 1.15, delay: kind === "right" ? 0.16 : 0, ease: "easeInOut" }} />
      )}
    </motion.svg>
  )
}

// Matching cubic segments let the loop travel down the wire, straighten under
// tension and spring back. The last segment meets the measured button outline.
function gripPath(wire: SVGPathElement, button: DOMRect) {
  const inverse = DOMMatrix.fromMatrix(wire.getScreenCTM()!).inverse()
  const r = button.height / 2
  const w = button.width
  const pad = window.innerWidth <= 688 ? 4 : 6
  const distance = Math.min(38, button.left * 0.38)
  const poses = [
    // The wind-up rolls the loop up the left edge before casting it forward.
    { body: curves.left, wrap: 0 },
    { body: "M -28 151 C 49 94 200 198 117 251 C 31 306 5 93 147 139 C 250 172 269 318 330 324", wrap: 0 },
    { body: "M -28 65 C 146 85 321 290 215 322 C 116 352 111 175 250 240 C 310 268 311 383", wrap: 0.16 },
    { body: "M -28 193 C 92 102 207 238 213 292 C 220 357 173 367 204 324 C 243 270 306 395", wrap: 1 },
    // A taut, shallow arc carries the button back towards the edge.
    { body: "M -28 308 C 48 318 84 337 129 351 C 158 360 189 369 221 376 C 253 383 306 391", wrap: 1, x: -distance, angle: pad === 4 ? -1.25 : -2.5 },
    { body: "M -28 225 C 112 302 204 149 263 247 C 294 300 200 292 211 336 C 222 380 313 390", wrap: 0.76, x: 5, angle: 0.9 },
    { body: "M -28 52 C 110 57 270 308 144 337 C 48 359 41 177 183 185 C 276 190 255 374 368 371", wrap: 0, x: -2, angle: -0.4 },
    { body: "M -28 104 C 91 72 245 269 157 294 C 76 317 66 157 205 199 C 274 220 263 346 404 363", wrap: 0 },
    { body: curves.left, wrap: 0 },
  ]
  const measure = wire.cloneNode(false) as SVGPathElement
  const frames = poses.map(({ body, wrap, x = 0, angle = 0 }) => {
    const transform = inverse.translate(button.left + w / 2 + x, button.top + r)
      .rotate(angle).translate(-w / 2, 0)
    const pt = (x: number, y: number) => {
      const point = transform.transformPoint({ x, y })
      return `${point.x} ${point.y}`
    }
    const radius = r + pad
    const lead = wrap ? `${body} ${pt(r, radius)}` : body
    const d = lead +
      ` L ${pt(w - r, radius)} C ${pt(w + radius * 0.55, radius)} ${pt(w + radius * 0.55, -radius)} ${pt(w - r, -radius)}` +
      ` L ${pt(r, -radius)} C ${pt(-17, -radius)} ${pt(-17, radius)} ${pt(r, radius)}`
    measure.setAttribute("d", lead)
    const leadLength = measure.getTotalLength()
    measure.setAttribute("d", d)
    const length = wrap + (1 - wrap) * leadLength / measure.getTotalLength()
    return { d, length, x, angle }
  })
  return frames
}

function DownloadButton({ onPull }: { onPull?: (element: HTMLElement) => void }) {
  const reduced = useReducedMotion()
  return (
    <div className="download-wrap">
      <Button asChild className="download-button">
        <a {...downloadProps} onClick={event => { if (!reduced) onPull?.(event.currentTarget) }}>
          <svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="currentColor">
            <path d="M0 0h9v9H0zM11 0h9v9h-9zM0 11h9v9H0zM11 11h9v9h-9z" />
          </svg>
          Download for Windows
        </a>
      </Button>
    </div>
  )
}

const demos = {
  blocking: "off-goal warning",
  session: "session setup",
  controls: "quick controls",
}

function Demo({ clip }: { clip: keyof typeof demos }) {
  const [fullFrame, setFullFrame] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  const visible = useInView(video, { amount: 0.35 })
  const [state, setState] = useState<"playing" | "paused" | "ended" | "failed">("paused")
  const manualPause = useRef(false)
  const url = media(clip + ".mp4")

  useEffect(() => {
    const player = video.current
    if (!player) return
    if (!visible) {
      player.pause()
    } else if (!manualPause.current && !player.ended) {
      player.play().catch(() => { /* The play control remains available if autoplay is blocked. */ })
    }
  }, [visible])

  function toggle() {
    const player = video.current
    if (!player) return
    manualPause.current = !player.paused
    if (manualPause.current) player.pause()
    else player.play().catch(error => {
      if (error.name !== "AbortError") setState("failed")
    })
  }

  const action = state === "ended" ? "Replay" : state === "playing" ? "Pause" : "Play"
  return (
    <div className={`player player-${clip}`} data-full={fullFrame}>
      <video ref={video} muted playsInline preload="none" poster={media(clip + ".webp")} src={url}
        aria-label={`TripWire ${demos[clip]} demo`}
        onPlay={() => setState("playing")}
        onPause={event => { if (!event.currentTarget.ended) setState("paused") }}
        onEnded={() => setState("ended")} onError={() => setState("failed")} />
      {state !== "failed" && (
        <button className="frame-toggle" onClick={() => setFullFrame(!fullFrame)}>
          <Maximize2 size={15} /> {fullFrame ? "Show detail" : "Show full video"}
        </button>
      )}
      {state === "failed" ? (
        <a className="video-fallback" href={url}>Open video file <ArrowUpRight size={16} /></a>
      ) : (
        <motion.button className="demo-control" onClick={toggle} aria-label={`${action} ${demos[clip]} demo`}
          title={action} whileTap={{ scale: 0.92 }} transition={spring}>
          {state === "ended" ? <><RotateCcw size={16} />Replay</> : state === "playing"
            ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
        </motion.button>
      )}
    </div>
  )
}

function LaunchFilm({ children }: { children: ReactNode }) {
  const video = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const reduced = useReducedMotion()
  const url = media("launch.mp4")

  function togglePlayback() {
    const player = video.current
    if (!player) return
    if (!player.paused) return player.pause()
    player.scrollIntoView({ block: "center", behavior: reduced ? "instant" : "smooth" })
    player.play().catch(error => {
      if (error.name !== "AbortError") setFailed(true)
    })
  }

  return (
    <>
      <div className="hero-actions">
        {children}
        {!failed && (
          <motion.button className="film-button play-label" onClick={togglePlayback}
            whileHover={{ scale: 1.035 }} whileTap={{ scale: 0.97 }} transition={spring}>
            {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
            {playing ? "Pause demo" : started ? "Resume demo" : "Watch demo"} <span>0:43</span>
          </motion.button>
        )}
      </div>
      <div className="player player-launch" id="film">
        <video ref={video} src={url} poster={media("launch-preview.webp")} aria-label="TripWire demo"
          preload="none" playsInline controls={started}
          onPlay={() => { setStarted(true); setPlaying(true) }} onPause={() => setPlaying(false)}
          onEnded={event => {
            setStarted(false)
            event.currentTarget.load()
          }}
          onError={() => setFailed(true)} />
        <AnimatePresence initial={false}>
          {!started && !failed && (
            <motion.button className="play-cover" aria-label="Play demo" onClick={togglePlayback}
              tabIndex={-1} aria-hidden="true" exit={{ opacity: 0 }} transition={{ duration: 0.18 }} />
          )}
        </AnimatePresence>
        {failed && <a className="video-fallback" href={url}>Open video file <ArrowUpRight size={16} /></a>}
      </div>
    </>
  )
}

function Hero() {
  const [scope, animate] = useAnimate<HTMLElement>()

  async function pull(button: HTMLElement) {
    const wire = scope.current.querySelector<SVGPathElement>(".wire-left path")
    const svg = wire?.ownerSVGElement
    if (!svg || !wire?.getScreenCTM() || svg.style.animationPlayState === "paused") return
    svg.style.animationPlayState = "paused"
    const frames = gripPath(wire, button.getBoundingClientRect())
    const timing = { duration: 1.48, times: [0, 0.16, 0.28, 0.39, 0.52, 0.67, 0.79, 0.91, 1] }
    // Carry speed through the cast and release, slowing only at direction changes.
    const sweep: [number, number, number, number][] = [
      [0.32, 0, 0.62, 1], [0.38, 0, 0.73, 0.58], [0.29, 0.42, 0.68, 0.91],
      [0.27, 0.13, 0.48, 1], [0.36, 0, 0.65, 0.68], [0.32, 0.34, 0.57, 1],
      [0.35, 0, 0.55, 1], [0.28, 0, 0.55, 1],
    ]
    await animate([
      [wire, { d: frames.map(f => f.d), pathLength: frames.map(f => f.length) }, { ...timing, ease: sweep }],
      [button, { x: frames.map(f => f.x), rotate: frames.map(f => f.angle) }, { ...timing, ease: "easeInOut", at: 0 }],
    ])
    await animate(wire, { d: curves.left, pathLength: 1 }, { duration: 0 })
    svg.style.animationPlayState = ""
  }

  return (
    <section ref={scope} className="hero" aria-labelledby="hero-title">
      <Mascot />
      <div className="intro">
        <Wire kind="left" /><Wire kind="right" />
        <div className="wrap">
        <motion.h1 id="hero-title" initial={{ opacity: 0.7, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
          Keep the goals.<br /><em>Block the detour.</em>
        </motion.h1>
        <p>TripWire uses AI to check each page against your focus goal and automatically block distractions.</p>
        </div>
      </div>
      <motion.div className="film-stage" initial={{ y: 20 }} animate={{ y: 0 }} transition={{ duration: 0.55, ease }}>
        <LaunchFilm><DownloadButton onPull={pull} /></LaunchFilm>
      </motion.div>
    </section>
  )
}

function Capture({ file, title, alt }: { file: string; title: string; alt: string }) {
  return (
    <figure className="capture">
      <img src={media(file)} alt={alt} />
      <figcaption>{title}
        <a href={media(file)} target="_blank" rel="noopener noreferrer" aria-label={`View ${title} at full size`}>
          View full size <Maximize2 size={13} />
        </a>
      </figcaption>
    </figure>
  )
}

function Blocking() {
  const [example, setExample] = useState("lecture")
  return (
    <section id="how-it-works" className="wrap section split">
      <div className="copy">
        <h2>Two videos.<br /><em>One focus goal.</em></h2>
        <p>Put YouTube on a fixed blocklist and you lose the lecture too. Tell TripWire you’re researching swarm robotics and it checks each video against that goal.</p>
        <p>TripWire uses the same machine learning to spot and block distractions on other websites in your browser, too.</p>
        <Tabs className="comparison" value={example} onValueChange={setExample}>
          <TabsList aria-label="Compare YouTube videos">
            <TabsTrigger value="lecture">Robotics lecture</TabsTrigger>
            <TabsTrigger value="memes">Cat memes</TabsTrigger>
          </TabsList>
          {["lecture", "memes"].map(value => (
            <TabsContent value={value} key={value}>
              <dl>
                <div><dt>Fixed blocklist</dt><dd>Blocked</dd></div>
                <div><dt>TripWire</dt>
                  <motion.dd initial={{ opacity: 0.35 }} animate={{ opacity: 1 }} className={value}>
                    {value === "lecture" ? "Stays open" : "Warning, then block"}
                  </motion.dd>
                </div>
              </dl>
            </TabsContent>
          ))}
        </Tabs>
      </div>
      <Demo clip="blocking" />
    </section>
  )
}

type Panel = { label: string; title: string; description: ReactNode; visual: ReactNode }

const sessions: Panel[] = [
  { label: "Setup", title: "Tell TripWire what you’re working on.",
    description: <>Choose Timer or Pomodoro. The <a href={media("focus.webp")} target="_blank" rel="noopener noreferrer">focus goal</a> is optional. Describe your task to help TripWire decide which pages fit.</>,
    visual: <Demo clip="session" /> },
  { label: "Focus", title: "Keep the goal in sight.",
    description: "Your current goal sits above the countdown. Check your progress through a Pomodoro, see when the break starts, or pause the session.",
    visual: <Capture file="active.png" title="Active Pomodoro" alt="TripWire showing a programming lecture goal, 19 minutes and 10 seconds remaining, and session controls." /> },
  { label: "Controls", title: "A timer within reach.",
    description: "Open the floating controls to see time remaining, pause, or block the current site. Emergency access gives you five minutes once per session.",
    visual: <Demo clip="controls" /> },
  { label: "Rules", title: "Decide the exceptions.",
    description: "Set Allow and Block rules for websites and Windows apps. Allowed sites skip browser checks. Windows apps follow your manual rules.",
    visual: <Capture file="rules.webp" title="Website and app rules" alt="Rules with Websites and Apps tabs and separate Allow and Block lists." /> },
]

const models: Panel[] = [
  { label: "Local models", title: "Run the check on your PC.",
    description: <>TripWire can check pages right on your PC. Choose text alone or include screenshots for more context.<br /><br />Compare download sizes and memory estimates, then look for <a href={media("local-ai.webp")} target="_blank" rel="noopener noreferrer">Local AI ready</a> at the top of the app.</>,
    visual: <Capture file="models-local.png" title="Local models" alt="Local options for text and screenshot checks, with download sizes and memory estimates." /> },
  { label: "API key", title: "Bring your own API key.",
    description: <>API mode sends your focus goal, page title and full URL to your chosen provider. Screenshots stay on your device.<br /><br />Your provider may route requests to another provider and charge for usage. If a check fails, TripWire can run it locally when available.</>,
    visual: <Capture file="models-api.png" title="API settings" alt="API provider selection, connection test and data disclosure." /> },
]

function Tour({ id, heading, panels }: { id: string; heading: ReactNode; panels: Panel[] }) {
  const [active, setActive] = useState(panels[0].label)
  return (
    <section id={id} className="section wrap tour" aria-labelledby={id + "-title"}>
      <Mascot />
      <h2 id={id + "-title"}>{heading}</h2>
      <Tabs value={active} onValueChange={setActive}>
        <TabsList aria-label={id === "focus" ? "Focus session features" : "Model options"}>
          {panels.map(({ label }) => (
            <TabsTrigger key={label} value={label}>
              {active === label && <motion.span className="selected" layoutId={id + "-selection"} transition={spring} />}
              <span>{label}</span>
            </TabsTrigger>
          ))}
        </TabsList>
        {panels.map(panel => (
          <TabsContent key={panel.label} value={panel.label} forceMount hidden={active !== panel.label}>
            <motion.div className="split detail" initial={{ opacity: 0.55, y: 10 }}
              animate={active === panel.label ? { opacity: 1, y: 0 } : { opacity: 0.55, y: 10 }}
              transition={{ duration: active === panel.label ? 0.32 : 0, ease }}>
              <div className="copy">
                <h3>{panel.title}</h3>
                <p>{panel.description}</p>
              </div>
              <div className="demo">{panel.visual}</div>
            </motion.div>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  )
}

function PrivacyPolicy() {
  return (
    <section className="wrap privacy" id="privacy" aria-labelledby="privacy-title">
      <h2 id="privacy-title">What TripWire sees</h2>
      <p>During a focus session, TripWire checks the active tab’s title and URL against your focus goal. It also checks the active Windows app against your manual blocking rules.</p>
      <p><strong>Local checks.</strong> In local mode, your PC processes these checks. If you enable the optional screenshot check, TripWire can use an image of the browser window for context. Screenshots stay on your PC.</p>
      <p><strong>Optional API checks.</strong> When you use an API key, TripWire sends your focus goal, page title and full URL to your chosen provider. URLs can include search terms or other personal information. Your provider may forward this information to another model provider. Each provider’s own privacy and retention policies apply.</p>
      <p><strong>What gets saved.</strong> TripWire keeps browser context, corrections and session-only rules in memory. It saves settings, permanent rules, focus goals and session statistics on your PC. If the data folder syncs to a cloud service, those files may sync too. Saved API keys go into Windows Credential Manager.</p>
      <p><strong>Your choices.</strong> Under Settings → Models, choose Switch to local to stop API checks. You can remove your saved key under API key and change website or app rules under Rules.</p>
    </section>
  )
}

function FinalCTA() {
  return (
    <section className="wrap final-cta" aria-label="Download TripWire">
      <div className="final-actions">
        <DownloadButton />
        <Button asChild variant="outline" className="tour-link">
          <a href="#focus">App tour <ArrowUpRight size={16} /></a>
        </Button>
      </div>
      <p>{version} · Windows 10/11 · 101.8 MB · Local models need roughly 2-6 GB RAM</p>
    </section>
  )
}

function Footer() {
  return (
    <footer className="wrap">
      <div>
        <Brand />
        <small>© 2026 TripWire</small>
      </div>
      <nav aria-label="Footer">
        <a {...downloadProps}>Download</a>
        <a href="#privacy">Privacy</a>
        <a href={github} target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href={changelog} target="_blank" rel="noopener noreferrer" aria-label={`Changelog for ${version}`}>{version}</a>
      </nav>
      <a href="#top">Back to top <ArrowUp size={15} /></a>
    </footer>
  )
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Hero />
        <Blocking />
        <div className="band">
          <Wire kind="divider" />
          <Tour id="focus" heading={<>Inside a <em>focus session.</em></>} panels={sessions} />
        </div>
        <div className="band model-band" id="local-ai">
          <Wire kind="divider" />
          <Tour id="models" heading={<>Choose where <em>checks run.</em></>} panels={models} />
        </div>
        <PrivacyPolicy />
        <FinalCTA />
      </main>
      <Footer />
    </MotionConfig>
  )
}

createRoot(document.getElementById("root")!).render(<App />)
