import * as T from 'three'

// A distant sky stays behind the world even as its camera moves.
export function nightSky() {
  const uniforms = { time: { value: 0 }, aspect: { value: 1 } }
  const paint = new T.ShaderMaterial({
    uniforms,
    depthWrite: false,
    depthTest: false,
    vertexShader: `
    varying vec2 screen;
    void main(){
      screen=uv;
      gl_Position=vec4(position.xy,1.,1.);
    }`,
    fragmentShader: `
    varying vec2 screen;
    uniform float time;
    uniform float aspect;
    float hash(vec2 p){
      vec3 q=fract(p.xyx*.1031); q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float stars(vec2 p){
      vec2 cell=floor(p);
      float seed=hash(cell);
      vec2 d=abs(fract(p)-.2-.6*vec2(seed,hash(cell+12.)));
      float dotLight=.001/(.001+dot(d,d));
      float crossLight=exp(-19.*(d.x+d.y)-1400.*d.x*d.y);
      return (dotLight+crossLight)*smoothstep(.57,.98,seed)*(.74+.26*sin(time*2.+seed*89.));
    }
    float ridge(float x){
      return .06*sin(x*8.)+.032*cos(x*21.)+.017*sin(x*36.)+.005*sin(x*72.);
    }
    void main(){
      vec2 p=vec2((screen.x-.5)*aspect,screen.y);
      float y=p.y;
      vec3 dusk=mix(vec3(1.,.51,.39),vec3(.39,.17,.55),smoothstep(.23,.66,y));
      vec3 sky=mix(dusk,vec3(.043,.047,.237),smoothstep(.44,.96,y));
      float arc=.78+.09*sin(p.x*4.+time*.17)+.038*sin(p.x*9.-time*.23);
      float thread=.65+.23*sin(p.x*69.+y*4.)+.12*cos(p.x*101.-time*.52);
      float veil=exp(-abs(y-arc)*12.)*smoothstep(-.02,.04,y-arc+.02)*thread;
      sky+=vec3(.035,.67,.59)*veil;
      sky+=vec3(1.,.91,.73)*(stars(p*14.)+.57*stars(p*33.));
      float edge=min(.2,p.x*p.x*.32);
      float high=.32+ridge(p.x+3.)+edge;
      float low=.21+ridge(p.x*1.3)+edge;
      sky=mix(sky,vec3(.47,.28,.59),1.-smoothstep(high,high+.003,y));
      sky=mix(sky,vec3(.246,.181,.423),1.-smoothstep(low,low+.003,y));
      float pine=abs(fract(p.x*29.)-.5);
      float trees=.136+ridge(p.x*1.8-4.)+edge-.115*pine+.061*hash(vec2(floor(p.x*29.),0.));
      sky=mix(sky,vec3(.084,.086,.237),1.-smoothstep(trees,trees+.003,y));
      gl_FragColor=vec4(sky+(hash(gl_FragCoord.xy)-.5)*.019,1.);
    }`,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), paint)
  mesh.frustumCulled = false
  mesh.renderOrder = -10
  return { mesh, uniforms }
}
