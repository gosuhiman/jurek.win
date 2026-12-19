import { summit } from './alpine.ts'
import { sparks } from '../../../graphics/particles.ts'
import { flowTexture, lavaGLSL } from '../../../graphics/magma.ts'
import { crystal } from './gems.ts'
import * as THREE from 'three'
import { mine, box } from './mine.ts'
import { random } from './scene.ts'

const ground = box(mine, 0x372039, 0, -32, 1, 50, -3)
// Procedural rock grain and glints, in local space so they move with each seam.
const rockMaterial = new THREE.ShaderMaterial({
  uniforms: { tint: { value: new THREE.Color() }, time: { value: 0 } },
  vertexShader: `
    varying vec3 localPos;
    varying vec3 face;
    void main() {
      localPos = position;
      face = normalMatrix * normal;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }`,
  fragmentShader: `
    varying vec3 localPos;
    varying vec3 face;
    uniform vec3 tint;
    uniform float time;
    float hash(vec2 p) { return fract(sin(dot(p,vec2(41.3,289.1))) * 43758.54); }
    float grain(vec2 p) {
      vec2 i = floor(p), f = smoothstep(0.,1.,fract(p));
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
    }
    void main() {
      vec2 p = localPos.xy * 5. + localPos.z;
      float stone = .45 + grain(p)*.45 + grain(p*4.)*.25;
      float light = .4 + .95*max(0.,dot(normalize(face),normalize(vec3(-.5,.7,.6))));
      float shine = pow(max(0.,dot(normalize(face),normalize(vec3(.4*sin(time),.65,1.)))),24.);
      gl_FragColor = vec4(tint * stone * light + .25 * shine, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
})
const rock = new THREE.DodecahedronGeometry(1, 0)
const columns = 12
const blocks = Array.from({ length: columns * 4 }, (_, i) => {
  const block = new THREE.Group()
  mine.add(block)
  const row = Math.floor(i / columns)
  const slab = new THREE.Mesh(rock, rockMaterial.clone())
  slab.scale.set(9, 9, 5)
  slab.rotation.set(random(-0.4, 0.4), random(-0.5, 0.5), random(-1, 1))
  block.add(slab)
  if (!row) box(block, 0x86cc36, 0, 5, 12.2, 2.5, 0, 10)
  for (let j = 0; j < 5; j++) {
    const ore = crystal()
    ore.position.set((j - 2) * 1.8, random(-1, 1) + j * 0.6 - 1, 4)
    ore.rotation.set(Math.random(), Math.random(), Math.random())
    ore.scale.set(random(1, 2.4), random(1.3, 3), 1.8)
    block.add(ore)
  }
  block.position.y = row === 3 ? 47 : -14 - 12 * row
  block.userData = { fraction: (((i % columns) + 0.5) * 2) / columns - 1, ready: 0, ceiling: row === 3 }
  const meter = new THREE.Group()
  mine.add(meter)
  meter.visible = false
  box(meter, 0x14142e, 0, 0, 10, 1.8)
  block.userData.fill = box(meter, 0xffcb29, 0, 0.15, 9.5, 1.15, 0.7)
  block.userData.meter = meter
  return block
})

const forest = Array.from({ length: 18 }, (_, i) => {
  const tree = new THREE.Group()
  mine.add(tree)
  box(tree, 0x55293d, 0, 4, 2, 11, 0, 2)
  for (let j = 0; j < 3; j++) {
    const top = new THREE.Mesh(
      new THREE.ConeGeometry(6 - j, 10, 8),
      new THREE.MeshLambertMaterial({ color: [0x155361, 0x21736c, 0x389378][j], flatShading: true }),
    )
    top.position.y = 8 + j * 4
    tree.add(top)
  }
  tree.scale.setScalar(random(0.45, 1.1))
  tree.position.set(0, -12, -18 - (i % 3))
  return tree
})
const backWall = new THREE.Mesh(
  new THREE.PlaneGeometry(1, 120),
  new THREE.ShaderMaterial({
    uniforms: { convection: { value: flowTexture(THREE) }, seconds: { value: 0 }, depthLevel: { value: 0 } },
    vertexShader: `
    varying vec2 world;
    void main() {
      world = (modelMatrix * vec4(position, 1.)).xy;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }`,
    fragmentShader: `
    varying vec2 world;
    uniform float depthLevel;
    ${lavaGLSL}
    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }
    float noise(vec2 p) {
      vec2 i = floor(p), f = smoothstep(0., 1., fract(p));
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
    }
    void main() {
      float t = seconds;
      float x = world.x;
      float y = world.y + 17.;
      bool lava = depthLevel > 2.5;
      float pool = lava ? 7. + sin(x*.23+t)*.55 + noise(vec2(x*.4,t)) : 0.;
      float h = max(0., y-pool);
      float heat = exp(-h/(6.+depthLevel*4.));
      vec3 color = vec3(.009,.005,.028) + heat * vec3(.41,.026,.004);
      // Rising tongues of flame bend sideways as they climb.
      vec2 p = vec2(x*.17, h*.095-t*1.6);
      p.x += .65*noise(p*1.8) + .18*sin(h*.4+t*3.);
      float plume = .7*noise(p) + .3*noise(2.6*p);
      float fire = plume - h/(13.+depthLevel*8.);
      color = mix(color, vec3(.85,.055,.003), smoothstep(.19,.28,fire));
      color = mix(color, vec3(1.,.51,.025), smoothstep(.36,.65,fire));
      vec2 sparks = vec2(x*.17 + .14*sin(t*2.+y*.21), y*.14-t*.94);
      float seed = hash(floor(sparks));
      float dist = length((fract(sparks)-vec2(.2+.6*seed,.5))*vec2(1.,.55));
      color += vec3(1.,.4,.04)*(1.-smoothstep(.012,.065,dist))*step(.59,seed)*heat*2.;
      if (lava && y < pool) {
        color=magma(vec2(x*.065,y*.23));
        color += vec3(1.,.59,.05)*(1.-smoothstep(0.,.65,pool-y));
      }
      gl_FragColor = vec4(color,1.);
      #include <colorspace_fragment>
    }`,
  }),
)
backWall.position.z = -50
mine.add(backWall)
const cinders = sparks(THREE, 'lava', 240)
cinders.position.set(0, -10, -45)
cinders.scale.set(200, 24, 1)
mine.add(cinders)
const peaks = Array.from({ length: 9 }, (_, i) => {
  const peak = new THREE.Group()
  mine.add(peak)
  const height = 22 + ((i * 13) % 21)
  peak.add(summit(i, height))
  if (i % 2 === 0) {
    const cloud = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(1, 1),
      new THREE.MeshLambertMaterial({ name: 'Snow', color: 0xe4f6ff }),
      7,
    )
    for (let k = 0; k < 7; k++) {
      const size = 1.4 + Math.sin(i + k * 7) * 0.89
      cloud.setMatrixAt(
        k,
        new THREE.Matrix4().makeScale(5, size, 2).setPosition(3 * k - 9, 43 + (i % 5) * 2 + size, -12),
      )
    }
    peak.add(cloud)
  }
  peak.position.set(0, -9, -42 + (i % 2) * 4)
  return peak
})
const house = new THREE.Group()
mine.add(house)
box(house, 0xe6904e, 0, 9, 23, 18, -4, 9)
box(house, 0x512849, 0, 6, 6, 12, 1)
for (const x of [-7, 7]) box(house, 0xffee74, x, 10, 4, 5, 1)
for (const x of [-7, 7]) {
  box(house, 0x803b43, x, 10, 0.44, 5.1, 1.25)
  box(house, 0x803b43, x, 10, 4.1, 0.44, 1.25)
  box(house, 0xffdb97, x, 7.36, 5.2, 0.56, 1.45)
}
box(house, 0x923b35, 0, 17.55, 28, 1.1, -4, 15.6)
box(house, 0x71354b, 7, 23, 3, 7, -4, 3)
box(house, 0xb85b53, 7, 26.5, 4, 1, -4, 4)
const roof = new THREE.Mesh(
  new THREE.ConeGeometry(20, 11, 4),
  new THREE.MeshLambertMaterial({ color: 0xd43a44 }),
)
roof.rotation.y = Math.PI / 4
roof.position.y = 23
roof.scale.z = 0.55
roof.position.z = -4
house.rotation.y = -0.32
house.add(roof)
export { cinders, blocks, forest, peaks, backWall, columns, ground, house }
