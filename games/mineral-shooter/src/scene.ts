import * as THREE from 'three'
import { round } from './round.ts'

const menu = document.querySelector('main')!
const button = document.querySelector('button')!
const status = document.querySelector('output')!
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
const canvas = renderer.domElement
document.body.append(canvas)
const scene = new THREE.Scene()
const camera = new THREE.OrthographicCamera(-50, 50, 50, -50, 1, 300)
camera.position.z = 150
const random = THREE.MathUtils.randFloat

// Each crystal has six long faces and two pointed ends.
function crystal(color: number, height: number, x: number, y: number, tilt = 0) {
  const shape = new THREE.CylinderGeometry(0.22, 0.19, 0.5, 6, 1, true)
  const group = new THREE.Group()
  const material = new THREE.MeshPhongMaterial({
    color,
    flatShading: true,
    shininess: 12,
    specular: 0x8888aa,
  })
  group.add(new THREE.Mesh(shape, material))
  for (const sign of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.ConeGeometry(sign > 0 ? 0.22 : 0.19, 0.25, 6), material)
    cap.position.y = sign * 0.375
    if (sign < 0) cap.rotation.x = Math.PI
    group.add(cap)
  }
  group.scale.setScalar(height)
  group.position.set(x, y, 0)
  group.rotation.z = tilt
  return group
}

scene.add(new THREE.HemisphereLight(0xffeeff, 0x5036ff, 1.65))
const sun = new THREE.DirectionalLight(0xffffff, 3)
sun.position.set(-5, 7, 4)
scene.add(sun)
const rim = new THREE.DirectionalLight(0x73caff, 3)
rim.position.set(6, 1, -3)
scene.add(rim)

const sky = new THREE.Group()
scene.add(sky)
const stars = []
for (let i = 0; i < 650; i++) stars.push(random(-50, 50), random(-50, 50), -60)
const points = new THREE.BufferGeometry()
points.setAttribute('position', new THREE.Float32BufferAttribute(stars, 3))
sky.add(new THREE.Points(points, new THREE.PointsMaterial({ size: 1.7, color: 0xffeeff })))

const edges: THREE.Object3D[] = []
for (const side of [-1, 1]) {
  const ridge = new THREE.Group()
  edges.push(ridge)
  scene.add(ridge)
  for (let i = 0; i < 14; i++) {
    const rock = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1),
      new THREE.MeshBasicMaterial({ color: i % 2 ? 0x140e39 : 0x20114e }),
    )
    rock.scale.set(10, random(12, 24) * (1 - i / 16), 5)
    rock.position.set(-side * i * 4, -51, -12)
    ridge.add(rock)
  }
  for (let i = 0; i < 7; i++) {
    const gem = crystal(
      [0x7628ff, 0xcc36ff, 0x345af8][i % 3],
      34 - i * 4,
      -side * i * 3,
      -38 - i * 1.7,
      side * random(0.1, 0.65),
    )
    gem.rotation.y = random(0, 3)
    gem.position.z = -20
    ridge.add(gem)
  }
}

const logo = new THREE.Group()
const hero = crystal(0x10efed, 29, 0, 0)
logo.add(hero, crystal(0xf342cf, 15, -12, -4, 0.55), crystal(0xffac12, 13, 12, -4, -0.55))
scene.add(logo)
function resize() {
  round.halfWidth = (50 * innerWidth) / innerHeight
  camera.left = -round.halfWidth
  camera.right = round.halfWidth
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.setSize(innerWidth, innerHeight)
  sky.scale.x = round.halfWidth / 50
  logo.scale.setScalar(Math.min(1, round.halfWidth / 21))
  edges.forEach((ridge, i) => {
    ridge.position.x = i ? round.halfWidth : -round.halfWidth
    ridge.scale.setScalar(1)
    ridge.scale.x = Math.min(1.8, round.halfWidth / 65)
  })
}
window.addEventListener('resize', resize)
resize()
const shortcut = document.createElement('button')
export { scene, random, button, menu, status, shortcut, sky, canvas, camera, edges, logo, renderer, hero }
