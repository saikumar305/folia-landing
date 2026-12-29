import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import {
  DirectionalLight,
  ExtrudeGeometry,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  Shape,
  TorusGeometry,
  WebGLRenderer,
} from 'three'

function sparkle() {
  const shape = new Shape()
  shape.moveTo(0, 38)
  shape.quadraticCurveTo(4, 5, 32, 0)
  shape.quadraticCurveTo(4, -5, 0, -38)
  shape.quadraticCurveTo(-4, -5, -32, 0)
  shape.quadraticCurveTo(-4, 5, 0, 38)
  return new ExtrudeGeometry(shape, {
    depth: 7,
    bevelSegments: 5,
    bevelThickness: 4,
    bevelSize: 3,
  }).center()
}

export default function SceneCanvas({ visible = true }) {
  const ref = useRef(null)
  const visibleRef = useRef(visible)
  visibleRef.current = visible

  useEffect(() => {
    const canvas = ref.current
    const context =
      canvas.getContext('webgl2', { alpha: true, antialias: true }) ||
      canvas.getContext('webgl', { alpha: true, antialias: true })
    if (!context) {
      canvas.classList.add('flat')
      const place = (e) => {
        if (!visibleRef.current || e.target.closest('button')) return
        const rect = canvas.getBoundingClientRect()
        canvas.style.backgroundPosition =
          e.clientX -
          rect.left -
          40 +
          'px ' +
          (e.clientY - rect.top - 40) +
          'px'
      }
      const container = canvas.parentElement
      container.addEventListener('click', place)
      return () => container.removeEventListener('click', place)
    }
    const renderer = new WebGLRenderer({ canvas, context, alpha: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    const scene = new Scene()
    const camera = new OrthographicCamera(-1, 1, 220, -220, 1, 1000)
    camera.position.z = 500
    const light = new DirectionalLight(0xfff9ed, 3)
    light.position.set(-3, 6, 4)
    scene.add(light, new HemisphereLight(0xffffff, 0xffdada, 1.85))

    function add(geometry, color, roll) {
      const mesh = new Mesh(
        geometry,
        new MeshStandardMaterial({
          color,
          roughness: 0.23,
          metalness: 0.18,
        }),
      )
      mesh.rotation.z = roll
      scene.add(mesh)
      return mesh
    }
    const star = add(sparkle(), 0xff542e, -0.3)
    const ring = add(new TorusGeometry(33, 10, 24, 72), 0x9880ff, 0.55)
    star.rotation.y = 0.35
    ring.rotation.y = -0.85
    ring.rotation.x = 0.5
    const draw = () => renderer.render(scene, camera)
    function layout() {
      const width = canvas.clientWidth
      if (!width) return
      const height = canvas.clientHeight
      renderer.setSize(width, height, false)
      camera.top = height / 2
      camera.bottom = -height / 2
      camera.left = -width / 2
      camera.right = width / 2
      camera.updateProjectionMatrix()
      const gap = Math.min(width * 0.265, 425)
      const y = 38
      star.scale.setScalar(1.15)
      ring.scale.setScalar(1.06)
      star.position.set(-gap * 1.18, y, 0)
      ring.position.set(gap, -85, 0)
      draw()
    }
    const cursor = { x: 0, y: 0 }
    function move(event) {
      if (
        !visibleRef.current ||
        matchMedia('(prefers-reduced-motion: reduce)').matches
      )
        return
      gsap.to(cursor, {
        x: event.clientX / innerWidth - 0.5,
        y: event.clientY / innerHeight - 0.5,
        duration: 0.75,
        overwrite: true,
        ease: 'power3.out',
        onUpdate() {
          star.rotation.y = 0.35 + cursor.x
          star.rotation.x = cursor.y
          ring.rotation.y = -0.85 + cursor.x * 0.7
          ring.rotation.x = 0.5 + cursor.y
          draw()
        },
      })
    }
    function onLost(e) {
      e.preventDefault()
      canvas.classList.add('flat')
    }
    layout()
    const observer = new ResizeObserver(layout)
    observer.observe(canvas)
    const hero = canvas.parentElement
    let next = star
    function place(e) {
      if (!visibleRef.current || e.target.closest('button')) return
      const rect = canvas.getBoundingClientRect()
      const x =
        gsap.utils.clamp(48, rect.width - 48, e.clientX - rect.left) -
        rect.width / 2
      const y =
        rect.height / 2 -
        gsap.utils.clamp(48, rect.height - 48, e.clientY - rect.top)
      gsap.to(next.position, {
        x,
        y,
        duration: matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 0
          : 0.38,
        ease: 'power3.out',
        overwrite: true,
        onUpdate: draw,
      })
      next = next === star ? ring : star
    }
    canvas.addEventListener('webglcontextlost', onLost)
    hero.addEventListener('click', place)
    hero.addEventListener('pointermove', move)
    return () => {
      canvas.removeEventListener('webglcontextlost', onLost)
      hero.removeEventListener('pointermove', move)
      observer.disconnect()
      hero.removeEventListener('click', place)
      gsap.killTweensOf([cursor, star.position, ring.position])
      for (const mesh of [ring, star]) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
      renderer.forceContextLoss()
      renderer.dispose()
    }
  }, [])
  return (
    <canvas
      ref={ref}
      className="ornaments"
      aria-hidden="true"
      style={{
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.28s var(--ease)',
      }}
    />
  )
}
