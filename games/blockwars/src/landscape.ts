import * as T from 'three'

// A tile of voxel-sized flecks. Reuse it for grass, sand and stone.
const texels = new Uint8Array(64 * 64 * 4)
for (let i = 0; i < 4096; i++) {
  const light = 218 + Math.floor(34 * Math.sin(i * i * 16.17))
  texels.set([light, light, light, 255], i * 4)
}
const map = new T.DataTexture(texels, 64, 64)
map.magFilter = T.NearestFilter
map.minFilter = T.LinearMipmapLinearFilter
map.generateMipmaps = true
map.wrapS = map.wrapT = T.RepeatWrapping
map.repeat.set(8, 8)
map.needsUpdate = true
export const tide = { value: 0 }
export function terrain(color: number, water = false) {
  const mat = new T.MeshStandardMaterial({ color, map })
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.tide = tide
    shader.fragmentShader =
      'uniform float tide;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
 #include <map_fragment>
 vec2 p=vMapUv*15.;
 ` +
          (water
            ? `
 float swell=sin(p.x*2.+tide+sin(p.y*3.))+cos(p.y*4.-tide*1.3);
 diffuseColor.rgb+=vec3(.42,.76,.83)*smoothstep(1.55,2.,swell);
 `
            : `
 vec2 cell=abs(fract(p)-.5);
 diffuseColor.rgb*=1.-.11*smoothstep(.45,.5,max(cell.x,cell.y));
 diffuseColor.rgb*=.91+.12*sin(floor(p.x)*2.1+floor(p.y)*.9);
 `),
      )
  }
  mat.customProgramCacheKey = () => (water ? 'sea' : 'land')
  return mat
}
