import { levels, expansionStart, priceFactor } from './levels.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as THREE from 'three';


const menu = document.querySelector('main');
const button = document.querySelector('button');
const status = document.querySelector('output');
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
const canvas = renderer.domElement;
document.body.append(canvas);
const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-50, 50, 50, -50, 1, 300);
camera.position.z = 150;
const random = THREE.MathUtils.randFloat;

// Each crystal has six long faces and two pointed ends.
function crystal(color, height, x, y, tilt = 0) {
  const shape = new THREE.CylinderGeometry(.22, .19, .5, 6, 1, true);
  const group = new THREE.Group();
  const material = new THREE.MeshPhongMaterial({
    color, flatShading: true, shininess: 12, specular: 0x8888aa,
  });
  group.add(new THREE.Mesh(shape, material));
  for (const sign of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.ConeGeometry(sign > 0 ? .22 : .19, .25, 6), material);
    cap.position.y = sign * .375;
    if (sign < 0) cap.rotation.x = Math.PI;
    group.add(cap);
  }
  group.scale.setScalar(height);
  group.position.set(x, y, 0);
  group.rotation.z = tilt;
  return group;
}

scene.add(new THREE.HemisphereLight(0xffeeff, 0x5036ff, 1.65));
const sun = new THREE.DirectionalLight(0xffffff, 3);
sun.position.set(-5, 7, 4);
scene.add(sun);
const rim = new THREE.DirectionalLight(0x73caff, 3);
rim.position.set(6, 1, -3);
scene.add(rim);

const sky = new THREE.Group();
scene.add(sky);
const stars = [];
for (let i = 0; i < 650; i++) stars.push(random(-50, 50), random(-50, 50), -60);
const points = new THREE.BufferGeometry();
points.setAttribute('position', new THREE.Float32BufferAttribute(stars, 3));
sky.add(new THREE.Points(points, new THREE.PointsMaterial({ size: 1.7, color: 0xffeeff })));

const edges = [];
for (const side of [-1, 1]) {
  const ridge = new THREE.Group();
  edges.push(ridge);
  scene.add(ridge);
  for (let i = 0; i < 14; i++) {
    const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(1),
      new THREE.MeshBasicMaterial({ color: i % 2 ? 0x140e39 : 0x20114e }));
    rock.scale.set(10, random(12, 24) * (1 - i / 16), 5);
    rock.position.set(-side * i * 4, -51, -12);
    ridge.add(rock);
  }
  for (let i = 0; i < 7; i++) {
    const gem = crystal([0x7628ff, 0xcc36ff, 0x345af8][i % 3],
      34 - i * 4, -side * i * 3, -38 - i * 1.7, side * random(.1, .65));
    gem.rotation.y = random(0, 3);
    gem.position.z = -20;
    ridge.add(gem);
  }
}

const logo = new THREE.Group();
const hero = crystal(0x10efed, 29, 0, 0);
logo.add(hero, crystal(0xf342cf, 15, -12, -4, .55), crystal(0xffac12, 13, 12, -4, -.55));
scene.add(logo);

let halfWidth;
function resize() {
  halfWidth = 50 * innerWidth / innerHeight;
  camera.left = -halfWidth;
  camera.right = halfWidth;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  sky.scale.x = halfWidth / 50;
  logo.scale.setScalar(Math.min(1, halfWidth / 21));
  edges.forEach((ridge, i) => {
    ridge.position.x = i ? halfWidth : -halfWidth;
    ridge.scale.setScalar(1);
    ridge.scale.x = Math.min(1.8, halfWidth / 65);
  });

}
window.addEventListener('resize', resize);
resize();

const shop = document.querySelector('dialog');
const header = document.querySelector('header');
const footer = document.querySelector('footer');
const mine = new THREE.Group();
mine.visible = false;
scene.add(mine);

function box(parent, color, x, y, w, h, z = 0, depth = 1) {
  const part = new THREE.Mesh(new RoundedBoxGeometry(w, h, depth, 2, Math.min(w,h,depth) * .28),
    new THREE.MeshLambertMaterial({ color }));
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}

const cart = new THREE.Group();
const zombie = new THREE.Group();
mine.add(cart, zombie);
const rail = box(mine, 0x9293bb, 0, -26, 1, 2, 0, 3);
const ties = Array.from({ length: 42 }, () => box(mine, 0x75463b, 0, -28, 4, 3, 0, 13));
function oval(parent, color, x, y, z, w, h, d) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14),
    new THREE.MeshPhongMaterial({color, shininess: 25}));
  mesh.scale.set(w, h, d);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

const wheels = [];
cart.rotation.y = .46;
for (const x of [-5, 5]) {
  for (const z of [-4, 4]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 2, 24),
      new THREE.MeshPhongMaterial({color: 0x232139}));
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(x, 2.6, z);
    cart.add(wheel);
    const hub = box(cart, 0xffc240, x, 2.6, 2.5, 2.5, z + 1);
    wheels.push(hub);
  }
  for (const y of [7, 12]) oval(cart, 0xb9edff, x, y, 5, .6, .6, .5);
}
box(cart, 0x255492, 0, 9, 17, 10, 0, 10);
box(cart, 0x8ddbef, 0, 14, 19, 2, 0, 12);
box(cart, 0xffb529, 0, 9, 5, 5, 5).rotation.z = Math.PI / 4;
oval(cart, 0xffbd89, 0, 19, 0, 5, 5, 4.7);
for (const x of [-2, 2]) {
  oval(cart, 0x291832, x, 19, 4.3, .7, 1, .6);
  oval(cart, 0xffffff, x + .2, 19.4, 4.8, .2, .2, .2);
  oval(cart, 0xe18052, x * 2.4, 18, 0, 1, 1.4, 1);
  oval(cart, 0xf6a039, x * 2.5, 15, 5, 1.6, 1.4, 1.6);
}
oval(cart, 0x6a2630, 0, 17, 4.3, 1.1, .42, .3);
oval(cart, 0xffa914, 0, 21, 0, 5.7, 4.6, 5.6);
oval(cart, 0xffc52a, 0, 21, 1, 6.4, .75, 6);
oval(cart, 0x343959, 0, 23, 5, 2, 2, 1);
oval(cart, 0xffffce, 0, 23, 5.7, 1.5, 1.5, .8);

zombie.rotation.y = -.65;
const legs = [-2, 2].map(x => {
  const leg = box(zombie, 0x423388, x, 3, 3.4, 6, 0, 3.5);
  oval(leg, 0x292039, 0, -2, .7, 2, 1.3, 2.8);
  return leg;
});
box(zombie, 0x179891, 0, 10, 8, 10, 0, 5);
for (const x of [-4, 4]) {
  box(zombie, 0x84cf43, x, 11, 3, 3, 4, 10);
  oval(zombie, 0x91dc49, x, 11, 9, 1.8, 1.8, 2);
}
const head = box(zombie, 0x91dc49, 0, 19, 12, 11, 0, 10);
const pinkSeconds = 10;
const zombieSkin = zombie.children
  .filter(part => [0x84cf43, 0x91dc49].includes(part.material.color.getHex()))
  .map(part => ({ material: part.material, original: part.material.color.clone() }));
const pinkSkin = new THREE.Color(0xff60bc);
for (const x of [-2.7, 2.7]) {
  oval(zombie, 0xfff5c2, x, 20, 5, 2, 2, 1);
  oval(zombie, 0x22132c, x - .35, 20, 5.9, .8, 1, .4);
  box(zombie, 0x295a39, x, 22, 4, .85, 5.5).rotation.z = x * .12;
}
oval(zombie, 0x352448, 0, 16.7, 5, 2.7, 1.2, .5);
box(zombie, 0xfffee1, 1, 17, 1.3, 1.4, 5.5);
box(zombie, 0x255344, 0, 24, 11.6, 2.6, -.5, 9);
const health = box(zombie, 0xff4262, 0, 28, 12, 1.5);
const flames = [-4, 0, 4].map(x => {
  const flame = new THREE.Mesh(new THREE.ConeGeometry(3, 9, 5),
    new THREE.MeshBasicMaterial({ color: x ? 0xff5100 : 0xffd323 }));
  flame.position.set(x, 8, 4);
  zombie.add(flame);
  return flame;
});

const inventory = levels.map(() => 0);
let level = 0;
const ground = box(mine, 0x372039, 0, -32, 1, 50, -3);
// Procedural rock grain and glints, in local space so they move with each seam.
const rockMaterial = new THREE.ShaderMaterial({
  uniforms: { tint: {value: new THREE.Color()}, time: {value: 0} },
  vertexShader: `
    varying vec3 localPos;
    varying vec3 face;
    void main() {
      localPos = position;
      face = normalMatrix * normal;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }`,
  fragmentShader: `
    varying vec3 localPos;
    varying vec3 face;
    uniform vec3 tint;
    uniform float time;
    float hash(vec2 p) { return fract(sin(dot(p,vec2(41.3,289.1))) * 43758.54); }
    float grain(vec2 p) {
      vec2 i = floor(p), f = smoothstep(0.,1.,fract(p));
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
    }
    void main() {
      vec2 p = localPos.xy * 5. + localPos.z;
      float stone = .45 + grain(p)*.45 + grain(p*4.)*.25;
      float light = .4 + .95*max(0.,dot(normalize(face),normalize(vec3(-.5,.7,.6))));
      float shine = pow(max(0.,dot(normalize(face),normalize(vec3(.4*sin(time),.65,1.)))),24.);
      gl_FragColor = vec4(tint * stone * light + .25 * shine, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
});
const rock = new THREE.DodecahedronGeometry(1, 0);
const columns = 12;
const blocks = Array.from({length: columns * 4}, (_, i) => {
  const block = new THREE.Group();
  mine.add(block);
  const row = Math.floor(i / columns);
  const slab = new THREE.Mesh(rock, rockMaterial.clone());
  slab.scale.set(9, 9, 5);
  slab.rotation.set(random(-.4,.4),random(-.5,.5),random(-1,1));
  block.add(slab);
  if (!row) box(block, 0x86cc36, 0, 5, 12.2, 2.5, 0, 10);
  for (let j = 0; j < 5; j++) {
    const ore = new THREE.Mesh(new THREE.IcosahedronGeometry(1),
      new THREE.MeshPhongMaterial({flatShading:true, shininess:18, specular:0xffe6cc}));
    ore.position.set((j-2)*1.8, random(-1,1) + j*.6 - 1, 4);
    ore.rotation.set(Math.random(), Math.random(), Math.random());
    ore.scale.set(random(1,2.4), random(1.3,3), 1.8);
    block.add(ore);
  }
  block.position.y = row === 3 ? 47 : -14 - 12 * row;
  block.userData = { fraction: ((i % columns) + .5) * 2 / columns - 1, ready: 0, ceiling: row === 3 };
  const meter = new THREE.Group();
  mine.add(meter);
  meter.visible = false;
  box(meter, 0x14142e, 0, 0, 10, 1.8);
  block.userData.fill = box(meter, 0xffcb29, 0, .15, 9.5, 1.15, .7);
  block.userData.meter = meter;
  return block;
});

const forest = Array.from({length:18}, (_, i) => {
  const tree = new THREE.Group();
  mine.add(tree);
  box(tree, 0x55293d, 0, 4, 2, 11, 0, 2);
  for (let j=0; j<3; j++) {
    const top = new THREE.Mesh(new THREE.ConeGeometry(6-j,10,8),
      new THREE.MeshLambertMaterial({color:[0x155361,0x21736c,0x389378][j],flatShading:true}));
    top.position.y = 8 + j*4;
    tree.add(top);
  }
  tree.scale.setScalar(random(.45,1.1));
  tree.position.set(0,-12,-18-i%3);
  return tree;
});
const backWall = new THREE.Mesh(new THREE.PlaneGeometry(1, 120), new THREE.ShaderMaterial({
  uniforms: { seconds: { value: 0 }, depthLevel: { value: 0 } },
  vertexShader: `
    varying vec2 world;
    void main() {
      world = (modelMatrix * vec4(position, 1.)).xy;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }`,
  fragmentShader: `
    varying vec2 world;
    uniform float seconds, depthLevel;
    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }
    float noise(vec2 p) {
      vec2 i = floor(p), f = smoothstep(0., 1., fract(p));
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
    }
    void main() {
      float t = seconds;
      float x = world.x;
      float y = world.y + 17.;
      bool lava = depthLevel > 2.5;
      float pool = lava ? 7. + sin(x*.23+t)*.55 + noise(vec2(x*.4,t)) : 0.;
      float h = max(0., y-pool);
      float heat = exp(-h/(6.+depthLevel*4.));
      vec3 color = vec3(.009,.005,.028) + heat * vec3(.41,.026,.004);
      // Rising tongues of flame bend sideways as they climb.
      vec2 p = vec2(x*.17, h*.095-t*1.6);
      p.x += .65*noise(p*1.8) + .18*sin(h*.4+t*3.);
      float plume = .7*noise(p) + .3*noise(2.6*p);
      float fire = plume - h/(13.+depthLevel*8.);
      color = mix(color, vec3(.85,.055,.003), smoothstep(.19,.28,fire));
      color = mix(color, vec3(1.,.51,.025), smoothstep(.36,.65,fire));
      vec2 sparks = vec2(x*.17 + .14*sin(t*2.+y*.21), y*.14-t*.94);
      float seed = hash(floor(sparks));
      float dist = length((fract(sparks)-vec2(.2+.6*seed,.5))*vec2(1.,.55));
      color += vec3(1.,.4,.04)*(1.-smoothstep(.012,.065,dist))*step(.59,seed)*heat*2.;
      if (lava && y < pool) {
        vec2 flow = vec2(x*.1-t*.58,y*.85);
        float crust = noise(flow + noise(flow*1.8+t*.3));
        color = mix(vec3(1.,.49,.018),vec3(.62,.022,.002),smoothstep(.18,.58,crust));
        color = mix(color,vec3(.11,.005,.008),smoothstep(.61,.74,crust));
        color += vec3(1.,.59,.05)*(1.-smoothstep(0.,.65,pool-y));
      }
      gl_FragColor = vec4(color,1.);
      #include <colorspace_fragment>
    }`
}));
backWall.position.z = -50;
mine.add(backWall);
const peaks = Array.from({length: 9}, (_, i) => {
  const peak = new THREE.Group();
  mine.add(peak);
  const height = 22 + (i * 13 % 21);
  for (const ratio of [1, .26]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(23 * ratio, height * ratio, 5),
      new THREE.MeshLambertMaterial({color: ratio === 1 ? 0x6256a8 : 0xeaefff, flatShading:true}));
    cone.position.y = height * (1 - ratio / 2) + (ratio < 1 ? .35 : 0);
    peak.add(cone);
  }
  peak.position.set(0, -9, -42 + i % 2 * 4);
  return peak;
});
const house = new THREE.Group();
mine.add(house);
box(house, 0xe6904e, 0, 9, 23, 18, -4, 9);
box(house, 0x512849, 0, 6, 6, 12, 1);
for (const x of [-7, 7]) box(house, 0xffee74, x, 10, 4, 5, 1);
const roof = new THREE.Mesh(new THREE.ConeGeometry(20, 11, 4), new THREE.MeshLambertMaterial({color:0xd43a44}));
roof.rotation.y = Math.PI / 4;
roof.position.y = 23;
roof.scale.z = .55;
roof.position.z = -4;
house.rotation.y = -.32;
house.add(roof);
const pick = new THREE.Group();
const arrow = new THREE.Group();
mine.add(pick, arrow);
pick.visible = arrow.visible = false;
box(pick, 0xb36a22, 0, 0, 1.4, 10);
box(pick, 0xd5edff, 0, 4, 9, 2);
for (const x of [-4, 4]) box(pick, 0x83a1cd, x, 3, 2, 3);
const shaft = box(arrow, 0xffffff, 0, 0, 10, 1);
box(arrow, 0xffffff, 5, 0, 2, 2).rotation.z = Math.PI / 4;

const types = ['Zwykłe', '☠️ Trujące', '❄️ Spowalniające', '🔥 Ogniste'];
const colors = [0xffffff, 0x94ff05, 0x15ddff, 0xff6300];
const owned = new Set([0]);
let cash = 0, power = 1, damage = 1, ammo = 0;
let maxHp = 8, hp = maxHp, effect = 0, duration = 0, travel = 0, clock = 0;
let shot = null;
let life = 2, maxLife = 2, boughtBow = false;
const lifeFrame = box(mine, 0x14203c, 0, 0, 18, 2.6, 9);
const lifeBar = box(mine, 0x40ff76, 0, 0, 17, 1.8, 10);
const bow = new THREE.Mesh(new THREE.TorusGeometry(5, .55, 8, 20, Math.PI),
  new THREE.MeshLambertMaterial({color:0xffae35}));
bow.rotation.z = Math.PI / 2;
bow.position.set(-4, 12, 10);
bow.visible = false;
zombie.add(bow);
const incoming = arrow.clone();
incoming.children[0].material = new THREE.MeshBasicMaterial({color:0xff4538});
incoming.visible = false;
mine.add(incoming);
let fired = false, flight = 0;
const origin = new THREE.Vector3();

function spawnZombie() {
  travel = effect = duration = 0;
  fired = false;
  bow.visible = level >= 3 && Math.random() < .4;
  maxHp = (8 + level * 2) * (bow.visible ? 4 : 1);
  hp = maxHp;
}

function hitPlayer() {
  life--;
  saveGame();
  footer.innerText = 'Trafienie! Życie ' + life + ' / ' + maxLife;
  if (life > 0) return;
  try { localStorage.removeItem(saveKey); } catch {}
  shortcut.hidden = true;
  shortcut.style.display = 'none';
  mine.visible = false;
  header.hidden = footer.hidden = status.hidden = true;
  menu.hidden = false;
  menu.querySelector('h1').innerHTML = 'KONIEC<br><span>GRY</span>';
  menu.querySelector('p').innerText = 'Poziom ' + (level + 1) + ' • ' + cash + ' zł';
  button.innerText = 'ZAGRAJ PONOWNIE';
  button.onclick = () => {
    sessionStorage.setItem('restartMine', 'yes');
    location.reload();
  };
}

function combat(dt, scale, direction) {
  lifeFrame.position.set(cart.position.x, cart.position.y + 31 * scale, 9);
  lifeFrame.scale.x = scale;
  lifeBar.scale.x = scale * life / maxLife;
  lifeBar.position.set(cart.position.x - 8.5 * (scale - lifeBar.scale.x), lifeFrame.position.y + .2, 10);
  if (shot?.target === zombie) travel = Math.min(travel, .999);
  if (hp <= 0 && shot?.target !== zombie) {
    footer.innerText = 'Zombie pokonany!';
    spawnZombie();
  } else if (travel >= 1) {
    hitPlayer();
    spawnZombie();
  }
  if (bow.visible && !fired && travel > .27) {
    fired = incoming.visible = true;
    flight = 0;
    origin.copy(zombie.position);
    origin.y += 12 * scale;
  }
  if (!incoming.visible) return;
  flight = Math.min(1, flight + dt / 1.4);
  incoming.position.lerpVectors(origin, cart.position, flight);
  incoming.position.y += 14 * scale * flight + 4 * Math.sin(flight * Math.PI);
  incoming.position.z = 14;
  incoming.rotation.z = direction === 1 ? Math.PI : 0;
  if (flight === 1) {
    incoming.visible = false;
    hitPlayer();
  }
}

let stopped = false, distance = 0;
const gate = document.createElement('button');
gate.hidden = true;
header.append(gate);
function paintBlocks() {
  backWall.visible = level > 0;
  backWall.material.uniforms.depthLevel.value = Math.min(4, level);
  sky.visible = false;
  peaks.forEach(peak => peak.visible = !level);
  forest.forEach(tree => tree.visible = !level);
  document.body.style.background = 'linear-gradient(#206abd, #8fd8fc 32%, #ffdfb6 55%, #311736 56%)';
  blocks.forEach(block => {
    const kind = block.userData.ceiling ? Math.max(0,level-1) : level;
    block.userData.kind = kind;
    block.userData.remaining = levels[kind].durability;
    block.userData.meter.visible = false;
    const {rock, ore} = levels[kind];
    block.children[0].material.uniforms.tint.value.set(rock).multiplyScalar(kind >= 2 ? .48 : .95);
    block.children.slice(1).forEach((part, i) => {
      if (part.geometry.type === 'RoundedBoxGeometry') part.visible = !level;
      part.material.color.set(ore).multiplyScalar(.65 + i*.12);
    });
    if (block.children.length === 7) {
      block.children[1].visible = !level;
      block.children[1].material.color.set(0x86cc36);
    }
    block.userData.ready = 0;
  });
}
gate.onclick = () => {
  if (!levels[level].toll || !stopped || cash < levels[level].toll || shot) return;
  cash -= levels[level].toll;
  level++;
  spawnZombie();
  distance = 0;
  stopped = false;
  gate.hidden = true;
  paintBlocks();
  const next = levels[level];
  footer.innerText = next.name + ' • ' + next.price + ' zł za blok';
  refresh();
};

function refresh() {
  saveGame();
  gate.disabled = cash < levels[level].toll || !!shot;
  const balance = (level + 1) + '/' + levels.length + ' • ' + levels[level].name + ' ' + inventory[level] + ' • ' + cash.toLocaleString('pl-PL') + ' zł';
  status.style.whiteSpace = 'normal';
  status.style.width = '98%';
  status.innerText = balance + '\n🏹 ' + types[ammo];
  shop.querySelector('strong').innerText = balance;
  const list = shop.querySelector('section');
  list.replaceChildren();
  function offer(label, price, unavailable, action) {
    if (level >= expansionStart) price *= priceFactor;
    const item = document.createElement('button');
    item.innerText = label + (price ? ' · ' + price + ' zł' : '');
    item.disabled = unavailable || cash < price;
    item.onclick = () => {
      cash -= price;
      action();
      refresh();
    };
    list.append(item);
  }
  if (inventory.filter(Boolean).length > 1) {
    offer('Sprzedaj wszystko', 0, false, () => {
      inventory.forEach((amount, i) => cash += amount * levels[i].price);
      inventory.fill(0);
    });
  }
  levels.forEach(({sale, price}, i) => {
    if (i !== level && !inventory[i]) return;
    offer('Sprzedaj ' + sale + ' (' + inventory[i] + ') po ' + price + ' zł', 0, !inventory[i], () => {
      cash += inventory[i] * price;
      inventory[i] = 0;
    });
  });
  offer('⛏️ Kilof +1 siły i +1 blok (siła ' + power + ')', 10 * power, false, () => power++);
  if (level >= expansionStart) {
    offer('⛏️ Kilof +10', 10 * (10 * power + 45), false, () => power += 10);
    offer('🏹 Łuk +10', 10 * (10 * damage + 45), false, () => damage += 10);
  }
  offer('💚 Życie +1 (' + life + '/' + maxLife + ')', 15 * (maxLife - 1), false, () => {
    maxLife++;
    life++;
  });
  offer('🏹 Łuk +1 obrażenie', 10 * damage, false, () => damage++);
  offer('🏹 Łuk górnika +3', 2000, boughtBow, () => {
    damage += 3;
    boughtBow = true;
  });
  types.forEach((name, i) => offer(name + (ammo === i ? ' ✓' : ''), owned.has(i) ? 0 : 5, ammo === i, () => {
    owned.add(i);
    ammo = i;
  }));
}

const saveKey = 'mineral-shooter-v1';
function saveGame() {
  if (!mine.visible || life <= 0) return;
  try {
    localStorage.setItem(saveKey, JSON.stringify({
      level, cash, inventory, power, damage, maxLife, life, boughtBow, ammo, owned: [...owned], distance,
    }));
  } catch {
    footer.innerText = 'Przeglądarka nie zapisała gry.';
  }
}
window.addEventListener('pagehide', saveGame);
let saved;
try {
  saved = JSON.parse(localStorage.getItem(saveKey));
  if (!levels[saved?.level] || !Array.isArray(saved.inventory)) saved = null;
} catch {
  saved = null;
}

function startGame() {
  menu.hidden = true;
  logo.visible = false;
  mine.visible = true;
  edges.forEach(edge => edge.visible = false);
  camera.position.set(0, 34, 146);
  camera.lookAt(0, 0, 0);
  paintBlocks();
  spawnZombie();
  header.hidden = footer.hidden = status.hidden = false;
  canvas.style.cursor = 'crosshair';
  footer.innerText = 'Kliknij skałę ⛏️ lub zombie 🏹';
  refresh();
}

button.onclick = startGame;
const shortcut = document.createElement('button');
shortcut.style.cssText = 'display:block;font-size:clamp(14px,2.4vh,22px);margin:2.5vh auto 0';
button.after(shortcut);
shortcut.innerText = '💎 Start od poziomu 20';
shortcut.onclick = () => {
  level = expansionStart - 1;
  power = 60;
  damage = 30;
  life = maxLife = 20;
  startGame();
};
if (saved) {
  button.innerText = '▶ GRAJ • ' + (saved.level + 1);
  shortcut.innerText = 'Nowa gra';
  shortcut.onclick = () => {
    if (confirm('Zacząć od początku i zastąpić zapis?')) startGame();
  };
  button.onclick = () => {
    ({ level, cash, power, damage, maxLife, life, boughtBow, ammo, distance } = saved);
    saved.inventory.forEach((amount, i) => inventory[i] = amount);
    saved.owned.forEach(type => owned.add(type));
    startGame();
  };
}
if (sessionStorage.getItem('restartMine')) {
  sessionStorage.removeItem('restartMine');
  button.click();
}
header.querySelector('button').onclick = () => shop.showModal();

const ray = new THREE.Raycaster();
canvas.addEventListener('pointerdown', event => {
  if (!mine.visible || shop.open || shot) return;
  ray.setFromCamera({
    x: 2 * event.clientX / innerWidth - 1,
    y: 1 - 2 * event.clientY / innerHeight,
  }, camera);
  const target = [...blocks, zombie].find(obj => obj.visible && ray.intersectObject(obj).length);
  if (!target) return;
  const tool = target === zombie ? arrow : pick;
  shaft.material.color.set(colors[ammo]);
  shot = { target, tool, start: clock, type: ammo };
});

function tick(dt) {
  clock += dt;
  if (!stopped) distance += dt;
  if (levels[level].toll && !stopped && distance >= 12) {
    stopped = true;
    gate.hidden = false;
    gate.title = levels[level + 1].name;
    gate.textContent = 'Zjazd za ' + levels[level].toll.toLocaleString('pl-PL') + ' zł';
    footer.innerText = '👷 Dalej czeka ' + levels[level + 1].name.toLowerCase() + '!';
    refresh();
  }
  const scale = Math.min(.95, halfWidth / 36);
  backWall.material.uniforms.seconds.value = clock;
  backWall.scale.x = halfWidth * 2.2;
  forest.forEach((tree, i) => {
    tree.position.x = (((i+18-distance*.6%18)%18)-9)*halfWidth/8;
  });
  wheels.forEach(wheel => wheel.rotation.z = -distance * 6);
  cart.rotation.y = level ? -.46 : .46;
  zombie.rotation.y = level ? .65 : -.65;
  const direction = level ? -1 : 1;
  mine.position.y = level ? -5 * Math.sin(Math.min(1, distance / 1.5) * Math.PI) : 0;
  peaks.forEach((peak, i) => {
    peak.position.x = (((i + 9 - distance * .12 % 9) % 9) - 4.5) * halfWidth / 3;
    peak.scale.x = halfWidth / 70;
  });
  house.visible = !!levels[level].toll && distance > 8;
  house.scale.setScalar(scale);
  house.position.set(direction * (.38 + (12 - distance) * .35) * halfWidth, -8, -9);
  ground.scale.x = halfWidth * 2;
  rail.position.y = -6;
  ties.forEach(tie => tie.position.y = -8);
  rail.scale.x = halfWidth * 2;
  ties.forEach((tie, i) => {
    tie.position.x = direction * ((i - .5 - (distance * 2 % 1)) / 39 * 2 - 1) * halfWidth;
    tie.scale.x = halfWidth / 140;
  });
  cart.scale.setScalar(scale);
  cart.position.set(-direction * halfWidth * .66, -5 + .25 * Math.sin(distance * 13), 5);
  for (const block of blocks) {
    block.position.x = halfWidth * block.userData.fraction;
    block.visible = (!block.userData.ceiling || level > 0) && clock >= block.userData.ready;
    block.children[0].material.uniforms.time.value = clock;
    block.scale.x = halfWidth / (6 * columns);
    const meter = block.userData.meter;
    meter.position.set(block.position.x, block.position.y + 2, 10);
    meter.scale.x = block.scale.x;
  }
  const approachSeconds = level <= 3 ? 16 - 2 * level
    : level < expansionStart ? 10 - (level - 3) * .25
    : 4 + 2 * Math.exp(-(level - 19) / 80);
  travel += dt / approachSeconds * (effect === 2 ? .25 : 1);
  hp -= dt * (effect === 1 ? 1 : effect === 3 ? 2 : 0);
  duration -= dt;
  if (duration <= 0) effect = 0;
  combat(dt, scale, direction);
  zombie.scale.setScalar(scale);
  zombie.position.set(direction * (halfWidth * (.8 - travel * 1.46) + 16 * scale * travel), -5, 4);
  legs.forEach((leg, i) => leg.position.y = 3 + Math.sin(travel * 100 + i * Math.PI));
  health.scale.x = Math.max(0, hp / maxHp);
  for (const { material, original } of zombieSkin) {
    material.color.copy(clock < pinkSeconds ? pinkSkin : original);
  }
  if (effect && clock >= pinkSeconds) head.material.color.set(colors[effect]);
  flames.forEach((flame, i) => {
    flame.visible = effect === 3;
    flame.scale.y = 1 + .35 * Math.sin(clock * 19 + i);
  });
  if (stopped) gate.disabled = cash < levels[level].toll || !!shot;
  if (!shot) return;
  const { target, tool, start, type } = shot;
  const p = Math.min(1, (clock - start) / .32);
  tool.visible = true;
  tool.position.lerpVectors(cart.position, target.position, p);
  tool.position.y += (16 * scale * (1 - p) + (target === zombie ? 12 * scale * p : 10 * Math.sin(p * Math.PI)));
  tool.position.z += 8 * Math.sin(p * Math.PI);
  tool.rotation.z = tool === pick ? p * 10 : level ? Math.PI : 0;
  tool.scale.setScalar(scale);
  if (p < 1) return;
  tool.visible = false;
  shot = null;
  if (target === zombie) {
    hp -= damage;
    effect = type;
    duration = [0, 5, 6, 3][type];
    footer.innerText = ['Trafiony!', 'Zombie jest zatruty!', 'Zombie zwolnił!', 'Zombie płonie!'][type];
  } else {
    const block = target.userData;
    const mined = levels[block.kind];
    block.remaining = Math.max(0, block.remaining - power);
    block.meter.visible = block.remaining > 0;
    if (block.remaining) {
      block.fill.scale.x = block.remaining / mined.durability;
      block.fill.position.x = -4.75 * (1 - block.fill.scale.x);
      footer.innerText = mined.name + ' • wytrzymałość ' + block.remaining + '/' + mined.durability;
      return;
    }
    inventory[block.kind] += power;
    block.ready = clock + 1.6;
    block.remaining = mined.durability;
    target.visible = false;
    footer.innerText = mined.name + ' +' + power + ' • ' + mined.price + ' zł za blok';
    refresh();
  }
}

let previous = 0;
renderer.setAnimationLoop(time => {
  const t = time / 1000;
  hero.rotation.y = t * .55;
  logo.position.y = 25 + Math.sin(t * 2);
  if (mine.visible && !shop.open) tick(Math.min(.1, t - previous));
  previous = t;
  renderer.render(scene, camera);
});
