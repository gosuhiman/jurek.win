import { sky } from '../../../graphics/sky.ts'
import * as THREE from 'three'

// Scena, kamera i renderer
const scene = new THREE.Scene()
scene.fog = new THREE.FogExp2(0xa6d7f0, 0.015)
scene.background = sky(THREE, 0x87ceeb)

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 500)
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
renderer.setSize(innerWidth, innerHeight)

// Gdyby karta graficzna się "zmęczyła" i gra zgasła — po chwili sama się uruchomi od nowa
renderer.domElement.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  setTimeout(() => location.reload(), 1000)
})

// Gdyby w grze był błąd — pokaż go na ekranie, żeby tata mógł go przeczytać
addEventListener('error', (e) => {
  document.getElementById('message')!.textContent = 'Błąd: ' + e.message
})

renderer.shadowMap.enabled = true
document.body.appendChild(renderer.domElement)

// Światło
scene.add(new THREE.HemisphereLight(0xffffff, 0x666666, 1.2))
const sun = new THREE.DirectionalLight(0xffffff, 1.5)
sun.castShadow = true
sun.shadow.normalBias = 0.035
sun.shadow.bias = -0.00015
sun.shadow.camera.left = -30
sun.shadow.camera.right = 30
sun.shadow.camera.top = 30
sun.shadow.camera.bottom = -30
scene.add(sun)
scene.add(sun.target)

// Trawa pod torem
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(600, 600),
  new THREE.MeshStandardMaterial({ color: 0x669787, name: 'Turf' }),
)
ground.rotation.x = -Math.PI / 2
ground.position.y = -1 // plansza jest trochę niżej, żeby było widać kulkę w dołkach
ground.receiveShadow = true
scene.add(ground)
export { scene, camera, sun, renderer }
