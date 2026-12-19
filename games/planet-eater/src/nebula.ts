import * as T from 'three'
export function nebula() {
  const sky = new T.ShaderMaterial({
    depthWrite: false,
    vertexShader: `varying vec2 p;
 void main(){p=position.xy*.082;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 p;
 float hash(vec2 v){
   vec3 q=fract(v.xyx*.1031);q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
 float gas(vec2 v){
   vec2 i=floor(v),f=smoothstep(0.,1.,fract(v));
   return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 float dust(vec2 v){
   float d=0.;
   float weight=.54;
   for(int i=0;i<5;i++){
     d+=weight*gas(v);v=mat2(1.7,-1.2,1.2,1.7)*v+9.;weight*=.5;
   }
   return d;
 }
 void main(){
   vec2 q=p+vec2(.8,2.);
   float curl=dust(q*1.7);
   float cloud=dust(q*2.+curl*2.);
   float lane=abs(p.y-.38*p.x+curl*2.-.74);
   float ridge=exp(-2.*lane);
   vec3 glow=mix(vec3(.029,.24,.46),vec3(.36,.043,.4),smoothstep(.15,.83,curl));
   vec3 sky=vec3(.003,.004,.023)+glow*cloud*cloud*(.16+ridge*1.6);
   gl_FragColor=vec4(sky,1.);
   #include <colorspace_fragment>
 }`,
  })
  const veil = new T.Mesh(new T.PlaneGeometry(512, 512), sky)
  veil.position.z = -35
  veil.renderOrder = -100
  return veil
}
