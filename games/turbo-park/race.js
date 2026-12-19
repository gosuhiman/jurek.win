const T=THREE,$=s=>document.querySelector(s)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.1,320)
const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
document.body.appendChild(renderer.domElement)
scene.fog=new T.Fog(0xff9575,42,150)
scene.add(new T.HemisphereLight(0xfffaff,0xd398ff,1.8))
const sun=new T.DirectionalLight(0xffebcc,2.4)
sun.position.set(-5,9,4)
scene.add(sun)
function resize(){
 camera.aspect=innerWidth/innerHeight
 camera.fov=Math.max(57,Math.min(92,62/camera.aspect))
 camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 renderer.setSize(innerWidth,innerHeight)
}
window.onresize=resize
resize()
const cube=new T.BoxGeometry(),wheel=new T.CylinderGeometry(.46,.46,.39,20)
function part(parent,color,x,y,z,w,h,d,lit=false,geo=cube){
 const material=lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color})
 const m=new T.Mesh(geo,material)
 m.position.set(x,y,z)
 m.scale.set(w,h,d)
 parent.add(m)
 return m
}
const dark=0x17122d,cyan=0x4fffee,yellow=0xffb400
const disc=part(scene,0xffed94,0,20,-170,24,24,1,true,new T.CircleGeometry(1,64))
disc.material.fog=false
part(scene,0x762850,0,-.6,-55,400,1,200)
const car=new T.Group()
scene.add(car)
const jets=[]
const scratches=[]
function coachwork(color,sections){
 const vs=[],indices=[]
 for(const [z,y,w,top,roof] of sections){
  const n=vs.length/3
  vs.push(-w,y,z,w,y,z,roof,top,z,-roof,top,z)
  if(n)for(let k=0;k<4;k++){
   const a=n+k,b=n+(k+1)%4
   indices.push(a-4,b-4,b,b,a,a-4)
  }
 }
 const n=vs.length/3-4
 indices.push(0,2,1,0,3,2,n,n+1,n+2,n,n+2,n+3)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vs,3))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 const mesh=part(car,color,0,0,0,1,1,1,false,geo)
 mesh.material.roughness=.29
 mesh.material.side=T.DoubleSide
}
coachwork(yellow,[[-2.2,.36,1,.85,1.02],[-1.85,.32,1.17,1,1.1],[-.92,.34,1.22,1.11,1.1],[1.68,.34,1.2,1.13,1.1],[2.18,.41,1.1,1,1.06]])
coachwork(0x21395a,[[-1.17,1.05,1.08,1.09,1],[-.39,1.04,1.09,1.68,.9],[.75,1.04,1.06,1.7,.88],[1.54,1.04,1.04,1.14,1]])
part(car,yellow,0,1.7,.18,1.82,.085,1.2)
part(car,dark,0,.43,2.17,2.15,.18,.13)
part(car,0xffffff,0,.74,2.198,.69,.22,.034)
const plate=document.createElement('canvas')
plate.width=256;plate.height=64
const ink=plate.getContext('2d')
ink.fillStyle='white';ink.fillRect(0,0,256,64)
ink.fillStyle='#192554';ink.font='bold 49px Arial';ink.fillText('TURBO',37,51)
const tag=part(car,0xffffff,0,.74,2.22,.7,.21,.01,true)
tag.material.map=new T.CanvasTexture(plate)
part(car,0x141622,0,.57,-2.21,1.35,.28,.05)
part(car,dark,0,1.36,1.94,2.4,.09,.38)
for(const side of [-1,1]){
 part(car,dark,side*.85,1.23,1.9,.12,.32,.14)
 part(car,0xff1746,side*.76,.87,2.195,.57,.16,.07,true)
 part(car,0xffc124,side*.99,.88,2.236,.11,.11,.04,true)
 part(car,0xffffff,side*.78,.81,-2.206,.45,.12,.055,true)
 part(car,0x20232b,side*1.03,1.34,.17,.09,.66,.095).rotation.z=side*.28
 part(car,yellow,side*.97,1.4,1.12,.112,.96,.14).rotation.x=.93
 part(car,yellow,side*.97,1.4,-.78,.11,.97,.12).rotation.x=-.93
 part(car,yellow,side*1.25,1.17,-.66,.35,.17,.21)
 part(car,0x9cadbe,side*1.26,1.18,-.55,.27,.12,.03)
 part(car,0x151b26,side*.76,.41,2.24,.34,.15,.13)
 for(const z of [-1.34,1.34]){
  part(car,0x100e21,side*1.11,.47,z,1,1,1,false,wheel).rotation.z=Math.PI/2
  part(car,0xbcc3d4,side*1.31,.47,z,.66,.05,.66,false,wheel).rotation.z=Math.PI/2
  for(let i=0;i<5;i++)part(car,0x323445,side*1.33,.47,z,.03,.54,.046).rotation.x=i*Math.PI/5
 }
 jets.push(part(car,cyan,side*.76,.42,2.57,.26,.16,.73,true))
 for(let i=0;i<6;i++){
  const m=part(car,i%2?0xe1dfd5:0x442f30,side*(.4+i*.06),.57+i*.056,2.24,.58,.021,.015)
  m.rotation.z=side*(.19+i*.038)
  m.visible=false
  scratches.push(m)
 }
}
const shadow=part(scene,0x17132f,0,.05,0,2.65,.01,4.5,true)
const road=new T.PlaneGeometry(15,160,1,160)
road.rotateX(-Math.PI/2)
scene.add(new T.Mesh(road,new T.MeshStandardMaterial({color:0x352d55})))
const rows=[]
for(let i=0;i<38;i++){
 const row=new T.Group()
 rows.push(row)
 scene.add(row)
 for(const side of [-1,1]){
  part(row,0xffedda,side*2.5,.025,0,.12,.02,2,true)
  part(row,i%2?0xff3466:0xffe6d5,side*7.35,.09,0,.52,.18,4.1,true)
  if(i%3===0){
   part(row,dark,side*8,1,0,.21,2,.21)
   part(row,cyan,side*8,2,0,.25,.86,.25,true)
   const height=5+Math.random()*18
   part(row,0x602857,side*(22+Math.random()*18),height/2-2,0,15,height,15,false,new T.ConeGeometry(1,1,5))
  }
 }
}
const obstacles=[]
for(let i=1;i<=29;i++){
 const at=i*50, ramp=i%4===2, lane=[0,-5,5,0,5,-5,0,5,-5][i%9]
 const group=new T.Group()
 scene.add(group)
 if(ramp){
  const slope=part(group,0x03b899,0,1,4,4.9,.15,8.25,true)
  slope.rotation.x=.245
  for(let k=0;k<3;k++)for(const side of [-1,1]){
   const arrow=part(group,0xf5ff98,side*.77,1.78-k*.5,1.5+k*2,1.9,.12,.48,true)
   arrow.rotation.order='XYZ'
   arrow.rotation.x=.245
   arrow.rotation.y=-side*.53
  }
  part(group,0xff3900,-lane,.08,-7,15,.08,14,true)
  for(let k=0;k<34;k++)part(group,k%2?0xffce22:0xff7910,-lane+Math.random()*13-6.5,.14,-Math.random()*13,1.8,.03,.45,true)
 }else{
  part(group,0xdd2140,0,.88,0,4.3,1.76,1.1)
  for(let k=-1;k<=1;k++)part(group,0xfff5dc,k*1.32,.9,.57,.53,1.68,.05,true).rotation.z=-.42
 }
 obstacles.push({group,at,lane,ramp,passed:false})
}
let distance=0,x=0,lane=0,hp=3,mode='ready',boostAt=-100,now=0,jump=0,hit=0
const main=$('main'),boost=$('#boost')
const cars=[
 ['Bąbel',25.6,0x53e6ac,.82,1.19,.76],
 ['Lis',30.4,0xff7832,.9,1.09,.85],
 ['Piorun',35.2,0x398fff,.97,1,.95],
 ['Rakieta',40.0,0xf71f46,1,.92,1],
 ['Kometa',44.8,0xae55ff,1.06,.86,1.05],
 ['Supersonik',51.2,0xffbf00,1.12,.8,1.12]
]
let level=0,unlocked=0,goal=500
try{level=unlocked=T.MathUtils.clamp(parseInt(localStorage.getItem('turbo-level'))||0,0,cars.length-1)}catch{}
const garage=$('dialog')
function toggleGarage(){
 if(garage.open){garage.close();return}
 $('section').innerHTML=cars.map(([name,v],i)=>
  '<div style="opacity:'+(i<=unlocked?1:.6)+'"><span>'+(i<=unlocked?'★':'🔒')+' '+(i+1)+'. '+name+'</span><strong>'+Math.round(v*3.6)+' km/h</strong></div>').join('')
 garage.showModal()
}
$('#garage').onclick=()=>free?switchMode():toggleGarage()
$('dialog button').onclick=toggleGarage
const paint=car.children.filter(m=>m.material.color.getHex()===yellow)
const wing=car.children.filter(m=>m.position.z>1.8&&m.position.y>1.2)
const fins=[]
for(const side of [-1,1])fins.push(part(car,cyan,side*1.04,1.61,1.38,.1,.94,1.3,true))
const finish=new T.Group()
scene.add(finish)
for(const side of [-1,1])part(finish,dark,side*7.7,3,0,.49,6,.49)
for(let i=0;i<20;i++)for(let j=0;j<2;j++)
 part(finish,(i+j)%2?dark:0xffffff,i*.8-7.6,5.5+j*.8,0,.8,.8,.48,true)
function styleCar(index){
 const [,,color,w,h,d]=cars[index]
 car.scale.set(w,h,d)
 for(const m of paint)m.material.color.setHex(color)
 for(const m of wing)m.visible=index>=2
 for(const m of fins)m.visible=index>=4
}
function prepare(){
 styleCar(level)
 const name=cars[level][0]
 goal=500+200*level
 distance=x=lane=hit=jump=0
 hp=3
 $('b').textContent='♥ ♥ ♥'
 $('progress').max=goal
 $('progress').value=0
 $('output').textContent='0 / '+goal+' m'
 $('#garage').textContent=(level+1)+'/6 • '+name+' • G – garaż'
 for(const o of obstacles){
  o.passed=false
  const side=[0,-5,5,0,5,-5,0,5,-5][(o.at/50+level*2)%9]
  if(o.ramp)for(const m of o.group.children)if(m.position.z<=0)m.position.x+=o.lane-side
  o.lane=side
 }
}
prepare()
function input(action){
 if(garage.open)return
 if(free){
  if(action===0)hop()
  return
 }
 if(mode==='end'){
  if(action!==0)return
  if(hp)level=(level+1)%cars.length
  prepare()
  mode='race'
  main.textContent=''
  return
 }

 mode='race'
 main.textContent=''
 if(action===0){
  if(now-boostAt>=20)boostAt=now
 }else lane=T.MathUtils.clamp(lane+action,-1,1)
}
window.onkeydown=e=>{
 const code=e.code||('Key'+e.key?.toUpperCase())
 if(free && ['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(code)){
  if(picker.open)picker.close()
  if(garage.open)garage.close()
  held.add(code)
  e.preventDefault?.()
  return
 }
 if(e.repeat)return
 if(code==='KeyE'){
  if(!free)enterPark()
  if(picker.open)picker.close()
  else openPicker()
  return
 }
 if(e.code==='KeyM'||e.key?.toLowerCase()==='m'){enterPark();return}
 if(free && !garage.open && /^[1-6]$/.test(e.key||e.code?.replace(/^(Digit|Numpad)/,''))){
  choose(Number(e.key||e.code.slice(-1))-1)
  return
 }
 if(picker.open){
  if(e.code==='KeyG')picker.close()
  return
 }
 if(e.code==='KeyG'){free?openPicker():toggleGarage();return}
 if(e.code==='KeyT'){switchMode();return}
 if(free&&!garage.open){
  held.add(e.code)
  if(code==='KeyJ')hop()
  if(e.code==='KeyR')repair()
  if(e.code==='KeyB')rebuild()
  if(e.code!=='Space')return
 }
 if(garage.open)return
 if(['KeyA','ArrowLeft'].includes(e.code))input(-1)
 if(['KeyD','ArrowRight'].includes(e.code))input(1)
 if(e.code==='Space'){e.preventDefault();input(0)}
}
$('#left').onpointerdown=()=>input(-1)
$('#right').onpointerdown=()=>input(1)
boost.onpointerdown=()=>input(0)
function bend(ahead){
 const f=t=>10*Math.sin(t/45)+6*Math.cos(t/30)
 return (f(distance+ahead)-f(distance))*T.MathUtils.clamp((ahead-14)/28,0,1)
}
function update(dt){
 const age=now-boostAt
 const turbo=age<10
 const speed=cars[level][1]*(turbo?1.6:1)
 finish.position.set(bend(goal-distance),0,distance-goal)
 finish.visible=goal-distance<135
 boost.textContent=turbo?'🔥 Turbo '+Math.ceil(10-age)+' s':age<20?'Ładowanie '+Math.ceil(20-age)+' s':'Spacja • Turbo gotowe'
 boost.style.color=turbo?'#ffe75b':age<20?'#dfc5ff':'#7dfafa'
 if(free){boost.textContent='∞ Turbo • Spacja skok';boost.style.color='#7dfafa';driveFree(dt);return}
 if(mode==='race'){
  distance=Math.min(goal,distance+speed*dt)
  x+=(lane*5-x)*(1-Math.exp(-11*dt))
  $('output').textContent=Math.floor(distance)+' / '+goal+' m'
  $('progress').value=distance
  $('strong').textContent=Math.round(speed*3.6)+' km/h'
 }
 const pos=road.attributes.position
 for(let i=0;i<pos.count;i++){
  const z=(i>>1)-145
  pos.setXYZ(i,bend(-z)+(i%2?7.5:-7.5),0,z)
 }
 pos.needsUpdate=true
 rows.forEach((row,i)=>{
  const z=(distance+4*i)%152-140
  row.position.set(bend(-z),0,z)
 })
 let climb=0
 let message=''
 for(const o of obstacles){
  const gap=o.at-distance
  o.group.visible=o.at<goal&&gap<135&&gap>-28
  if(!o.group.visible)continue
  o.group.position.set(o.lane+bend(gap),0,-gap)
  if(o.passed||mode!=='race')continue
  const aligned=Math.abs(x-o.lane)<2.5
  if(o.ramp && gap<Math.max(44,speed*1.15)){
   message='Rampa '+(o.lane<0?'◀ po lewej':o.lane>0?'po prawej ▶':'na środku')+'!'
   if(aligned)climb=Math.max(0,2-gap/4)
  }
  if(gap<=0){
   o.passed=true
   if(o.ramp && aligned)jump=1.12
   else if(o.ramp || Math.abs(x-o.lane)<3.15){
    hp--
    hit=.7
    $('b').textContent='♥ '.repeat(hp)+'♡ '.repeat(3-hp)
   }
  }
 }
 if(mode==='race'){
  main.textContent=hit>0?'−1 ♥':message
  if(!hp||distance>=goal){
   mode='end'
   if(hp&&level<cars.length-1){
    unlocked=Math.max(unlocked,level+1)
    try{localStorage.setItem('turbo-level',unlocked)}catch{}
    main.innerHTML='<h1>META!</h1>Nowe auto • '+cars[level+1][0]+'<br>Spacja • Następny poziom'
   }else{
    main.innerHTML=hp?'<h1>BRAWO!</h1>Wszystkie auta zdobyte!<br>Spacja • Od początku':'<h1>BUM!</h1>Spacja • Powtórz poziom'
   }
   $('strong').textContent='0 km/h'
  }
 }
 hit=Math.max(0,hit-dt)
 jump=Math.max(0,jump-dt*Math.max(1,speed/36))
 const t=1-jump/1.12
 car.position.set(x,jump?2*(1-t)+14*t*(1-t):climb,0)
 car.rotation.x=jump?.35-.64*t:climb>0?.23:0
 car.rotation.y=(x-lane*5)*.064
 car.rotation.z=(x-lane*5)*.027
 car.visible=hit<=0||Math.floor(hit*12)%2===0
 shadow.position.x=x
 for(const jet of jets){
  jet.visible=turbo && mode==='race'
  jet.scale.z=1.8+.6*Math.sin(now*48)
  jet.position.z=2.2+jet.scale.z/2
 }
 camera.position.set(x*.42,6.6,10.5)
 camera.lookAt(x*.38,1,-9)
}
const park=new T.Scene()
park.fog=new T.Fog(0xff9575,95,250)
park.add(sun.clone(),new T.HemisphereLight(0xfffaff,0xd398ff,1.8))
part(park,0x423958,0,-.5,0,480,1,480)
const grid=new T.GridHelper(480,48,0xc0adff,0x786ba3)
grid.position.y=.01
park.add(grid)
for(const side of [-1,1]){
 part(park,0xef3256,side*240,1,0,1,2,480)
 part(park,0xef3256,0,1,side*240,480,2,1)
}
const ramps=[],towers=[]
const barrel=new T.CylinderGeometry(.5,.5,1,24)
const ball=new T.SphereGeometry(.5,16,12)
const palette=[0xff6153,0xffcb22,0x04c2cc,0xa476ff]
function tower(cx,cz,kind){
 const pieces=[]
 for(let row=0;row<3;row++){
  for(let n=0;n<3-row;n++){
   const geo=kind===0?cube:kind===1?barrel:ball
   const x=cx+(n-1+row*.5)*2.5
   const y=1.25+row*(kind===2?2.16:2.5)
   const m=part(park,palette[(row+n+kind)%4],x,y,cz,2.48,2.48,2.48,false,geo)
  pieces.push({m,start:m.position.clone()})
  }
 }
 towers.push({pieces,kind})
}
tower(0,18,0)
tower(-12,10,1)
tower(12,10,2)
for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
 const ramp=new T.Group()
 ramp.position.set(i*54,0,j*54)
 ramp.rotation.y=((i+j)%4)*Math.PI/2
 park.add(ramp)
 ramps.push(ramp)
 const surface=part(ramp,0x02c899,0,2,0,13,.22,16.49)
 surface.rotation.x=Math.atan(.25)
 for(let k=-1;k<=1;k++)for(const side of [-1,1]){
  const m=part(ramp,0xffef63,side*1.95,2.2-k,k*4,4.7,.1,1,true)
  m.rotation.x=surface.rotation.x
  m.rotation.y=-side*.53
 }
 for(const side of [-1,1])part(ramp,cyan,side*6.4,2,-8,.25,4,.25,true)
 if(Math.abs(i)<3&&Math.abs(j)<3)tower(i*54+24,j*54+20,Math.abs(i+j+6)%3)
 if(Math.abs(i)<3&&Math.abs(j)<3)tower(i*54-17,j*54-17,Math.abs(i-j+7)%3)
}
const C=window.CANNON
const world=new C.World({gravity:new C.Vec3(0,-24,0),allowSleep:true})
world.broadphase=new C.SAPBroadphase(world)
world.solver.iterations=10
world.defaultContactMaterial.friction=.42
world.defaultContactMaterial.restitution=.08
const chassisMaterial=new C.Material({friction:0,restitution:0})
world.defaultMaterial.friction=.45
function rigid(shape,x,y,z,mass=0){
 const body=new C.Body({mass,shape,material:world.defaultMaterial,position:new C.Vec3(x,y,z)})
 world.addBody(body)
 return body
}
function box(w,h,d){return new C.Box(new C.Vec3(w/2,h/2,d/2))}
rigid(box(480,2,480),0,-1,0)
for(const side of [-1,1]){
 rigid(box(1,80,480),side*240,0,0)
 rigid(box(480,80,1),0,0,side*240)
}
const chassis=rigid(box(2.4,1.6,4.4),0,.8,34,850)
chassis.material=chassisMaterial
chassis.fixedRotation=true
chassis.allowSleep=false
chassis.updateMassProperties()
const parked=[]
for(let i=-3;i<=3;i++)for(const side of [-1,1]){
 const model=car.clone()
 const index=(i+3+(side+1))%cars.length
 const [,,color,w,h,d]=cars[index]
 model.scale.set(w,h,d)
 model.position.set(side*(i===0?10:43+Math.abs(i)*34),0,i*54+27)
 model.children.forEach((m,k)=>{
  if(paint.includes(car.children[k]))m.material=new T.MeshStandardMaterial({color})
  if(jets.includes(car.children[k]))m.visible=false
 })
 park.add(model)
 parked.push(rigid(box(2.7*w,1.75*h,4.5*d),model.position.x,.875*h,model.position.z))
}
const vertices=[[-6.5,0,8],[6.5,0,8],[6.5,0,-8],[-6.5,0,-8],[-6.5,4,-8],[6.5,4,-8]]
const faces=[[0,1,5,4],[0,3,2,1],[3,4,5,2],[0,4,3],[1,2,5]]
const wedge=new T.BufferGeometry()
wedge.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3))
wedge.setIndex([0,1,5,0,5,4,0,3,2,0,2,1,3,4,5,3,5,2,0,4,3,1,2,5])
wedge.computeVertexNormals()
for(const ramp of ramps){
 const body=rigid(new C.ConvexPolyhedron({vertices:vertices.map(a=>new C.Vec3(...a)),faces}),ramp.position.x,0,ramp.position.z)
 body.quaternion.setFromAxisAngle(new C.Vec3(0,1,0),ramp.rotation.y)
 body.aabbNeedsUpdate=true
 part(ramp,0x06657a,0,0,0,1,1,1,true,wedge)
}
const pieces=[]
for(const t of towers)for(const p of t.pieces){
 const shape=t.kind===0?box(2.48,2.48,2.48):t.kind===1?new C.Cylinder(1.24,1.24,2.48,12):new C.Sphere(1.24)
 const {x,y,z}=p.start
 p.body=rigid(shape,x,y,z,32)
 p.body.sleepSpeedLimit=.35
 p.body.sleepTimeLimit=.55
 p.body.addEventListener('collide',e=>{
  if(e.body===chassis)for(const neighbor of t.pieces)neighbor.body.wakeUp()
 })
 pieces.push(p)
}
function rebuild(){
 for(const pi of prizes)pi.visible=true
 for(const r of rockets)r.visible=true
 for(const p of pieces){
  if(height<8 && Math.hypot(px-p.start.x,pz-p.start.z)<4.5)continue
  const b=p.body
  b.position.copy(p.start)
  b.quaternion.set(0,0,0,1)
  b.velocity.setZero()
  b.angularVelocity.setZero()
  b.aabbNeedsUpdate=true
  b.sleep()
  p.m.position.copy(p.start)
  p.m.quaternion.identity()
 }
}
function resetChassis(){
 chassis.position.set(px,height+.8,pz)
 chassis.velocity.setZero()
 chassis.quaternion.setFromEuler(0,-angle,0)
 chassis.aabbNeedsUpdate=true
 grounded=true
}
let grounded=true,impactDelay=0
function hop(){
 if(!grounded)return
 chassis.velocity.y=14
 grounded=false
}
chassis.addEventListener('collide',e=>{
 const speed=Math.abs(e.contact.getImpactVelocityAlongNormal())
 if(speed>16 && impactDelay<=0){
  crash(speed*(e.body.mass ? .4 : 1))
  impactDelay=.4
 }
})
const prizes=[],confetti=[]
for(let i=0;i<8;i++){
 const a=i*Math.PI/4,x=Math.round(Math.cos(a)*205),z=Math.round(Math.sin(a)*205)
 const floors=4+i%4
 const h=floors*4
 part(park,0x35336f,x,h/2,z,19,h,18)
 rigid(box(19,h,18),x,h/2,z)
 for(let f=0;f<floors;f++){
  part(park,0xffcb71,x,f*4+2,z,19.1,1.9,18.1,true)
  part(park,0x786ba3,x,f*4+4,z,20,.32,19)
 }
 for(let j=-2;j<=2;j++){
  part(park,0x413164,x+j*4,h/2,z,.49,h,18.25)
  part(park,0x413164,x,h/2,z+j*4,19.26,h,.49)
 }
}
for(const side of [-1,1])for(let i=-5;i<=5;i++)for(const axis of [0,1]){
 const pi=new T.Group()
 pi.position.set(axis?side*220:i*40,2.4,axis?i*40:side*220)
 park.add(pi)
 for(let j=-3;j<=3;j++){
  const r=Math.sqrt(17-j*j)
  part(pi,palette[j+3&3],0,j*.63,0,r,.68,r,true,barrel)
 }
 part(pi,0xff5d92,0,2.9,0,1,1,1,true,ball)
 prizes.push(pi)
}
const rockets=[],shots=[]
let showTime=0
function rocket(x,z){
 const r=new T.Group()
 r.position.set(x,0,z)
 park.add(r)
 part(r,0xff315e,0,1.7,0,1,3,1,true,barrel)
 part(r,0xffdf46,0,3.8,0,1,1.6,1,true,new T.ConeGeometry(1,1,12))
 for(const y of [1,2.4])part(r,whiteSpark,0,y,0,1.04,.45,1.04,true,barrel)
 rockets.push(r)
}
const whiteSpark=0xfff6cc
for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)rocket(i*54+12,j*54+22)
function launch(x,z){
 showTime=1.6
 const m=part(park,0xffeb78,x,1,z,.35,2.8,.35,true)
 shots.push(m)
}
function spark(x,y,z,color,velocity,candy=false){
 const m=part(park,color,x,y,z,.64,.48,.48,true,ball)
 if(candy)for(const side of [-1,1]){
  part(m,whiteSpark,side*.69,0,0,.39,.69,.78,true).rotation.z=.76
 }
 m.userData.vel=velocity
 confetti.push(m)
}
function burst(dt){
 for(const r of rockets){
  if(!r.visible||height>4.5||Math.hypot(px-r.position.x,pz-r.position.z)>2.7)continue
  r.visible=false
  launch(r.position.x,r.position.z)
 }
 for(let i=shots.length-1;i>=0;i--){
  const m=shots[i]
  m.position.y+=dt*28
  if(m.position.y<12)continue
  const color=palette[Math.floor(Math.random()*4)]
  for(let n=0;n<48;n++){
   const velocity=new T.Vector3().randomDirection().multiplyScalar(8+Math.random()*12)
   spark(m.position.x,m.position.y,m.position.z,n%4?color:whiteSpark,velocity)
  }
  park.remove(m);m.material.dispose();shots.splice(i,1)
 }
 for(const pi of prizes){
  if(!pi.visible || height>4.6 || Math.hypot(px-pi.position.x,pz-pi.position.z)>4)continue
  pi.visible=false
  for(const side of [-1,0,1]){
   const ahead=18+Math.abs(v)*.5
   launch(px+Math.sin(angle)*ahead+side*11*Math.cos(angle),
          pz-Math.cos(angle)*ahead+side*11*Math.sin(angle))
  }
  for(let i=0;i<44;i++){
   spark(pi.position.x,2.4,pi.position.z,palette[i%4],
    new T.Vector3(Math.random()*22-11,6+Math.random()*13,Math.random()*22-11),true)
  }
 }
 for(let i=confetti.length-1;i>=0;i--){
  const m=confetti[i]
  m.userData.vel.y-=20*dt
  m.position.addScaledVector(m.userData.vel,dt)
  m.rotation.z+=dt*8
  if(m.position.y<0){
   park.remove(m)
   m.traverse(piece=>piece.material.dispose())
   confetti.splice(i,1)
  }
 }
}
let dragX=null
const surface=renderer.domElement
surface.onpointerdown=e=>{
 if(!free)return
 surface.setPointerCapture(e.pointerId)
 dragX=e.clientX
}
surface.onpointermove=e=>{
 if(dragX===null||!free)return
 angle+=(e.clientX-dragX)*.009
 dragX=e.clientX
}
surface.onlostpointercapture=()=>dragX=null

const held=new Set()
const original=car.children.map(m=>[m,m.position.clone(),m.rotation.clone(),m.scale.clone()])
let free=false,px=0,pz=34,angle=0,v=0,vy=0,height=0,damage=0,notice=0
function dent(amount){
 scratches.forEach((m,i)=>m.visible=amount>i/15)
 for(const [m,p,r,s] of original){
  if(jets.includes(m))continue
  m.position.copy(p)
  m.rotation.copy(r)
  m.scale.copy(s)
  if(p.y>.65){
   m.position.y-=amount*(p.x>0?.36:.15)
   m.rotation.z-=amount*.14
   if(p.z>1.8)m.position.z-=amount*.45
   if(s.z>3)m.scale.z-=amount*.65
  }
 }
}
function crash(speed){
 if(speed<5)return
 damage=Math.min(1,damage+speed/150)
 dent(damage)
 notice=1.2
}
function repair(){
 damage=notice=0
 dent(0)
}
let lastSlope=0,saved
function switchMode(){
 if(garage.open)return
 free=!free
 held.clear()
 const labels=['b','output','strong','main','#left','#right','#garage']
 if(free){
  resetChassis()
  saved=labels.map(id=>$(id).innerHTML)
  styleCar(parkCar)
  park.add(car,shadow)
  car.visible=true
  car.rotation.set(0,0,0)
  dent(damage)
  v=0
  $('#garage').textContent='T • Wróć na tor'
  $('#left').textContent='◀ A'
  $('#right').textContent='D ▶'
 }else{
  styleCar(level)
  scene.add(car,shadow)
  dent(0)
  car.rotation.set(0,0,0)
  labels.forEach((id,i)=>$(id).innerHTML=saved[i])
  $('progress').value=distance
  update(0)
 }
 $('#pedals').hidden=!free
 $('#change').hidden=!free
 $('#play').textContent=free?'M • Na start placu':'M • Jedź na plac'
}
let parkCar=level
const picker=$('#picker')
function enterPark(){
 if(garage.open)garage.close()
 if(picker.open)picker.close()
 held.clear()
 if(!free)switchMode()
 px=angle=v=height=vy=lastSlope=0
 pz=34
 resetChassis()
 rebuild()
 repair()
 driveFree(0)
}
function openPicker(){
 if(garage.open)garage.close()
 held.clear()
 picker.showModal()
}
function choose(index){
 if(picker.open)picker.close()
 parkCar=index
 repair()
 styleCar(parkCar)
}
cars.forEach(([name,speed,color],i)=>{
 const btn=document.createElement('button')
 btn.style.color='#'+color.toString(16).padStart(6,'0')
 btn.innerHTML=(i+1)+'. '+name+'<small>'+Math.round(speed*3.6)+' km/h</small>'
 btn.onclick=()=>choose(i)
 $('#choices').appendChild(btn)
})
$('#cancel').onclick=()=>picker.close()
$('#play').onclick=enterPark
$('#change').onclick=openPicker
for(const [id,key] of [['left','KeyA'],['right','KeyD'],['gas','KeyW'],['reverse','KeyS']]){
 const button=$('#'+id)
 button.addEventListener('pointerdown',e=>{
  if(!free)return
  button.setPointerCapture(e.pointerId)
  held.add(key)
 })
 button.onlostpointercapture=()=>held.delete(key)
}
$('#repair').onclick=repair
window.onkeyup=e=>held.delete(e.code||('Key'+e.key?.toUpperCase()))
window.onblur=()=>held.clear()
function driveFree(dt){
 const key=(a,b)=>held.has(a)||held.has(b)?1:0
 const throttle=key('KeyW','ArrowUp')-key('KeyS','ArrowDown')
 const steer=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')
 const max=cars[parkCar][1]*2
 const count=Math.max(1,Math.ceil(dt*120)),step=dt/count
 for(let k=0;k<count;k++){
  impactDelay-=step
  angle+=steer*step*1.95*(throttle<0?-1:1)
  const dx=Math.sin(angle),dz=-Math.cos(angle)
  chassis.quaternion.setFromEuler(0,-angle,0)
  chassis.aabbNeedsUpdate=true
  const speed=chassis.velocity.x*dx+chassis.velocity.z*dz
  const desired=throttle*max*(throttle<0?.55:1)
  const acceleration=throttle?max*1.6:max*2
  v=speed+T.MathUtils.clamp(desired-speed,-step*acceleration,step*acceleration)
  chassis.velocity.x=dx*v
  chassis.velocity.z=dz*v
  if(step>0)world.step(step)
  grounded=world.contacts.some(c=>(c.bi===chassis && c.ni.y<-.6)||(c.bj===chassis && c.ni.y>.6))
 }
 for(const p of pieces){
  p.m.position.copy(p.body.position)
  p.m.quaternion.copy(p.body.quaternion)
 }
 const sx=Math.sin(angle),cz=Math.cos(angle)
 px=chassis.position.x
 pz=chassis.position.z
 height=Math.max(0,chassis.position.y-.8)
 v=chassis.velocity.x*sx-chassis.velocity.z*cz
 const pitch=grounded?Math.atan2(chassis.velocity.y,Math.abs(v)+1):T.MathUtils.clamp(chassis.velocity.y*.019,-.3,.3)
 car.position.set(px,height,pz)
 car.rotation.order='YXZ'
 car.rotation.set(pitch,-angle,-steer*.035)
 shadow.position.set(px,.05,pz)
 shadow.rotation.y=-angle
 burst(dt)
 showTime=Math.max(0,showTime-dt)
 const zoom=Math.min(1,showTime*2,(1.6-showTime)*5)
 const back=11+zoom*13
 camera.position.set(px-sx*back,6.6+height*.68+zoom*5,pz+cz*back)
 camera.lookAt(px+sx*8,1+height*.62+zoom*4,pz-cz*8)
 notice-=dt
 main.textContent=notice>0?'Wgniecenie! R • napraw':Math.abs(v)<.5?'E • wybierz auto　W • ruszaj':''
 $('b').textContent='Stan '+Math.round(100-damage*100)+'%'
 $('output').textContent=cars[parkCar][0]+' • B odbuduj'
 $('progress').value=goal*(1-damage)
 $('strong').textContent=Math.round(Math.abs(v)*3.6)+' km/h'
 for(const jet of jets)jet.visible=v>4
}

const clock=new T.Clock()
renderer.setAnimationLoop(()=>{
 const elapsed=clock.getDelta()
 if(garage.open||picker.open)return
 now+=elapsed
 update(Math.min(elapsed,.05))
 renderer.render(free?park:scene,camera)
})
