const T=THREE, $=s=>document.querySelector(s)
const scene=new T.Scene(), camera=new T.PerspectiveCamera(54,1,.1,140)
const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
document.body.appendChild(renderer.domElement)
scene.fog=new T.Fog(0x99b9f4,16,75)
scene.add(new T.HemisphereLight(0xfffaff,0xbcdcff,1.8))
const sun=new T.DirectionalLight(0xffefd0,2)
sun.position.set(-5,9,3)
scene.add(sun)
function resize(){
 camera.aspect=innerWidth/innerHeight
 camera.position.set(0,7,Math.max(11,7/camera.aspect))
 camera.lookAt(0,0,-4)
 camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 renderer.setSize(innerWidth,innerHeight)
}
window.onresize=resize
resize()
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,20,14),cone=new T.ConeGeometry(.5,1,12)
const red=0xe51638,white=0xfffaff,gold=0xffbf22,blue=0x173568
function group(x,y,z){
 const g=new T.Group()
 scene.add(g)
 g.position.set(x,y,z)
 return g
}
function part(parent,color,x,y,z,w,h,d,geo=cube,bright=false){
 const mat=bright?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color})
 const m=new T.Mesh(geo,mat)
 m.position.set(x,y,z)
 m.scale.set(w,h,d)
 parent.add(m)
 return m
}
const town=group(0,0,0)

const houses=[],deliveries=[]
let points=0
part(town,0xc0e5ff,0,-.17,0,260,.3,260)
for(let i=-5;i<=5;i++){
 part(town,0x6799d1,i*20,0,0,10,.04,210)
 part(town,0x6799d1,0,.002,i*20,210,.04,10)
}
const batches=new Map()
function staticPart(geo,color,x,y,z,w,h,d){
 if(!batches.has(geo))batches.set(geo,[])
 batches.get(geo).push([new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),color])
}
for(let i=-5;i<5;i++)for(let j=-5;j<5;j++){
 const x=i*20+10,z=j*20+10
 const sx=(i+j)%2?1:-1
 const sz=i%2?1:-1
 const house=group(x+sx*2.85,0,z+sz*2.85)
 town.add(house)
 const wall=part(house,0xe61737,0,1.55,0,3.8,3.1,3.8,cube,true)
 part(house,0xff3454,0,3.65,0,5.9,2,5.9,cone,true)
 part(house,gold,0,1.65,0,3.84,.72,3.84,cube,true)
 houses.push(house)
 const h=3+Math.random()*9
 staticPart(cube,[0x485287,0x415c90,0x366777,0x80609a][(i+j+10)%4],x-sx*2,h/2,z,5,h,9)
 staticPart(cube,white,x-sx*2,h,z,5.3,.4,9.3)
 for(let y=1;y<h-.4;y+=2)staticPart(cube,0xffd379,x-sx*2,y,z,5.06,.53,9.06)
 staticPart(cone,0x147865,x+sx*2.6,2.4,z-sz*2.6,4,4.8,4)
 staticPart(cone,white,x+sx*2.6,3.4,z-sz*2.6,3.1,3.8,3.1)
 for(const a of [-3,0,3]){
  staticPart(cube,white,x+a,.035,z-10,1.7,.02,.15)
  staticPart(cube,white,x-10,.035,z+a,.15,.02,1.7)
 }
}
for(const [geo,list] of batches){
 const mesh=new T.InstancedMesh(geo,paintedCity(),list.length)
 list.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color))})
 town.add(mesh)
}
function paintedCity(){return new T.MeshStandardMaterial()}
const map=document.createElement('canvas')
map.width=map.height=168
map.style.cssText='position:fixed;top:10px;right:10px;width:min(22vw,168px);border:3px solid white;border-radius:16px;pointer-events:none'
document.body.appendChild(map)
const pen=map.getContext('2d')
let px=0,pz=0,direction=0,heading=0,pending=0,turnLock=0
let lead=0
function steer(side){
 if(state==='end')return
 pending=side
 $('#left').style.background=side<0?'#00865c':''
 $('#right').style.background=side>0?'#00865c':''
 $('output').textContent=round+' / 10 '+(side<0?'←':'→')
}
function drive(dt){
 const step=12*dt
 const dx=Math.round(Math.sin(direction*Math.PI/2))
 const dz=-Math.round(Math.cos(direction*Math.PI/2))
 const along=px*dx+pz*dz
 turnLock=Math.max(0,turnLock-step)
 const center=Math.round(along/20)*20
 if(pending && !turnLock && Math.abs(center-along)<=4){
  direction+=pending
  lead=Math.min(12,lead+5)
  pending=0
  turnLock=5
  $('#left').style.background=''
  $('#right').style.background=''
  $('output').textContent=round+' / 10'
  px+=Math.round(Math.sin(direction*Math.PI/2))*step
  pz-=Math.round(Math.cos(direction*Math.PI/2))*step
 }else{
  px+=dx*step
  pz+=dz*step
 }
 // Ease back to the middle of the new street after an early or late turn.
 const align=1-Math.exp(-9*dt)
 if(direction%2===0)px+=(Math.round(px/20)*20-px)*align
 else pz+=(Math.round(pz/20)*20-pz)*align
 if(Math.abs(px)>104)px-=Math.sign(px)*208
 if(Math.abs(pz)>104)pz-=Math.sign(pz)*208
 heading+=(direction*Math.PI/2-heading)*(1-Math.exp(-10*dt))
 const c=Math.cos(heading),s=Math.sin(heading)
 town.rotation.y=heading
 town.position.set(-px*c-pz*s,0,px*s-pz*c)

 pen.fillStyle='#182449'
 pen.fillRect(0,0,168,168)
 pen.fillStyle='#6489bf'
 for(let i=4;i<=164;i+=16){
  pen.fillRect(i-3,0,6,168)
  pen.fillRect(0,i-3,168,6)
 }
 pen.fillStyle='#ff5858'
 for(const h of houses)if(!h.userData.sent)pen.fillRect(82+h.position.x*.8,82+h.position.z*.8,4,4)
 pen.save()
 pen.translate(84+px*.8,84+pz*.8)
 pen.rotate(heading)
 pen.fillStyle='#ffea47'
 pen.beginPath()
 pen.moveTo(0,-8);pen.lineTo(-5,5);pen.lineTo(5,5);pen.fill()
 pen.restore()
}
const sleigh=group(0,0,0)
for(const s of [-1,1]){
 part(sleigh,gold,s*.76,.2,0,.14,.15,2.75)
 part(sleigh,red,s*.84,.65,0,.16,.68,2.3)
 part(sleigh,gold,s*.84,1,0,.18,.09,2.35)
}
part(sleigh,red,0,.49,0,1.75,.42,2.2)
part(sleigh,red,0,1.2,-.38,1.48,1.58,1.34,sphere)
part(sleigh,white,0,1.98,-.38,1.12,1,1.08,sphere)
part(sleigh,0xffba91,0,2.1,-.38,1,.94,1,sphere)
part(sleigh,red,0,2.73,-.38,1.13,1.2,1.13,cone).rotation.z=-.22
part(sleigh,white,0,2.31,-.38,1.19,.25,1.19,sphere)
part(sleigh,white,.14,3.31,-.38,.36,.36,.36,sphere)
for(let i=-1;i<=1;i++){
 const x=i*.52,y=i?.98:1.13
 part(sleigh,[0x09bf93,gold,0x9742dd][i+1],x,y,.67,.5,2*y-1.4,.65)
 part(sleigh,white,x,y,.67,.09,2*y-1.38,.68)
 part(sleigh,white,x,2*y-.69,.67,.52,.04,.11)
}
drive(0)
const bot=group(0,0,3.8)
const brown=0x8c421d, dark=0x242034
part(bot,brown,0,.42,0,1.58,.44,1.55)
for(const s of [-1,1]){
 part(bot,0x542711,s*.64,.18,0,.15,.2,2)
 part(bot,brown,s*.76,.69,0,.16,.42,1.65)
 part(bot,gold,s*.76,.92,0,.17,.08,1.65)
}
part(bot,0x21b764,0,1.3,0,1.53,1.87,1.25,sphere)
for(const side of [-1,1]){
 part(bot,0x9d40ff,side*.54,2.13,0,.4,.92,.4,cone).rotation.z=-side*.3
 part(bot,0x4ee464,side*.78,1.15,0,.42,.8,.42,sphere)
}
for(const a of [-1,0,1]){
 part(bot,white,a*.42,1.76,.46,.39,.45,.39,sphere)
 part(bot,dark,a*.42,1.78,.64,.19,.23,.13,sphere)
}
part(bot,dark,0,1.32,.59,.78,.28,.1,sphere)
const bomb=group(0,0,0)
part(bomb,dark,0,0,0,1.13,1.13,1.13,sphere)
part(bomb,red,0,0,0,1.16,.26,1.16,sphere,true)
part(bomb,brown,0,.64,0,.12,.32,.12)
part(bomb,gold,0,.84,0,.32,.32,.32,sphere,true)
const monster=group(0,0,0), feet=[]
part(monster,0x9b21bd,0,.72,0,1.18,.97,.89)
part(monster,0xf13598,0,1.2,0,1.29,.21,.99)
part(monster,gold,0,.83,0,.17,1.1,1)
for(const s of [-1,1]){
 feet.push(part(monster,dark,s*.34,.16,.1,.33,.32,.52,sphere))
 part(monster,white,s*.26,.83,.47,.39,.39,.14,sphere)
 part(monster,dark,s*.26,.81,.55,.18,.21,.09,sphere)
 part(monster,gold,s*.18,1.44,0,.48,.27,.25,sphere).rotation.z=s*.52
}
function deliver(house){
 house.userData.sent=true
 const gift=group(0,0,0)
 part(gift,0x00b782,0,0,0,.72,.72,.72)
 part(gift,gold,0,0,0,.17,.75,.75)
 part(gift,gold,0,0,0,.75,.75,.17)
 const start=sleigh.position.clone()
 start.y+=1.4
 gift.position.copy(start)
 deliveries.push({gift,start,house,t:0})
}
renderer.domElement.onpointerdown=e=>{
 if(!['run','aim','fire'].includes(state))return
 const ray=new T.Raycaster()
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 const hit=ray.intersectObjects(houses.filter(h=>!h.userData.sent && h.getWorldPosition(new T.Vector3()).length()<55),true)[0]
 if(hit)deliver(hit.object.parent)
}
function fly(dt){
 for(const d of [...deliveries]){
  d.t=Math.min(1,d.t+dt*2.7)
  const end=d.house.getWorldPosition(new T.Vector3())
  end.y=1.5
  d.gift.position.lerpVectors(d.start,end,d.t)
  d.gift.position.y+=3*Math.sin(d.t*Math.PI)
  d.gift.rotation.y+=dt*9
  if(d.t===1){
   scene.remove(d.gift)
   deliveries.splice(deliveries.indexOf(d),1)
   $('strong').textContent=(++points)+' pkt'
   d.house.children[0].material.color.setHex(0x129776)
  }
 }
}
const warning=part(scene,0xff1649,0,.055,-3,2.94,.02,16,cube,true)
warning.material.transparent=true
const beam=part(scene,0xff0044,0,.65,0,8,.28,.28,cube,true)
const snowGeo=new T.BufferGeometry()
const flakes=Float32Array.from({length:3900},(_,i)=>i%3===0?Math.random()*48-24:i%3===1?Math.random()*22:Math.random()*60-50)
snowGeo.setAttribute('position',new T.BufferAttribute(flakes,3))
scene.add(new T.Points(snowGeo,new T.PointsMaterial({color:white,size:.074})))
let attack=0,kind='',jump=0
let target=0,hp=3,round=0,time=0,state='run'
const title=$('main'),hint=$('span')
function leap(){
 if(state==='end'){location.reload();return}
 if(!jump)jump=1
}
window.onkeydown=e=>{
 if(!e.repeat && state!=='end'){
  if(['KeyA','ArrowLeft'].includes(e.code)||e.key?.toLowerCase()==='a')steer(-1)
  if(['KeyD','ArrowRight'].includes(e.code)||e.key?.toLowerCase()==='d')steer(1)
 }
 if(e.code==='Space'){
  e.preventDefault()
  if(!e.repeat)leap()
 }
}
$('#jump').onpointerdown=leap
$('#left').onpointerdown=()=>steer(-1)
$('#right').onpointerdown=()=>steer(1)
function update(dt){
 time+=dt
 jump=Math.max(0,jump-dt)
 sleigh.position.y=2.55*Math.sin(jump*Math.PI)
 drive(dt)
 lead=Math.max(0,lead-dt*2)
 bot.position.z=3.8+lead
 if(lead>2 && state!=='fire'){
  state='run'
  time=0
  title.className=''
  title.textContent='Trójok został w tyle!'
  hint.textContent='Przewaga • '+Math.ceil(lead)+' m'
  return
 }
 if(state==='run'){
  if(lead>0){
   title.textContent=''
   hint.textContent='Klikaj czerwone domki!'
  }
  bot.position.x+=(sleigh.position.x-bot.position.x)*(1-Math.exp(-5*dt))
  if(time>2.5){
   state='aim'
   time=0
   target=0
   warning.position.x=beam.position.x=bot.position.x=target
   title.className='alert'
   kind=['laser','bomb','monster','laser','monster','bomb'][attack++%6]
   title.textContent=kind==='laser'?'Uważaj, Zielony Trójok strzela laserem!':kind==='bomb'?'Bomba! Skręć w bok!':'Potworek! Przygotuj skok!'
   hint.textContent='Przygotuj skok!'
  }
 }else if(state==='aim'){
  const duration=2.1-round*.06
  const t=Math.min(1,time/duration)
  if(kind==='bomb')bomb.position.set(target,1+5*Math.sin(Math.PI*t),3.8*(1-t))
  if(kind==='monster'){
   monster.position.set(sleigh.position.x,Math.max(0,2.4*Math.sin(t*Math.PI*2)),-11*Math.sin(t*Math.PI)+3.8*(1-t))
   feet.forEach((f,i)=>f.position.z=.15+.29*Math.sin(time*20+i*Math.PI))

  }
  if(duration-time<.72){
   title.textContent='Teraz! Skacz!'
   hint.textContent='Naciśnij spację'
  }
  if(t<1)return
  state='fire'
  time=0
  const hit=sleigh.position.y<1.25
  if(hit)hp=Math.max(0,hp-(kind==='monster'?2:1))
  else {round++;lead=8}
  $('b').textContent='♥'.repeat(hp)+'♡'.repeat(3-hp)
  $('output').textContent=round+' / 10'
  title.className=''
  title.textContent=hit?(kind==='monster'?'−2 serca!':'−1 serce!'):'Dobry unik!'
 }else if(state==='fire' && time>.55){
  time=0
  state=hp && round<10?'run':'end'
  hint.textContent='Klikaj czerwone domki!'
  title.textContent=state==='run'?'':hp?'Udało się uciec! 🎁':'Trójok cię dogonił!'
  if(state==='end')hint.textContent='Spacja • Zagraj ponownie'
 }
}
const clock=new T.Clock()
renderer.setAnimationLoop(ms=>{
 const dt=Math.min(.05,clock.getDelta())
 if(state!=='ready' && state!=='end'){
  update(dt)
 }
 fly(dt)
 monster.visible=state==='aim' && kind==='monster'
 bomb.visible=state==='aim' && kind==='bomb'
 warning.visible=state==='aim' && kind!=='monster'
 warning.material.opacity=.45+.21*Math.sin(ms*.014)
 beam.visible=state==='fire' && kind==='laser'
 bot.position.y=.07+.06*Math.sin(ms*.004)
 for(let i=1;i<flakes.length;i+=3){
  flakes[i]-=dt*2.7
  if(flakes[i]<0)flakes[i]+=22
 }
 snowGeo.attributes.position.needsUpdate=true
 renderer.render(scene,camera)
})
