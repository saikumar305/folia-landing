import { useLayoutEffect, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Studio, source } from './ui'
import './enhance.css'

gsap.registerPlugin(ScrollTrigger)

const links = [
  ['templates', 'Templates', 'Templates'],
  ['studio', 'Studio', 'Studio'],
  ['shape', 'Formats', 'Formats'],
  ['tools', 'Stickers', 'Stickers'],
  ['text', 'Text effects', 'Text'],
]

export function Dock() {
  const [on, show] = useState(false)
  const [current, set] = useState('')
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate(self) {
          document.documentElement.style.setProperty('--read', self.progress.toFixed(4))
          const hero = document.querySelector('.hero')
          if (hero) show(hero.getBoundingClientRect().bottom < 0)
          let id = ''
          for (const [key] of links) {
            const el = document.getElementById(key)
            if (el && el.getBoundingClientRect().top < innerHeight / 2) id = key
          }
          set(id)
        },
      })
    })
    return () => ctx.revert()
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
  ['Portrait', '4:5', 4 / 5, '1080 × 1350'],
  ['Square', '1:1', 1, '1080 × 1080'],
  ['Tall portrait', '3:4', 3 / 4, '1080 × 1440'],
  ['Story', '9:16', 9 / 16, '1080 × 1920'],
]

export function Shapes() {
  const [i, set] = useState(0)
  const [name, ratio, value, pixels] = shapes[i]
  return (
    <section id="shape">
      <div>
        <h2>
          Pick your <em>shape.</em>
        </h2>
        <p>
          Every Folia carousel exports cleanly across four formats — see how a
          3-slide seamless strip adapts without breaking your composition.
        </p>
        <div className="shapeChoices" role="group" aria-label="Format">
          {shapes.map(([n, r, v, px], k) => (
            <button key={r} aria-pressed={i === k} onClick={() => set(k)}>
              <i style={{ aspectRatio: v }} />
              <span>{n}</span>
              <small>{r} · {px}</small>
            </button>
          ))}
        </div>
      </div>
      <div className="shapeStage">
        <div className="stripWrap">
          <div className="stripSlides" aria-label={`${name} ${ratio} 3-slide carousel preview`}>
            {[0, 1, 2].map((slide) => (
              <figure key={slide} style={{ aspectRatio: value }}>
                <img
                  src={source('38')}
                  alt=""
                  loading="lazy"
                  style={{
                    width: '300%',
                    transform: `translateX(${-slide * 33.333}%)`,
                  }}
                />
                {slide === 0 && <span className="slideTag">1</span>}
                {slide === 1 && <span className="slideTag">2</span>}
                {slide === 2 && <span className="slideTag">3</span>}
              </figure>
            ))}
          </div>
          <div className="stripMeta" aria-live="polite">
            <div className="stripDots" aria-hidden="true">
              <i className="active" />
              <i />
              <i />
            </div>
            <span>{ratio} · {pixels} px</span>
          </div>
        </div>
      </div>
    </section>
  )
}
