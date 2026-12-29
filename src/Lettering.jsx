import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

export default function Lettering() {
  const [words, setWords] = useState('Wild & free')
  const [effect, setEffect] = useState('Wavy')
  const lettering = useRef(null)
  useLayoutEffect(() => {
    const el = lettering.current
    const resize = () => {
      el.style.fontSize = '74px'
      const length = el.getComputedTextLength()
      el.style.fontSize = 74 * Math.min(1, 505 / Math.max(1, length)) + 'px'
    }
    resize()
    document.fonts.addEventListener('loadingdone', resize)
    return () => document.fonts.removeEventListener('loadingdone', resize)
  }, [words, effect])

  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tween = gsap.fromTo(lettering.current, { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.36 })
    return () => tween.kill()
  }, [effect])

  return <section className="lab" id="text">
    <div>
      <h2>Give your words<br />a little <em>wiggle.</em></h2>
      <p className="copy">Bend a title into a wave, trace the letters or light them up. Try a caption here.</p>
      <label htmlFor="words">Your caption</label>
      <input id="words" value={words} maxLength={24} placeholder="Type something"
        autoComplete="off" onChange={e => setWords(e.target.value)} />
      <div className="tabs" aria-label="Text effect" role="group">
        {['Wavy','Hollow','Neon'].map(name =>
          <button key={name} aria-pressed={effect === name} onClick={() => setEffect(name)}>{name}</button>)}
      </div>
    </div>
    <div className={'sample ' + effect.toLowerCase()}>
      <svg viewBox="0 0 600 300" aria-hidden="true">
        <path id="curve" fill="none" d={effect === 'Wavy' ? 'M30 180Q165 66 300 180T570 180' : 'M30 174H570'} />
        <text ref={lettering} textAnchor="middle"><textPath href="#curve" startOffset="50%">{words.trim() || 'Your words'}</textPath></text>
      </svg>
    </div>
  </section>
}
