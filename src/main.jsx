import { createRoot } from 'react-dom/client'
import { useEffect, useState } from 'react'
import Gallery from './Gallery'
import Lettering from './Lettering'
import './style.css'



function Ornaments() {
  const [Scene, setScene] = useState(null)
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    const query = matchMedia('(min-width: 901px) and (prefers-reduced-motion: no-preference)')
    const sync = () => setEnabled(query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])
  useEffect(() => {
    if (enabled && !Scene) {
      import('./Scene').then(module => setScene(() => module.default))
        .catch(error => console.warn('3D decorations unavailable', error))
    }
  }, [enabled, Scene])
  return enabled && Scene ? <Scene /> : null
}

function App() {
  return <>
<header>
  <a className="brand" href="#top"><img width="40" height="40" src="./folia.svg" alt="" />
Folia</a>
  <nav><a href="#gallery">Templates</a><a href="#text">Text effects</a><a href="#start">How it works</a></nav>
  <a className="pill" href="https://saikumar305.github.io/folia/">Open Studio</a>
</header>
<main>
<section className="hero">
  <Ornaments />
  <h1>Make every swipe <em>count.<svg viewBox="0 0 240 20" aria-hidden="true"><path d="M4 16Q90 -3 232 9M75 17Q147 6 200 12" stroke="currentColor" strokeWidth="5" strokeLinecap="round" fill="none"/></svg></em></h1>
  <p>Turn photos and videos into seamless carousels with 50 editable templates, playful text and animated stickers.</p>
  <a className="pill primary" href="https://saikumar305.github.io/folia/">Create a carousel</a>
  <Gallery />
</section>
<Lettering />
<section className="end" id="start">
  <h2>From camera roll<br />to <em>carousel.</em></h2>
  <p className="copy" style={{margin:"24px auto 0"}}>Open Layouts in Folia Studio and pick a template. Drop in your photos and clips, drag slides into order, then preview and export your post.</p>
  <a className="pill primary" href="https://saikumar305.github.io/folia/">Open Folia Studio</a>
</section>
</main>
<footer><a className="brand" href="#top"><img width="40" height="40" src="./folia.svg" alt="" />
Folia</a><a href="https://saikumar305.github.io/folia/privacy.html">Privacy</a><a href="#top">Back to top ↑</a></footer>
</>
}

createRoot(document.getElementById('root')).render(<App />)
