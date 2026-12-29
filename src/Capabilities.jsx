import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Studio } from './ui'
import './capabilities.css'

gsap.registerPlugin(ScrollTrigger)

const DURATION = 15 // 3 slides × 5.0s each

// Exact SVG silhouettes from Folia Studio (src/core/art.ts, 100×100 viewBox)
const shapePaths = {
  Arch: 'M0 100V50A50 50 0 0 1 100 50V100Z',
  Heart: 'M50 100C42 89 0 64 0 30C0 -1 33 -11 50 16C67 -11 100 -1 100 30C100 64 58 89 50 100Z',
  Flower: 'M32 14Q50 -14 68 14Q94 6 90 33Q110 50 90 67Q94 94 68 86Q50 114 32 86Q6 94 10 67Q-10 50 10 33Q6 6 32 14Z',
  Ticket: 'M0 0H100V36A14 14 0 0 0 100 64V100H0V64A14 14 0 0 0 0 36Z',
  Blob: 'M4 34C14 3 42 -10 69 8S110 51 90 80S37 103 17 85Q-7 67 4 34Z',
  Star: 'M50 0L64 34L100 38L73 63L81 100L50 81L19 100L27 63L0 38L36 34Z',
}

// Multi-octave organic noise ported from Folia Studio (src/core/paper.ts)
function hashInt(seed, i) {
  let n = Math.imul(seed ^ i, 0x45d9f3b)
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b)
  return ((n ^ (n >>> 16)) >>> 0) / 2147483648 - 1
}
function smoothNoise(seed, pos) {
  const index = Math.floor(pos)
  const f = pos - index
  const u = f * f * (3 - 2 * f)
  return hashInt(seed, index) * (1 - u) + hashInt(seed, index + 1) * u
}
function tearEdgePoints(width, baseY, seed, depth, direction = 1, band = 0) {
  const steps = 180
  const pts = []
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * width
    const d = x * 0.9
    const rough =
      0.37 +
      0.26 * smoothNoise(seed, d / 165) +
      0.18 * smoothNoise(seed + 11, d / 54) +
      0.14 * smoothNoise(seed + 23, d / 18) +
      0.07 * smoothNoise(seed + 31, d / 10) +
      0.065 * smoothNoise(seed + 37, d / 5.4) +
      0.024 * smoothNoise(seed + 49, d / 2.2)
    const pulpWave = Math.min(
      1.05,
      Math.max(
        0.12,
        0.48 +
          0.34 * smoothNoise(seed + 71, d / 88) +
          0.22 * smoothNoise(seed + 97, d / 27) +
          0.09 * smoothNoise(seed + 113, d / 7.5),
      ),
    )
    const rim = band === 0 ? 0 : 0.14 + 0.12 * pulpWave
    const pulp = band === 2 ? 0.36 * pulpWave : 0
    const offset = depth * (Math.max(0.05, rough) + rim + pulp)
    pts.push([x.toFixed(1), (baseY + direction * offset).toFixed(1)])
  }
  return pts
}

/** Realistic multi-band long torn-paper strip (backing rim + exposed cotton pulp + main sheet) */
const TornStrip = memo(function TornStrip({ seed, depth, topEdge = true, bottomEdge = true, height = 120, className = '', children }) {
  const W = 1200
  const H = height
  const { pulpPath, backingPath, bodyPath } = useMemo(() => {
    const d = 10 + (depth / 100) * 28
    const makeClosed = (band) => {
      const top = topEdge
        ? tearEdgePoints(W, 0, seed, d, 1, band)
        : [['0', '0'], [String(W), '0']]
      const bottom = bottomEdge
        ? tearEdgePoints(W, H, seed + 1877, d, -1, band).reverse()
        : [[String(W), String(H)], ['0', String(H)]]
      return 'M' + [...top, ...bottom].map((p) => p.join(',')).join('L') + 'Z'
    }
    return {
      // Exposed fibrous cotton pulp outer lip (#f9f4eb), warm backing (#d7cdbb), inner body
      pulpPath: makeClosed(0),
      backingPath: makeClosed(1),
      bodyPath: makeClosed(2),
    }
  }, [seed, depth, topEdge, bottomEdge, H])

  const filterId = `paper-shadow-${seed}`
  const grainId = `paper-grain-${seed}`
  return (
    <div className={'tornStrip ' + className} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          <filter id={filterId} x="-2%" y="-18%" width="104%" height="142%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#18120c" floodOpacity="0.42" />
          </filter>
          <filter id={grainId}>
            <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.28  0 0 0 0.09 0" />
          </filter>
        </defs>
        {/* Outer rough cream fiber edge (largest footprint, casts shadow) */}
        <path d={pulpPath} fill="#fcfaf4" filter={`url(#${filterId})`} />
        {/* Warm cotton backing rim visible along the tear */}
        <path d={backingPath} fill="#dcd2bf" />
        {/* Main textured white/cream paper sheet */}
        <path d={bodyPath} fill="#f6f1e6" />
        <path d={bodyPath} filter={`url(#${grainId})`} opacity="0.85" />
      </svg>
      {children && <div className="stripContent">{children}</div>}
    </div>
  )
})

const initialSlides = [
  { id: '01', label: 'Road', meta: 'CLIP 01 · 5.0s', photo: './photos/1.jpg', motion: 'panA' },
  { id: '02', label: 'Live', meta: 'CLIP 02 · 5.0s', photo: './photos/7.jpg', motion: 'panB' },
  { id: '03', label: 'Coast', meta: 'CLIP 03 · 5.0s', photo: './photos/2.jpg', motion: 'panC' },
]

const stickers = [
  { name: 'Bloom', color: '#ee62ab', d: shapePaths.Flower, style: { left: '14%', top: '33%' }, anim: 'bloom' },
  { name: 'Twinkle', color: '#f7ad21', d: 'M50 0Q54 46 100 50Q54 54 50 100Q46 54 0 50Q46 46 50 0Z', style: { left: '53%', top: '28%' }, anim: 'twinkle' },
  { name: 'Hearts', color: '#ff4872', d: shapePaths.Heart, style: { left: '69%', top: '34%' }, anim: 'pulse' },
  { name: 'Orbit', color: '#23b6ae', d: 'M0 50A50 50 0 1 1 100 50A50 50 0 1 1 0 50Z', style: { left: '88%', top: '30%' }, anim: 'orbit' },
]

const waveHeights = Array.from({ length: 48 }, (_, i) =>
  22 + Math.round(Math.abs(Math.sin(i * 0.63 + Math.cos(i * 0.27) * 1.4)) * 72),
)

export default function Capabilities() {
  const root = useRef()
  const [slides, setSlides] = useState(initialSlides)
  const [playing, setPlaying] = useState(true)
  const [time, setTime] = useState(0)
  const [paperOn, setPaperOn] = useState(true)
  const [depth, setDepth] = useState(65)
  const [shapeOn, setShapeOn] = useState(true)
  const [shape, setShape] = useState('Arch')
  const [stickersOn, setStickersOn] = useState(true)
  const [typeOn, setTypeOn] = useState(true)

  // Real continuous 60fps playhead loop driving slide progress, waveform & active clip motion
  useEffect(() => {
    if (!playing || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let last = performance.now()
    const tick = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      setTime((prev) => (prev + dt) % DURATION)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(root.current.querySelectorAll('.composerShell'), {
        y: 36,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: root.current,
          start: 'top 78%',
          once: true,
        },
      })
    })
    return () => mm.revert()
  }, [])

  const progress = time / DURATION
  const activeSlide = Math.min(2, Math.floor(time / 5))
  const localProgress = (time % 5) / 5
  const formatted = (s) => `00:${s.toFixed(1).padStart(4, '0')}`

  function shuffleSlides() {
    setSlides((prev) => [prev[2], prev[0], prev[1]])
  }

  return (
    <section id="studio" ref={root}>
      <div className="composerHead">
        <h2>
          Every layer, working <em>together.</em>
        </h2>
        <p>
          Torn paper strips, cutout masks, moving clips, music, and animated
          stickers combined on one live 3-slide carousel — rendered locally.
        </p>
      </div>

      <div className={'composerShell' + (playing ? ' isPlaying' : '')}>
        {/* Unified 3-slide seamless live carousel stage */}
        <div className="composerStage" aria-label="Interactive 3-slide carousel preview">
          {/* 3 live-moving photo/video clips stitched edge-to-edge */}
          <div className="composerSlides">
            {slides.map((s, i) => {
              const fill = i < activeSlide ? 1 : i === activeSlide ? localProgress : 0
              return (
                <div
                  key={s.id}
                  className={'clipSlide ' + s.motion + (i === activeSlide ? ' activeClip' : '')}
                  onClick={() => setTime(i * 5)}
                >
                  <img src={s.photo} alt="" loading="lazy" />
                  <div className="clipVignette" />
                  <div className="clipProgress" aria-hidden="true">
                    <i style={{ transform: `scaleX(${fill})` }} />
                  </div>
                  <span className="clipMeta">
                    {i === activeSlide ? '● ' : ''}
                    {s.meta}
                  </span>
                </div>
              )
            })}
          </div>

          {/* Real multi-band long torn-paper strips spanning across slide seams */}
          {paperOn && (
            <>
              <TornStrip
                seed={107}
                depth={depth}
                topEdge={false}
                bottomEdge={true}
                height={88}
                className="stripTop"
              >
                <span>ISSUE 04 — SUMMER REEL</span>
                <span className="stripExtra">4:5 · SEAMLESS</span>
                <span className="stripExtra">01 → 03</span>
              </TornStrip>

              <TornStrip
                seed={409}
                depth={depth}
                topEdge={true}
                bottomEdge={true}
                height={118}
                className="stripMid"
              >
                {typeOn && (
                  <div className="stripType">
                    <b>Made to move</b>
                    <em>across every slide.</em>
                  </div>
                )}
              </TornStrip>

              <TornStrip
                seed={919}
                depth={depth}
                topEdge={true}
                bottomEdge={false}
                height={78}
                className="stripBottom"
              >
                <span>01 / INTRO</span>
                <span>02 / LIVE CLIP</span>
                <span>03 / OUTRO</span>
              </TornStrip>
            </>
          )}

          {/* Fallback floating type when torn paper is toggled off */}
          {!paperOn && typeOn && (
            <div className="nakedType" aria-hidden="true">
              <b>Made to move</b>
              <em>across every slide.</em>
            </div>
          )}

          {/* Cutout shape collage photo crossing Slide 1 | Slide 2 seam */}
          {shapeOn && (
            <div className="collageMask" aria-hidden="true">
              <svg viewBox="0 0 100 100">
                <defs>
                  <clipPath id="composer-shape-clip">
                    <path d={shapePaths[shape]} />
                  </clipPath>
                </defs>
                <g transform="translate(0 3)" opacity="0.32">
                  <path d={shapePaths[shape]} fill="#000" />
                </g>
                <image
                  href="./photos/20.jpg"
                  width="100"
                  height="100"
                  preserveAspectRatio="xMidYMid slice"
                  clipPath="url(#composer-shape-clip)"
                />
                <path d={shapePaths[shape]} fill="none" stroke="#faf6ee" strokeWidth="2.4" />
              </svg>
            </div>
          )}

          {/* Animated Folia sticker loops crossing slide seams */}
          {stickersOn &&
            stickers.map((st) => (
              <svg
                key={st.name}
                viewBox="0 0 100 100"
                className={'stageSticker ' + st.anim}
                style={st.style}
                aria-hidden="true"
              >
                <path d={st.d} fill={st.color} />
              </svg>
            ))}

          {/* Live moving playhead spanning the whole 3-slide carousel */}
          <div
            className="stagePlayhead"
            style={{ left: `${progress * 100}%` }}
            aria-hidden="true"
          />
        </div>

        {/* Single sleek playback + layer console */}
        <div className="composerBar">
          <div className="timelineRow">
            <button
              type="button"
              className="playBtn"
              aria-label={playing ? 'Pause carousel preview' : 'Play carousel preview'}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? '❚❚' : '▶'}
            </button>
            <div
              className="waveformScrub"
              role="slider"
              tabIndex={0}
              aria-label="Carousel playback timeline"
              aria-valuemin={0}
              aria-valuemax={DURATION}
              aria-valuenow={Number(time.toFixed(1))}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
                setTime(pct * DURATION)
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') setTime((t) => Math.min(DURATION, t + 1))
                if (e.key === 'ArrowLeft') setTime((t) => Math.max(0, t - 1))
              }}
            >
              {waveHeights.map((h, i) => (
                <i
                  key={i}
                  className={i / waveHeights.length <= progress ? 'played' : ''}
                  style={{ height: h + '%' }}
                />
              ))}
              <b className="waveHead" style={{ left: `${progress * 100}%` }} />
            </div>
            <span className="stageTimecode" aria-live="off">
              <span className="recDot" />
              {formatted(time)}
              <span className="stripExtra"> / 00:15.0</span>
            </span>
            <span className="exportTag">24 fps · AAC</span>
          </div>

          <div className="layerControls">
            <div className="toggleGroup" role="group" aria-label="Carousel layers">
              <button type="button" aria-pressed={paperOn} onClick={() => setPaperOn(!paperOn)}>
                Torn paper
              </button>
              <button type="button" aria-pressed={shapeOn} onClick={() => setShapeOn(!shapeOn)}>
                Shape mask
              </button>
              <button type="button" aria-pressed={stickersOn} onClick={() => setStickersOn(!stickersOn)}>
                Animated stickers
              </button>
              <button type="button" aria-pressed={typeOn} onClick={() => setTypeOn(!typeOn)}>
                Type
              </button>
              <button type="button" onClick={shuffleSlides}>
                Swap slides ⇄
              </button>
            </div>

            <div className="subControls">
              {paperOn && (
                <label className="depthMini">
                  <span>Rip depth</span>
                  <input
                    type="range"
                    min="20"
                    max="100"
                    value={depth}
                    onChange={(e) => setDepth(+e.target.value)}
                  />
                </label>
              )}
              {shapeOn && (
                <div className="shapeMini" role="group" aria-label="Mask shape">
                  {Object.keys(shapePaths).map((k) => (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={shape === k}
                      onClick={() => setShape(k)}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Compact capabilities & local-first spec strip */}
        <div className="specStrip">
          <span><strong>50</strong> templates</span>
          <span><strong>53</strong> stickers &amp; 6 loops</span>
          <span><strong>14</strong> offline fonts</span>
          <span><strong>20</strong> max slides</span>
          <span><strong>100%</strong> local · Web &amp; Android APK</span>
          <Studio>Open Studio</Studio>
        </div>
      </div>
    </section>
  )
}
