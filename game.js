import * as THREE from 'three';

const $ = (id) => document.getElementById(id);
const canvas = $('game-canvas');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x121722);
scene.fog = new THREE.Fog(0x121722, 22, 68);
const camera = new THREE.PerspectiveCamera(76, innerWidth / innerHeight, 0.08, 100);
camera.position.set(0, 1.7, 9);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

scene.add(new THREE.HemisphereLight(0xb9d8ff, 0x303345, 2.0));
const keyLight = new THREE.DirectionalLight(0xfff1d6, 3.2);
keyLight.position.set(-8, 15, 7);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.camera.left = -25; keyLight.shadow.camera.right = 25;
keyLight.shadow.camera.top = 25; keyLight.shadow.camera.bottom = -25;
scene.add(keyLight);
const cyanLight = new THREE.PointLight(0x28cfe8, 26, 24);
cyanLight.position.set(-12, 4, -10); scene.add(cyanLight);
const limeLight = new THREE.PointLight(0xc8ff43, 22, 18);
limeLight.position.set(12, 3, 10); scene.add(limeLight);

const mat = (color, roughness = .78, metalness = .04) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const floorMat = mat(0x343b46, .92);
const wallMat = mat(0x48515d, .72);
const darkMat = mat(0x252d37, .82);
const limeMat = new THREE.MeshStandardMaterial({ color: 0xc8ff43, emissive: 0x7dba12, emissiveIntensity: 1.3, roughness: .34 });
const cyanMat = new THREE.MeshStandardMaterial({ color: 0x58e8ec, emissive: 0x13858b, emissiveIntensity: 1.1, roughness: .36 });
const orangeMat = new THREE.MeshStandardMaterial({ color: 0xff8e58, emissive: 0xa82d0c, emissiveIntensity: .85, roughness: .4 });

// A crisp modular training yard: concrete slabs, luminous lane marks, cover and towers.
const ground = new THREE.Mesh(new THREE.PlaneGeometry(52, 52), floorMat);
ground.rotation.x = -Math.PI / 2; ground.position.y = -.08; ground.receiveShadow = true; scene.add(ground);
const grid = new THREE.GridHelper(52, 26, 0x71808d, 0x4b5560);
grid.position.y = -.055; grid.material.transparent = true; grid.material.opacity = .22; scene.add(grid);
function box(name, x, y, z, sx, sy, sz, material, shadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material);
  mesh.name = name; mesh.position.set(x, y, z); mesh.castShadow = shadow; mesh.receiveShadow = true; scene.add(mesh); return mesh;
}
// perimeter and trim
box('north wall', 0, 2, -25, 52, 4, 1, wallMat);
box('south wall', 0, 2, 25, 52, 4, 1, wallMat);
box('west wall', -25, 2, 0, 1, 4, 50, wallMat);
box('east wall', 25, 2, 0, 1, 4, 50, wallMat);
box('north neon rail', 0, .13, -24.35, 44, .12, .12, cyanMat, false);
box('south neon rail', 0, .13, 24.35, 44, .12, .12, limeMat, false);
box('west neon rail', -24.35, .13, 0, .12, .12, 44, cyanMat, false);
box('east neon rail', 24.35, .13, 0, .12, .12, 44, limeMat, false);
// asymmetric hard cover gives the arena readable depth and lanes.
const coverDefs = [
  [-10, 1.15, -11, 5.2, 2.3, 1.5], [8, 1.35, -13, 3.8, 2.7, 1.8],
  [-15, 1.1, -2, 2.1, 2.2, 5.2], [13, 1.3, 1, 2.4, 2.6, 5],
  [-7, .8, 5, 4.2, 1.6, 1.8], [7, 1, 10, 4.8, 2, 1.7],
  [0, 1.4, -3, 2.5, 2.8, 2.5], [-18, 1.15, 13, 3.3, 2.3, 2],
  [18, 1.2, -13, 3.5, 2.4, 2], [1, .7, 17, 5.2, 1.4, 1.5]
];
coverDefs.forEach(([x,y,z,sx,sy,sz], i) => {
  box(`cover ${i}`, x, y, z, sx, sy, sz, i % 3 === 0 ? darkMat : wallMat);
  const accent = box(`cover accent ${i}`, x, y + sy / 2 + .02, z, Math.min(sx * .74, 2.3), .07, .08, i % 2 ? cyanMat : limeMat, false);
  accent.castShadow = false;
});
// tall pylons and arena signage
for (const [x,z] of [[-21,-21],[21,-21],[-21,21],[21,21]]) {
  box('pylon', x, 3, z, 1.4, 6, 1.4, darkMat);
  box('pylon beacon', x, 5.6, z, 1.55, .17, 1.55, (x * z > 0) ? limeMat : cyanMat, false);
}
for (const [x,z] of [[-19,-7],[19,8]]) {
  const post = box('light post', x, 3.6, z, .24, 7.2, .24, darkMat);
  box('light bar', x, 6.7, z, .3, .11, 2.3, x < 0 ? cyanMat : limeMat, false);
}
// Small floor chevrons add visual direction without clutter.
for (let i=0;i<8;i++) {
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(.11,.025,1.1), i%2 ? cyanMat : limeMat);
  stripe.position.set(-3.2 + i*.9, -.025, 20.7); scene.add(stripe);
}

const player = { x: 0, z: 9, yaw: 0, pitch: 0, health: 100, score: 0, kills: 0, time: 60, active: false, paused: false, ended: false, jump: 0, vy: 0 };
const keys = new Set();
const raycaster = new THREE.Raycaster();
const bots = [];
const targetMeshes = [];
const projectiles = [];
const clock = new THREE.Clock();
let fireHeld = false, lastShot = 0, recoil = 0, toastTimer = 0, gyroOn = false;
let aimTouch = null, joyPointer = null, joyX = 0, joyY = 0;
let audioContext = null;

function makeBot(index) {
  const root = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({ color: index % 2 ? 0xf0764a : 0x5de0dd, roughness: .4, metalness: .18, emissive: index % 2 ? 0x3c1009 : 0x07393a, emissiveIntensity: .75 });
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(.55, 1), shellMat);
  shell.position.y = 1.35; shell.scale.set(.83, 1.1, .7); shell.castShadow = true; root.add(shell);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.31, 16, 12), darkMat);
  head.position.y = 2.05; head.castShadow = true; root.add(head);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(.38,.095,.08), index % 2 ? limeMat : cyanMat);
  visor.position.set(0,2.08,.285); root.add(visor);
  const shoulder = new THREE.Mesh(new THREE.BoxGeometry(1.05,.23,.38), shellMat);
  shoulder.position.y = 1.63; shoulder.castShadow = true; root.add(shoulder);
  const legGeo = new THREE.CylinderGeometry(.13,.18,.62,8);
  for (const side of [-1,1]) {
    const leg = new THREE.Mesh(legGeo, darkMat); leg.position.set(side*.23,.47,0); leg.castShadow = true; root.add(leg);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.71,.035,6,24), index % 2 ? orangeMat : cyanMat);
  ring.rotation.x = Math.PI/2; ring.position.y = .58; root.add(ring);
  const hp = new THREE.Mesh(new THREE.BoxGeometry(1.05,.08,.05), limeMat);
  hp.position.set(0,2.55,0); root.add(hp);
  root.userData = { shell, shellMat, hp, index };
  root.traverse(o => { if (o.isMesh && (o === shell || o === head || o === shoulder)) { o.userData.bot = root; targetMeshes.push(o); } });
  scene.add(root);
  return { root, hp, index, health: 2, alive: false, respawn: 0, phase: Math.random()*6.28, shot: 1.5 + Math.random()*2, speed: 1.1 + Math.random()*.45, radius: .75 };
}
for (let i=0;i<5;i++) bots.push(makeBot(i));

function setBotPosition(bot) {
  let x, z, tries = 0;
  do { x = (Math.random()-.5)*34; z = (Math.random()-.5)*34; tries++; }
  while (tries < 20 && (Math.hypot(x-player.x,z-player.z)<9 || coverDefs.some(([cx,,cz,sx,,sz]) => Math.abs(x-cx)<sx/2+1 && Math.abs(z-cz)<sz/2+1)));
  bot.root.position.set(x,0,z); bot.root.visible = true; bot.health = 2; bot.alive = true; bot.phase = Math.random()*6.28; bot.shot = 2.2 + Math.random()*2.2; bot.hp.scale.x = 1;
}

function showToast(message) {
  const el = $('toast'); el.textContent = message; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(()=>el.classList.remove('show'), 1500);
}
function playTone(freq, duration, type='sine', volume=.035) {
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') audioContext.resume();
    const oscillator = audioContext.createOscillator(), gain = audioContext.createGain();
    oscillator.type = type; oscillator.frequency.setValueAtTime(freq,audioContext.currentTime);
    gain.gain.setValueAtTime(volume,audioContext.currentTime); gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+duration);
    oscillator.connect(gain); gain.connect(audioContext.destination); oscillator.start(); oscillator.stop(audioContext.currentTime+duration);
  } catch {}
}

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
function resetRun() {
  player.x=0; player.z=9; player.yaw=0; player.pitch=0; player.health=100; player.score=0; player.kills=0; player.time=60; player.jump=0; player.vy=0;
  for (const bot of bots) setBotPosition(bot);
  for (const p of projectiles) scene.remove(p.mesh);
  projectiles.length=0; updateHud();
}
function startRun() {
  resetRun(); player.active=true; player.paused=false; player.ended=false;
  $('start-screen').classList.add('hidden'); $('pause-screen').classList.add('hidden'); $('end-screen').classList.add('hidden'); $('hud').classList.remove('hidden');
  showToast('ELIMINATE THE DRONES · 60 SECONDS');
  if (!matchMedia('(pointer:coarse)').matches && canvas.requestPointerLock) canvas.requestPointerLock();
}
function pauseRun() {
  if (!player.active || player.ended) return;
  player.paused=true; player.active=false; $('pause-screen').classList.remove('hidden');
  if (document.pointerLockElement) document.exitPointerLock();
}
function resumeRun() {
  if (player.ended) return;
  player.paused=false; player.active=true; $('pause-screen').classList.add('hidden');
  if (!matchMedia('(pointer:coarse)').matches && canvas.requestPointerLock) canvas.requestPointerLock();
}
function finishRun(won=false) {
  player.active=false; player.paused=false; player.ended=true; fireHeld=false;
  if (document.pointerLockElement) document.exitPointerLock();
  $('hud').classList.add('hidden'); $('pause-screen').classList.add('hidden'); $('end-screen').classList.remove('hidden');
  $('end-title').innerHTML=won ? 'ARENA<br><em>CLEAR.</em>' : 'NICE<br><em>WORK.</em>';
  $('end-copy').textContent=won ? 'Clean run. Sector 07 is yours.' : 'The arena remembers. Ready for another run?';
  $('final-score').textContent=String(player.score).padStart(4,'0');
}
function updateHud() {
  $('score').textContent=String(player.score).padStart(4,'0');
  $('kills').textContent=String(player.kills).padStart(2,'0');
  $('time-left').textContent=String(Math.ceil(player.time)).padStart(2,'0');
  $('health-value').textContent=Math.max(0,Math.ceil(player.health));
  $('health-bar').style.width=`${Math.max(0,player.health)}%`;
  $('health-bar').style.background=player.health<35 ? '#ff5967' : 'var(--lime)';
}
function updateLook(dx, dy) {
  player.yaw -= dx * .0024;
  player.pitch = clamp(player.pitch - dy * .0022, -1.15, 1.15);
}
function onPointerLockChange() {
  if (!document.pointerLockElement && player.active && !matchMedia('(pointer:coarse)').matches) pauseRun();
}
document.addEventListener('pointerlockchange', onPointerLockChange);
document.addEventListener('mousemove', e => {
  if (document.pointerLockElement === canvas && player.active) updateLook(e.movementX, e.movementY);
});
document.addEventListener('keydown', e => {
  if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault();
  keys.add(e.code);
  if (e.code === 'Escape' && player.active && !document.pointerLockElement) pauseRun();
  if (e.code === 'Space' && player.active && player.jump === 0) player.vy=5.1;
});
document.addEventListener('keyup', e => keys.delete(e.code));
window.addEventListener('blur', () => { keys.clear(); fireHeld=false; });

canvas.addEventListener('pointerdown', e => {
  if (!player.active || e.button !== 0) return;
  if (e.pointerType === 'touch') {
    aimTouch={id:e.pointerId,x:e.clientX,y:e.clientY}; canvas.setPointerCapture(e.pointerId);
  } else {
    fireHeld=true;
    if (!document.pointerLockElement && canvas.requestPointerLock) canvas.requestPointerLock();
  }
});
canvas.addEventListener('pointermove', e => {
  if (aimTouch && aimTouch.id === e.pointerId) {
    updateLook(e.clientX-aimTouch.x,e.clientY-aimTouch.y); aimTouch.x=e.clientX; aimTouch.y=e.clientY;
  }
});
canvas.addEventListener('pointerup', e => { if (aimTouch?.id === e.pointerId) aimTouch=null; fireHeld=false; });
canvas.addEventListener('pointercancel', () => { aimTouch=null; fireHeld=false; });
$('mobile-fire').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fireHeld=true; $('mobile-fire').setPointerCapture(e.pointerId); });
$('mobile-fire').addEventListener('pointerup', e => { e.preventDefault(); fireHeld=false; });
$('mobile-fire').addEventListener('pointercancel', () => fireHeld=false);
$('mobile-jump').addEventListener('pointerdown', e => { e.preventDefault(); if(player.active && player.jump===0) player.vy=5.1; });

const joy = $('joystick'), knob = $('joy-knob');
joy.addEventListener('pointerdown', e => { e.preventDefault(); joyPointer=e.pointerId; joy.setPointerCapture(e.pointerId); moveJoy(e); });
joy.addEventListener('pointermove', e => { if(e.pointerId===joyPointer) moveJoy(e); });
function moveJoy(e) {
  const r=joy.getBoundingClientRect(), dx=e.clientX-(r.left+r.width/2), dy=e.clientY-(r.top+r.height/2), max=r.width*.34;
  const d=Math.hypot(dx,dy), scale=d>max?max/d:1;
  joyX=dx*scale/max; joyY=dy*scale/max;
  knob.style.transform=`translate(${dx*scale}px,${dy*scale}px)`;
}
function endJoy(e) { if(e.pointerId===joyPointer){joyPointer=null;joyX=joyY=0;knob.style.transform='translate(0,0)';} }
joy.addEventListener('pointerup',endJoy); joy.addEventListener('pointercancel',endJoy);

let gyroStart=null;
function onOrientation(e) {
  if(!gyroOn || e.alpha==null || e.beta==null) return;
  if(!gyroStart) gyroStart={alpha:e.alpha,beta:e.beta,yaw:player.yaw,pitch:player.pitch};
  let da=e.alpha-gyroStart.alpha; if(da>180)da-=360; if(da< -180)da+=360;
  player.yaw=gyroStart.yaw-da*.012;
  player.pitch=clamp(gyroStart.pitch+(e.beta-gyroStart.beta)*.01,-1.05,1.05);
}
$('gyro-button').addEventListener('click', async () => {
  try {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      const permission=await DeviceOrientationEvent.requestPermission();
      if(permission!=='granted') throw new Error('permission denied');
    }
    gyroOn=true; gyroStart=null; window.addEventListener('deviceorientation',onOrientation,true);
    $('gyro-button').classList.add('enabled'); $('gyro-button').innerHTML='◉ <span>MOTION AIM ON</span>';
    showToast('MOTION AIM ENABLED · DRAG TO FINE-TUNE');
  } catch { showToast('MOTION AIM UNAVAILABLE · USE TOUCH TO AIM'); }
});

$('play-button').addEventListener('click',startRun);
$('resume-button').addEventListener('click',resumeRun);
$('pause-button').addEventListener('click',pauseRun);
$('restart-button').addEventListener('click',startRun);
$('again-button').addEventListener('click',startRun);

function fire(now) {
  if (!player.active || now-lastShot<190) return;
  lastShot=now; recoil=.11;
  const weapon=document.querySelector('.weapon'); weapon.classList.remove('fire'); void weapon.offsetWidth; weapon.classList.add('fire');
  setTimeout(()=>weapon.classList.remove('fire'),85);
  playTone(105,.075,'square',.025); playTone(52,.12,'triangle',.04);
  raycaster.setFromCamera(new THREE.Vector2(0,0),camera); raycaster.far=75;
  const hit=raycaster.intersectObjects(targetMeshes,false).find(h=>bots.some(b=>b.root===h.object.userData.bot && b.alive));
  if(hit) {
    const bot=bots.find(b=>b.root===hit.object.userData.bot);
    if(bot) {
      bot.health--; bot.hp.scale.x=Math.max(.08,bot.health/2); bot.root.userData.shellMat.emissiveIntensity=2.2;
      setTimeout(()=>{if(bot.alive)bot.root.userData.shellMat.emissiveIntensity=.75;},100);
      $('hit-marker').classList.add('show'); setTimeout(()=>$('hit-marker').classList.remove('show'),125);
      playTone(720,.085,'sine',.04); player.score+=20;
      if(bot.health<=0) {
        bot.alive=false; bot.root.visible=false; bot.respawn=1.1; player.kills++; player.score+=80;
        playTone(340,.17,'triangle',.05); showToast('TARGET ELIMINATED  +100');
      }
      updateHud();
    }
  }
}

const solidRects = coverDefs.map(([x,,z,sx,,sz])=>({x,z,hx:sx/2+.38,hz:sz/2+.38}));
function isBlocked(x,z) {
  if(Math.abs(x)>23.1 || Math.abs(z)>23.1) return true;
  return solidRects.some(r=>Math.abs(x-r.x)<r.hx && Math.abs(z-r.z)<r.hz);
}
function movePlayer(dt) {
  let forward=(keys.has('KeyW')||keys.has('ArrowUp')?-1:0)+(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-joyY;
  let side=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+joyX;
  const len=Math.hypot(forward,side); if(len>1){forward/=len;side/=len;}
  const speed=(keys.has('ShiftLeft')?8.2:5.8)*dt;
  const dx=(-Math.sin(player.yaw)*forward+Math.cos(player.yaw)*side)*speed;
  const dz=(-Math.cos(player.yaw)*forward-Math.sin(player.yaw)*side)*speed;
  if(!isBlocked(player.x+dx,player.z)) player.x+=dx;
  if(!isBlocked(player.x,player.z+dz)) player.z+=dz;
  if(player.jump>0 || player.vy>0) {
    player.jump+=player.vy*dt; player.vy-=13*dt;
    if(player.jump<0){player.jump=0;player.vy=0;}
  }
  camera.position.set(player.x,1.67+player.jump,player.z);
  camera.rotation.order='YXZ'; camera.rotation.y=player.yaw; camera.rotation.x=player.pitch;
}
function spawnEnemyShot(bot) {
  const start=new THREE.Vector3(bot.root.position.x,1.55,bot.root.position.z);
  const target=new THREE.Vector3(player.x,1.15+player.jump,player.z);
  const direction=target.sub(start).normalize();
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(.105,10,8),orangeMat);
  mesh.position.copy(start); scene.add(mesh);
  projectiles.push({mesh,velocity:direction.multiplyScalar(9.2),life:3});
  playTone(190,.08,'sawtooth',.012);
}
function updateBots(dt) {
  const playerPos=new THREE.Vector3(player.x,0,player.z);
  for(const bot of bots) {
    if(!bot.alive) { bot.respawn-=dt; if(bot.respawn<=0) setBotPosition(bot); continue; }
    const root=bot.root, dx=player.x-root.position.x, dz=player.z-root.position.z;
    const distance=Math.hypot(dx,dz), inv=1/Math.max(distance,.001), towardX=dx*inv, towardZ=dz*inv;
    root.rotation.y=Math.atan2(dx,dz);
    bot.phase+=dt*(1.3+bot.speed*.2);
    const approach=distance>10 ? 1 : distance<6 ? -.48 : 0;
    const strafe=Math.sin(bot.phase)*.65;
    const mx=(towardX*approach-towardZ*strafe)*bot.speed*dt;
    const mz=(towardZ*approach+towardX*strafe)*bot.speed*dt;
    const nx=root.position.x+mx,nz=root.position.z+mz;
    if(!isBlocked(nx,nz)) root.position.set(nx,0,nz);
    root.position.y=Math.sin(bot.phase*2)*.07;
    bot.shot-=dt;
    if(bot.shot<=0 && distance<22) { spawnEnemyShot(bot); bot.shot=2.5+Math.random()*1.7; }
  }
  for(let i=projectiles.length-1;i>=0;i--) {
    const p=projectiles[i]; p.mesh.position.addScaledVector(p.velocity,dt); p.life-=dt;
    const d=p.mesh.position.distanceTo(new THREE.Vector3(player.x,1.15+player.jump,player.z));
    if(d<.58) {
      player.health-=12; player.health=Math.max(0,player.health);
      $('damage-flash').classList.add('show'); setTimeout(()=>$('damage-flash').classList.remove('show'),150);
      playTone(85,.13,'sawtooth',.035); updateHud();
      scene.remove(p.mesh); projectiles.splice(i,1);
      if(player.health<=0) finishRun(false);
    } else if(p.life<=0 || p.mesh.position.length()>55) { scene.remove(p.mesh); projectiles.splice(i,1); }
  }
}

function frame() {
  requestAnimationFrame(frame);
  const dt=Math.min(clock.getDelta(),.05), now=performance.now();
  if(player.active) {
    player.time-=dt;
    movePlayer(dt);
    updateBots(dt);
    if(fireHeld) fire(now);
    if(recoil>0) recoil=Math.max(0,recoil-dt*.75);
    if(player.time<=0) {player.time=0;finishRun(player.kills>=20);}
    if(player.kills>=20) finishRun(true);
    updateHud();
  } else if(!player.paused && !player.ended) {
    // Quiet idle camera keeps the opening screen alive and gives the arena some depth.
    camera.position.set(0,1.67,9); camera.rotation.order='YXZ'; camera.rotation.y=Math.sin(now*.00014)*.05; camera.rotation.x=-.02;
  }
  renderer.render(scene,camera);
}
window.addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75)); renderer.setSize(innerWidth,innerHeight);
});

for(const bot of bots) setBotPosition(bot);
updateHud();
frame();
