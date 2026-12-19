import { laser } from '../../../graphics/laser.ts'
import * as T from 'three'
import { cube, scene, part, white } from './scene.ts'

const warning = part(scene, 0xff1649, 0, 0.055, -3, 2.94, 0.02, 16, cube, true)
warning.material.transparent = true
const beam = laser(T, 8, 0.14)
beam.rotation.z = Math.PI / 2
beam.position.y = 0.65
scene.add(beam)
warning.material.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <color_fragment>',
    `
 float x=abs(vMapUv.x-.5);
 float chevron=step(.73,fract(vMapUv.y*8.-x*1.8));
 diffuseColor.rgb+=vec3(.3,.34,.12)*(chevron+step(.44,x));
 `,
  )
}
const snowGeo = new T.BufferGeometry()
const flakes = Float32Array.from({ length: 3900 }, (_, i) =>
  i % 3 === 0 ? Math.random() * 48 - 24 : i % 3 === 1 ? Math.random() * 22 : Math.random() * 60 - 50,
)
snowGeo.setAttribute('position', new T.BufferAttribute(flakes, 3))
scene.add(new T.Points(snowGeo, new T.PointsMaterial({ color: white, size: 0.074 })))
export { beam, warning, snowGeo, flakes }
