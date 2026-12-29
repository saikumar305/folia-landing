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
import { Icon, Modal, Studio, source } from './ui'
import './style.css'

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
function Hero() {
  const [preview, setPreview] = useState(null)
  const [menu, setMenu] = useState(false)
  const [demo, setDemo] = useState(false)
  const root = useRef(),
    row = useRef(),
    move = useRef(),
    drag = useRef(null)
  const [active, setActive] = useState(0)
  useLayoutEffect(() => {
    const items = Array.from(row.current.children),
      n = items.length,
      wrap = gsap.utils.wrap(-n / 2, n / 2)
    const model = { position: 0, spread: 0 }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let target = 0
    function draw() {
      const pos = model.position,
        nearest = Math.round(pos)
      items.forEach((el, i) => {
        const k = wrap(i - pos),
          s = model.spread
        el.style.transform =
          'translate(-50%,-50%) translate3d(' +
          (k * (108 + s * 10) + s * 28) +
          '%,' +
          k * k * (4.3 - s * 3.9) +
          '%,0) rotate(' +
          k * (6 - s * 5) +
          'deg)'
        el.style.visibility = Math.abs(k) > 4.4 ? 'hidden' : 'visible'
      })
      setActive(((nearest % n) + n) % n)
    }
    function go(value, instant = false) {
      target = value
      gsap.to(model, {
        position: value,
        duration: instant || reduced.matches ? 0 : 0.72,
        ease: 'power3.out',
        overwrite: 'auto',
        onUpdate: draw,
      })
    }
    move.current = {
      step: (delta) => go(Math.round(target) + delta),
      center: (i) => go(Math.round(target + wrap(i - target))),
      start: () => {
        gsap.killTweensOf(model, 'position')
        return model.position
      },
      go,
    }
    draw()
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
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
      gsap.to(model, {
        spread: 1,
        onUpdate: draw,
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom 40%',
          scrub: true,
        },
      })
    })
    return () => {
      mm.revert()
      gsap.killTweensOf(model)
    }
  }, [])
  function start(e) {
    if (e.button !== 0 || !e.isPrimary) return
    drag.current = {
      x: e.clientX,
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
          <a href="#tools">Creative tools</a>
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
          Turn photos and clips into seamless carousels with
          <br className="wide" /> editable templates, stickers and expressive
          type.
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
          if (d) move.current.go(d.start + (d.x - e.clientX) / d.width, true)
        }}
        onPointerUp={finish}
        onPointerCancel={() => {
          if (drag.current) move.current.go(Math.round(drag.current.start))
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
          </button>
        ))}
      </div>
      <div className="reelNav">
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
  const [split, setSplit] = useState(52),
    [stickers, setStickers] = useState(true),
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
      gsap.from(root.current.querySelectorAll('article'), {
        y: 90,
        stagger: 0.25,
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
      <h2>
        Make it <em>yours.</em>
      </h2>
      <div className="tools">
        <article className="compare" style={{ '--cut': split + '%' }}>
          <div className="after" />
          <div className="line">
            <Icon name="swap" />
          </div>
          <h3>Paper cutouts</h3>
          <span>Drag to reveal</span>
          <input
            aria-label="Reveal paper cutout"
            type="range"
            min="0"
            max="100"
            value={split}
            onChange={(e) => setSplit(e.target.value)}
          />
        </article>
        <article className="sticker">
          <h3>Sticker play</h3>
          <span>Tap to place a sticker</span>
          {stickers && ready && (
            <Suspense fallback={null}>
              <Scene />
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
function App() {
  return (
    <>
      <main>
        <Hero />
        <Gallery />
        <Tools />
        <Lettering />
        <Finale />
      </main>
      <footer>
        <Logo />
        <a href="https://saikumar305.github.io/folia/privacy.html">Privacy</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
