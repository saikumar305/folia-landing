import { privacyUrl } from './editor-url'
import { createRoot } from 'react-dom/client'
import {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  lazy,
  Suspense,
} from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import '@fontsource-variable/dm-sans/index.css'
import '@fontsource/dm-serif-display/latin-400-italic.css'
import '@fontsource/caveat/latin-700.css'
import '@fontsource/permanent-marker/latin.css'
import Gallery from './Gallery'
import Lettering from './Lettering'
import { Icon, Modal, Studio, source, slideCount } from './ui'
import { reelMotion } from './reelMotion'
import './style.css'
import { Dock, Shapes } from './Enhance'
import Capabilities from './Capabilities'

gsap.registerPlugin(ScrollTrigger)
const Scene = lazy(() => import('./Scene'))
const posters = [
  ['coast', 'Amalfi', 'ITALIA   /   ESTATE', 'a summer diary'],
  [23, 'VOLUME', 'THE STYLE ISSUE', 'N° 08   —   PARIS'],
  ['lemon', 'dolce vita', 'POSTCARDS FROM ITALY', 'LIMONI DI SORRENTO'],
  [7, 'ENCORE', 'LIVE ON FILM', 'FRIDAY NIGHT'],
  [20, 'Escape', 'ALPINE CLUB', '46° N  •  12° E'],
  [12, 'Sugar rush', 'THE SWEET EDIT', 'baked with love'],
  [1, 'WEST', 'ON THE ROAD', 'MILE 004'],
  [26, 'Muse', 'FASHION JOURNAL', 'THE PORTRAIT ISSUE'],
  ['boat', 'adrift', 'THE BLUE SERIES', 'somewhere at sea'],
  [3, 'WILD', 'FIELD NOTES', 'VOL. 02   /   DOLOMITES'],
  ['beach', 'Summer', 'THE BEACH CLUB', 'days in the sun'],
]
function Logo() {
  return (
    <a className="brand" href="#top">
      <img width="43" src="./folia.svg" alt="" />
      Folia
    </a>
  )
}
function Print({ i }) {
  const [photo, title, top, bottom] = posters[i]
  return (
    <div
      className={'print p' + i}
      style={{
        backgroundImage:
          typeof photo === 'number'
            ? 'url(./photos/' + photo + '.jpg)'
            : 'url(./photos/coast.webp)',
      }}
    >
      <small>{top}</small>
      <b>{title}</b>
      <span>{bottom}</span>
    </div>
  )
}
function Hero({ template, onCover }) {
  const [preview, setPreview] = useState(null)
  const [menu, setMenu] = useState(false)
  const [demo, setDemo] = useState(false)
  const root = useRef(),
    row = useRef(),
    move = useRef(),
    drag = useRef(null)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const playback = useRef({ hover: false, keyboard: false, paused: false })
  useLayoutEffect(() => {
    playback.current.paused = paused || menu || demo || preview !== null
  }, [paused, menu, demo, preview])
  const playbackEvents = {
    onPointerEnter(e) {
      if (e.pointerType === 'mouse') playback.current.hover = true
    },
    onPointerLeave(e) {
      if (e.pointerType === 'mouse') playback.current.hover = false
    },
    onFocus(e) {
      playback.current.keyboard = e.target.matches(':focus-visible')
    },
    onBlur() {
      playback.current.keyboard = false
    },
  }
  useEffect(() => {
    if (!menu) return
    const esc = (e) => e.key === 'Escape' && setMenu(false)
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [menu])
  useLayoutEffect(() => {
    const items = Array.from(row.current.children),
      n = items.length,
      wrap = gsap.utils.wrap(-n / 2, n / 2)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let target = 0,
      settling = null,
      resumeAt = 0,
      lastCenter = 0
    const { model, draw, dispose } = reelMotion(
      root.current,
      row.current,
      (nearest) => {
        if (nearest !== lastCenter) {
          lastCenter = nearest
          setActive(((nearest % n) + n) % n)
        }
      },
    )
    function go(value, instant = false) {
      target = value
      settling?.kill()
      if (instant || reduced.matches) {
        model.position = value
        draw()
        return
      }
      resumeAt = performance.now() + 1600
      settling = gsap.to(model, {
        position: value,
        duration: 0.72,
        ease: 'power3.out',
        overwrite: 'auto',
        onUpdate: draw,
      })
    }
    move.current = {
      step: (delta) => go(Math.round(target) + delta),
      center: (i) => go(Math.round(target + wrap(i - target))),
      start: () => {
        settling?.kill()
        target = model.position
        return model.position
      },
      go,
    }
    draw()
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Drive the same fractional position as dragging. Limit the elapsed
      // time so a sleeping browser tab cannot skip forward on its first frame.
      let speed = 0
      function tick(_, deltaMs) {
        const { hover, paused, keyboard } = playback.current
        if (
          hover ||
          paused ||
          keyboard ||
          drag.current ||
          document.hidden ||
          model.progress > 0 ||
          settling?.isActive() ||
          performance.now() < resumeAt
        ) {
          speed = 0
          return
        }
        const dt = Math.min(deltaMs, 50) / 1000
        speed = Math.min(1, speed + dt * 2)
        model.position += (speed * dt) / 9
        target = model.position
        draw()
      }
      gsap.ticker.add(tick)
      const ctx = gsap.context(() => {
        gsap.from('.headline > *', {
          y: 24,
          opacity: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power3.out',
        })
        gsap.from('.print', {
          yPercent: 45,
          opacity: 0,
          rotation: 7,
          duration: 0.92,
          ease: 'power3.out',
          stagger: { each: 0.06, from: 'center' },
        })
      }, root.current)
      return () => {
        ctx.revert()
        gsap.ticker.remove(tick)
      }
    })
    return () => {
      dispose()
      mm.revert()
      gsap.killTweensOf(model)
    }
  }, [])
  useEffect(() => {
    onCover(active)
  }, [active, onCover])
  function start(e) {
    if (e.button !== 0 || !e.isPrimary) return
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      start: move.current.start(),
      i: e.target.closest('button')?.dataset.index,
      width: row.current.children[0].offsetWidth,
    }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function finish(e) {
    const d = drag.current
    if (!d) return
    drag.current = null
    const k = (d.x - e.clientX) / d.width
    if (Math.abs(k) > 0.045)
      move.current.go(Math.round(d.start + k + Math.sign(k) * 0.28))
    else if (d.i != null) {
      if (+d.i === active) setPreview(active)
      else move.current.center(+d.i)
    } else move.current.go(Math.round(d.start))
  }
  return (
    <section className="hero" ref={root}>
      <header>
        <Logo />
        <nav className={menu ? 'open' : ''} onClick={() => setMenu(false)}>
          <a href="#templates">Templates</a>
          <a href="#studio">Studio</a>
          <a href="#shape">Formats</a>
          <a href="#tools">Stickers</a>
          <a href="#text">Text effects</a>
        </nav>
        <Studio>Open Studio</Studio>
        <button
          className="mobile"
          aria-label="Navigation"
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          <Icon name={menu ? 'close' : 'menu'} />
        </button>
      </header>
      <div className="headline">
        <h1>
          Made to be{' '}
          <em>
            swiped.
            <svg viewBox="0 0 300 26" aria-hidden="true">
              <path
                d="M4 20Q109 -2 294 11Q201 7 101 23"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </em>
        </h1>
        <p>
          Turn photos and clips into seamless carousels with video, music &amp;
          <br className="wide" /> expressive type — 100% local in your browser
          and Android.
        </p>
        <div className="actions">
          <Studio>Start creating</Studio>
          <button onClick={() => setDemo(true)}>
            <Icon name="play" />
            Play demo
          </button>
        </div>
      </div>
      <div
        className="reel"
        data-slides={slideCount(template)}
        {...playbackEvents}
        ref={row}
        role="group"
        tabIndex={0}
        aria-label="Drag to explore cover designs"
        onKeyDown={(e) => {
          if (e.key === 'Enter') setPreview(active)
          if (e.key === 'ArrowRight') move.current.step(1)
          if (e.key === 'ArrowLeft') move.current.step(-1)
        }}
        onPointerDown={start}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d) return
          // A vertical touch should hand the unchanged position to scrolling.
          const dx = d.x - e.clientX
          if (!d.horizontal && Math.abs(dx) <= Math.abs(d.y - e.clientY)) return
          d.horizontal = true
          move.current.go(d.start + dx / d.width, true)
        }}
        onPointerUp={finish}
        onPointerCancel={() => {
          drag.current = null
        }}
      >
        {posters.map(([photo, title], i) => (
          <button
            key={photo}
            data-index={i}
            tabIndex={-1}
            aria-label={title}
            onClick={(e) => {
              if (e.detail === 0) move.current.center(i)
            }}
          >
            <Print i={i} />
            <span
              aria-hidden="true"
              className="slice"
              style={{ backgroundImage: 'url(' + source(template) + ')' }}
            />
          </button>
        ))}
      </div>
      <div className="reelNav" {...playbackEvents}>
        <button
          aria-label="Previous cover"
          onClick={() => move.current.step(-1)}
        >
          <Icon name="left" />
        </button>
        <div className="ticks">
          {posters.map((p, i) => (
            <button
              key={p[1]}
              aria-label={'Show ' + p[1]}
              aria-pressed={active === i}
              onClick={() => move.current.center(i)}
            />
          ))}
        </div>
        <button aria-label="Next cover" onClick={() => move.current.step(1)}>
          <Icon name="right" />
        </button>
        <button
          className="autoplay"
          aria-label={paused ? 'Play carousel' : 'Pause carousel'}
          onClick={() => {
            playback.current.keyboard = false
            setPaused(!paused)
          }}
        >
          <Icon name={paused ? 'play' : 'pause'} />
        </button>
      </div>
      {preview !== null && (
        <Modal title="Cover inspiration" close={() => setPreview(null)}>
          <div className="slide expanded">
            <Print i={preview} />
          </div>
          <div className="pager">
            <button
              aria-label="Previous poster"
              onClick={() =>
                setPreview((preview + posters.length - 1) % posters.length)
              }
            >
              <Icon name="left" />
            </button>
            {preview + 1} / {posters.length}
            <button
              aria-label="Next poster"
              onClick={() => setPreview((preview + 1) % posters.length)}
            >
              <Icon name="right" />
            </button>
          </div>
        </Modal>
      )}
      {demo && <Demo close={() => setDemo(false)} />}
    </section>
  )
}
function Demo({ close }) {
  const [playing, play] = useState(true),
    [slide, set] = useState(0)
  const stages = [
    'Start with your photos',
    'Add a Folia template',
    'Swipe through your carousel',
  ]
  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => {
      if (slide === 4) play(false)
      else set(slide + 1)
    }, 2400)
    return () => clearTimeout(t)
  }, [slide, playing])
  return (
    <Modal close={close} title="Folia in motion">
      <div className="demo">
        <div className={'frames frame' + slide}>
          <div className="raw">
            {['town', 'sea', 'sun'].map((x) => (
              <div key={x} className={x} />
            ))}
          </div>
          <img src={source('46')} alt="Slow Sundays travel carousel" />
        </div>
        <h3>{stages[Math.min(2, slide)]}</h3>
        <div className="playbar">
          <button
            aria-label={playing ? 'Pause' : 'Play'}
            onClick={() => {
              if (slide === 4 && !playing) set(0)
              play(!playing)
            }}
          >
            <Icon name={playing ? 'pause' : 'play'} />
          </button>
          <input
            aria-label="Demo step"
            type="range"
            min="0"
            max="4"
            value={slide}
            onChange={(e) => {
              set(+e.target.value)
              play(false)
            }}
          />
        </div>
      </div>
    </Modal>
  )
}

function Tools() {
  const [stickers, setStickers] = useState(true),
    [ready, setReady] = useState(false)
  const root = useRef()
  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true)
          io.disconnect()
        }
      },
      { rootMargin: '500px' },
    )
    io.observe(root.current)
    return () => io.disconnect()
  }, [])
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(root.current.querySelectorAll('.stickerCopy, .sticker'), {
        y: 68,
        scale: 0.94,
        stagger: 0.08,
        ease: 'power1.out',
        scrollTrigger: {
          trigger: root.current,
          start: 'top 86%',
          end: 'top 25%',
          scrub: true,
        },
      })
    })
    return () => mm.revert()
  }, [])
  return (
    <section id="tools" ref={root}>
      <div className="tools">
        <div className="stickerCopy">
          <h2>
            Make it <br />
            <em>yours.</em>
          </h2>
          <p>
            Tap the photo to place the glossy 3D star, ring and heart. Move your
            cursor to catch the light, then hide them to compare.
          </p>
        </div>
        <article className="sticker" style={{ cursor: stickers ? 'crosshair' : 'default' }}>
          {ready && (
            <Suspense fallback={null}>
              <Scene visible={stickers} />
            </Suspense>
          )}
          <button
            aria-pressed={stickers}
            onClick={() => setStickers(!stickers)}
          >
            {stickers ? 'Hide' : 'Show'} stickers
          </button>
        </article>
      </div>
    </section>
  )
}
function Finale() {
  const end = useRef()
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const rows = end.current.querySelectorAll('.finalRow')
      rows.forEach((el, i) =>
        gsap.fromTo(
          el,
          { xPercent: i ? -6 : -24 },
          {
            xPercent: i ? -24 : -6,
            ease: 'none',
            scrollTrigger: {
              trigger: end.current,
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: true,
            },
          },
        ),
      )
    })
    return () => mm.revert()
  }, [])
  return (
    <section className="end" ref={end}>
      {[
        [43, 20, 38, 46, 21, 3, 10],
        [45, 29, 32, 47, 19, 49, 2],
      ].map((ids, i) => (
        <div key={i} className="finalRow" aria-hidden="true">
          {ids.map((id) => (
            <div key={id}>
              <img loading="lazy" src={source(id)} alt="" />
            </div>
          ))}
        </div>
      ))}
      <div>
        <h2>
          Your turn to <em>create.</em>
        </h2>
        <Studio>Open Folia Studio</Studio>
      </div>
    </section>
  )
}
const coverTemplates = [
  '46',
  '36',
  '32',
  '47',
  '43',
  '49',
  '38',
  '20',
  '10',
  '24',
  '18',
]
function App() {
  const [cover, setCover] = useState(0)
  const [template, setTemplate] = useState('46')
  const main = useRef()
  useEffect(() => {
    let frame = 0
    const refresh = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => ScrollTrigger.refresh())
    }
    const ro = new ResizeObserver(refresh)
    ro.observe(main.current)
    document.fonts.ready.then(refresh)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <>
      <a className="skip" href="#templates">Skip to templates</a>
      <main ref={main}>
        <Hero onCover={setCover} template={template} />
        <Gallery coverId={coverTemplates[cover]} onVisible={setTemplate} />
        <Capabilities />
        <Shapes />
        <Tools />
        <Lettering />
        <Finale />
      </main>
      <footer>
        <Logo />
        <span style={{ color: '#999', fontSize: 13 }}>Web &amp; Android · 100% local</span>
        <a href={privacyUrl}>Privacy</a>
        <a href="#top">Back to top ↑</a>
      </footer>
      <Dock />
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
