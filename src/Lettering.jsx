import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import '@fontsource/archivo-black/latin.css'
import '@fontsource/bebas-neue/latin.css'
import '@fontsource/pacifico/latin.css'
import { paintLine } from './folia/paint'

const styles = [
  ['Wavy', 'Archivo Black', '#fff4bd', '#e64730'],
  ['Hollow', 'Bebas Neue', '#ffffcf', '#303ec6'],
  ['Retro', 'Pacifico', '#ffecaa', '#ff88ad', '#991d40'],
  ['Neon glow', 'Pacifico', '#fff', '#241032', '#ff30af'],
  ['Split', 'Archivo Black', '#fff', '#18181c', '#27d6ff'],
  ['Outline', 'Archivo Black', '#ffc543', '#bcb0ff', '#241535'],
  ['Shadow', 'Bebas Neue', '#fff', '#115849', '#09291c'],
]
export default function Lettering() {
  const [words, setWords] = useState('Good vibes')
  const [index, setIndex] = useState(0)
  const canvas = useRef(),
    root = useRef(),
    manual = useRef(false)
  const [label, font, color, bg, accent] = styles[index]
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(
      '(prefers-reduced-motion: no-preference) and (min-height: 620px)',
      () => {
        ScrollTrigger.create({
          trigger: root.current,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: ({ progress }) => {
            if (!manual.current) setIndex(Math.min(4, Math.floor(progress * 5)))
          },
        })
      },
    )
    return () => mm.revert()
  }, [])
  useLayoutEffect(() => {
    const c = canvas.current,
      ctx = c.getContext('2d')
    const caption = {
      font,
      color,
      accent,
      effect:
        label === 'Wavy' ? 'Plain' : label === 'Neon glow' ? 'Glow' : label,
      wave: label === 'Wavy' ? 60 : 0,
    }
    function draw() {
      ctx.clearRect(0, 0, c.width, c.height)
      ctx.save()
      ctx.translate(c.width / 2, c.height / 2)
      ctx.textBaseline = 'middle'
      paintLine(
        ctx,
        caption,
        words.trim() || 'Good vibes',
        0,
        1380,
        font === 'Bebas Neue' ? 320 : 244,
      )
      ctx.restore()
    }
    let active = true
    draw()
    document.fonts.load('100px "' + font + '"').then(() => {
      if (active) draw()
    })
    return () => {
      active = false
    }
  }, [words, index])
  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tween = gsap.fromTo(
      canvas.current,
      { scale: 0.84, rotation: -3, opacity: 0 },
      {
        opacity: 1,
        rotation: 0,
        scale: 1,
        duration: 0.46,
        ease: 'back.out(1.45)',
      },
    )
    return () => tween.revert()
  }, [index])
  return (
    <section className="lab" id="text" ref={root}>
      <div className="stage">
        <h2>
          Say it <em>your way.</em>
        </h2>
        <div className="sample" style={{ backgroundColor: bg }}>
          <canvas
            width="1600"
            height="570"
            ref={canvas}
            aria-label={label + ' lettering preview'}
          />
        </div>
        <div className="tabs">
          {styles.map(([name], i) => (
            <button
              key={name}
              aria-pressed={index === i}
              onClick={() => {
                manual.current = true
                setIndex(i)
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <label>
          Try your own text
          <input
            maxLength={32}
            value={words}
            placeholder="Good vibes"
            onChange={(e) => setWords(e.target.value)}
          />
        </label>
      </div>
    </section>
  )
}
