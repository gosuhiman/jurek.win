import type * as Three from 'three'
import { sparks, seconds } from './particles.ts'

const paints = new Map<number, Three.ShaderMaterial>()
function plasma(T: typeof Three, color: number) {
  const cached = paints.get(color)
  if (cached) return cached
  const material = new T.ShaderMaterial({
    uniforms: { seconds, tint: { value: new T.Color(color) } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
 varying vec2 coord;
 varying float facing;
 void main(){
   vec4 view=modelViewMatrix*vec4(position,1.);
   vec3 axis=normalize(mat3(modelViewMatrix)*vec3(0.,1.,0.));
   vec3 side=view.xyz-axis*dot(view.xyz,axis);
   facing=dot(normalize(normalMatrix*normal),normalize(-side));
   coord=uv;
   gl_Position=projectionMatrix*view;
 }`,
    fragmentShader: `
 varying vec2 coord;
 varying float facing;
 uniform float seconds;
 uniform vec3 tint;
 void main(){
   float d=sqrt(max(0.,1.-facing*facing));
   float pulse=sin(coord.y*46.-seconds*21.);
   float core=1.-smoothstep(.16,.33+.035*pulse,d);
   float thread=pow(.5+.5*cos(coord.x*18.85+coord.y*36.-seconds*10.),9.);
   float ends=pow(abs(coord.y*2.-1.),9.);
   float haze=exp(-2.45*d)*(1.+thread+.4*pulse)+ends*.6;
   vec3 light=mix(tint,vec3(1.,.96,.8),core)+thread*tint*.45;
   gl_FragColor=vec4(light,clamp(core+haze,0.,1.)*(1.-smoothstep(.72,1.,d)));
   #include <colorspace_fragment>
 }`,
  })
  paints.set(color, material)
  return material
}

export function laser(T: typeof Three, length: number, radius: number, color = 0xff1035) {
  const beam = new T.Mesh(
    new T.CylinderGeometry(radius * 3, radius * 3, length, 32, 1, true),
    plasma(T, color),
  )
  const spray = sparks(T, 'beam', 42)
  spray.scale.set(radius * 7, length, radius * 7)
  beam.renderOrder = 2
  beam.add(spray)
  return beam
}
