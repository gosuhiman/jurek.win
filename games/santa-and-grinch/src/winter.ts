import * as T from 'three'
const canvas = document.createElement('canvas')
canvas.width = canvas.height = 256
const ink = canvas.getContext('2d')!
ink.fillStyle = '#fff3ed'
ink.fillRect(0, 0, 256, 256)
for (let y = 0; y < 256; y += 24) {
  ink.fillStyle = '#b78485'
  ink.fillRect(0, y, 256, 3)
  ink.fillStyle = '#ffffff'
  ink.fillRect(0, y + 3, 256, 3)
}
export const siding = new T.CanvasTexture(canvas)
siding.colorSpace = T.SRGBColorSpace
siding.anisotropy = 4

export const frostTime = { value: 0 }
export const ice = new T.MeshStandardMaterial({ color: 0x669bd4, roughness: 0.36 })
ice.onBeforeCompile = (shader) => {
  shader.uniforms.frostTime = frostTime
  shader.vertexShader =
    'varying vec2 icePos;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nicePos=position.xz*vec2(length(modelMatrix[0].xyz),length(modelMatrix[2].xyz));',
    )
  shader.fragmentShader =
    'varying vec2 icePos;uniform float frostTime;\n' +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
 float flecks=fract(sin(dot(floor(icePos*5.),vec2(71.1,13.3)))*4157.3);
 vec2 p=fract(icePos*5.)-.5;
 float star=max(0.,1.-length(p)*2.)*smoothstep(.963,1.,flecks);
 diffuseColor.rgb+=.02*sin(icePos.y*3.+icePos.x*1.6)+star*(.6+.5*sin(frostTime*3.+flecks*324.));
 `,
    )
}
