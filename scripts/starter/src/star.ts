import * as T from 'three'
import { part, oval } from './models.ts'

function glow() {
  const light = new T.Mesh(
    new T.PlaneGeometry(5, 5),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 p;
 void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 p;
 void main(){
   float d=length(p);
   float rays=pow(.5+.5*cos(10.*atan(p.y,p.x+.00001)),6.);
   float halo=(.47+.21*rays)*pow(1.-smoothstep(.3,2.4,d),2.);
   gl_FragColor=vec4(1.,.68,.22,halo);
 }`,
    }),
  )
  light.position.z = -0.42
  return light
}

export function star() {
  const target = new T.Group()
  const outline = new T.Shape()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.485 : 0.94,
      a = (i * Math.PI) / 5
    const x = r * Math.sin(a),
      y = r * Math.cos(a)
    if (i === 0) outline.moveTo(x, y)
    else outline.lineTo(x, y)
  }
  outline.closePath()
  const geometry = new T.ExtrudeGeometry(outline, {
    depth: 0.12,
    bevelSize: 0.082,
    bevelThickness: 0.092,
    bevelSegments: 4,
  })
  const rim = part(target, geometry, 0xff9832, 0, 0, -0.1)
  rim.material.emissive.setHex(0xa74306)
  const face = part(target, geometry, 0xffdb40, 0, 0, 0.033)
  face.scale.setScalar(0.87)
  face.material.emissive.setHex(0x995600)
  const halo = glow()
  target.add(halo)
  for (const s of [-1, 1]) {
    oval(target, 0x391338, s * 0.211, 0.03, 0.225, 0.054, 0.096, 0.044)
    oval(target, 0xffffff, s * 0.211 - 0.008, 0.065, 0.266, 0.017, 0.024, 0.009)
    oval(target, 0xff7153, s * 0.312, -0.084, 0.225, 0.083, 0.045, 0.02)
  }
  const smile = new T.TorusGeometry(0.082, 0.019, 6, 12, Math.PI)
  part(target, smile, 0x481837, 0, -0.055, 0.231).rotation.z = Math.PI
  return { target, halo }
}
