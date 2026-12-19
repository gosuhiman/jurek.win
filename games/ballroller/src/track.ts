import { infield } from './infield.ts'
import { sparks } from '../../../graphics/particles.ts'
import { createSurface } from './surface.ts'
import { buildWalls } from './walls.ts'
import { addLaser } from './lasers.ts'
import * as THREE from 'three'
import { type Level, type Ghost } from './types.ts'
import {
  ghostMaterial,
  makeGhost,
  GHOST_COUNT,
  white,
  black,
  tileGeometry,
  TILE,
  roadMaterial,
  lavaMaterial,
  roadGeometry,
  bumpyMaterial,
} from './materials.ts'
import { scene } from './scene.ts'

// Budujemy tor z rysunku mapy (rysunki są w pliku levels.ts)
function buildLevel(map: string[]) {
  const group = new THREE.Group()
  scene.add(group)

  const { ROWS, COLS, tileX, tileZ, isRoad, inHole, surfaceAt } = createSurface(map, TILE)
  const garden: [number, number][] = []
  for (let r = -2; r < ROWS + 3; r++)
    for (let c = -2; c < COLS + 2; c++) if (!isRoad(r, c)) garden.push([tileX(c), tileZ(r)])
  group.add(infield(garden))
  const lv: Level = {
    boss: false,
    groundAt: (x, z) => (inHole(x, z) ? -100 : surfaceAt(x, z)),
    group,
    walls: [],
    arcs: [], // okrągłe ścianki na zakrętach
    lasers: [],
    lavaTiles: [],
    plates: [],
    ghosts: [],
    ghostSpots: [], // miejsca na drodze, gdzie mogą pojawiać się duszki
    startPos: new THREE.Vector3(),
    finishTile: null,
  }
  const { addWall, addArc, render } = buildWalls(lv)

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (!isRoad(r, c)) continue
      const x = tileX(c)
      const z = tileZ(r)
      const h = TILE / 2
      const type = map[r][c]

      // Czy to zakręt? (droga wchodzi z jednej strony i wychodzi w bok)
      const up = isRoad(r - 1, c),
        down = isRoad(r + 1, c),
        left = isRoad(r, c - 1),
        right = isRoad(r, c + 1)
      const isCorner =
        type === '#' &&
        Number(up) + Number(down) + Number(left) + Number(right) === 2 &&
        (up || down) &&
        (left || right)

      if ('RUOD'.includes(type)) {
        // Pochyły teren, dziura albo dołek
        group.add(buildBumpyTile(x, z, surfaceAt, inHole))
      } else {
        // Ciemny kawałek drogi (albo świecąca lawa)
        const surface = isCorner
          ? new THREE.CircleGeometry(
              TILE,
              48,
              Math.atan2(down ? 1 : -1, right ? -1 : 1) - Math.PI / 4,
              Math.PI / 2,
            )
          : roadGeometry
        if (isCorner) {
          const { position, uv } = surface.attributes
          for (let k = 0; k < position.count; k++)
            uv.setXY(k, position.getX(k) / TILE + Number(right), position.getY(k) / TILE + Number(!down))
        }
        const road = new THREE.Mesh(surface, type === 'V' ? lavaMaterial : roadMaterial)
        road.rotation.x = -Math.PI / 2
        road.position.set(x, 0.01, z)
        if (isCorner) road.position.set(x + (right ? h : -h), 0.01, z + (down ? h : -h))
        road.receiveShadow = true
        group.add(road)
      }

      if (isCorner) {
        // Okrągły zakręt: ścianka w kształcie łuku
        addArc(right ? x + h : x - h, down ? z + h : z - h, right ? -1 : 1, down ? -1 : 1)
      } else {
        // Ścianki tam, gdzie obok nie ma drogi
        if (!up) addWall(x - h, z - h, x + h, z - h) // przód
        if (!down) addWall(x - h, z + h, x + h, z + h) // tył
        if (!left) addWall(x - h, z - h, x - h, z + h) // lewo
        if (!right) addWall(x + h, z - h, x + h, z + h) // prawo
      }

      if (type === 'S') lv.startPos.set(x, 0, z)
      if ('#LH'.includes(type) && !isCorner) lv.ghostSpots.push({ x, z })
      if (type === 'V') {
        lv.lavaTiles.push({ x, z })
        const ash = sparks(THREE, 'lava', 72)
        ash.scale.set(TILE, 2.1, TILE)
        ash.position.set(x, 0.04, z)
        group.add(ash)
      }

      if (type === 'F') {
        lv.finishTile = { x, z }
        // Meta: szachownica w poprzek drogi
        for (let i = 0; i < TILE; i++) {
          for (let j = 0; j < 2; j++) {
            const t = new THREE.Mesh(tileGeometry, (i + j) % 2 ? white : black)
            t.rotation.x = -Math.PI / 2
            t.position.set(x - h + 0.5 + i, 0.02, z + j - 0.5)
            group.add(t)
          }
        }
      }

      if (type === 'L' || type === 'H') {
        // Laser w poprzek drogi: jeśli droga biegnie do przodu, laser idzie w bok (i odwrotnie)
        const roadGoesForward = isRoad(r - 1, c) || isRoad(r + 1, c)
        const from = roadGoesForward
          ? new THREE.Vector3(x - h + 0.3, 0, z)
          : new THREE.Vector3(x, 0, z - h + 0.3)
        const to = roadGoesForward
          ? new THREE.Vector3(x + h - 0.3, 0, z)
          : new THREE.Vector3(x, 0, z + h - 0.3)
        addLaser(lv, r, from, to, type === 'H')
      }

      if (type === 'P') {
        // Klapka: żółty guzik na ziemi
        const plateMaterial = new THREE.MeshStandardMaterial({ color: 0xffcc00, emissive: 0x664400 })
        const plate = new THREE.Mesh(new THREE.BoxGeometry(4, 0.2, 4), plateMaterial)
        plate.position.set(x, 0.1, z)
        plate.receiveShadow = true
        group.add(plate)
        lv.plates.push({ row: r, x, z, mesh: plate, material: plateMaterial, pressed: false, lasers: [] })
      }
    }
  }

  // Każdy wysoki laser jest wyłączany przez najbliższą klapkę PRZED nim (bliżej startu)
  for (const laser of lv.lasers.filter((l) => l.tall)) {
    const plate = lv.plates.filter((p) => p.row > laser.row).sort((a, b) => a.row - b.row)[0]
    if (plate) plate.lasers.push(laser)
  }

  render()
  // 20 duszków w losowych miejscach na drodze
  for (let i = 0; i < GHOST_COUNT; i++) {
    const mesh = makeGhost(ghostMaterial)
    group.add(mesh)
    const ghost = { mesh, home: { x: 0, z: 0 }, alive: true, respawn: 0, phase: Math.random() * 10, grow: 1 }
    placeGhost(lv, ghost)
    lv.ghosts.push(ghost)
  }

  return lv
}

// Stawia duszka w losowym miejscu na drodze
function placeGhost(lv: Level, ghost: Ghost) {
  const spot = lv.ghostSpots[Math.floor(Math.random() * lv.ghostSpots.length)]
  ghost.home = { x: spot.x + (Math.random() - 0.5) * 2, z: spot.z + (Math.random() - 0.5) * 2 }
}
export { buildLevel, placeGhost }

// Kawałek drogi z górkami i dziurami: płaska płytka, której punkty podnosimy, a dziurę malujemy na czarno
function buildBumpyTile(
  x: number,
  z: number,
  surfaceAt: (x: number, z: number) => number,
  inHole: (x: number, z: number) => boolean,
) {
  const geo = new THREE.PlaneGeometry(TILE, TILE, 32, 32)
  geo.rotateX(-Math.PI / 2)
  const pos = geo.attributes.position
  const colors = []
  const gray = new THREE.Color(0x444444)
  const hole = new THREE.Color(0x1d152b)
  const dip = new THREE.Color(0x5a4632)
  for (let i = 0; i < pos.count; i++) {
    const wx = x + pos.getX(i)
    const wz = z + pos.getZ(i)
    const y = surfaceAt(wx, wz)
    pos.setY(i, y + 0.01)
    const c = inHole(wx, wz) ? hole : y < -0.02 ? dip : gray
    colors.push(c.r, c.g, c.b)
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  const mesh = new THREE.Mesh(geo, bumpyMaterial)
  mesh.position.set(x, 0, z)
  mesh.receiveShadow = true
  return mesh
}
