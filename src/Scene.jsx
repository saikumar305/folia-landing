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

export default function SceneCanvas() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const context = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
    })
    if (!context) return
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
    const draw = () => renderer.render(scene, camera)
    function layout() {
      const width = canvas.clientWidth
      if (!width) return
      renderer.setSize(width, 440, false)
      camera.left = -width / 2
      camera.right = width / 2
      camera.updateProjectionMatrix()
      const gap = Math.min(width * 0.255, 425)
      const y = 28
      star.scale.setScalar(0.68)
      ring.scale.setScalar(0.64)
      star.position.set(-gap * 1.18, y, 0)
      ring.position.set(gap, -125, 0)
      draw()
    }
    const cursor = { x: 0, y: 0 }
    function move(event) {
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
    ring.rotation.y = -0.85
    ring.rotation.x = 0.5
    layout()
    const observer = new ResizeObserver(layout)
    observer.observe(canvas)
    const hero = canvas.parentElement
    hero.addEventListener('pointermove', move)
    return () => {
      hero.removeEventListener('pointermove', move)
      observer.disconnect()
      gsap.killTweensOf(cursor)
      for (const mesh of [ring, star]) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
      renderer.dispose()
    }
  }, [])
  return <canvas ref={ref} className="ornaments" aria-hidden="true" />
}
