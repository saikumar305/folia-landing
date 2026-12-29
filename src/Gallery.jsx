import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import designs from './designs.json'

export default function Gallery({ id, choose, selected }) {
  const [zoom, setZoom] = useState(false)
  const root = useRef(),
    stage = useRef(),
    drag = useRef()
  const index = designs.findIndex((d) => d.id === id)
  const { name, category } = designs[index]
  const count = { 12: 4, 18: 4, 19: 5 }[id] || 3
  function pick(value) {
    selected.current = true
    choose(value)
  }
  const step = (delta) =>
    pick(designs[(index + delta + designs.length) % designs.length].id)
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(
      '(prefers-reduced-motion: no-preference) and (min-height: 620px)',
      () => {
        const sequence = ['46', '20', '38']
        ScrollTrigger.create({
          trigger: root.current,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: ({ progress }) => {
            if (!selected.current)
              choose(sequence[Math.min(2, Math.floor(progress * 3))])
          },
        })
      },
    )
    return () => mm.revert()
  }, [selected, choose])
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (zoom) return
      const parts = stage.current.children
      gsap.from(parts, {
        xPercent: (i) => (i - (parts.length - 1) / 2) * 55,
        yPercent: (i) => (i % 2 ? 30 : 10),
        rotation: (i) => (i - (parts.length - 1) / 2) * 13,
        ease: 'power1.out',
        scrollTrigger: {
          trigger: root.current,
          start: 'top 95%',
          end: 'top 12%',
          scrub: 0.4,
        },
      })
    })
    return () => mm.revert()
  }, [count, zoom])
  useLayoutEffect(() => {
    stage.current.scrollLeft = 0
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tween = gsap.from(stage.current.querySelectorAll('img'), {
      opacity: 0,
      scale: 1.08,
      duration: 0.5,
      stagger: 0.04,
      ease: 'power2.out',
    })
    return () => tween.revert()
  }, [id])
  return (
    <section className="gallery" id="templates" ref={root}>
      <div className="showcase">
        <h2>
          One seamless <em>story.</em>
        </h2>
        <p>Pick a template. Swap in your photos. Folia lines up every slide.</p>
        <div
          className={zoom ? 'strip zoom' : 'strip'}
          key={count}
          ref={stage}
          role="group"
          aria-label={name + ' panorama'}
          tabIndex={0}
          onKeyDown={(e) => {
            if (zoom) return
            if (e.key === 'ArrowRight') step(1)
            if (e.key === 'ArrowLeft') step(-1)
          }}
          onPointerDown={(e) => {
            if (zoom) return
            drag.current = e.clientX
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerUp={(e) => {
            if (zoom) return
            const dx = drag.current - e.clientX
            if (Math.abs(dx) > 30) step(Math.sign(dx))
          }}
        >
          {Array.from({ length: count }, (_, i) => (
            <div key={i}>
              <img
                key={id}
                draggable={false}
                src={'./designs/' + id + '.webp'}
                alt={i ? '' : name + ' • ' + count + ' slides'}
                style={{ width: count * 100 + '%', marginLeft: -i * 100 + '%' }}
              />
            </div>
          ))}
        </div>
        <button
          className="detail"
          aria-pressed={zoom}
          onClick={() => {
            selected.current = true
            setZoom(!zoom)
          }}
        >
          {zoom ? 'Show full panorama' : 'View slide by slide'}
        </button>
        <div className="controls">
          <button aria-label="Previous template" onClick={() => step(-1)}>
            ←
          </button>
          <label>
            <span aria-live="polite">
              {category} · {index + 1} / {designs.length}
            </span>
            <select
              aria-label="Choose template"
              value={id}
              onChange={(e) => pick(e.target.value)}
            >
              {designs.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <button aria-label="Next template" onClick={() => step(1)}>
            →
          </button>
        </div>
      </div>
    </section>
  )
}
