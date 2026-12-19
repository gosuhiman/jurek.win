import { sparks, seconds } from '../../../graphics/particles.ts'
import type { World, Spawner } from './types.ts'
// Respawny (portale): czerwone bramy, z ktorych co jakis czas wychodza nowe potwory.
import * as THREE from 'three'
import { game } from './state.ts'
import { makeBox } from './helpers.ts'
import { addMonster } from './monsters/monsters.ts'

const SPAWN_TIME = 20 // co ile sekund z respawnu wychodzi potwor
const BIG_SPAWN_TIME = 60 // co ile sekund z respawnu wychodzi wielki potwor
const MAX_MONSTERS = 10 // limit: kiedy na mapie jest tyle potworow, respawny czekaja

// Respawn: czerwona brama, z ktorej wychodza potwory
export function addSpawner(world: World, x: number, z: number) {
  const gate = new THREE.Group()
  const base = makeBox(3.4, 0.2, 3.4, 0x1c1c1c)
  base.position.y = 0.1
  base.receiveShadow = true
  gate.add(base)
  for (const px of [-1.3, 1.3]) {
    const post = makeBox(0.5, 3.6, 0.5, 0x1c1c1c)
    post.position.set(px, 1.8, 0)
    gate.add(post)
  }
  const beam = makeBox(3.6, 0.5, 0.6, 0x1c1c1c)
  beam.position.y = 3.85
  gate.add(beam)
  const glow = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 3.4, 0.1),
    new THREE.MeshBasicMaterial({ color: 0xff1a1a, transparent: true, opacity: 0.75 }),
  )
  glow.position.y = 1.9
  glow.material.name = 'Spectre'
  glow.material.onBeforeCompile = (shader) => {
    shader.uniforms.seconds = seconds
    shader.fragmentShader =
      'uniform float seconds;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
    vec2 p=vMapUv-.5;
    float wave=sin(24.*length(p)+2.*sin(4.*atan(p.y,p.x)-seconds*2.)-seconds*4.);
    diffuseColor.rgb*=.58+.4*wave;
    diffuseColor.rgb+=vec3(.55,.17,.025)*pow(max(wave,0.),5.);
    `,
      )
  }
  const fire = sparks(THREE, 'lava', 36)
  fire.scale.set(2, 3.8, 0.56)
  fire.position.y = 0.2
  gate.add(glow, fire)
  gate.position.set(x, 0, z)
  world.group.add(gate)
  world.spawners.push({ x, z, timer: SPAWN_TIME, bigTimer: BIG_SPAWN_TIME, glow })
}

// Z respawnow co jakis czas wychodza nowe potwory
export function updateSpawners(dt: number) {
  for (const spawner of game.current.spawners) {
    spawner.glow.material.opacity = 0.55 + Math.sin(performance.now() / 200) * 0.25
    spawner.timer -= dt
    spawner.bigTimer -= dt
    if (spawner.timer <= 0) {
      spawner.timer = SPAWN_TIME
      spawnFrom(spawner, 'normal')
    }
    if (spawner.bigTimer <= 0) {
      spawner.bigTimer = BIG_SPAWN_TIME
      spawnFrom(spawner, 'big') // wielki potwor
    }
  }
}

function spawnFrom(spawner: Spawner, typeName: string) {
  if (game.current.monsters.length >= MAX_MONSTERS) return
  const monster = addMonster(game.current, typeName, spawner.x, spawner.z)
  monster.scale.setScalar(0.1) // wyrasta z bramy
}
