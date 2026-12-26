import * as T from 'three'
export function glow() {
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
   gl_FragColor=vec4(.12,.94,1.,halo);
 }`,
    }),
  )
  light.position.z = -0.42
  return light
}
