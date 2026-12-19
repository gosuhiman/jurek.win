// Pomocnicy: male funkcje, z ktorych korzysta cala gra.
import * as THREE from 'three'

export function rand(min: number, max: number) {
  return min + Math.random() * (max - min)
}

export function pick<T>(list: T[]) {
  return list[Math.floor(Math.random() * list.length)]
}

// Robi jeden klocek w podanym kolorze
export function makeBox(w: number, h: number, d: number, color: number) {
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color }))
  box.castShadow = true
  return box
}

// Robi swiecacy klocek (swieci nawet w ciemnosci i nie rzuca cienia)
export function makeGlowBox(w: number, h: number, d: number, color: number) {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color }))
}

// Robi reke albo noge, ktora moze sie machac (obraca sie u gory)
export function makeLimb(w: number, h: number, d: number, color: number, x: number, y: number) {
  const pivot = new THREE.Group()
  pivot.position.set(x, y, 0)
  const box = makeBox(w, h, d, color)
  box.position.y = -h / 2
  pivot.add(box)
  return pivot
}
