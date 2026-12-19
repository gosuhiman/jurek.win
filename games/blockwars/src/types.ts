import type * as T from 'three'
type Point = { x: number; z: number }
type Obstacle = Point & { half: number; hx?: number; hz?: number }
export type Sword = {
  jump?: number
  gems?: boolean
  level: number
  damage: number
  blade: number
  glow: number
  guard: number
  name: string
}
export type Spawner = Point & {
  timer: number
  bigTimer: number
  glow: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>
}
export type Turret = Point & {
  mesh: T.Group
  head: T.Group
  bar: T.Mesh
  beam: T.Mesh
  obstacle: Obstacle
  hp: number
  reload: number
  beamTimer: number
  gone?: boolean
  better: boolean
  damage: number
  life: number
}
export type Parts = Record<'armL' | 'armR' | 'legL' | 'legR', T.Group>
export interface MonsterType {
  name?: string
  kind: string
  hearts: number
  damage: number
  speed: number
  size: number
  color?: number
  hpHeight?: number
  hpBar?: boolean
  dress?: (m: T.Group, parts: Parts) => void
  body?: (m: T.Group, type: MonsterType) => Parts
  flies?: { speed: number; wakeRange: number }
  drops?: string
  dryTime?: number
  keepDistance?: number
  attack?: { range: number; wait: number; fire: (monster: T.Group) => void; pausedByTurret?: boolean }
}
export interface WorldInfo {
  name: string
  title: string
  sign: number
  ground: number
  sky: number
  monsters: Record<string, number>
  build: (world: World) => void
  emoji?: string
  travelKey?: string
  water?: boolean
  returnHouse?: boolean
  monstersReturn?: boolean
  turretsExpire?: boolean
  clearedMessage?: string
  arrivalMessage?: () => string
}
export interface World {
  name: string
  info: WorldInfo
  group: T.Group
  obstacles: Obstacle[]
  doors: (Obstacle & { target: string | null; locked?: boolean })[]
  monsters: T.Group[]
  islands: (Point & { radius: number })[]
  cacti: Point[]
  pyramids: (Obstacle & { material: T.MeshStandardMaterial; faded: boolean })[]
  spawners: Spawner[]
  chests: (Point & { lid: T.Group; opened: boolean; reward: string })[]
  pickups: { mesh: T.Group; hiddenTimer: number }[]
  turrets: Turret[]
  bombs: {
    gone?: boolean
    mesh: T.Group | T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>
    time: number
    blast: number
    fromX: number
    fromY: number
    fromZ: number
    toX: number
    toZ: number
  }[]
  bullets: { gone?: boolean; mesh: T.Mesh; life: number; vx: number; vy: number; vz: number }[]
  key: (Point & { mesh: T.Group; taken: boolean }) | null
  respawnTimer: number
  lastPosition: T.Vector3 | null
}
