import { decorateBall } from './finishes.ts'
import * as THREE from 'three'
import { type Tile } from './types.ts'
import { RADIUS, TILE } from './materials.ts'
import { scene } from './scene.ts'
import { round } from './round.ts'

// ---------- KULKA GRACZA ----------
const ball = new THREE.Mesh(
  new THREE.SphereGeometry(RADIUS, 32, 32),
  new THREE.MeshStandardMaterial({ color: 0x2277ff }), // niebieska kulka
)
decorateBall(ball)
ball.castShadow = true
scene.add(ball)

const velocity = new THREE.Vector3()
const message = document.getElementById('message')!
const prompt = document.getElementById('prompt')! // tryb polowania złych duszków (gdy wjedziesz na metę z za małą liczbą punktów)

function showMessage(text: string, seconds: number) {
  message.textContent = text
  round.messageTimer = seconds
}

function onTile(tile: Tile) {
  return Math.abs(ball.position.x - tile.x) < TILE / 2 && Math.abs(ball.position.z - tile.z) < TILE / 2
}
export { velocity, ball, showMessage, onTile, prompt, message }
