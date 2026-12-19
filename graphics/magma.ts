import type * as Three from 'three'
import { seconds } from './particles.ts'
import { pixels, size } from './patterns.ts'
let heat: Three.DataTexture | undefined
export function flowTexture(T: typeof Three) {
  if (!heat) {
    heat = new T.DataTexture(pixels('flame'), size, size)
    heat.wrapS = heat.wrapT = T.RepeatWrapping
    heat.generateMipmaps = true
    heat.magFilter = T.LinearFilter
    heat.minFilter = T.LinearMipmapLinearFilter
    heat.needsUpdate = true
  }
  return heat
}

// Two flows pull the crust apart. A hot border fades to obsidian at the center of each raft.
export const lavaGLSL = `
 uniform sampler2D convection;
 uniform float seconds;
 vec3 magma(vec2 p){
   vec2 drift=vec2(.036,-.052)*seconds;
   vec2 twist=vec2(texture2D(convection,p*.42+drift).r,texture2D(convection,p*.62-drift.yx).r);
   vec2 q=p+.52*twist+drift;
   float f=texture2D(convection,q).r;
   float detail=texture2D(convection,q*2.7-drift*2.).r;
   float rock=f*.78+detail*.22;
   float edge=max(.012,fwidth(rock));
   float crust=smoothstep(.53-edge,.565+edge,rock);
   vec3 coal=mix(vec3(.048,.006,.016),vec3(.39,.024,.009),detail);
   vec3 melt=mix(vec3(1.,.92,.17),vec3(1.,.065,.001),smoothstep(.24,.54,rock));
   float crack=1.-smoothstep(.0,.032+edge,abs(rock-.42));
   return mix(melt,coal,crust)+vec3(.52,.28,.035)*crack;
 }`
export function molten(T: typeof Three, material: Three.MeshStandardMaterial) {
  const map = flowTexture(T)
  if (!material.map) material.map = map
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { seconds, convection: { value: map } })
    shader.fragmentShader =
      lavaGLSL +
      '\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 outgoingLight=magma(vMapUv)*(.86+.19*diffuseColor.r);
 #include <opaque_fragment>`,
      )
  }
}
