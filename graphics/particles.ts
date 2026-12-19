import type * as Three from 'three'

export const seconds = { value: 0 }
const fields = new Map<string, Three.Points<Three.BufferGeometry, Three.ShaderMaterial>>()

// One draw per emitter. Positions are stable seeds, motion runs entirely on the GPU.
export function sparks(T: typeof Three, kind: 'lava' | 'beam' | 'acid', count: number) {
  const key = kind + count
  const cached = fields.get(key)
  if (cached) return cached.clone()
  const data = new Float32Array(count * 3)
  for (let i = 0; i < data.length; i++) {
    const h = Math.sin(i * 42.91 + 4) * 5023.49
    data[i] = h - Math.floor(h)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(data, 3))
  const laser = kind === 'beam'
  const material = new T.ShaderMaterial({
    uniforms: {
      seconds,
      tint: { value: new T.Color(kind === 'acid' ? 0x6fff47 : laser ? 0xff5940 : 0xff781a) },
    },
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
 uniform float seconds;
 varying float life;
 void main(){
   vec3 seed=position;
   float t=fract(seed.x+seconds*(.48+.38*seed.z)*${laser ? '3.' : '1.'});
   float a=seed.z*6.28318;
   life=sin(3.14159*t);
   vec3 p;
   ${
     laser
       ? `
    float r=t*(.35+.65*seed.y);
    p=vec3(cos(a)*r,(seed.y-.5)*(.98-.11*t),sin(a)*r);
   `
       : `
    p=vec3(seed.y-.5+.036*sin(t*4.+a),t*(.33+.67*seed.y),seed.z-.5+.04*t);
   `
   }
   vec4 view=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*view;
   float scale=projectionMatrix[2][3]==0.?1.:min(2.,11./max(1.,-view.z));
   gl_PointSize=max(1.,scale*(3.+seed.y*7.)*life);
 }`,
    fragmentShader: `
 uniform vec3 tint;
 varying float life;
 void main(){
   vec2 q=gl_PointCoord*2.-1.;
   float glow=max(0.,1.-length(q));
   float hot=max(0.,1.-length(q*vec2(2.6,1.)));
   gl_FragColor=vec4(mix(tint,vec3(1.,.96,.62),hot),life*(hot+glow*glow*.84));
   #include <colorspace_fragment>
 }`,
  })
  const points = new T.Points(geometry, material)
  geometry.boundingSphere = new T.Sphere(new T.Vector3(), 1.4)
  points.renderOrder = 3
  fields.set(key, points)
  return points.clone()
}
