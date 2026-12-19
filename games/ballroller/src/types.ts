import type * as T from 'three'
export type Tile = { x: number; z: number }
export type Ghost = {
  mesh: T.Group
  home: Tile
  alive: boolean
  respawn: number
  phase: number
  grow: number
}
type Laser = {
  row: number
  tall: boolean
  active: boolean
  beams: T.Mesh[]
  lines: T.Line3[]
  emitterMaterial: T.MeshStandardMaterial
  delay: number
}
export interface Level {
  group: T.Group
  boss: boolean
  walls: T.Box3[]
  arcs: { ix: number; iz: number; dirX: number; dirZ: number }[]
  lasers: Laser[]
  lavaTiles: Tile[]
  plates: (Tile & {
    row: number
    mesh: T.Mesh
    material: T.MeshStandardMaterial
    pressed: boolean
    lasers: Laser[]
  })[]
  ghosts: Ghost[]
  ghostSpots: Tile[]
  startPos: T.Vector3
  finishTile: Tile | null
  groundAt: (x: number, z: number) => number
}
export type HuntShot = { ring: T.Mesh; hunter: T.Group; timer: number; beam: T.Mesh | null }
export type Hunt = { time: number; forever: boolean; hunters: T.Group[]; shots: HuntShot[]; nextShot: number }
export interface Boss {
  mesh: T.Group
  phaseTimer?: number
  over?: boolean
  shotDone?: boolean
  hp: number
  flash: number
  holes: (Tile & { radius: number; timer: number; mesh: T.Group })[]
  trail: (Tile & { t: number })[]
  shots: { ring: T.Mesh; timer: number }[]
  rockets: { mesh: T.Group; speed: number }[]
  nextShot: number
  nextBurn: number
}
export type Helper = { mesh: T.Mesh; vel: T.Vector3; ghosts: number; dead: number; slot: number }
