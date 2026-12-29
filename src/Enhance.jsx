import { useEffect, useState } from 'react'
import { Studio } from './ui'
import './enhance.css'

const links = [
  ['templates', 'Templates', 'Templates'],
  ['shape', 'Formats', 'Formats'],
  ['tools', 'Stickers', 'Stickers'],
  ['text', 'Text effects', 'Text'],
]

export function Dock() {
  const [on, show] = useState(false)
  const [current, set] = useState('')
  useEffect(() => {
    let frame = 0
    function update() {
      frame = 0
      const max = document.documentElement.scrollHeight - innerHeight
      document.documentElement.style.setProperty('--read', max > 0 ? scrollY / max : 0)
      show(document.querySelector('.hero').getBoundingClientRect().bottom < 0)
      let id = ''
      for (const [key] of links)
        if (document.getElementById(key)?.getBoundingClientRect().top < innerHeight / 2) id = key
      set(id)
    }
    const queue = () => (frame ||= requestAnimationFrame(update))
    addEventListener('scroll', queue, { passive: true })
    addEventListener('resize', queue)
    update()
    return () => {
      removeEventListener('scroll', queue)
      removeEventListener('resize', queue)
      cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <div className={'dock' + (on ? ' on' : '')} inert={!on}>
      <nav aria-label="Sections">
        {links.map(([id, full, short]) => (
          <a key={id} href={'#' + id} aria-current={current === id ? 'location' : undefined}>
            {short === full ? (
              full
            ) : (
              <>
                {short}
                <span className="dockFull">{full.slice(short.length)}</span>
              </>
            )}
          </a>
        ))}
      </nav>
      <Studio>
        <span className="dockFull">Open </span>Studio
      </Studio>
    </div>
  )
}

const shapes = [
  ['Portrait', '4:5', 4 / 5],
  ['Square', '1:1', 1],
  ['Tall portrait', '3:4', 3 / 4],
  ['Story', '9:16', 9 / 16],
]

export function Shapes() {
  const [i, set] = useState(0)
  const [name, ratio, value] = shapes[i]
  const inset = (1 - value) / 2
  return (
    <section id="shape">
      <div>
        <h2>
          Pick your <em>shape.</em>
        </h2>
        <p>Studio works in four formats. Choose one to see how the frame changes.</p>
        <div className="shapeChoices" role="group" aria-label="Format">
          {shapes.map(([n, r, v], k) => (
            <button key={r} aria-pressed={i === k} onClick={() => set(k)}>
              <i style={{ aspectRatio: v }} />
              <span>{n}</span>
              <small>{r}</small>
            </button>
          ))}
        </div>
      </div>
      <div className="shapeStage">
        <figure style={{ '--ix': inset * 100 + '%', '--ix-frac': inset }}>
          <img src="./photos/26.jpg" alt={name + ' ' + ratio + ' crop of a portrait'} loading="lazy" />
          <figcaption aria-live="polite">{ratio}</figcaption>
        </figure>
      </div>
    </section>
  )
}
