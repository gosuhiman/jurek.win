import { seconds } from './particles.ts'
import type * as Three from 'three'
import { pixels, size, type Finish } from './patterns.ts'

type Engine = typeof Three
type MeshPaint =
  Three.MeshBasicMaterial | Three.MeshStandardMaterial | Three.MeshPhongMaterial | Three.MeshLambertMaterial
const named: Record<string, Finish> = {
  Glass: 'glass',
  Hull: 'steel',
  Deck: 'oak',
  Elixir: 'energy',
  Trim: 'steel',
  Hot: 'flame',
  Jet: 'energy',
  Skin: 'skin',
  Blush: 'skin',
  Horn: 'rock',
  Azure: 'glass',
  Snow: 'snow',
  SnowBrick: 'brick',
  Needles: 'grass',
  Tyre: 'rubber',
  Frost: 'ice',
  Metal: 'steel',
  Stone: 'rock',
  Spectre: 'energy',
  Crystal: 'ice',
  Crate: 'crate',
  Drum: 'drum',
  Ball: 'beach',
  Turf: 'turf',
}
type Profile = { base: Finish; palette: Partial<Record<Finish, number[]>> }

function finishLibrary(T: Engine) {
  const maps = new Map<string, Three.Texture>()
  return (kind: Finish, x = 1, y = 1): Three.Texture => {
    const key = kind + '-' + x + '-' + y
    const saved = maps.get(key)
    if (saved) return saved
    const original = maps.get(kind + '-1-1')
    const map = original ? original.clone() : new T.DataTexture(pixels(kind), size, size)
    map.name = kind
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.repeat.set(x, y)
    map.magFilter = kind === 'voxel' ? T.NearestFilter : T.LinearFilter
    map.minFilter = T.LinearMipmapLinearFilter
    map.generateMipmaps = true
    map.anisotropy = 4
    map.needsUpdate = true
    maps.set(key, map)
    return map
  }
}

// A few handmade hulls and imported props only have positions and normals.
// Project onto the dominant plane per triangle so even vertical faces have UVs.
function unwrap(T: Engine, mesh: Three.Mesh) {
  if (mesh.geometry.attributes.uv) return
  const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry
  const p = g.attributes.position
  const uv = new T.BufferAttribute(new Float32Array(p.count * 2), 2)
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3()
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i)
    b.fromBufferAttribute(p, i + 1).sub(a)
    c.fromBufferAttribute(p, i + 2).sub(a)
    const normal = b.cross(c)
    const x = Math.abs(normal.x),
      y = Math.abs(normal.y),
      z = Math.abs(normal.z)
    for (let j = i; j < i + 3; j++) {
      uv.setXY(j, x > y && x > z ? p.getZ(j) : p.getX(j), y >= x && y > z ? p.getZ(j) : p.getY(j))
    }
  }
  g.setAttribute('uv', uv)
  mesh.geometry = g
}

export function surfaces(T: Engine, profile: Profile) {
  const texture = finishLibrary(T)
  const unwrapped = new WeakMap<Three.BufferGeometry, Three.BufferGeometry>()
  const colors = new Map<number, Finish>()
  for (const [kind, values] of Object.entries(profile.palette)) {
    for (const color of values) colors.set(color, kind as Finish)
  }
  function apply(obj: Three.Mesh, mat: MeshPaint | Three.ShaderMaterial) {
    if (!('map' in mat) || mat.map) return
    const kind = named[mat.name] ?? colors.get(mat.color.getHex()) ?? profile.base
    const length = Math.max(Math.abs(obj.scale.x), Math.abs(obj.scale.z))
    const repeats = kind === 'turf' ? 64 : length > 80 ? 32 : length > 20 ? 6 : 1
    mat.map = texture(kind, repeats, repeats)
    if ('emissiveMap' in mat && !mat.emissiveMap) mat.emissiveMap = mat.map
    if (
      'bumpMap' in mat &&
      !mat.bumpMap &&
      ['rock', 'brick', 'oak', 'cloth', 'snow', 'rubber'].includes(kind)
    ) {
      mat.bumpMap = mat.map
      mat.bumpScale = kind === 'cloth' ? 0.012 : 0.045
    }
    mat.needsUpdate = true
  }
  function paint(obj: Three.Object3D) {
    if (obj instanceof T.Points && obj.material instanceof T.PointsMaterial) {
      if (!obj.material.map) {
        obj.material.map = texture('spark')
        obj.material.transparent = true
        obj.material.depthWrite = false
        obj.material.needsUpdate = true
      }
      return
    }
    if (!(obj instanceof T.Mesh)) return
    if (!obj.geometry.attributes.uv && !(obj.material instanceof T.ShaderMaterial)) {
      const original = obj.geometry
      const ready = unwrapped.get(original)
      if (ready) obj.geometry = ready
      else {
        unwrap(T, obj)
        unwrapped.set(original, obj.geometry)
      }
    }
    if (Array.isArray(obj.material)) {
      for (const mat of obj.material) apply(obj, mat)
    } else apply(obj, obj.material)
  }
  return (scene: Three.Scene) => {
    seconds.value = performance.now() / 1000
    scene.traverseVisible(paint)
  }
}
