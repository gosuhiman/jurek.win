import * as THREE from 'three';
import { LEVELS, BOSS_LEVELS, DISINTEGRATION_LEVELS, GHOSTS_NEEDED, CAUGHT_GO_BACK_TO } from './levels.js';

// Scena, kamera i renderer
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 500);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);

// Gdyby karta graficzna się "zmęczyła" i gra zgasła — po chwili sama się uruchomi od nowa
renderer.domElement.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  setTimeout(() => location.reload(), 1000);
});

// Gdyby w grze był błąd — pokaż go na ekranie, żeby tata mógł go przeczytać
addEventListener('error', (e) => {
  document.getElementById('message').textContent = 'Błąd: ' + e.message;
});

renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// Światło
scene.add(new THREE.HemisphereLight(0xffffff, 0x666666, 1.2));
const sun = new THREE.DirectionalLight(0xffffff, 1.5);
sun.castShadow = true;
sun.shadow.camera.left = -30;
sun.shadow.camera.right = 30;
sun.shadow.camera.top = 30;
sun.shadow.camera.bottom = -30;
scene.add(sun);
scene.add(sun.target);

// Duża szara plansza
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(600, 600),
  new THREE.MeshStandardMaterial({ color: 0x888888 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -1; // plansza jest trochę niżej, żeby było widać kulkę w dołkach
ground.receiveShadow = true;
scene.add(ground);

// ---------- WSPÓLNE RZECZY ----------
const TILE = 8; // wielkość jednego kawałka drogi
const WALL_H = 2; // wysokość ścianki, którą widać
const INVISIBLE_WALL_H = 50; // nad ścianką jest niewidzialna ściana — z toru nie da się wylecieć!
const WALL_T = 0.6; // grubość ścianki
const RADIUS = 0.5; // wielkość kulki

const LASER_CYCLE = 5; // co ile sekund strzela zwykły laser
const LASER_ON = 1.5; // ile sekund świeci zwykły laser
const LASER_Y = 0.5; // wysokość zwykłego lasera (da się przeskoczyć)
const TALL_HEIGHTS = [0.4, 1.0, 1.6, 2.2, 2.8]; // wysoki laser — tego nie przeskoczysz!

const red = new THREE.MeshStandardMaterial({ color: 0xdd2222 });
const white = new THREE.MeshStandardMaterial({ color: 0xffffff });
const black = new THREE.MeshStandardMaterial({ color: 0x111111 });
const roadMaterial = new THREE.MeshStandardMaterial({ color: 0x444444 });
const lavaMaterial = new THREE.MeshStandardMaterial({ color: 0xff4400, emissive: 0xff2200, emissiveIntensity: 1 });
const beamMaterial = new THREE.MeshBasicMaterial({ color: 0xff2222 });
const bumpyMaterial = new THREE.MeshStandardMaterial({ vertexColors: true });
const roadGeometry = new THREE.PlaneGeometry(TILE, TILE);
const tileGeometry = new THREE.PlaneGeometry(1, 1);
const tmpPoint = new THREE.Vector3();

// ---------- DUSZKI (wygląd) ----------
const GHOST_COUNT = 20; // tyle duszków jest na mapie
// Tyle punktów trzeba mieć na mecie (na niektórych poziomach — zero!)
const pointsNeeded = () => GHOSTS_NEEDED[levelIndex + 1] ?? 10;
const HUNT_TIME = 20; // tyle sekund trzeba uciekać przed złymi duszkami
const ghostMaterial = new THREE.MeshStandardMaterial({
  color: 0xffffff, transparent: true, opacity: 0.85, emissive: 0x8888ff, emissiveIntensity: 0.3,
});
const hunterMaterial = new THREE.MeshStandardMaterial({
  color: 0x9933ff, transparent: true, opacity: 0.85, emissive: 0xff0044, emissiveIntensity: 0.6,
});
const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
const ghostHeadGeometry = new THREE.SphereGeometry(0.4, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2);
const ghostSkirtGeometry = new THREE.CylinderGeometry(0.4, 0.45, 0.4, 16, 1, true);
const eyeGeometry = new THREE.SphereGeometry(0.07, 8, 8);
const sharedGeometries = new Set([tileGeometry, ghostHeadGeometry, ghostSkirtGeometry, eyeGeometry]);

// Robi jednego duszka: głowa (półkula), "spódniczka" i dwa oczka
function makeGhost(material, size = 1) {
  const g = new THREE.Group();
  const head = new THREE.Mesh(ghostHeadGeometry, material);
  head.position.y = 0.4;
  const skirt = new THREE.Mesh(ghostSkirtGeometry, material);
  skirt.position.y = 0.2;
  const eye1 = new THREE.Mesh(eyeGeometry, eyeMaterial);
  eye1.position.set(-0.13, 0.5, 0.36);
  const eye2 = eye1.clone();
  eye2.position.x = 0.13;
  g.add(head, skirt, eye1, eye2);
  g.scale.setScalar(size);
  return g;
}

// ---------- POZIOM (wszystko, co jest na aktualnym torze) ----------
let levelIndex = 0;
let level = null; // { group, walls, lasers, lavaTiles, plates, startPos, finishTile }

// Budujemy tor z rysunku mapy (rysunki są w pliku levels.js)
function buildLevel(map) {
  const group = new THREE.Group();
  scene.add(group);

  const ROWS = map.length;
  const COLS = map[0].length;
  const isRoad = (r, c) => r >= 0 && r < ROWS && c >= 0 && c < COLS && map[r][c] !== '.';
  const tileX = (c) => (c - Math.floor(COLS / 2)) * TILE;
  const tileZ = (r) => (r - (ROWS - 1)) * TILE; // dół mapy = blisko, góra = daleko z przodu

  const lv = {
    group,
    walls: [],
    arcs: [], // okrągłe ścianki na zakrętach
    lasers: [],
    lavaTiles: [],
    plates: [],
    ghosts: [],
    ghostSpots: [], // miejsca na drodze, gdzie mogą pojawiać się duszki
    startPos: new THREE.Vector3(),
    finishTile: null,
  };
  const blocks = [];
  let laserCount = 0;

  // ---------- POCHYŁY TEREN I DZIURY ----------
  const SLOPE_H = 1.2; // jak wysoko podnosi się pochyły teren
  const HOLE_R = 1.6; // wielkość dziury
  const DIP_R = 2.6; // wielkość dołka
  const DIP_DEPTH = 0.55; // głębokość dołka (im głębszy, tym trudniej wyjechać)

  // Który kawałek drogi jest w tym miejscu?
  function tileAt(x, z) {
    const c = Math.round(x / TILE + Math.floor(COLS / 2));
    const r = Math.round(z / TILE + (ROWS - 1));
    if (!isRoad(r, c)) return null;
    // forward = droga biegnie do przodu (wtedy "w poprzek" znaczy w lewo/prawo)
    return { r, c, type: map[r][c], cx: tileX(c), cz: tileZ(r), forward: isRoad(r - 1, c) || isRoad(r + 1, c) };
  }

  // Wysokość terenu (bez dziur). Pochyły teren jest wysoko z lewej, nisko z prawej,
  // a na początku i końcu kawałka drogi jest płasko — żeby nie było schodka.
  function surfaceAt(x, z) {
    const t = tileAt(x, z);
    if (t && t.type === 'D') {
      // Dołek: miska w ziemi — kulka zjeżdża do środka i trudno z niej wyjechać
      const d = Math.hypot(x - t.cx, z - t.cz);
      return d < DIP_R ? -DIP_DEPTH * (1 - (d / DIP_R) ** 2) : 0;
    }
    if (!t || !'RU'.includes(t.type)) return 0;
    const across = t.forward ? x - t.cx : z - t.cz;
    const along = t.forward ? z - t.cz : x - t.cx;
    const u = THREE.MathUtils.clamp(across / TILE + 0.5, 0, 1);
    const v = THREE.MathUtils.clamp(along / TILE + 0.5, 0, 1);
    return SLOPE_H * Math.sin(Math.PI * v) * (1 - u);
  }

  // Czy w tym miejscu jest dziura?
  function inHole(x, z) {
    const t = tileAt(x, z);
    if (!t || !'OU'.includes(t.type)) return false;
    // O = dziura na środku, U = dziura po niskiej stronie pochyłego terenu
    const shift = t.type === 'U' ? 0.28 * TILE : 0;
    const hx = t.forward ? t.cx + shift : t.cx;
    const hz = t.forward ? t.cz : t.cz + shift;
    return Math.hypot(x - hx, z - hz) < HOLE_R;
  }

  // Wysokość ziemi pod kulką (w dziurze ziemi nie ma — kulka spada!)
  lv.groundAt = (x, z) => (inHole(x, z) ? -100 : surfaceAt(x, z));

  // Kawałek drogi z górkami i dziurami: płaska płytka, której punkty podnosimy, a dziurę malujemy na czarno
  function buildBumpyTile(x, z) {
    const geo = new THREE.PlaneGeometry(TILE, TILE, 32, 32);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = [];
    const gray = new THREE.Color(0x444444);
    const hole = new THREE.Color(0x000000);
    const dip = new THREE.Color(0x5a4632);
    for (let i = 0; i < pos.count; i++) {
      const wx = x + pos.getX(i);
      const wz = z + pos.getZ(i);
      const y = surfaceAt(wx, wz);
      pos.setY(i, y + 0.01);
      const c = inHole(wx, wz) ? hole : y < -0.02 ? dip : gray;
      colors.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, bumpyMaterial);
    mesh.position.set(x, 0, z);
    mesh.receiveShadow = true;
    return mesh;
  }

  // Ścianka z kolorowych klocków (czerwony, biały, czerwony...) od punktu A do punktu B
  function addWall(x1, z1, x2, z2) {
    const length = Math.hypot(x2 - x1, z2 - z1);
    const pieces = Math.round(length / 2);
    for (let i = 0; i < pieces; i++) {
      const t = (i + 0.5) / pieces;
      const alongX = x1 !== x2;
      blocks.push({
        x: x1 + (x2 - x1) * t,
        z: z1 + (z2 - z1) * t,
        sx: alongX ? length / pieces : WALL_T,
        sz: alongX ? WALL_T : length / pieces,
        red: i % 2 === 0,
      });
    }
    lv.walls.push(
      new THREE.Box3(
        new THREE.Vector3(Math.min(x1, x2) - WALL_T / 2, 0, Math.min(z1, z2) - WALL_T / 2),
        new THREE.Vector3(Math.max(x1, x2) + WALL_T / 2, INVISIBLE_WALL_H, Math.max(z1, z2) + WALL_T / 2)
      )
    );
  }

  // Okrągła ścianka (ćwierć koła). (ix, iz) = wewnętrzny róg zakrętu,
  // dirX/dirZ = w którą stronę wygina się łuk
  function addArc(ix, iz, dirX, dirZ) {
    const N = 12; // z ilu klocków jest łuk
    const step = Math.PI / 2 / N;
    const len = 2 * TILE * Math.sin(step / 2) + 0.1;
    for (let i = 0; i < N; i++) {
      const a = (i + 0.5) * step;
      const tx = -dirX * Math.sin(a); // kierunek wzdłuż łuku
      const tz = dirZ * Math.cos(a);
      blocks.push({
        x: ix + dirX * TILE * Math.cos(a),
        z: iz + dirZ * TILE * Math.sin(a),
        sx: len,
        sz: WALL_T,
        rot: Math.atan2(-tz, tx),
        red: i % 2 === 0,
      });
    }
    lv.arcs.push({ ix, iz, dirX, dirZ });
  }

  // Laser w poprzek drogi. tall = wysoki laser (wyłącza go klapka)
  function addLaser(r, from, to, tall) {
    const emitterMaterial = new THREE.MeshStandardMaterial({
      color: 0x550000,
      emissive: 0xff0000,
      emissiveIntensity: tall ? 2 : 0.2,
    });
    const heights = tall ? TALL_HEIGHTS : [LASER_Y];
    const beams = [];
    const lines = [];
    for (const y of heights) {
      const a = from.clone().setY(y);
      const b = to.clone().setY(y);
      // Kulka, która strzela (przy ściance)
      const emitter = new THREE.Mesh(new THREE.SphereGeometry(tall ? 0.3 : 0.5, 16, 16), emitterMaterial);
      emitter.position.copy(a);
      group.add(emitter);
      // Promień lasera
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, a.distanceTo(b), 8), beamMaterial);
      beam.position.copy(a).lerp(b, 0.5);
      beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      group.add(beam);
      beams.push(beam);
      lines.push(new THREE.Line3(a, b));
    }
    lv.lasers.push({
      row: r,
      tall,
      active: true,
      beams,
      lines,
      emitterMaterial,
      delay: (laserCount++ * 1.3) % LASER_CYCLE,
    });
  }

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (!isRoad(r, c)) continue;
      const x = tileX(c);
      const z = tileZ(r);
      const h = TILE / 2;
      const type = map[r][c];

      if ('RUOD'.includes(type)) {
        // Pochyły teren, dziura albo dołek
        group.add(buildBumpyTile(x, z));
      } else {
        // Ciemny kawałek drogi (albo świecąca lawa)
        const road = new THREE.Mesh(roadGeometry, type === 'V' ? lavaMaterial : roadMaterial);
        road.rotation.x = -Math.PI / 2;
        road.position.set(x, 0.01, z);
        road.receiveShadow = true;
        group.add(road);
      }

      // Czy to zakręt? (droga wchodzi z jednej strony i wychodzi w bok)
      const up = isRoad(r - 1, c), down = isRoad(r + 1, c), left = isRoad(r, c - 1), right = isRoad(r, c + 1);
      const isCorner = type === '#' && up + down + left + right === 2 && (up || down) && (left || right);

      if (isCorner) {
        // Okrągły zakręt: ścianka w kształcie łuku
        addArc(right ? x + h : x - h, down ? z + h : z - h, right ? -1 : 1, down ? -1 : 1);
      } else {
        // Ścianki tam, gdzie obok nie ma drogi
        if (!up) addWall(x - h, z - h, x + h, z - h); // przód
        if (!down) addWall(x - h, z + h, x + h, z + h); // tył
        if (!left) addWall(x - h, z - h, x - h, z + h); // lewo
        if (!right) addWall(x + h, z - h, x + h, z + h); // prawo
      }

      if (type === 'S') lv.startPos.set(x, 0, z);
      if ('#LH'.includes(type) && !isCorner) lv.ghostSpots.push({ x, z });
      if (type === 'V') lv.lavaTiles.push({ x, z });

      if (type === 'F') {
        lv.finishTile = { x, z };
        // Meta: szachownica w poprzek drogi
        for (let i = 0; i < TILE; i++) {
          for (let j = 0; j < 2; j++) {
            const t = new THREE.Mesh(tileGeometry, (i + j) % 2 ? white : black);
            t.rotation.x = -Math.PI / 2;
            t.position.set(x - h + 0.5 + i, 0.02, z + j - 0.5);
            group.add(t);
          }
        }
      }

      if (type === 'L' || type === 'H') {
        // Laser w poprzek drogi: jeśli droga biegnie do przodu, laser idzie w bok (i odwrotnie)
        const roadGoesForward = isRoad(r - 1, c) || isRoad(r + 1, c);
        const from = roadGoesForward ? new THREE.Vector3(x - h + 0.3, 0, z) : new THREE.Vector3(x, 0, z - h + 0.3);
        const to = roadGoesForward ? new THREE.Vector3(x + h - 0.3, 0, z) : new THREE.Vector3(x, 0, z + h - 0.3);
        addLaser(r, from, to, type === 'H');
      }

      if (type === 'P') {
        // Klapka: żółty guzik na ziemi
        const plateMaterial = new THREE.MeshStandardMaterial({ color: 0xffcc00, emissive: 0x664400 });
        const plate = new THREE.Mesh(new THREE.BoxGeometry(4, 0.2, 4), plateMaterial);
        plate.position.set(x, 0.1, z);
        plate.receiveShadow = true;
        group.add(plate);
        lv.plates.push({ row: r, x, z, mesh: plate, material: plateMaterial, pressed: false, lasers: [] });
      }
    }
  }

  // Każdy wysoki laser jest wyłączany przez najbliższą klapkę PRZED nim (bliżej startu)
  for (const laser of lv.lasers.filter((l) => l.tall)) {
    const plate = lv.plates
      .filter((p) => p.row > laser.row)
      .sort((a, b) => a.row - b.row)[0];
    if (plate) plate.lasers.push(laser);
  }

  // Klocki ścianek rysujemy jako "instancje" — komputer rysuje je wszystkie naraz, więc gra jest lekka
  const box = new THREE.BoxGeometry(1, 1, 1);
  const matrix = new THREE.Matrix4();
  for (const isRed of [true, false]) {
    const list = blocks.filter((b) => b.red === isRed);
    const mesh = new THREE.InstancedMesh(box, isRed ? red : white, list.length);
    list.forEach((b, i) => {
      // Ścianka sięga od planszy (y = -1) do swojej wysokości
      matrix.compose(
        new THREE.Vector3(b.x, (WALL_H - 1) / 2, b.z),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), b.rot || 0),
        new THREE.Vector3(b.sx, WALL_H + 1, b.sz)
      );
      mesh.setMatrixAt(i, matrix);
    });
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  // 20 duszków w losowych miejscach na drodze
  for (let i = 0; i < GHOST_COUNT; i++) {
    const mesh = makeGhost(ghostMaterial);
    group.add(mesh);
    const ghost = { mesh, home: null, alive: true, respawn: 0, phase: Math.random() * 10, grow: 1 };
    placeGhost(lv, ghost);
    lv.ghosts.push(ghost);
  }

  return lv;
}

// Stawia duszka w losowym miejscu na drodze
function placeGhost(lv, ghost) {
  const spot = lv.ghostSpots[Math.floor(Math.random() * lv.ghostSpots.length)];
  ghost.home = { x: spot.x + (Math.random() - 0.5) * 2, z: spot.z + (Math.random() - 0.5) * 2 };
}

// Usuwa stary poziom i buduje nowy
function loadLevel(index) {
  if (level) {
    scene.remove(level.group);
    level.group.traverse((o) => {
      if (o.geometry && o.geometry !== roadGeometry && !sharedGeometries.has(o.geometry)) o.geometry.dispose();
    });
  }
  endHunt();
  endBoss();
  levelIndex = index;
  level = buildLevel(LEVELS[index]);
  level.boss = BOSS_LEVELS.includes(index + 1);
  document.getElementById('level').textContent = level.boss ? '👑 BOSS 👑' : `Poziom ${index + 1}`;
  points = 0;
  finishArmed = true;
  goToStart();
  // Poziom z dezintegracją: polowanie trwa cały czas
  if (DISINTEGRATION_LEVELS.includes(index + 1)) startHunt(true);
  removeHelpers();
  if (level.boss) {
    startBoss();
    if (helperCount) setHelpers(helperCount); // pomocnicy zostają, jak walka zaczyna się od nowa
  } else {
    helperCount = 0;
  }
  camera.position.set(level.startPos.x, 6, level.startPos.z + 10);
}

// ---------- KULKA GRACZA ----------
const ball = new THREE.Mesh(
  new THREE.SphereGeometry(RADIUS, 32, 32),
  new THREE.MeshStandardMaterial({ color: 0x2277ff }) // niebieska kulka
);
ball.castShadow = true;
scene.add(ball);

const velocity = new THREE.Vector3();
const message = document.getElementById('message');
const prompt = document.getElementById('prompt');
let messageTimer = 0;
let raceTime = 0;
let state = 'play'; // 'play' = jedziemy, 'question' = pytanie na mecie
let points = 0; // punkty za duszki
let finishArmed = true; // meta działa dopiero, jak z niej wyjedziesz i wjedziesz znowu
let hunt = null; // tryb polowania złych duszków (gdy wjedziesz na metę z za małą liczbą punktów)

function showMessage(text, seconds) {
  message.textContent = text;
  messageTimer = seconds;
}

// Powrót na start: wszystko na torze wraca jak na początku (klapki i wysokie lasery też)
function goToStart() {
  ball.position.set(level.startPos.x, RADIUS, level.startPos.z);
  velocity.set(0, 0, 0);
  raceTime = 0;
  for (const p of level.plates) {
    p.pressed = false;
    p.material.color.set(0xffcc00);
    p.material.emissive.set(0x664400);
    p.mesh.position.y = 0.1;
  }
  for (const l of level.lasers) l.active = true;
  clearHolesNearStart();
}

function ouch(text) {
  if (boss) {
    // Zginąłeś przy bossie — walka od nowa, a mapa czysta, bez dziur!
    loadLevel(levelIndex);
    showMessage(text.replace('Wracasz na start!', 'Walka z bossem od nowa!'), 2.5);
    return;
  }
  goToStart();
  showMessage(text, 2);
}

function onTile(tile) {
  return Math.abs(ball.position.x - tile.x) < TILE / 2 && Math.abs(ball.position.z - tile.z) < TILE / 2;
}

// ---------- LASERY ----------
function updateLasers(time) {
  for (const l of level.lasers) {
    let on;
    if (l.tall) {
      // Wysoki laser świeci cały czas, dopóki nie wyłączysz go klapką
      on = l.active;
      l.emitterMaterial.emissiveIntensity = on ? 2 : 0;
      l.emitterMaterial.color.set(on ? 0x550000 : 0x333333);
    } else {
      const t = (time + l.delay) % LASER_CYCLE;
      on = t < LASER_ON;
      const warning = t > LASER_CYCLE - 1; // sekunda ostrzeżenia: kulka mruga
      l.emitterMaterial.emissiveIntensity = on ? 3 : warning ? (Math.sin(time * 30) > 0 ? 2 : 0.2) : 0.2;
    }
    for (const beam of l.beams) beam.visible = on;

    // Czy laser trafił niebieską kulkę?
    if (on) {
      for (const line of l.lines) {
        const p = line.closestPointToPoint(ball.position, true, tmpPoint);
        if (p.distanceTo(ball.position) < RADIUS + 0.12) {
          ouch('Au! Laser! 💥 Wracasz na start!');
          return;
        }
      }
    }
  }
}

// ---------- KLAPKI ----------
function updatePlates() {
  for (const p of level.plates) {
    if (p.pressed || ball.position.y > RADIUS + 0.3) continue;
    if (Math.abs(ball.position.x - p.x) < 2.5 && Math.abs(ball.position.z - p.z) < 2.5) {
      p.pressed = true;
      p.material.color.set(0x22cc44);
      p.material.emissive.set(0x115522);
      p.mesh.position.y = 0.02; // klapka się wciska
      for (const l of p.lasers) l.active = false;
      showMessage('Klik! ✅ Wysokie lasery wyłączone!', 2);
    }
  }
}

// ---------- LAWA ----------
function updateLava(time) {
  lavaMaterial.emissiveIntensity = 0.8 + Math.sin(time * 4) * 0.4; // lawa bulgocze
  if (ball.position.y > RADIUS + 0.2) return; // w powietrzu lawa nie parzy
  for (const lava of level.lavaTiles) {
    if (onTile(lava)) {
      ouch('Gorąco! Lawa! 🔥 Wracasz na start!');
      return;
    }
  }
}

// ---------- DUSZKI: latają, a jak na nie wskoczysz — dostajesz punkt ----------
function updateGhosts(time, dt) {
  for (const g of level.ghosts) {
    if (!g.alive) {
      // Po chwili w innym miejscu pojawia się nowy duszek
      g.respawn -= dt;
      if (g.respawn <= 0) {
        placeGhost(level, g);
        g.alive = true;
        g.grow = 0;
        g.mesh.visible = true;
      }
      continue;
    }
    // Duszek powoli lata w kółko i podskakuje
    g.grow = Math.min(1, g.grow + dt); // nowy duszek "wyrasta" z ziemi
    g.mesh.scale.setScalar(g.grow);
    g.mesh.position.set(
      g.home.x + Math.sin(time * 0.5 + g.phase) * 2,
      0.05 + Math.sin(time * 3 + g.phase) * 0.05,
      g.home.z + Math.cos(time * 0.4 + g.phase) * 2
    );

    // Czy kulka spada z góry na duszka?
    const dx = ball.position.x - g.mesh.position.x;
    const dz = ball.position.z - g.mesh.position.z;
    const bottom = ball.position.y - RADIUS;
    if (g.grow === 1 && Math.hypot(dx, dz) < 0.85 && velocity.y < 0 && bottom > 0.35 && bottom < 1.0) {
      g.alive = false;
      g.mesh.visible = false;
      g.respawn = 5;
      points++;
      velocity.y = 7; // kulka odbija się od duszka jak od trampoliny
      showMessage(points === pointsNeeded() ? `👻 +1! Masz ${points}! Możesz jechać na metę! 🏁` : '👻 +1 punkt!', 1.2);
    }
  }
  document.getElementById('points').textContent =
    pointsNeeded() > 0 ? `👻 Punkty: ${points} / ${pointsNeeded()}` : `👻 Punkty: ${points}`;
}

// ---------- POLOWANIE: źli duszki z góry strzelają w ciebie laserami ----------
// forever = true: polowanie nigdy się nie kończy (poziom z dezintegracją)
function startHunt(forever = false) {
  hunt = { time: forever ? Infinity : HUNT_TIME, forever, hunters: [], shots: [], nextShot: 3 };
  for (let i = 0; i < 3; i++) {
    const h = makeGhost(hunterMaterial, 2.5);
    h.position.copy(ball.position).add(new THREE.Vector3(0, 15, 0));
    scene.add(h);
    hunt.hunters.push(h);
  }
}

function removeShot(s) {
  scene.remove(s.ring);
  s.ring.geometry.dispose();
  if (s.beam) {
    scene.remove(s.beam);
    s.beam.geometry.dispose();
  }
}

function endHunt() {
  if (!hunt) return;
  for (const h of hunt.hunters) scene.remove(h);
  for (const s of hunt.shots) removeShot(s);
  hunt = null;
  document.getElementById('hunt').textContent = '';
}

function updateHunt(time, dt) {
  if (!hunt) return;
  hunt.time -= dt;
  document.getElementById('hunt').textContent = hunt.forever
    ? '⚡ DEZINTEGRACJA! ⚡'
    : `🚨 UCIEKAJ! ${Math.ceil(hunt.time)} s`;

  // Źli duszki latają w kółko nad kulką
  hunt.hunters.forEach((h, i) => {
    const a = time * 1.2 + i * 2.1;
    const target = ball.position.clone().add(new THREE.Vector3(Math.cos(a) * 6, 7, Math.sin(a) * 6));
    h.position.lerp(target, 0.05);
  });

  // Co chwilę któryś celuje: najpierw czerwone kółko na ziemi (ostrzeżenie), potem strzał
  hunt.nextShot -= dt;
  if (hunt.nextShot <= 0) {
    hunt.nextShot = boss ? 1.6 : 1.1; // przy bossie trochę rzadziej, bo boss też strzela
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.3, 24), beamMaterial);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(ball.position.x, 0.05, ball.position.z);
    scene.add(ring);
    const hunter = hunt.hunters[Math.floor(Math.random() * hunt.hunters.length)];
    hunt.shots.push({ ring, hunter, timer: 0.9, beam: null });
  }

  for (const s of [...hunt.shots]) {
    s.timer -= dt;
    if (!s.beam && s.timer <= 0) {
      // STRZAŁ! Laser z duszka w kółko na ziemi
      const from = s.hunter.position.clone();
      const to = s.ring.position.clone();
      s.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, from.distanceTo(to), 8), beamMaterial);
      s.beam.position.copy(from).lerp(to, 0.5);
      s.beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
      scene.add(s.beam);
      const dist = Math.hypot(ball.position.x - to.x, ball.position.z - to.z);
      if (dist < 1.3 + RADIUS && ball.position.y < 2) {
        // Złapały cię — wracasz do poziomu 1 (albo innego, jeśli tak jest ustawione w levels.js)
        const backTo = CAUGHT_GO_BACK_TO[levelIndex + 1] ?? 1;
        loadLevel(backTo - 1);
        showMessage(`👻 Złapały cię! Wracasz do poziomu ${backTo}!`, 3);
        return;
      }
    }
    if (s.timer < -0.25) {
      removeShot(s);
      hunt.shots.splice(hunt.shots.indexOf(s), 1);
    }
  }

  if (hunt.time <= 0) {
    endHunt();
    showMessage('🎉 Uciekłeś! Zbierz więcej duszków!', 3);
  }
}

// ---------- BOSS 👑 ----------
// Duży fioletowy duszek w koronie. Leci za tobą i:
//  - PALI drogę za tobą (trzeba cały czas jechać do przodu!)
//  - strzela pomarańczowym pociskiem, który ZAWALA ziemię dookoła ciebie
// Zniszczona ziemia po chwili wraca na swoje miejsce.
// Zbierz 5 duszków i naciśnij B — z kulki wylatuje RAKIETA prosto w bossa!
const BOSS_HP = 40; // tyle życia ma boss
const ROCKET_DAMAGE = 5; // tyle życia zabiera jedna rakieta
const ROCKET_COST = 5; // tyle duszków kosztuje rakieta
const RUBBLE_BACK_TIME = 15; // po tylu sekundach zniszczona ziemia wraca
const CRASH_RADIUS = 5; // tak szeroko zawala się ziemia od pocisku bossa
const BURN_RADIUS = 2; // tak szeroko boss pali drogę za tobą

const bossMaterial = new THREE.MeshStandardMaterial({
  color: 0x7a22cc, transparent: true, opacity: 0.9, emissive: 0x9933ff, emissiveIntensity: 0.5,
});
const goldMaterial = new THREE.MeshStandardMaterial({ color: 0xffcc00, emissive: 0xaa7700, metalness: 0.6 });
const holeMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
const burnMaterial = new THREE.MeshBasicMaterial({ color: 0xff6600 });
const warnMaterial = new THREE.MeshBasicMaterial({ color: 0xff8800, transparent: true, opacity: 0.6 });
const rocketMaterial = new THREE.MeshStandardMaterial({ color: 0xeeeeee });
const effects = []; // krótkie błyski i wybuchy

let boss = null; // { mesh, hp, flash, holes, trail, shots, rockets, nextShot, nextBurn }

function startBoss() {
  const mesh = makeGhost(bossMaterial, 7);
  // Złota korona
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 8), goldMaterial);
    spike.position.set(Math.cos(a) * 0.2, 0.9, Math.sin(a) * 0.2);
    mesh.add(spike);
  }
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.08, 16), goldMaterial);
  band.position.y = 0.8;
  mesh.add(band);
  mesh.position.set(level.startPos.x, 15, level.startPos.z + 25);
  scene.add(mesh);
  boss = { mesh, hp: BOSS_HP, flash: 0, holes: [], trail: [], shots: [], rockets: [], nextShot: 4, nextBurn: 3 };
}

function endBoss() {
  ball.material.color.set(0x2277ff); // kulka znowu niebieska
  removeHelpers();
  if (!boss) return;
  scene.remove(boss.mesh);
  for (const h of boss.holes) scene.remove(h.mesh);
  for (const s of boss.shots) scene.remove(s.ring);
  for (const r of boss.rockets) scene.remove(r.mesh);
  boss = null;
  document.getElementById('boss').textContent = '';
}

// Robi dziurę w ziemi (czarne koło). burned = spalona droga (pomarańczowy brzeg)
function makeHole(x, z, radius, burned) {
  const g = new THREE.Group();
  const edge = new THREE.Mesh(new THREE.CircleGeometry(radius + 0.25, 32), burned ? burnMaterial : warnMaterial);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(radius, 32), holeMaterial);
  edge.rotation.x = hole.rotation.x = -Math.PI / 2;
  edge.position.y = 0.03;
  hole.position.y = 0.04;
  g.add(edge, hole);
  g.position.set(x, level.groundAt(x, z), z);
  scene.add(g);
  boss.holes.push({ x, z, radius, timer: RUBBLE_BACK_TIME, mesh: g });
}

// Czy w tym miejscu boss zniszczył ziemię?
function inBossHole(x, z) {
  return !!boss && boss.holes.some((h) => Math.hypot(x - h.x, z - h.z) < h.radius);
}

// Kulka wraca na start — wtedy dziury dookoła startu znikają (żeby nie wpaść od razu)
function clearHolesNearStart() {
  if (!boss) return;
  for (const h of [...boss.holes]) {
    if (Math.hypot(h.x - level.startPos.x, h.z - level.startPos.z) < h.radius + 6) {
      scene.remove(h.mesh);
      boss.holes.splice(boss.holes.indexOf(h), 1);
    }
  }
  boss.trail = [];
}

function updateBoss(time, dt) {
  if (!boss) return;
  const b = boss.mesh;

  // Boss leci za tobą, a co jakiś czas przylatuje NAD ciebie i wtedy strzela
  boss.phaseTimer = (boss.phaseTimer ?? 5) - dt;
  if (boss.phaseTimer <= 0) {
    boss.over = !boss.over;
    boss.phaseTimer = boss.over ? 3.5 : 5; // 3,5 s nad tobą, 5 s za tobą
    boss.shotDone = false;
  }
  const offset = boss.over ? new THREE.Vector3(0, 8, 0) : new THREE.Vector3(Math.sin(time * 0.7) * 5, 8, 14);
  b.position.lerp(ball.position.clone().add(offset), boss.over ? 0.06 : 0.02);

  // Boss jest nad tobą? Kulka robi się CZERWONA! 🔴
  const bossAbove = Math.hypot(b.position.x - ball.position.x, b.position.z - ball.position.z) < 4;
  ball.material.color.set(bossAbove ? 0xff2222 : 0x2277ff);
  b.lookAt(ball.position.x, b.position.y, ball.position.z); // patrzy na ciebie!
  boss.flash -= dt;
  bossMaterial.emissive.set(boss.flash > 0 && Math.sin(time * 40) > 0 ? 0xffffff : 0x9933ff);

  // PALI drogę za tobą: zapamiętuje, gdzie byłeś, i 2 sekundy później tam pali
  boss.trail.push({ x: ball.position.x, z: ball.position.z, t: time });
  boss.nextBurn -= dt;
  if (boss.nextBurn <= 0 && boss.trail.length && time - boss.trail[0].t > 2) {
    boss.nextBurn = 0.6;
    while (boss.trail.length > 1 && time - boss.trail[1].t > 2) boss.trail.shift();
    const p = boss.trail[0];
    makeHole(p.x, p.z, BURN_RADIUS, true);
  }

  // Pocisk, który ZAWALA ziemię: najpierw pomarańczowe koło (ostrzeżenie), potem dziura!
  // (strzela tylko raz za każdym razem, gdy jest nad tobą)
  if (bossAbove && !boss.shotDone) {
    boss.shotDone = true;
    const ring = new THREE.Mesh(new THREE.RingGeometry(CRASH_RADIUS - 0.4, CRASH_RADIUS, 40), warnMaterial);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(ball.position.x, 0.06, ball.position.z);
    scene.add(ring);
    boss.shots.push({ ring, timer: 1.5 });
  }
  for (const s of [...boss.shots]) {
    s.timer -= dt;
    s.ring.scale.setScalar(1 + Math.sin(time * 20) * 0.03); // koło drży
    if (s.timer <= 0) {
      scene.remove(s.ring);
      s.ring.geometry.dispose();
      boss.shots.splice(boss.shots.indexOf(s), 1);
      makeHole(s.ring.position.x, s.ring.position.z, CRASH_RADIUS, false);
      showMessage('💥 Ziemia się zawala!', 1);
    }
  }

  // Zniszczona ziemia wraca na swoje miejsce
  for (const h of [...boss.holes]) {
    h.timer -= dt;
    if (h.timer <= 0) {
      scene.remove(h.mesh);
      boss.holes.splice(boss.holes.indexOf(h), 1);
    }
  }

  // Rakiety lecą do bossa
  for (const r of [...boss.rockets]) {
    const target = b.position.clone().add(new THREE.Vector3(0, 3, 0));
    const dir = target.clone().sub(r.mesh.position);
    if (dir.length() < 2) {
      // TRAFIONY!
      scene.remove(r.mesh);
      boss.rockets.splice(boss.rockets.indexOf(r), 1);
      explosion(target);
      boss.hp = Math.max(0, boss.hp - ROCKET_DAMAGE);
      boss.flash = 1;
      if (boss.hp > 0) showMessage(`🚀💥 Trafiony! Boss ma jeszcze ${boss.hp} życia!`, 2);
      else return bossDefeated();
      continue;
    }
    r.speed += 40 * dt;
    r.mesh.position.addScaledVector(dir.normalize(), r.speed * dt);
    r.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  }

  // Pasek życia bossa
  const bar = Math.round((boss.hp / BOSS_HP) * 20);
  document.getElementById('boss').innerHTML =
    `👑 BOSS: ${boss.hp} / ${BOSS_HP}<br><span style="color:#b04dff">${'█'.repeat(bar)}</span>` +
    `<span style="color:#444">${'█'.repeat(20 - bar)}</span>` +
    (points >= ROCKET_COST ? '<br>🚀 Rakieta gotowa! Naciśnij <b>B</b>!' : `<br>🚀 Rakieta: ${points} / ${ROCKET_COST} duszków`);
}

// Naciśnięcie B: rakieta leci z kulki w górę, prosto w bossa!
function fireRocket() {
  if (!boss) return;
  if (points < ROCKET_COST) {
    showMessage(`Potrzebujesz ${ROCKET_COST} duszków na rakietę! (masz ${points}) 👻`, 1.5);
    return;
  }
  points -= ROCKET_COST;
  launchRocket(ball.position);
  showMessage('🚀 RAKIETA!', 1);
}

// Rakieta wylatuje z danego miejsca w górę, prosto w bossa
function launchRocket(from) {
  const mesh = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1, 12), rocketMaterial);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 12), new THREE.MeshStandardMaterial({ color: 0xff2222 }));
  nose.position.y = 0.75;
  const fire = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.6, 12), burnMaterial);
  fire.position.y = -0.8;
  fire.rotation.x = Math.PI;
  mesh.add(body, nose, fire);
  mesh.position.copy(from).add(new THREE.Vector3(0, 1, 0));
  scene.add(mesh);
  boss.rockets.push({ mesh, speed: 10 });
}

// ---------- POMOCNICY 🟢 ----------
// W czasie walki z bossem naciśnij cyfrę 2–9, a dostaniesz tyle kulek-pomocników.
// Pomocnicy jeżdżą za tobą, sami zbierają duszki, a jak zbiorą 5 — strzelają rakietą w bossa!
// Jak pomocnik zginie, wraca tam, gdzie jesteś ty.
const HELPER_RADIUS = 0.4;
const helperMaterial = new THREE.MeshStandardMaterial({ color: 0x22dd55, emissive: 0x115522 });
const helperGeometry = new THREE.SphereGeometry(HELPER_RADIUS, 20, 20);
let helpers = [];
let helperCount = 0; // ile pomocników ma być (zostaje, nawet jak walka zaczyna się od nowa)

function setHelpers(count) {
  removeHelpers();
  helperCount = count;
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(helperGeometry, helperMaterial);
    mesh.castShadow = true;
    scene.add(mesh);
    const h = { mesh, vel: new THREE.Vector3(), ghosts: 0, dead: 0, slot: i };
    respawnHelper(h);
    helpers.push(h);
  }
}

function removeHelpers() {
  for (const h of helpers) scene.remove(h.mesh);
  helpers = [];
}

function respawnHelper(h) {
  h.mesh.position.set(ball.position.x, HELPER_RADIUS, ball.position.z);
  h.vel.set(0, 0, 0);
  h.dead = 0;
  h.mesh.visible = true;
}

function updateHelpers(time, dt) {
  if (!boss) return;
  for (const h of helpers) {
    // Zginął? Za sekundę wraca do ciebie
    if (h.dead > 0) {
      h.dead -= dt;
      h.mesh.position.y -= 6 * dt; // spada w dół
      if (h.dead <= 0) respawnHelper(h);
      continue;
    }
    const p = h.mesh.position;

    // Dokąd jechać? Do najbliższego duszka (jeśli jest blisko), a jak nie — obok ciebie
    let target = null;
    let best = 10;
    for (const g of level.ghosts) {
      if (!g.alive) continue;
      const d = Math.hypot(g.mesh.position.x - p.x, g.mesh.position.z - p.z);
      if (d < best) {
        best = d;
        target = g.mesh.position;
      }
    }
    if (!target) {
      const a = (h.slot / helpers.length) * Math.PI * 2 + time * 0.5;
      target = ball.position.clone().add(new THREE.Vector3(Math.cos(a) * 2.5, 0, Math.sin(a) * 2.5));
    }

    // Jedzie w stronę celu
    const dx = target.x - p.x, dz = target.z - p.z;
    const len = Math.hypot(dx, dz) || 1;
    h.vel.x += (dx / len) * 30 * dt;
    h.vel.z += (dz / len) * 30 * dt;
    h.vel.multiplyScalar(0.95);
    p.addScaledVector(h.vel, dt);
    collideWalls(p, h.vel, HELPER_RADIUS);
    const ground = inBossHole(p.x, p.z) ? -100 : level.groundAt(p.x, p.z);
    p.y = ground + HELPER_RADIUS;
    h.mesh.rotation.x += (h.vel.z * dt) / HELPER_RADIUS;
    h.mesh.rotation.z -= (h.vel.x * dt) / HELPER_RADIUS;

    // Wpadł do dziury albo do lawy? Ginie i wraca do ciebie
    const inLava = level.lavaTiles.some((l) => Math.abs(p.x - l.x) < TILE / 2 && Math.abs(p.z - l.z) < TILE / 2);
    if (ground < -50 || inLava) {
      h.dead = 1;
      p.y = 0;
      continue;
    }

    // Zbiera duszki, których dotknie
    for (const g of level.ghosts) {
      if (!g.alive || g.grow < 1) continue;
      if (Math.hypot(g.mesh.position.x - p.x, g.mesh.position.z - p.z) < 0.8) {
        g.alive = false;
        g.mesh.visible = false;
        g.respawn = 5;
        h.ghosts++;
        if (h.ghosts >= ROCKET_COST) {
          h.ghosts -= ROCKET_COST;
          launchRocket(p);
          showMessage('🟢🚀 Pomocnik strzela rakietą!', 1.2);
        }
      }
    }
  }
}

function explosion(position) {
  const ball2 = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 16), burnMaterial);
  ball2.position.copy(position);
  scene.add(ball2);
  effects.push({ mesh: ball2, timer: 0.6, grow: true });
}

function bossDefeated() {
  explosion(boss.mesh.position.clone().add(new THREE.Vector3(0, 3, 0)));
  endBoss();
  endHunt();
  state = 'question';
  velocity.set(0, 0, 0);
  prompt.innerHTML =
    `🏆👑 POKONAŁEŚ BOSSA! 👑🏆<br>Jesteś mistrzem!<br><br>` +
    `<b>A</b> — zagraj od nowa od poziomu 1<br><b>B</b> — walcz z bossem jeszcze raz`;
  prompt.style.display = 'block';
}

function updateEffects(dt) {
  for (const e of [...effects]) {
    e.timer -= dt;
    if (e.grow) e.mesh.scale.multiplyScalar(1 + dt * 6); // wybuch rośnie
    if (e.timer <= 0) {
      scene.remove(e.mesh);
      e.mesh.geometry.dispose();
      effects.splice(effects.indexOf(e), 1);
    }
  }
}

// ---------- META I PYTANIE O TELEPORT ----------
function checkFinish() {
  if (state !== 'play' || !level.finishTile) return;
  if (!onTile(level.finishTile)) {
    finishArmed = true;
    return;
  }
  if (!finishArmed || (hunt && !hunt.forever)) return;
  finishArmed = false;

  // Za mało punktów? Włącza się polowanie! (a na poziomie z dezintegracją ono już trwa)
  if (points < pointsNeeded() && hunt) {
    showMessage(`Za mało punktów! (${points}/${pointsNeeded()}) Zbierz więcej duszków! 👻`, 3);
    return;
  }
  if (points < pointsNeeded()) {
    startHunt();
    showMessage(`Za mało punktów! (${points}/${pointsNeeded()}) 👻 Duszki cię gonią!`, 3);
    return;
  }

  state = 'question';
  velocity.set(0, 0, 0);
  endHunt(); // na mecie duszki przestają strzelać
  const isLast = levelIndex === LEVELS.length - 1;
  const nextIsBoss = BOSS_LEVELS.includes(levelIndex + 2);
  prompt.innerHTML = nextIsBoss
    ? `🏁 META! Czas: ${raceTime.toFixed(1)} s<br><br>👑 Chcesz się teleportować do BOSSA? 👑<br><br>` +
      `<b>A</b> — tak, walczę z bossem! ⚔️<br><b>B</b> — nie, zacznij od początku`
    : isLast
    ? `🏆 META! Przeszedłeś WSZYSTKIE poziomy! Czas: ${raceTime.toFixed(1)} s<br><br>` +
      `<b>A</b> — zagraj jeszcze raz od poziomu 1<br><b>B</b> — zacznij ten poziom od początku`
    : `🏁 META! Czas: ${raceTime.toFixed(1)} s<br><br>Chcesz się teleportować do kolejnego poziomu?<br><br>` +
      `<b>A</b> — tak, teleport! ✨<br><b>B</b> — nie, zacznij od początku`;
  prompt.style.display = 'block';
}

function answer(choice) {
  prompt.style.display = 'none';
  state = 'play';
  if (choice === 'A') {
    const next = (levelIndex + 1) % LEVELS.length;
    loadLevel(next);
    showMessage(level.boss ? '👑 BOSS! Jedź do przodu i zbieraj duszki na rakiety! 🚀' : `✨ Teleport! Poziom ${next + 1} ✨`, 3);
  } else if (level.boss) {
    loadLevel(levelIndex); // walka z bossem od nowa
  } else {
    goToStart();
    if (DISINTEGRATION_LEVELS.includes(levelIndex + 1)) startHunt(true);
  }
}

// ---------- KLAWISZE ----------
const keys = {};
addEventListener('keydown', (e) => {
  keys[e.code] = true;
  // Na mecie: odpowiedź A albo B (trzeba nacisnąć klawisz od nowa, nie przytrzymać)
  if (state === 'question' && !e.repeat) {
    if (e.code === 'KeyA') answer('A');
    if (e.code === 'KeyB') answer('B');
    e.usedForAnswer = true; // ten klawisz był odpowiedzią — nie strzelaj nim rakietą
  }
});
addEventListener('keyup', (e) => (keys[e.code] = false));

// B przy bossie = RAKIETA! 🚀
addEventListener('keydown', (e) => {
  if (e.code === 'KeyB' && !e.repeat && !e.usedForAnswer && state === 'play' && boss) fireRocket();
  // Cyfry 2–9 przy bossie = tyle kulek-pomocników! 🟢
  if (boss && !e.repeat && e.key >= '2' && e.key <= '9' && e.key.length === 1) {
    setHelpers(Number(e.key));
    showMessage(`🟢 Masz ${e.key} pomocników! Pomogą ci pokonać bossa!`, 2);
  }
});

// TAJNY KLAWISZ JURKA 🤫 — naciśnij P, a przeniesiesz się od razu do BOSSA!
addEventListener('keydown', (e) => {
  if (e.code === 'KeyP' && !e.repeat) {
    prompt.style.display = 'none';
    state = 'play';
    loadLevel(BOSS_LEVELS[0] - 1);
    showMessage('🤫 Tajny klawisz! BOSS! 👑', 2.5);
  }
});

// TAJNY KLAWISZ JURKA 🤫 — naciśnij N, a przeskoczysz od razu na poziom 5!
addEventListener('keydown', (e) => {
  if (e.code === 'KeyN' && !e.repeat) {
    prompt.style.display = 'none';
    state = 'play';
    loadLevel(4);
    showMessage('🤫 Tajny klawisz! Poziom 5! ⚡', 2.5);
  }
});

// ---------- ODBIJANIE OD ŚCIANEK (dla twojej kulki i pomocników) ----------
const closestPoint = new THREE.Vector3();
function collideWalls(pos, vel, radius) {
  for (const box of level.walls) {
    box.clampPoint(pos, closestPoint);
    const push = pos.clone().sub(closestPoint);
    const dist = push.length();
    if (dist > 0 && dist < radius) {
      const normal = push.divideScalar(dist);
      pos.addScaledVector(normal, radius - dist);
      const speed = vel.dot(normal);
      if (speed < 0) vel.addScaledVector(normal, -speed * 1.7); // odbicie
    }
  }

  // Okrągłe ścianki na zakrętach
  const arcLimit = TILE - WALL_T / 2 - radius;
  for (const a of level.arcs) {
    const dx = pos.x - a.ix;
    const dz = pos.z - a.iz;
    if (dx * a.dirX < 0 || dz * a.dirZ < 0) continue; // kulka nie jest w tym zakręcie
    const d = Math.hypot(dx, dz);
    if (d > arcLimit && d < TILE + 3) {
      const nx = -dx / d, nz = -dz / d; // kierunek do środka zakrętu
      pos.x += nx * (d - arcLimit);
      pos.z += nz * (d - arcLimit);
      const speed = vel.x * nx + vel.z * nz;
      if (speed < 0) {
        vel.x -= nx * speed * 1.7; // odbicie
        vel.z -= nz * speed * 1.7;
      }
    }
  }
}

// ---------- RUCH KULKI ----------
// Wysokość ziemi pod kulką. Jak kulka już wpada do dziury, to ziemi pod nią nie ma.
function groundUnderBall() {
  if (ball.position.y < -0.3) return -100;
  if (inBossHole(ball.position.x, ball.position.z)) return -100; // boss zniszczył tu ziemię!
  return level.groundAt(ball.position.x, ball.position.z);
}
function onGround() {
  return ball.position.y <= groundUnderBall() + RADIUS + 0.05;
}

function update(dt) {
  if (state === 'play') {
    const accel = 40; // im więcej, tym szybciej kulka się rozpędza
    if (keys.ArrowUp || keys.KeyW) velocity.z -= accel * dt;
    if (keys.ArrowDown || keys.KeyS) velocity.z += accel * dt;
    if (keys.ArrowLeft || keys.KeyA) velocity.x -= accel * dt;
    if (keys.ArrowRight || keys.KeyD) velocity.x += accel * dt;

    // PRZYCZEPNOŚĆ: kulka jedzie tam, gdzie każesz, a nie ślizga się w bok
    const ix = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
    const iz = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
    const grip = Math.min(1, 8 * dt);
    if (ix || iz) {
      const len = Math.hypot(ix, iz);
      const dx = ix / len, dz = iz / len; // kierunek, w który chcesz jechać
      const along = velocity.x * dx + velocity.z * dz;
      // zabieramy ruch "w bok" (prostopadły do strzałek)
      velocity.x -= (velocity.x - along * dx) * grip;
      velocity.z -= (velocity.z - along * dz) * grip;
    } else {
      // nic nie naciskasz — kulka szybciej hamuje
      velocity.x *= 1 - grip * 0.25;
      velocity.z *= 1 - grip * 0.25;
    }

    // Skok spacją (tylko gdy kulka jest na ziemi)
    if (keys.Space && onGround()) velocity.y = 8;
  }

  // Pochyły teren spycha kulkę w dół (w stronę niskiej strony)
  if (onGround()) {
    const e = 0.1;
    const x = ball.position.x, z = ball.position.z;
    const gx = (level.groundAt(x + e, z) - level.groundAt(x - e, z)) / (2 * e);
    const gz = (level.groundAt(x, z + e) - level.groundAt(x, z - e)) / (2 * e);
    if (Math.abs(gx) < 5 && Math.abs(gz) < 5) {
      velocity.x -= gx * 80 * dt;
      velocity.z -= gz * 80 * dt;
    }
  }

  // Grawitacja ciągnie kulkę w dół
  velocity.y -= 20 * dt;

  // Tarcie tylko w poziomie
  velocity.x *= 0.98;
  velocity.z *= 0.98;

  // Największa prędkość (żeby kulka nie przelatywała przez ścianki)
  const MAX_SPEED = 30;
  const flat = Math.hypot(velocity.x, velocity.z);
  if (flat > MAX_SPEED) {
    velocity.x *= MAX_SPEED / flat;
    velocity.z *= MAX_SPEED / flat;
  }

  ball.position.addScaledVector(velocity, dt);

  // Gumowa kulka: odbija się od ziemi
  const floor = groundUnderBall();
  if (ball.position.y < floor + RADIUS) {
    ball.position.y = floor + RADIUS;
    if (velocity.y < -1.5) {
      velocity.y = -velocity.y * 0.7; // odbicie (traci trochę siły)
      ball.scale.set(1.15, 0.8, 1.15); // ściśnięcie jak guma
    } else {
      velocity.y = 0;
    }
  }

  // Gumowa kulka odbija się też od ścianek toru
  collideWalls(ball.position, velocity, RADIUS);

  // Wpadła do dziury?
  if (ball.position.y < -4) {
    ouch('Wpadłeś do dziury! 🕳️ Wracasz na start!');
    return;
  }

  // Zabezpieczenie: jeśli kulka "zgubi się" (zepsute liczby albo wypadnie daleko) — wraca na start
  if (!Number.isFinite(ball.position.x + ball.position.y + ball.position.z) ||
      !Number.isFinite(velocity.x + velocity.y + velocity.z) ||
      ball.position.distanceTo(level.startPos) > 300) {
    goToStart();
  }

  // Kulka wraca do okrągłego kształtu po ściśnięciu
  ball.scale.lerp(new THREE.Vector3(1, 1, 1), 0.2);

  // Turlanie się kulki
  ball.rotation.x += (velocity.z * dt) / RADIUS;
  ball.rotation.z -= (velocity.x * dt) / RADIUS;

  // Kamera podąża za kulką
  camera.position.lerp(ball.position.clone().add(new THREE.Vector3(0, 6, 10)), 0.1);
  camera.lookAt(ball.position);

  // Słońce świeci tam, gdzie jest kulka (żeby cienie zawsze były widoczne)
  sun.position.copy(ball.position).add(new THREE.Vector3(10, 20, 10));
  sun.target.position.copy(ball.position);
}

// ---------- START GRY ----------
loadLevel(0);
const clock = new THREE.Clock();

renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  // Liczymy ruch w małych kroczkach, żeby szybka kulka nie przeleciała przez ściankę
  const steps = Math.ceil(dt / 0.016);
  for (let i = 0; i < steps; i++) update(dt / steps);
  if (state === 'play') {
    updateLasers(clock.elapsedTime);
    updatePlates();
    updateBoss(clock.elapsedTime, dt);
    updateHelpers(clock.elapsedTime, dt);
    updateEffects(dt);
    updateLava(clock.elapsedTime);
    updateGhosts(clock.elapsedTime, dt);
    updateHunt(clock.elapsedTime, dt);
    checkFinish();
    raceTime += dt;
  }
  messageTimer -= dt;
  if (messageTimer <= 0) message.textContent = '';
  renderer.render(scene, camera);
});

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
