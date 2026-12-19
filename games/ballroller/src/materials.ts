import { molten } from '../../../graphics/magma.ts'
import { paving } from './finishes.ts'
import * as THREE from 'three'
import { GHOSTS_NEEDED } from './levels.ts'
import { round } from './round.ts'

// ---------- WSPÓLNE RZECZY ----------
const TILE = 8 // wielkość jednego kawałka drogi
const WALL_H = 2 // wysokość ścianki, którą widać
const INVISIBLE_WALL_H = 50 // nad ścianką jest niewidzialna ściana — z toru nie da się wylecieć!
const WALL_T = 0.6 // grubość ścianki
const RADIUS = 0.5 // wielkość kulki

const LASER_CYCLE = 5 // co ile sekund strzela zwykły laser
const LASER_ON = 1.5 // ile sekund świeci zwykły laser
const LASER_Y = 0.5 // wysokość zwykłego lasera (da się przeskoczyć)
const TALL_HEIGHTS = [0.4, 1.0, 1.6, 2.2, 2.8] // wysoki laser — tego nie przeskoczysz!

const red = new THREE.MeshStandardMaterial({ color: 0xdd2222 })
const white = new THREE.MeshStandardMaterial({ color: 0xffffff })
const black = new THREE.MeshStandardMaterial({ color: 0x111111 })
const roadMaterial = new THREE.MeshStandardMaterial({ map: paving })
const lavaMaterial = new THREE.MeshStandardMaterial({
  color: 0xff4400,
  emissive: 0xff2200,
  emissiveIntensity: 1,
})
molten(THREE, lavaMaterial)
const beamMaterial = new THREE.MeshBasicMaterial({ color: 0xff2222 })
const bumpyMaterial = new THREE.MeshStandardMaterial({ vertexColors: true })
const roadGeometry = new THREE.PlaneGeometry(TILE, TILE)
const tileGeometry = new THREE.PlaneGeometry(1, 1)
const tmpPoint = new THREE.Vector3()

// ---------- DUSZKI (wygląd) ----------
const GHOST_COUNT = 20 // tyle duszków jest na mapie
// Tyle punktów trzeba mieć na mecie (na niektórych poziomach — zero!)
const pointsNeeded = () => GHOSTS_NEEDED[round.levelIndex + 1] ?? 10
const HUNT_TIME = 20 // tyle sekund trzeba uciekać przed złymi duszkami
const ghostMaterial = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  transparent: true,
  opacity: 0.85,
  emissive: 0x8888ff,
  emissiveIntensity: 0.3,
})
const hunterMaterial = new THREE.MeshStandardMaterial({
  color: 0x9933ff,
  transparent: true,
  opacity: 0.85,
  emissive: 0xff0044,
  emissiveIntensity: 0.6,
})
ghostMaterial.name = hunterMaterial.name = 'Spectre'
const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x231439 })
const ghostHeadGeometry = new THREE.SphereGeometry(0.4, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2)
const ghostSkirtGeometry = new THREE.CylinderGeometry(0.4, 0.45, 0.4, 40, 5, true)
const hem = ghostSkirtGeometry.attributes.position
for (let i = 0; i < hem.count; i++) {
  const a = Math.atan2(hem.getX(i), hem.getZ(i)),
    wave = (0.5 - hem.getY(i) / 0.4) ** 2
  hem.setY(i, hem.getY(i) + 0.07 * Math.cos(8 * a) * wave)
}
ghostSkirtGeometry.computeVertexNormals()
const eyeGeometry = new THREE.SphereGeometry(0.07, 8, 8)
const sharedGeometries = new Set<THREE.BufferGeometry>([
  tileGeometry,
  ghostHeadGeometry,
  ghostSkirtGeometry,
  eyeGeometry,
])

// Robi jednego duszka: głowa (półkula), "spódniczka" i dwa oczka
function makeGhost(material: THREE.Material, size = 1) {
  const g = new THREE.Group()
  const head = new THREE.Mesh(ghostHeadGeometry, material)
  head.position.y = 0.4
  const skirt = new THREE.Mesh(ghostSkirtGeometry, material)
  skirt.position.y = 0.2
  const eye1 = new THREE.Mesh(eyeGeometry, eyeMaterial)
  eye1.position.set(-0.13, 0.5, 0.36)
  const eye2 = eye1.clone()
  eye2.position.x = 0.13
  g.add(head, skirt, eye1, eye2)
  g.scale.setScalar(size)
  return g
}
const ROCKET_COST = 5
const burnMaterial = new THREE.MeshBasicMaterial({ color: 0xff6600 })
const rocketMaterial = new THREE.MeshStandardMaterial({ color: 0xeeeeee })
export {
  ghostMaterial,
  makeGhost,
  GHOST_COUNT,
  WALL_H,
  white,
  red,
  black,
  tileGeometry,
  TILE,
  roadMaterial,
  lavaMaterial,
  roadGeometry,
  LASER_CYCLE,
  beamMaterial,
  LASER_Y,
  TALL_HEIGHTS,
  WALL_T,
  INVISIBLE_WALL_H,
  bumpyMaterial,
  sharedGeometries,
  RADIUS,
  tmpPoint,
  LASER_ON,
  pointsNeeded,
  hunterMaterial,
  HUNT_TIME,
  burnMaterial,
  ROCKET_COST,
  rocketMaterial,
}
