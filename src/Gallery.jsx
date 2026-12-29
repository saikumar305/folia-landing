import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

const designs = [
  ['Coastal Escape','coast','1507525428034-b723cf961d3e','POSTCARD NO. 01','Endless<br>Summer','wish you were here'],
  ['Filmstrip Reel','film','1519608487953-e999c86e7455','35 MM • 400','City<br>lights','after dark'],
  ['Garden Wedding','garden','1519741497674-611481863552','SAVE THE DATE','Olive<br>& James','with love'],
  ['Mountain Journal','mountain','1464822759023-fed622ff2c3b','FIELD NOTES','Higher<br>Ground','above the clouds'],
  ['Listening Party','night','1501386761578-eac5c94b800a','DOORS AT 9 PM','ON<br>REPEAT','one more song'],
  ['Road Trip','road','1500530855697-b586d89ba3ee','MILE 001','Out of<br>office','the long way home'],
  ['Café Crawl','cafe','1442512595331-e89e73853f31','THE SUNDAY CLUB','Café Crawl','one more cup']
];

const wrap = gsap.utils.wrap(0, designs.length)
const radius = Math.floor(designs.length / 2)

function Poster({ design, offset }) {
  const [, theme, photo, kicker, title, note] = design
  const ref = useRef(null)
  const previous = useRef(null)
  const distance = Math.abs(offset)
  useLayoutEffect(() => {
    const el = ref.current
    const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches
    const position = {
      xPercent: -50 + offset * 88,
      yPercent: distance * 9,
      rotation: offset * 7,
      rotationY: offset * -4,
      transformOrigin: '50% 50%'
    }
    const first = previous.current === null
    const looping = !first && Math.abs(previous.current - offset) > radius
    previous.current = offset
    if (!animate || looping) {
      gsap.set(el, { ...position, opacity: distance > 2 ? 0 : 1 })
      return
    }
    if (first) gsap.set(el, { xPercent: -50, yPercent: 35, opacity: 0 })
    const tween = gsap.to(el, {
      ...position, opacity: distance > 2 ? 0 : 1,
      delay: first ? distance * 0.065 : 0,
      duration: first ? 0.85 : 0.55, ease: 'power3.out'
    })
    return () => tween.kill()
  }, [offset, distance])

  return (
    <div ref={ref} className={'poster ' + theme}
      style={{ zIndex: 5 - distance }}
      data-away={distance > 2 || undefined} data-center={!distance || undefined}
      aria-hidden="true">
      <img alt="" draggable={false}
        src={'https://images.unsplash.com/photo-' + photo + '?w=800&fit=crop&q=85'}
        onError={event => { event.currentTarget.hidden = true }} />
      <small>{kicker}</small>
      <b>{title.split('<br>').map((line,i) => <i key={i} style={{fontStyle:'inherit'}}>{i > 0 && <br />}{line}</i>)}</b>
      <span>{note}</span>
      {theme === 'coast' && <svg viewBox="0 0 300 60" fill="none" stroke="#fffbbb" strokeWidth="4" strokeLinecap="round">
        <path d="M48 34q25 -23 50 0t50 0t50 0t50 0"/>
      </svg>}
    </div>
  )
}

export default function Gallery() {
  const [active, setActive] = useState(0)
  const drag = useRef(null)
  function step(delta) { setActive(i => wrap(i + delta)) }

  function start(event) {
    if (!event.isPrimary || event.button !== 0) return
    const card = event.target.closest('.poster')
    const index = Array.from(event.currentTarget.children).indexOf(card)
    drag.current = { x: event.clientX, id: event.pointerId, index }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function finish(event) {
    if (event.pointerId !== drag.current?.id) return
    const { x, index } = drag.current
    drag.current = null
    const dx = event.clientX - x
    if (Math.abs(dx) > 35) step(-Math.sign(dx))
    else if (index >= 0) setActive(index)
  }

  return <>
    <div id="gallery" role="region" tabIndex={0}
      aria-label="Design inspiration. Swipe or use left and right arrow keys."
      onPointerDown={start} onPointerUp={finish} onPointerCancel={() => { drag.current = null }}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft') step(-1)
        if (event.key === 'ArrowRight') step(1)
      }}>
      {designs.map((design, i) => <Poster key={design[0]} design={design}
        offset={wrap(i - active + radius) - radius} />)}
    </div>
    <div className="controls">
      <button onClick={() => step(-1)} aria-label="Previous design">←</button>
      <div aria-live="polite" id="caption">
        {designs[active][0]}
        <small>Design inspiration · {active + 1} / {designs.length}</small>
      </div>
      <button onClick={() => step(1)} aria-label="Next design">→</button>
    </div>
  </>
}
