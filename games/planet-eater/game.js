const T = THREE
const $ = s => document.querySelector(s)
const renderer = new T.WebGLRenderer({antialias:true,alpha:true})
document.body.appendChild(renderer.domElement)
const scene = new T.Scene()
const camera = new T.OrthographicCamera(-1,1,1,-1,.1,100)
camera.position.z = 40
scene.add(new T.HemisphereLight(0xfffaff,0x8480ff,1.55))
const sun = new T.DirectionalLight(0xfff4e3,2.25)
sun.position.set(-4,6,4)
scene.add(sun)
const names = ['Meteoryt','Merkury','Mars','Wenus','Ziemia','Neptun','Uran','Saturn','Jowisz','Czarna dziura','Słońce','Galaktyka']
const colors = [0x997976,0xc0a599,0xf25b32,0xffbe56,0x1689fd,0x475cff,0x56ddd9,0xfaca86,0xe68c62,0x03010d,0xffb414]
const random = (a,b)=>a+Math.random()*(b-a)
const tau = Math.PI*2
const solid = color=>new T.MeshBasicMaterial({color})
const painted = color=>new T.MeshStandardMaterial({color})
function add(parent,geo,mat,x=0,y=0,z=0){
  const mesh = new T.Mesh(geo,mat)
  mesh.position.set(x,y,z)
  parent.add(mesh)
  return mesh
}
function ring(parent,r,w,color,opacity=1){
  const mat = solid(color)
  mat.transparent=true
  mat.opacity=opacity
  mat.side=T.DoubleSide
  mat.depthWrite=false
  return add(parent,new T.RingGeometry(r,r+w,96),mat)
}
function cloud(count,point,size){
  const geometry=new T.BufferGeometry()
  const pos=[],rgb=[]
  for(let i=0;i<count;i++){
    const [x,y,z,c]=point(i)
    pos.push(x,y,z)
    rgb.push(...new T.Color(c).toArray())
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  return new T.Points(geometry,new T.PointsMaterial({vertexColors:true,size,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
}
const stars=cloud(4600,i=>[random(-50,50),random(-50,50),-15,
  [0x5264ac,0xacc7ff,0xffffff,0x696ab3][i%4]],1.8)
scene.add(stars)
function makeModel(type){
  const group=new T.Group()
  if(type===-1){
    add(group,new T.SphereGeometry(.45,16,16),painted(0xffffff)).scale.y=1.86
    add(group,new T.ConeGeometry(.42,.56,24),painted(0xff3458),0,.65)
    add(group,new T.SphereGeometry(.24,16,12),solid(0x2884cc),0,.08,.37)
    for(const side of [-1,1]) add(group,new T.ConeGeometry(.22,.62,8),painted(0xff3458),side*.4,-.44)
    add(group,new T.ConeGeometry(.24,.62,10),solid(0xffbc36),0,-.96).rotation.z=Math.PI
  }else if(type===11){
    group.add(cloud(12000,i=>{
      const r=Math.random()**1.5
      const a=i%4*tau/4+r*6+random(-.36,.36)
      return [r*Math.cos(a),r*Math.sin(a)*.75,random(-.05,.05),r<.2?0xffdc91:i%2?0x8e84ff:0x72efff]
    },3))
  }else if(type===0){
    const geo=new T.IcosahedronGeometry(1,2)
    const p=geo.attributes.position
    for(let i=0;i<p.count;i++){
      const v=new T.Vector3().fromBufferAttribute(p,i)
      v.multiplyScalar(.94+.1*Math.sin(v.x*8+v.y*5)*Math.cos(v.z*7))
      p.setXYZ(i,v.x,v.y,v.z)
    }
    geo.computeVertexNormals()
    add(group,geo,new T.MeshStandardMaterial({color:colors[0],flatShading:true}))
  }else{
    const canvas=document.createElement('canvas')
    canvas.width=512
    canvas.height=256
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#'+colors[type].toString(16).padStart(6,'0')
    ctx.fillRect(0,0,512,256)
    for(let i=0;i<180;i++){
      ctx.fillStyle=i%3?'#ffffff24':'#49112326'
      if([3,5,6,7,8].includes(type)) ctx.fillRect(0,random(0,256),512,random(1,10))
      else if(type!==9){
        if(type===4) ctx.fillStyle=i%5?'#5eef81':'#ffffff99'
        if(type===10) ctx.fillStyle=i%2?'#fff16c88':'#ff620688'
        ctx.beginPath()
        ctx.arc(random(0,512),random(0,256),random(2,type===4?17:11),0,tau)
        ctx.fill()
      }
    }
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    add(group,new T.SphereGeometry(1,48,32),type>=9?new T.MeshBasicMaterial({map}):new T.MeshStandardMaterial({map}))
    if(type===7 || type===9){
      const disk=ring(group,1.08,.42,type===7?0xffdb94:0xff7928,.91)
      disk.rotation.x=1.24
      group.rotation.z=.31
    }
    if(type>=9){
      ring(group,.99,.055,0xffefad)
      for(let i=0;i<12;i++) ring(group,1.04+i*.033,.035,0xff831c,.48-i*.039)
    }
  }
  return group
}
const models={}
for(let i=-1;i<=11;i++) models[i]=makeModel(i)
function spacecraft(kind){
  const ship=new T.Group()
  if(kind==='satellite'){
    add(ship,new T.BoxGeometry(.74,1,.6),painted(0xffcb43))
    for(const side of [-1,1]){
      add(ship,new T.BoxGeometry(.74,.84,.16),solid(0x56baff),side*.78)
      for(const y of [-.23,0,.23])add(ship,new T.BoxGeometry(.7,.19,.1),solid(0x4334ac),side*.78,y,.08)
    }
  }else if(kind==='ufo'){
    add(ship,new T.SphereGeometry(.64,16,12),painted(0x71ffe4),0,.19)
    add(ship,new T.SphereGeometry(1,20,10),painted(0xc069ff)).scale.y=.38
    for(const x of [-.6,0,.6])add(ship,new T.SphereGeometry(.12,8,6),solid(0xffef64),x,0,.95)
  }else{
    add(ship,new T.ConeGeometry(.54,1.8,12),solid(0x46bfff),0,-.7).rotation.z=Math.PI
    add(ship,new T.IcosahedronGeometry(.78,1),painted(0xbbfaff),0,.25)
  }
  return ship
}
const smallShips=[models[-1],spacecraft('satellite'),spacecraft('ufo')]
const rocks=[models[0],spacecraft('comet')]
const player=new T.Group()
scene.add(player)
const markers=[ring(new T.Group(),1.15,.048,0x58ffbc,.83),ring(new T.Group(),1.15,.055,0xff4468,.95)]
const halo=ring(player,1.17,.095,0xffdc48,.98)
halo.material.depthTest=false
halo.renderOrder=10
const keys=new Set()
let pointer=null
function release(){pointer=null;keys.clear()}
window.onblur=release
window.onkeydown=e=>keys.add(e.code)
window.onkeyup=e=>keys.delete(e.code)
const view=renderer.domElement
view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);pointer=e}
view.onpointermove=e=>{if(pointer)pointer=e}
view.onlostpointercapture=()=>pointer=null
let level,score,radius,width,height,active,grace,flashTime
const objects=[]
function resize(){
  const scale=Math.min(innerWidth/21,innerHeight/25)
  width=innerWidth/scale
  height=innerHeight/scale
  Object.assign(camera,{left:-width/2,right:width/2,top:height/2,bottom:-height/2})
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.setSize(innerWidth,innerHeight)
}
window.onresize=resize
resize()
const points = value=>value.toLocaleString('pl-PL',{maximumFractionDigits:10})
function hud(){
  $('#stage').textContent=names[level]
  $('#score').textContent=points(score)+' pkt'
  $('progress').value=level===11?10:score%10
  $('#goal').textContent=level===11?'Wszystkie przemiany zdobyte!':points(score%10)+' / 10  →  '+names[level+1]
}
function flash(text){
  $('#flash').textContent=text
  flashTime=1.55
}
// Strength changes with level, but every encounter uses the same visible radius.
const bodyRadius=.9
const worldWidth=Math.max(68,width+10)
const worldHeight=Math.max(50,height+10)
const wrap=(value,span)=>value-span*Math.round(value/span)
function place(o,initial=false){
  const {body,r,type}=o
  let x,y
  for(let attempt=0;attempt<50;attempt++){
    x=random(-.5,.5)*worldWidth
    y=random(-.5,.5)*worldHeight
    if(!initial && Math.abs(x)<width/2+r && Math.abs(y)<height/2+r)continue
    if(Math.hypot(x,y)>radius+r+2 && objects.every(b=>b===o || Math.hypot(x-b.body.position.x,y-b.body.position.y)>r+b.r+.38)) break
  }
  body.position.set(x,y,0)
  const angle=random(0,tau)
  o.velocity=new T.Vector2(Math.cos(angle),Math.sin(angle)).multiplyScalar(type>0?1.1:random(2,4.8))
  if(type<=0) body.rotation.z=angle-Math.PI/2
}
function populate(){
  for(let type=-1;type<=10;type++){
    const count=type===-1?60:type===0?10:3
    for(let i=0;i<count;i++){
      const body=new T.Group()
      const marker=markers[0].clone()
      const model=type===-1?smallShips[i%3]:type===0?rocks[i%2]:models[type]
      body.add(model.clone(),marker)
      const o={body,marker,type,r:bodyRadius}
      body.scale.setScalar(o.r)
      place(o,true)
      scene.add(body)
      objects.push(o)
    }
  }
}
function stage(next){
  level=next
  radius=level===11?5:bodyRadius
  player.clear()
  player.add(models[level].clone())
  if(level!==11)player.add(halo)
  player.scale.setScalar(radius)
  $('#win').hidden=level!==11
  $('#you').hidden=level===11
  $('footer').hidden=level===11
  grace=1.35
  if(!objects.length)populate()
  for(const o of objects){
    o.body.visible=level!==11
    o.danger=o.type>level
    o.marker.visible=o.type!==level
    o.marker.material=markers[Number(o.danger)].material
  }
  hud()
}
function reset(){
  release()
  score=0
  active=false
  flash('')
  stage(0)
  for(const o of objects)if(o.body.position.length()<radius+o.r+2)place(o,true)
}
$('button').onclick=reset
function direction(){
  const pressed=(...codes)=>Number(codes.some(code=>keys.has(code)))
  const v=new T.Vector2(pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft'),
    pressed('KeyW','ArrowUp')-pressed('KeyS','KeyT','ArrowDown'))
  if(pointer){
    v.set(pointer.clientX-innerWidth/2,innerHeight/2-pointer.clientY)
    if(v.length()<12)v.set(0,0)
  }
  return v.normalize()
}
function step(dt){
  const model=player.children[0]
  if(level===11){model.rotation.z+=dt*.32;return}
  if(level===0) model.rotation.y+=dt*.65
  else model.children[0].rotation.y+=dt*.48
  const movement=direction().multiplyScalar(9+level*.25)
  if(movement.length()) active=true
  if(!active)return
  grace-=dt
  halo.material.opacity=grace>0?.6+.4*Math.sin(grace*18):.95
  stars.position.x-=movement.x*dt*.3
  stars.position.y-=movement.y*dt*.3
  if(Math.abs(stars.position.x)>22)stars.position.x=0
  if(Math.abs(stars.position.y)>22)stars.position.y=0
  for(let i=objects.length-1;i>=0;i--){
    const o=objects[i]
    const p=o.body.position
    p.x=wrap(p.x+(o.velocity.x-movement.x)*dt,worldWidth)
    p.y=wrap(p.y+(o.velocity.y-movement.y)*dt,worldHeight)
    if(o.type===level)continue
    const contact=Math.hypot(p.x,p.y)<radius+o.r
    if(contact && o.danger){
      if(grace>0)continue
      reset()
      flash(names[o.type]+' cię połyka! Od nowa!')
      return
    }
    if(contact){
        place(o)
        const reward=2 ** (o.type+1-level)
        score+=reward
        if(score>=(level+1)*10){
          stage(level+1)
          flash(level===11?'':names[level]+'!')
          return
        }
        hud()
        flash('+'+points(reward))
        flashTime=.42
    }
  }
}
reset()
const clock=new T.Clock()
renderer.setAnimationLoop(()=>{
  const dt=Math.min(.05,clock.getDelta())
  if((flashTime-=dt)<=0)$('#flash').textContent=''
  step(dt)
  renderer.render(scene,camera)
})
