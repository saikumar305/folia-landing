import { useState, useLayoutEffect, useRef } from 'react'
import '@fontsource/archivo-black/latin.css'
import '@fontsource/bebas-neue/latin.css'
import '@fontsource/pacifico/latin.css'
import { gsap } from 'gsap'
import { paintLine } from './folia/paint'

const styles = [
  ['Wavy', 'Archivo Black', '#fffdb3', 18],
  ['Hollow', 'Bebas Neue', '#fff', 23],
  ['Retro', 'Pacifico', '#ffefbd', 2, '#c72c30'],
  ['Neon glow', 'Pacifico', '#fff', 7, '#ff2fc1'],
  ['Split', 'Archivo Black', '#fff', 26, '#40f3ff'],
  ['Outline', 'Archivo Black', '#ffcb46', 12, '#421534'],
  ['Shadow', 'Bebas Neue', '#fff', 17, '#003d2c'],
]
function Poster({ style, words, active }) {
  const canvas = useRef()
  const [name, font, color, photo, accent] = style
  useLayoutEffect(() => {
    const el = canvas.current,
      ctx = el.getContext('2d')
    const caption = {
      font,
      color,
      accent,
      wave: name === 'Wavy' ? 62 : 0,
      effect: name === 'Wavy' ? 'Plain' : name === 'Neon glow' ? 'Glow' : name,
    }
    function draw() {
      ctx.clearRect(0, 0, el.width, el.height)
      ctx.save()
      ctx.translate(800, 285)
      ctx.textBaseline = 'middle'
      paintLine(
        ctx,
        caption,
        words.trim() || 'Good vibes',
        0,
        1400,
        font === 'Bebas Neue' ? 330 : 260,
      )
      ctx.restore()
    }
    let live = true
    draw()
    document.fonts.load('100px "' + font + '"').then(() => {
      if (live) draw()
    })
    return () => {
      live = false
    }
  }, [words, style])
  return (
    <div
      className={'effect' + (active ? ' current' : '')}
      aria-hidden={!active}
      style={{
        backgroundImage:
          'linear-gradient(#10101118,#10101164),url(./photos/' +
          photo +
          '.jpg)',
      }}
    >
      <canvas
        ref={canvas}
        width="1600"
        height="570"
        aria-label={name + ' lettering preview'}
      />
    </div>
  )
}
export default function Lettering() {
  const [words, setWords] = useState('Good vibes'),
    [index, set] = useState(0)
  const root = useRef(),
    stage = useRef(),
    manual = useRef(null)
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(stage.current.querySelectorAll('.editor,.sample'), {
        y: 68,
        scale: 0.94,
        stagger: 0.08,
        ease: 'power1.out',
        scrollTrigger: {
          trigger: root.current,
          start: 'top 86%',
          end: 'top 10%',
          scrub: true,
        },
      })
    })
    return () => mm.revert()
  }, [])
  useLayoutEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: no-preference)')
    function sync() {
      const area = root.current,
        range = area.offsetHeight - stage.current.offsetHeight
      if (!mq.matches || range <= 1) return
      const progress = Math.min(
        1,
        Math.max(0, -area.getBoundingClientRect().top / range),
      )
      const i = Math.min(
        styles.length - 1,
        Math.floor(progress * styles.length),
      )
      if (manual.current !== null && Math.abs(scrollY - manual.current) < 50)
        return
      manual.current = null
      set(i)
    }
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    return () => {
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [])
  function choose(i) {
    const area = root.current,
      range = area.offsetHeight - stage.current.offsetHeight
    set(i)
    if (range > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const top =
        scrollY +
        area.getBoundingClientRect().top +
        (range * (i + 0.5)) / styles.length
      window.scrollTo({ top, behavior: 'instant' })
      manual.current = scrollY
    }
  }
  return (
    <section id="text" ref={root}>
      <div className="stage" ref={stage}>
        <div className="editor">
          <h2>
            Type with
            <br /> <em>personality.</em>
          </h2>
          <label>
            Edit your caption
            <input
              value={words}
              placeholder="Good vibes"
              maxLength={30}
              onChange={(e) => setWords(e.target.value)}
            />
          </label>
          <div className="tabs">
            {styles.map(([name], i) => (
              <button
                key={name}
                aria-pressed={i === index}
                onClick={() => choose(i)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
        <div className="sample">
          {styles.map((style) => (
            <Poster
              key={style[0]}
              style={style}
              active={style === styles[index]}
              words={words}
            />
          ))}
          <div className="meter">
            {styles.map(([name], i) => (
              <span key={name} className={i <= index ? 'lit' : ''} />
            ))}
          </div>
          <div className="effectName">
            0{index + 1} / 0{styles.length}　 {styles[index][0]}
          </div>
        </div>
      </div>
    </section>
  )
}
