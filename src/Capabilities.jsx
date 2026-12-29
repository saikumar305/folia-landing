import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Studio } from './ui'
import './capabilities.css'

gsap.registerPlugin(ScrollTrigger)

// Exact SVG silhouettes from Folia Studio (src/core/art.ts, 100×100 viewBox)
const shapePaths = {
  Arch: 'M0 100V50A50 50 0 0 1 100 50V100Z',
  Heart: 'M50 100C42 89 0 64 0 30C0 -1 33 -11 50 16C67 -11 100 -1 100 30C100 64 58 89 50 100Z',
  Flower: 'M32 14Q50 -14 68 14Q94 6 90 33Q110 50 90 67Q94 94 68 86Q50 114 32 86Q6 94 10 67Q-10 50 10 33Q6 6 32 14Z',
  Ticket: 'M0 0H100V36A14 14 0 0 0 100 64V100H0V64A14 14 0 0 0 0 36Z',
  Blob: 'M4 34C14 3 42 -10 69 8S110 51 90 80S37 103 17 85Q-7 67 4 34Z',
  Star: 'M50 0L64 34L100 38L73 63L81 100L50 81L19 100L27 63L0 38L36 34Z',
}

// Exact animated sticker loop definitions from Folia Studio (src/core/motion.ts)
const loops = [
  { name: 'Twinkle', color: '#f7ad21', d: 'M50 0Q54 46 100 50Q54 54 50 100Q46 54 0 50Q46 46 50 0Z', anim: 'twinkle' },
  { name: 'Shimmer', color: '#bb86ff', d: shapePaths.Star, anim: 'shimmer' },
  { name: 'Hearts', color: '#ff4872', d: shapePaths.Heart, anim: 'pulse' },
  { name: 'Orbit', color: '#23b6ae', d: 'M0 50A50 50 0 1 1 100 50A50 50 0 1 1 0 50Z', anim: 'orbit' },
  { name: 'Bloom', color: '#ee62ab', d: shapePaths.Flower, anim: 'bloom' },
  { name: 'Drift', color: '#6394ff', d: 'M50 0L100 50L50 100L0 50Z', anim: 'drift' },
]

function buildTearPoints(edge, depth) {
  const amp = (depth / 100) * 14
  const steps = 16
  const seed = (i) => Math.sin(i * 12.9898 + 4.1414) * 0.5 + Math.cos(i * 7.23) * 0.5
  const top = [], bottom = [], left = [], right = []
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * 100
    const j = (seed(i + 1) + 1) * 0.5 * amp
    top.push(edge === 'Top' || edge === 'All' ? `${t}% ${j.toFixed(1)}%` : `${t}% 0%`)
    bottom.push(edge === 'Bottom' || edge === 'All' ? `${(100 - t)}% ${(100 - j).toFixed(1)}%` : `${100 - t}% 100%`)
    if (i > 0 && i < steps) {
      right.push(edge === 'All' ? `${(100 - j).toFixed(1)}% ${t}%` : `100% ${t}%`)
      left.push(edge === 'All' ? `${j.toFixed(1)}% ${(100 - t)}%` : `0% ${100 - t}%`)
    }
  }
  return `polygon(${[...top, ...right, ...bottom, ...left].join(', ')})`
}

const initialSlides = [
  { id: '01', label: 'Intro', color: '#ff6546', photo: './photos/1.jpg', clip: '5.0s' },
  { id: '02', label: 'Clip', color: '#9880ff', photo: './photos/7.jpg', clip: '12.4s' },
  { id: '03', label: 'Wrap', color: '#23b6ae', photo: './photos/2.jpg', clip: '5.0s' },
]

export default function Capabilities() {
  const root = useRef()
  const [shape, setShape] = useState('Arch')
  const [edge, setEdge] = useState('Bottom')
  const [depth, setDepth] = useState(55)
  const [slides, setSlides] = useState(initialSlides)
  const [playing, setPlaying] = useState(true)

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(root.current.querySelectorAll('.bentoCard'), {
        y: 34,
        opacity: 0,
        duration: 0.72,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: {
          trigger: root.current,
          start: 'top 78%',
          once: true,
        },
      })
    })
    return () => mm.revert()
  }, [])

  function moveSlide(i, delta) {
    const j = i + delta
    if (j < 0 || j >= slides.length) return
    const next = [...slides]
    ;[next[i], next[j]] = [next[j], next[i]]
    setSlides(next)
  }

  return (
    <section id="studio" ref={root}>
      <div className="bentoHead">
        <h2>
          Built like a <em>studio.</em>
        </h2>
        <p>
          Everything runs locally in your browser or Android app — real video
          encoding, audio mixing, animated stickers, and layer control.
        </p>
      </div>

      <div className="bentoGrid">
        {/* Video + Audio + Timeline (2 cols) */}
        <div className="bentoCard wideCard">
          <div className="cardCopy">
            <span className="eyebrow">Video &amp; Audio</span>
            <h3>Clips, music &amp; MP4 export.</h3>
            <p>
              Trim 60s clips, loop background music across up to 20 slides,
              reorder your timeline, and export 24 fps H.264 MP4 + AAC with
              WebCodecs — right on your device.
            </p>
          </div>
          <div className={'miniTimeline' + (playing ? ' playing' : '')}>
            <div className="miniSlides">
              {slides.map((s, i) => (
                <div key={s.id} className="miniSlide">
                  <img src={s.photo} alt="" loading="lazy" />
                  <span className="miniBadge">{s.clip}</span>
                  <div className="miniMove">
                    <button
                      type="button"
                      aria-label={`Move ${s.label} left`}
                      disabled={i === 0}
                      onClick={() => moveSlide(i, -1)}
                    >
                      ←
                    </button>
                    <span>{s.label}</span>
                    <button
                      type="button"
                      aria-label={`Move ${s.label} right`}
                      disabled={i === slides.length - 1}
                      onClick={() => moveSlide(i, 1)}
                    >
                      →
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="audioBar">
              <button
                type="button"
                className="audioToggle"
                aria-label={playing ? 'Pause timeline preview' : 'Play timeline preview'}
                onClick={() => setPlaying(!playing)}
              >
                {playing ? '❚❚' : '▶'}
              </button>
              <div className="waveTrack" aria-hidden="true">
                {Array.from({ length: 28 }, (_, i) => (
                  <i
                    key={i}
                    style={{
                      height: 28 + Math.round(Math.abs(Math.sin(i * 0.72)) * 62) + '%',
                      animationDelay: i * 0.06 + 's',
                    }}
                  />
                ))}
              </div>
              <small>1080p · AAC</small>
            </div>
          </div>
        </div>

        {/* 11 Cutout Shapes (1 col) */}
        <div className="bentoCard">
          <div className="cardCopy">
            <span className="eyebrow">11 frame masks</span>
            <h3>Photo shapes.</h3>
            <p>Mask any photo or video clip cleanly — zero manual cropping.</p>
          </div>
          <div className="shapeDemo">
            <svg viewBox="0 0 100 100" className="maskFrame" aria-label={shape + ' masked preview'}>
              <defs>
                <clipPath id="folia-mask-clip">
                  <path d={shapePaths[shape]} />
                </clipPath>
              </defs>
              <image
                href="./photos/20.jpg"
                width="100"
                height="100"
                preserveAspectRatio="xMidYMid slice"
                clipPath="url(#folia-mask-clip)"
              />
            </svg>
            <div className="miniChips" role="group" aria-label="Mask shape">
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
          </div>
        </div>

        {/* Torn Paper Edges (1 col) */}
        <div className="bentoCard">
          <div className="cardCopy">
            <span className="eyebrow">5 edge modes</span>
            <h3>Torn paper.</h3>
            <p>Rip any edge — or all four — with live tear-depth control.</p>
          </div>
          <div className="tearDemo">
            <div className="tearPreview">
              <img
                src="./photos/17.jpg"
                alt="Torn paper preview"
                loading="lazy"
                style={{
                  clipPath: edge === 'Off' ? 'none' : buildTearPoints(edge, depth),
                }}
              />
            </div>
            <div className="miniChips" role="group" aria-label="Tear edge">
              {['Off', 'Top', 'Bottom', 'All'].map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={edge === m}
                  onClick={() => setEdge(m)}
                >
                  {m}
                </button>
              ))}
            </div>
            <label className="depthControl">
              <span>Tear depth</span>
              <input
                type="range"
                min="15"
                max="100"
                value={depth}
                disabled={edge === 'Off'}
                onChange={(e) => setDepth(+e.target.value)}
              />
            </label>
          </div>
        </div>

        {/* 53 Stickers & 6 Animated Loops (1 col) */}
        <div className="bentoCard">
          <div className="cardCopy">
            <span className="eyebrow">53 stickers · 7 packs</span>
            <h3>Animated loops.</h3>
            <p>Six built-in loops export as transparent GIFs or 5s MP4 slides.</p>
          </div>
          <div className="loopGrid">
            {loops.map((l) => (
              <div key={l.name} className="loopCell">
                <svg viewBox="0 0 100 100" className={'loopIcon ' + l.anim} aria-hidden="true">
                  <path d={l.d} fill={l.color} />
                </svg>
                <span>{l.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 14 Local Fonts & Layouts (1 col) */}
        <div className="bentoCard">
          <div className="cardCopy">
            <span className="eyebrow">14 bundled fonts</span>
            <h3>Paired &amp; offline.</h3>
            <p>
              Five font groups, text bubbles, multiline alignment, and one-tap
              font pairings.
            </p>
          </div>
          <div className="fontSpecimens">
            <div className="specDisplay">DM Serif <em>Display</em></div>
            <div className="specMarker">Permanent Marker</div>
            <div className="specScript">Pacifico</div>
            <div className="specMono">SPACE MONO · 01/20</div>
          </div>
        </div>

        {/* Private, Local & Android (2 cols) */}
        <div className="bentoCard wideCard trustCard">
          <div className="cardCopy">
            <span className="eyebrow">Private by default</span>
            <h3>Zero uploads. Zero accounts.</h3>
            <p>
              All rendering, audio mixing, and IndexedDB drafts happen strictly
              on your device. Save or reopen project ZIPs anytime — or install
              the offline Android APK with zero internet permission.
            </p>
            <div className="trustPills">
              <span>Full bleed · Diptych · Mosaic · Panorama</span>
              <span>ZIP export</span>
              <span>Android 10+ APK</span>
              <span>Undo / Redo stack</span>
            </div>
          </div>
          <div className="trustAction">
            <div className="statRow">
              <div>
                <strong>50</strong>
                <small>Templates</small>
              </div>
              <div>
                <strong>53</strong>
                <small>Stickers</small>
              </div>
              <div>
                <strong>20</strong>
                <small>Max slides</small>
              </div>
            </div>
            <Studio>Launch Folia Studio</Studio>
          </div>
        </div>
      </div>
    </section>
  )
}
