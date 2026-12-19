import * as THREE from 'three'
import { round } from './round.ts'
import { colors, shaft, pick, arrow } from './equipment.ts'
import { zombie, shop, mine } from './mine.ts'
import { blocks } from './terrain.ts'
import { camera, canvas } from './scene.ts'

const ray = new THREE.Raycaster()
canvas.addEventListener('pointerdown', (event) => {
  if (!mine.visible || shop.open || round.shot) return
  ray.setFromCamera(
    new THREE.Vector2((2 * event.clientX) / innerWidth - 1, 1 - (2 * event.clientY) / innerHeight),
    camera,
  )
  const target = [...blocks, zombie].find((obj) => obj.visible && ray.intersectObject(obj).length)
  if (!target) return
  const tool = target === zombie ? arrow : pick
  shaft.material.color.set(colors[round.ammo])
  round.shot = { target, tool, start: round.clock, type: round.ammo }
})
