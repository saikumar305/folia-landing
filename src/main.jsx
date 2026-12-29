import { createRoot } from 'react-dom/client'
import { useLayoutEffect, useState, useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import '@fontsource-variable/dm-sans/index.css'
import '@fontsource/dm-serif-display/latin-400-italic.css'

import Gallery from './Gallery'
import Lettering from './Lettering'
import designs from './designs.json'
import './style.css'

gsap.registerPlugin(ScrollTrigger)
const studio = 'https://saikumar305.github.io/folia/'
const cards = [
  [46, 0],
  [20, 0],
  [38, 0],
  [49, 0],
  [36, 1],
  [43, 0],
]
function Brand() {
  return (
    <a className="brand" href="#top">
      <img src="./folia.svg" alt="" width="43" />
      Folia
    </a>
  )
}
function Studio({ children }) {
  return (
    <a className="pill" href={studio}>
      {children}{' '}
      <svg
        width="19"
        height="19"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M4 16 16 4M4 4h12v12" />
      </svg>
    </a>
  )
}
function Hero({ choose }) {
  const root = useRef()
  const [Scene, setScene] = useState(null)
  useEffect(() => {
    const mq = matchMedia(
      '(min-width: 960px) and (prefers-reduced-motion: no-preference)',
    )
    function sync() {
      if (mq.matches)
        import('./Scene')
          .then((m) => {
            if (mq.matches) setScene(() => m.default)
          })
          .catch(() => {})
      else setScene(null)
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const scope = gsap.utils.selector(root)
      gsap.from(scope('.intro > *'), {
        opacity: 0,
        y: 24,
        stagger: 0.08,
        duration: 0.72,
        ease: 'power3.out',
      })
      gsap.from(scope('.cover img'), {
        opacity: 0,
        scale: 0.78,
        duration: 0.85,
        stagger: 0.06,
        ease: 'power3.out',
      })
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5,
        },
        defaults: { ease: 'none' },
      })
      tl.to(
        scope('.cover'),
        {
          yPercent: (i) => [-56, 24, -82, -28, 44, -56][i],
          rotation: (i) => (i < 3 ? -22 : 22),
        },
        0,
      ).to(scope('.intro'), { yPercent: 36, opacity: 0, scale: 0.9 }, 0)
    })
    return () => mm.revert()
  }, [])
  return (
    <section className="hero" ref={root}>
      <header>
        <Brand />
        <nav>
          <a href="#templates">Templates</a>
          <a href="#text">Text effects</a>
        </nav>
        <Studio>Open Studio</Studio>
      </header>
      {Scene && <Scene />}
      {cards.map(([id, slide], i) => {
        const name = designs.find((d) => d.id === String(id)).name
        return (
          <a
            key={id}
            href="#templates"
            className={'cover c' + i}
            onClick={() => choose(String(id))}
            aria-label={'Explore ' + name}
          >
            <img
              alt=""
              src={'./designs/' + id + '.webp'}
              style={{ marginLeft: -slide * 100 + '%' }}
            />
          </a>
        )
      })}
      <div className="intro">
        <h1>
          Make every
          <br />
          swipe <em>count.</em>
        </h1>
        <p>
          Turn photos and videos into seamless carousels with 50 templates and
          expressive lettering.
        </p>
        <Studio>Create a carousel</Studio>
      </div>
      <a className="scroll" href="#templates">
        Explore templates <span>↓</span>
      </a>
    </section>
  )
}

function App() {
  const selected = useRef(false)
  const [id, choose] = useState('46')
  return (
    <>
      <main>
        <Hero
          choose={(value) => {
            selected.current = true
            choose(value)
          }}
        />
        <Gallery selected={selected} id={id} choose={choose} />
        <Lettering />
        <section className="end">
          <h2>
            Ready for your
            <br />
            <em>next post?</em>
          </h2>
          <Studio>Open Folia Studio</Studio>
        </section>
      </main>
      <footer>
        <Brand />
        <a href={studio + 'privacy.html'}>Privacy</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
