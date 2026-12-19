import * as T from 'three'
import { seconds } from '../../../graphics/particles.ts'

// Paint an equirectangular strip once. Clouds can drift through the wrap seam.
function cloudBanks() {
  const canvas = document.createElement('canvas')
  canvas.width = 4096
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  let seed = 127
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < 116; i++) {
    const x = random() * 4096,
      y = 502 - random() ** 1.5 * 482
    const span = 26 + random() * 153
    const h = (4 + random() * 24) * (1.2 - y / 780)
    const lobes = Array.from({ length: 11 }, (_, k) => [k / 5 - 1, 0.2 + random() * 0.8])
    for (const shift of [-4096, 0, 4096]) {
      ctx.save()
      ctx.translate(x + shift, y)
      ctx.scale(span, h)
      ctx.beginPath()
      ctx.moveTo(-1.35, 0)
      for (const [u, a] of lobes) {
        ctx.quadraticCurveTo(u - 0.08, -a * 1.35 * (1 - u * u), u + 0.08, -a * 0.52 * (1 - u * u))
      }
      ctx.lineTo(1.34, 0.04)
      ctx.lineTo(0.18, 0.17)
      ctx.closePath()
      const shade = ctx.createLinearGradient(0, -1, 0, 0.2)
      shade.addColorStop(0, '#6d408c88')
      shade.addColorStop(0.7, '#ff778ec4')
      shade.addColorStop(1, '#ffcd88eb')
      ctx.fillStyle = shade
      ctx.fill()
      ctx.fillStyle = '#ffb18fad'
      ctx.fillRect(-0.85, 0.32, 1.14, 0.065)
      ctx.restore()
    }
  }
  const map = new T.CanvasTexture(canvas)
  map.wrapS = T.RepeatWrapping
  return map
}
const clouds = cloudBanks()
const skyMaterial = new T.ShaderMaterial({
  uniforms: { clouds: { value: clouds }, seconds },
  depthWrite: false,
  side: T.BackSide,
  vertexShader: `
 varying vec3 ray;
 void main(){
  ray=position;
  vec4 projected=projectionMatrix*vec4(mat3(viewMatrix)*ray,1.);
  gl_Position=projected.xyww;
 }`,
  fragmentShader: `
 uniform sampler2D clouds;
 uniform float seconds;
 varying vec3 ray;
 float hash(vec2 p){return fract(sin(dot(p,vec2(54.31,7.17)))*32514.1);}
 void main(){
  vec3 d=normalize(ray);
  float h=max(0.,d.y);
  vec2 uv=vec2(atan(d.x,-d.z)/6.283185+.5,h*1.54);
  vec3 sky=mix(vec3(1.,.61,.38),vec3(.75,.205,.48),smoothstep(.0,.17,h));
  sky=mix(sky,vec3(.155,.075,.385),smoothstep(.09,.38,h));
  sky=mix(sky,vec3(.026,.02,.155),smoothstep(.36,.8,h));
  float r=length(d-normalize(vec3(-.18,.103,-1.)));
  sky+=vec3(.72,.45,.09)*exp(-6.3*r);
  float lum=hash(floor(uv*vec2(1000.,110.)));
  float star=1.-smoothstep(.02,.27,length(fract(uv*vec2(1000.,110.))-.5));
  sky+=step(.976,lum)*star*smoothstep(.12,.34,h)*(.65+.25*sin(seconds*2.+lum*800.));
  float altitude=(d.y-.11)*5.+.5;
  float bands=smoothstep(.0,.055,fract(altitude*11.)-max(0.,.48-altitude));
  vec3 sun=mix(vec3(1.,.32,.19),vec3(1.,1.,.74),smoothstep(.02,.84,altitude));
  sky=mix(sky,sun,(1.-smoothstep(.103,.105,r))*max(bands,step(.49,altitude)));
  vec4 cloud=texture2D(clouds,uv+vec2(seconds*.00048,0.));
  sky=mix(sky,cloud.rgb,.81*cloud.a*smoothstep(.08,.27,r)*smoothstep(.01,.05,h)*(1.-smoothstep(.5,.63,h)));
  float ridge=.037+.014*sin(uv.x*142.)+.019*sin(uv.x*277.)+.009*cos(uv.x*607.);
  sky=mix(vec3(.96,.50,.41),sky,smoothstep(ridge-.002,ridge+.002,h));
  gl_FragColor=vec4(sky,1.);
 }`,
})
export function sunset() {
  const dome = new T.Mesh(new T.SphereGeometry(1, 48, 20), skyMaterial)
  dome.frustumCulled = false
  dome.renderOrder = -10
  return dome
}
