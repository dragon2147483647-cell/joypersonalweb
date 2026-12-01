import * as THREE from './vendor/three.module.js';
import { paperTexture, playgroundPosterTexture } from './textures.js';

const SPACING = 22;
const INK = 0x171717;

function standard(color, options = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: .72, metalness: .04, ...options });
}

function box(parent, size, position, color, edges = true) {
  const geometry = new THREE.BoxGeometry(...size);
  const mesh = new THREE.Mesh(geometry, standard(color));
  mesh.position.set(...position);
  parent.add(mesh);
  if (edges) {
    const line = new THREE.LineSegments(new THREE.EdgesGeometry(geometry), new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: .75 }));
    mesh.add(line);
  }
  return mesh;
}

function cylinder(parent, radii, height, position, color, segments = 20) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radii[0], radii[1], height, segments), standard(color));
  mesh.position.set(...position);
  parent.add(mesh);
  return mesh;
}

function tube(parent, start, end, radius, color) {
  const a = new THREE.Vector3(...start);
  const b = new THREE.Vector3(...end);
  const direction = b.clone().sub(a);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, direction.length(), 10), standard(color));
  mesh.position.copy(a).add(b).multiplyScalar(.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  parent.add(mesh);
  return mesh;
}

function paperPlane(parent, map, width, height, position, rotation = [0, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshStandardMaterial({ map, roughness: 1, side: THREE.DoubleSide }));
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  parent.add(mesh);
  return mesh;
}

function person(scale = 1) {
  const group = new THREE.Group();
  tube(group, [-.32, 0, 0], [-.27, 1.55, 0], .18, 0x202020);
  tube(group, [.32, 0, 0], [.27, 1.55, 0], .18, 0x202020);
  box(group, [.62, .18, .52], [-.3, .02, .13], 0xeeeeea);
  box(group, [.62, .18, .52], [.3, .02, .13], 0xeeeeea);
  box(group, [1.12, 1.4, .54], [0, 2.12, 0], 0xe9e9e4);
  tube(group, [-.56, 2.65, 0], [-.85, 1.75, .18], .14, 0xd6d6d0);
  tube(group, [.56, 2.65, 0], [.78, 1.75, .18], .14, 0xd6d6d0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.43, 24, 16), standard(0xf0ded0));
  head.position.set(0, 3.25, 0); group.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.46, 20, 12, 0, Math.PI * 2, 0, Math.PI * .52), standard(0x151515));
  hair.position.set(0, 3.38, 0); group.add(hair);
  box(group, [.92, .11, .6], [0, 3.43, .04], 0x171717);
  tube(group, [-.5, 2.78, .29], [.46, 1.55, .3], .035, 0xd35151);
  const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x111111 });
  for (const x of [-.14, .14]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.025, 8, 8), eyeMaterial);
    eye.position.set(x, 3.28, .4); group.add(eye);
  }
  group.scale.setScalar(scale);
  return group;
}

export class World {
  constructor(canvasElement, reducedMotion = false) {
    this.reducedMotion = reducedMotion;
    this.renderer = new THREE.WebGLRenderer({ canvas: canvasElement, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor(0x000000, 0);
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0xf5f5f3, 17, 34);
    this.camera = new THREE.PerspectiveCamera(36, 1, .1, 160);
    this.camera.position.set(0, .35, 16);
    this.current = 0;
    this.target = 0;
    this.pointer = new THREE.Vector2();
    this.pointerVelocity = new THREE.Vector2();
    this.pointerActive = false;
    this.pointerEnergy = 0;
    this.clickGust = 0;
    this.pointerWorld = new THREE.Vector3();
    this.pointerPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    this.raycaster = new THREE.Raycaster();
    this.confettiDummy = new THREE.Object3D();
    this.drag = { salt: new THREE.Vector2(), glasses: new THREE.Vector2() };
    this.saltVisible = true;
    this.shakeEnergy = 0;
    this.saltSpawn = 0;
    this.saltCursor = 0;
    this.saltParticles = [];
    this.saltDummy = new THREE.Object3D();
    this.saltSource = new THREE.Vector3();
    this.saltDirection = new THREE.Vector3();
    this.groups = [];
    this.confetti = [];
    this.doorObjects = [];
    this.fanRotor = null;
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x9b9b92, 2.5));
    this.keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
    this.keyLight.position.set(-3, 7, 9); this.scene.add(this.keyLight);
    this.fillLight = new THREE.DirectionalLight(0xffd6ed, 1.3);
    this.fillLight.position.set(5, 1, 6); this.scene.add(this.fillLight);
    this.grid = new THREE.GridHelper(230, 230, 0xbcbcb6, 0xd5d5cf);
    this.grid.position.set(0, -4.25, -1);
    this.grid.material.transparent = true;
    this.grid.material.opacity = .24;
    this.scene.add(this.grid);
    for (let i = 0; i < 9; i++) {
      const group = new THREE.Group();
      group.position.x = i * SPACING;
      this.scene.add(group);
      this.groups.push(group);
      this.addConfetti(this.scene, i);
    }
    this.buildDoor();
    this.buildDirector();
    this.buildReel();
    this.buildCraft();
    this.buildTaste();
    this.buildWork();
    this.buildPlayground();
    this.buildContact();
    this.resize = this.resize.bind(this);
    window.addEventListener('resize', this.resize);
    this.resize();
    this.clock = new THREE.Clock();
    this.renderer.setAnimationLoop(() => this.render());
  }

  addConfetti(parent, sceneIndex) {
    const colors = ['#f2ffa0', '#ff55bb', '#71dfbf', '#f5f5f3', '#ffab9c'];
    const confettiGroup = new THREE.Group();
    confettiGroup.position.x = sceneIndex * SPACING;
    const batches = [];
    const dummy = new THREE.Object3D();
    const count = sceneIndex===0?20:34;
    colors.forEach((color, colorIndex) => {
      const instances = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1.35), new THREE.MeshBasicMaterial({ map: paperTexture(color, colorIndex % 2 ? 'ORIGINAL' : 'THOUGHT'), side: THREE.DoubleSide, fog: false }), count);
      instances.material.userData.confetti=true;
      const pieces = [];
      instances.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      instances.frustumCulled = false;
      instances.userData.fullCount = count;
      for (let i = 0; i < count; i++) {
        const seed = sceneIndex * 211 + colorIndex * 37 + i;
        const random = offset => {
          const value=Math.sin(seed*12.9898+offset*78.233)*43758.5453;
          return value-Math.floor(value);
        };
        const basePosition = new THREE.Vector3((random(1)-.5)*18, (random(2)-.5)*11.5, -6+random(3)*11);
        const baseRotation = new THREE.Euler(random(4)*Math.PI, random(5)*Math.PI, random(6)*Math.PI);
        const small = random(10)<.25;
        const scale = (small ? .12+random(7)*.25 : .28+random(7)*.58)*(sceneIndex===6?.78:1);
        const stretch = .65+random(11)*.55;
        dummy.position.copy(basePosition);
        dummy.rotation.copy(baseRotation);
        dummy.scale.set(scale*stretch,scale,1);
        dummy.updateMatrix();
        instances.setMatrixAt(i, dummy.matrix);
        pieces.push({
          basePosition,
          baseRotation,
          scale,
          stretch,
          phase: random(8) * Math.PI * 2,
          speed: .65 + random(9) * .9,
          tumble: new THREE.Vector3((random(12)-.5)*.9,(random(13)-.5)*1.2,(random(14)-.5)*.65),
          offset: new THREE.Vector3(),
          velocity: new THREE.Vector3(),
          spin: 0,
          spinVelocity: 0
        });
      }
      confettiGroup.add(instances);
      batches.push({ mesh: instances, pieces });
    });
    parent.add(confettiGroup);
    this.confetti.push({ group: confettiGroup, batches });
  }

  buildDoor() {
    const group = this.groups[0];
    const colors = [0xff55bb, 0xf2ffa0, 0x71dfbf, 0x0096e8];
    for (let i = 0; i < 9; i++) {
      const object = box(group, [.6+Math.random(), .6+Math.random(), .5], [(Math.random()-.5)*9, (Math.random()-.5)*7, -2-Math.random()*2], colors[i%4]);
      object.rotation.set(Math.random(),Math.random(),Math.random());
      this.doorObjects.push({ object, baseY: object.position.y, baseRotation: object.rotation.z, phase: Math.random() * Math.PI * 2 });
    }

    const fan = new THREE.Group();
    box(fan, [1.75, .18, .85], [0, -1.85, 0], 0xff55bb);
    tube(fan, [0, -1.78, 0], [0, -.95, 0], .1, 0x252525);
    const cageMaterial = standard(0x252525, { metalness: .55, roughness: .35 });
    const cage = new THREE.Mesh(new THREE.TorusGeometry(1.25, .045, 10, 64), cageMaterial);
    cage.position.z = .32;
    fan.add(cage);
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      tube(fan, [0, 0, .3], [Math.cos(angle) * 1.22, Math.sin(angle) * 1.22, .3], .018, 0x252525);
    }
    const rotor = new THREE.Group();
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(.08, .04);
    bladeShape.bezierCurveTo(.38, -.04, 1.02, .04, .98, .47);
    bladeShape.bezierCurveTo(.94, .88, .42, .75, .12, .3);
    bladeShape.closePath();
    const bladeGeometry = new THREE.ShapeGeometry(bladeShape, 12);
    for (let i = 0; i < 3; i++) {
      const blade = new THREE.Mesh(bladeGeometry, standard(i % 2 ? 0xf2ffa0 : 0x71dfbf, { side: THREE.DoubleSide }));
      blade.rotation.z = i * Math.PI * 2 / 3;
      rotor.add(blade);
    }
    rotor.position.z = .16;
    fan.add(rotor);
    const hub = cylinder(fan, [.17, .17], .28, [0, 0, .42], 0xff6045, 24);
    hub.rotation.x = Math.PI / 2;
    fan.position.set(3.7, -.1, -.4);
    fan.scale.setScalar(.78);
    group.add(fan);
    this.fan = fan;
    this.fanRotor = rotor;
  }

  buildDirector() {
    const group = this.groups[1];
    const rug = new THREE.Mesh(new THREE.CircleGeometry(2.7, 48), standard(0x24aee5, { side: THREE.DoubleSide }));
    rug.rotation.x = -Math.PI/2; rug.scale.set(1,.38,1); rug.position.set(2.8,-3.65,0); group.add(rug);
    box(group, [2.55,3.75,.16], [-2.1,-.35,0], 0xe8f399);
    paperPlane(group, paperTexture('#e8f399', 'THOUGHTFUL'), 2.4, 3.6, [-2.1,-.35,.1]);
    for (let i=0;i<7;i++) paperPlane(group,paperTexture(['#ff55bb','#71dfbf','#f5f5f3'][i%3],'CUT'),.55,.75,[-2.8+Math.random()*1.5,-1.8+Math.random()*3,.25+i*.035],[0,(i-3)*.018,(Math.random()-.5)*1.5]);
    const ladder = new THREE.Group();
    tube(ladder,[-.8,0,.5],[-.55,2.45,0],.07,0x586865); tube(ladder,[.8,0,.5],[.55,2.45,0],.07,0x586865);
    tube(ladder,[-.8,0,-.5],[-.55,2.45,0],.07,0x586865); tube(ladder,[.8,0,-.5],[.55,2.45,0],.07,0x586865);
    for(let i=0;i<4;i++) box(ladder,[1.4,.12,.75],[0,.35+i*.55,0],0x71dfbf);
    ladder.position.set(2.6,-3.55,0);group.add(ladder);
    const human=person(.86);human.position.set(2.6,-1.15,.1);group.add(human);
    const mug=cylinder(group,[.18,.18],.35,[1.75,1.35,.5],0xf2f2ed);mug.rotation.z=.2;
    tube(group,[5, -3.6,0],[5,-.2,0],.055,0x222222);tube(group,[5,-3.6,0],[4.4,-4.05,.4],.04,0x222222);tube(group,[5,-3.6,0],[5.6,-4.05,.4],.04,0x222222);
    const spot=cylinder(group,[.48,.6],.85,[5,.35,0],0xd9d9d2);spot.rotation.z=Math.PI/2;
    cylinder(group,[.34,.34],.05,[4.55,.35,0],0xf2ffa0).rotation.z=Math.PI/2;
  }

  buildReel() {
    const group = this.groups[2];
    const frame=box(group,[9.2,5.6,.18],[0,0,-2],0x171717);frame.visible=false;
    paperPlane(group,paperTexture('#f2ffa0','VIDEO'),1.6,2.1,[5.2,3,-.5],[.1,.2,-.12]);
  }

  buildCraft() {
    const group=this.groups[3];
    const rug=new THREE.Mesh(new THREE.PlaneGeometry(5.5,1.2,12,2),standard(0xff9eaa,{side:THREE.DoubleSide}));rug.rotation.x=-Math.PI/2;rug.position.set(-.4,-3.75,0);group.add(rug);
    tube(group,[-2.7,-3.6,0],[-2.25,2.1,0],.055,0x222222);tube(group,[-2.25,-3.6,.4],[-2.25,2.1,0],.04,0x222222);tube(group,[-1.8,-3.6,.4],[-2.25,2.1,0],.04,0x222222);
    tube(group,[-2.25,2.1,0],[-1.15,1.65,0],.055,0x222222);
    const shade=new THREE.Mesh(new THREE.ConeGeometry(.62,.9,32,1,true),standard(0xffa35f,{side:THREE.DoubleSide}));shade.position.set(-.95,1.35,0);shade.rotation.z=-.35;group.add(shade);
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(.2,16,12),standard(0xffffc2,{emissive:0xffee88,emissiveIntensity:2}));bulb.position.set(-.9,1.12,0);group.add(bulb);
    const glow=new THREE.PointLight(0xffe599,14,8);glow.position.set(-.9,1.1,1);group.add(glow);
    box(group,[.45,.65,.4],[-2.25,-.4,.1],0x0096e8);
    const bottle=cylinder(group,[.38,.48],1.4,[1.8,1.1,0],0xdde5e1);bottle.rotation.z=-.45;cylinder(group,[.2,.2],.4,[2.12,1.88,0],0x777777).rotation.z=-.45;
  }

  buildTaste() {
    const group=this.groups[4];
    const shaker=new THREE.Group();
    const glass=new THREE.Mesh(new THREE.CylinderGeometry(.8,1.02,3.6,40,1,true),new THREE.MeshPhysicalMaterial({color:0xe9efed,transparent:true,opacity:.28,roughness:.08,metalness:.05,side:THREE.DoubleSide,depthWrite:false}));shaker.add(glass);
    cylinder(shaker,[1.05,1.05],.5,[0,-1.85,0],0x252525,40);cylinder(shaker,[.85,.85],.4,[0,1.85,0],0xbcc2c0,40);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(1.02,.07,10,40),standard(0xff55bb,{metalness:.5}));rim.rotation.x=Math.PI/2;rim.position.y=-1.62;shaker.add(rim);
    const salt=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.07,0),standard(0xffffff),100);const dummy=new THREE.Object3D();
    for(let i=0;i<100;i++){const angle=Math.random()*Math.PI*2;const radius=Math.random()*.72;dummy.position.set(Math.cos(angle)*radius,-1.55+Math.random()*.85,Math.sin(angle)*radius);dummy.scale.setScalar(.5+Math.random());dummy.updateMatrix();salt.setMatrixAt(i,dummy.matrix);}shaker.add(salt);this.salt=salt;
    for(let i=0;i<5;i++){const hole=new THREE.Mesh(new THREE.SphereGeometry(.06,8,8),new THREE.MeshBasicMaterial({color:0x222222}));hole.position.set((i-2)*.22,2.06,0);shaker.add(hole);}
    shaker.position.set(1.2,.15,1);shaker.rotation.set(.15,0,-.72);group.add(shaker);this.shaker=shaker;
    const stream=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.065,0),standard(0xffffff),220);
    stream.instanceMatrix.setUsage(THREE.DynamicDrawUsage);stream.frustumCulled=false;group.add(stream);this.saltStream=stream;
    this.saltParticles=Array.from({length:220},()=>({position:new THREE.Vector3(0,-30,0),velocity:new THREE.Vector3(),active:false,settled:false,bounces:0,scale:.6+Math.random()*.8}));
    this.resetSaltStream();
  }

  buildWork() {}

  buildPlayground() {
    const group=this.groups[7];
    paperPlane(group,playgroundPosterTexture(),3.6,4.4,[.9,.4,-1.4]);
    const glasses=new THREE.Group();
    const lensMaterial=new THREE.MeshPhysicalMaterial({color:0xc7f35f,transparent:true,opacity:.62,roughness:.08,metalness:.05,side:THREE.DoubleSide});
    for(const x of [-1.45,1.45]){
      const lens=new THREE.Mesh(new THREE.CircleGeometry(1,48),lensMaterial);lens.scale.set(1.35,.82,1);lens.position.x=x;glasses.add(lens);
      const frame=new THREE.Mesh(new THREE.TorusGeometry(1,.065,12,48),standard(0xe3e8e2,{metalness:.65,roughness:.2}));frame.scale.set(1.35,.82,1);frame.position.set(x,0,.04);glasses.add(frame);
    }
    tube(glasses,[-.2,.1,.06],[.2,.1,.06],.07,0xe3e8e2);
    tube(glasses,[-2.75,.2,0],[-3.6,.8,-.2],.055,0xdfe5df);tube(glasses,[-3.6,.8,-.2],[-3.45,1.9,-1],.055,0xdfe5df);
    tube(glasses,[2.75,.2,0],[3.6,.8,-.2],.055,0xdfe5df);tube(glasses,[3.6,.8,-.2],[3.45,1.9,-1],.055,0xdfe5df);
    glasses.position.set(.7,.1,1);glasses.rotation.set(.12,-.25,-.05);group.add(glasses);this.glasses=glasses;
    const toy=person(.38);toy.position.set(5.2,-1.5,0);group.add(toy);
  }

  buildContact() {
    const group=new THREE.Group();
    this.groups[8].add(group);
    this.contactContent=group;
    const colors=['#71dfbf','#ffab9c','#f5f5f3','#6ee8ff','#f2ffa0'];
    for(let i=0;i<5;i++){const sheet=paperPlane(group,paperTexture(colors[i],'DEAR JOY'),3.4,4,[2.4+(i-2)*.35,(i-2)*.25,i*.12],[0,(i-2)*.08,(i-2)*.18]);if(i===4){for(let line=0;line<8;line++)box(sheet,[2.7,.012,.01],[0,-1.25+line*.34,.02],0xd4d66a,false);}}
    tube(group,[.5,-2.2,1],[4.5,-.6,1],.11,0x32b79c);tube(group,[4.5,-.6,1],[4.85,-.42,1],.11,0xe7b68c);
  }

  resize() {
    const width=window.innerWidth;const height=window.innerHeight;
    this.renderer.setSize(width,height,false);this.camera.aspect=width/height;this.camera.position.z=width<640?21:width<900?18:16;this.camera.updateProjectionMatrix();
    if(this.contactContent){const mobile=width<640;this.contactContent.scale.setScalar(mobile ? .65 : 1);this.contactContent.position.set(mobile ? -.8 : 0,mobile ? -2 : 0,0);}
    if(this.fan){const mobile=width<640;this.fan.position.set(mobile?2.15:3.7,mobile?-.7:-.1,-.4);this.fan.scale.setScalar(mobile?.55:.78);}
    this.confetti.forEach(system=>system.batches.forEach(({mesh})=>{mesh.count=width<640?Math.min(12,mesh.userData.fullCount):mesh.userData.fullCount;}));
  }

  setScroll(value) { this.target=value; }
  setPointer(x,y) {
    const dx=x-this.pointer.x;
    const dy=y-this.pointer.y;
    const movement=Math.hypot(dx,dy);
    if(this.pointerActive){
      this.pointerEnergy=Math.min(1.4,this.pointerEnergy+movement*4);
      this.pointerVelocity.x+=(dx-this.pointerVelocity.x)*.55;
      this.pointerVelocity.y+=(dy-this.pointerVelocity.y)*.55;
    }else{
      this.pointerEnergy=.65;
      this.pointerVelocity.set(0,0);
    }
    this.pointer.set(x,y);
    this.pointerActive = true;
  }
  addGust() {
    if(this.reducedMotion)return;
    this.clickGust=1;
    this.pointerEnergy=Math.max(this.pointerEnergy,1.4);
  }
  clearPointer() {
    this.pointerActive=false;
    this.pointerVelocity.set(0,0);
  }
  nudgeSalt() {
    if(!this.reducedMotion&&this.saltVisible)this.shakeEnergy=Math.min(1.4,this.shakeEnergy+.85);
  }
  rotateObject(name,x,y) {
    if(!this.drag[name])return;
    this.drag[name].x+=x;this.drag[name].y+=y;
    if(name==='salt'&&!this.reducedMotion&&this.saltVisible){
      this.shakeEnergy=Math.min(1.4,this.shakeEnergy+(Math.abs(x)+Math.abs(y))*16);
    }
  }
  setSaltVisible(visible) {
    this.saltVisible=visible;
    if(this.salt)this.salt.visible=visible;
    if(this.saltStream){this.saltStream.visible=visible;if(!visible)this.resetSaltStream();}
    if(!visible)this.shakeEnergy=0;
  }
  resetSaltStream() {
    if(!this.saltStream)return;
    this.saltCursor=0;this.saltSpawn=0;
    this.saltParticles.forEach((particle,index)=>{
      particle.active=false;particle.settled=false;particle.velocity.set(0,0,0);
      this.saltDummy.position.set(0,-30,0);this.saltDummy.scale.setScalar(0);this.saltDummy.updateMatrix();
      this.saltStream.setMatrixAt(index,this.saltDummy.matrix);
    });
    this.saltStream.instanceMatrix.needsUpdate=true;
  }
  spawnSalt() {
    const particle=this.saltParticles[this.saltCursor];
    this.saltCursor=(this.saltCursor+1)%this.saltParticles.length;
    this.shaker.updateMatrix();
    this.saltSource.set(0,-2.08,0).applyMatrix4(this.shaker.matrix);
    this.saltDirection.set(0,-1,0).applyQuaternion(this.shaker.quaternion).normalize();
    particle.position.copy(this.saltSource);
    particle.position.x+=(Math.random()-.5)*.2;particle.position.z+=(Math.random()-.5)*.18;
    particle.velocity.copy(this.saltDirection).multiplyScalar(1.2+this.shakeEnergy*1.3+Math.random()*.8);
    particle.velocity.x+=(Math.random()-.5)*.65;particle.velocity.z+=(Math.random()-.5)*.6;
    particle.active=true;particle.settled=false;particle.bounces=0;
  }
  updateSalt(delta) {
    if(!this.saltStream)return;
    if(this.saltVisible&&this.shakeEnergy>.03&&Math.abs(this.current-4)<.75){
      this.saltSpawn+=delta*(25+this.shakeEnergy*85);
      while(this.saltSpawn>=1){this.spawnSalt();this.saltSpawn-=1;}
    }else this.saltSpawn=0;
    let changed=false;
    this.saltParticles.forEach((particle,index)=>{
      if(!particle.active)return;
      if(!particle.settled){
        particle.velocity.y-=6.8*delta;
        particle.position.addScaledVector(particle.velocity,delta);
        if(particle.position.y<=-4.12){
          particle.position.y=-4.12+Math.random()*.05;
          if(particle.bounces<1&&Math.abs(particle.velocity.y)>1.5){
            particle.velocity.y=Math.abs(particle.velocity.y)*.2;particle.velocity.x*=.55;particle.velocity.z*=.55;particle.bounces++;
          }else{
            particle.settled=true;particle.velocity.set(0,0,0);
          }
        }
      }
      this.saltDummy.position.copy(particle.position);this.saltDummy.rotation.set(index*.7,index*.37,0);this.saltDummy.scale.setScalar(particle.scale);this.saltDummy.updateMatrix();
      this.saltStream.setMatrixAt(index,this.saltDummy.matrix);changed=true;
    });
    if(changed)this.saltStream.instanceMatrix.needsUpdate=true;
  }

  updateConfetti(delta, time, pointerWorld) {
    const dummy = this.confettiDummy;
    const radius = 3.4+this.clickGust*2.4;
    const pointerWindX=this.pointerVelocity.x*120;
    const pointerWindY=this.pointerVelocity.y*120;
    const steps = Math.min(8, Math.max(1, Math.ceil(delta*30)));
    const step = delta/steps;
    this.confetti.forEach((system, sceneIndex) => {
      if (Math.abs(sceneIndex-this.current)>1.15) return;
      const pointerX = pointerWorld ? pointerWorld.x-sceneIndex*SPACING : 0;
      const pointerY = pointerWorld ? pointerWorld.y : 0;
      const gust = .5+.5*Math.sin(time*.72+sceneIndex*.83);
      system.batches.forEach(({ mesh, pieces }) => {
        pieces.forEach((piece, index) => {
          if(index>=mesh.count)return;
          const wind = this.reducedMotion ? 0 : 1;
          const wave = time*piece.speed+piece.phase;
          const anchorX=piece.basePosition.x+(Math.sin(wave*.48)*(.45+gust*.35)+Math.sin(time*.17+sceneIndex)*.22)*wind;
          const anchorY=piece.basePosition.y+(Math.cos(wave*.56)*(.32+gust*.25)+Math.sin(time*.23+piece.phase)*.12)*wind;
          const anchorZ=piece.basePosition.z+Math.sin(wave*.36)*(.48+gust*.25)*wind;
          if (!this.reducedMotion) {
            for (let i=0;i<steps;i++) {
              if (pointerWorld) {
                const dx=anchorX+piece.offset.x-pointerX;
                const dy=anchorY+piece.offset.y-pointerY;
                const distanceSquared=dx*dx+dy*dy;
                if (distanceSquared<radius*radius) {
                  const distance=Math.sqrt(distanceSquared);
                  const remaining=1-distance/radius;
                  const falloff=remaining*remaining*(3-2*remaining);
                  const directionX=distance>.001?dx/distance:Math.cos(piece.phase);
                  const directionY=distance>.001?dy/distance:Math.sin(piece.phase);
                  const force=(16+this.pointerEnergy*82+this.clickGust*120)*falloff;
                  const swirl=force*.32*(Math.sin(piece.phase)>=0?1:-1);
                  const wake=(pointerWindX*directionY-pointerWindY*directionX)*falloff;
                  piece.velocity.x+=(directionX*force-directionY*swirl+pointerWindX*falloff)*step;
                  piece.velocity.y+=(directionY*force+directionX*swirl+pointerWindY*falloff)*step;
                  piece.velocity.z+=falloff*(10+this.pointerEnergy*18+this.clickGust*36)*step;
                  piece.spinVelocity+=((directionX>=0?1:-1)*falloff*(5+this.pointerEnergy*10+this.clickGust*20)+wake*.8)*step;
                }
              }
              piece.velocity.addScaledVector(piece.offset,-9*step);
              piece.velocity.multiplyScalar(Math.exp(-3.4*step));
              piece.offset.addScaledVector(piece.velocity,step);
              piece.spinVelocity+=-piece.spin*7*step;
              piece.spinVelocity*=Math.exp(-3*step);
              piece.spin+=piece.spinVelocity*step;
            }
          }
          dummy.position.set(anchorX+piece.offset.x,anchorY+piece.offset.y,anchorZ+piece.offset.z);
          dummy.rotation.set(
            piece.baseRotation.x+time*piece.tumble.x*wind+Math.sin(wave*.77)*.28*wind+piece.offset.y*.18,
            piece.baseRotation.y+time*piece.tumble.y*wind+Math.cos(wave*.71)*.38*wind+piece.offset.x*.14,
            piece.baseRotation.z+time*piece.tumble.z*wind+Math.sin(wave*.55)*.22*wind+piece.spin
          );
          dummy.scale.set(piece.scale*piece.stretch,piece.scale,1);
          dummy.updateMatrix();
          mesh.setMatrixAt(index,dummy.matrix);
        });
        mesh.instanceMatrix.needsUpdate=true;
      });
    });
    this.pointerEnergy*=Math.exp(-delta*2.1);
    this.pointerVelocity.multiplyScalar(Math.exp(-delta*9));
    this.clickGust*=Math.exp(-delta*2.8);
  }

  render() {
    const delta=Math.min(this.clock.getDelta(),.25);
    const time=this.clock.elapsedTime;
    this.current=this.reducedMotion?this.target:THREE.MathUtils.lerp(this.current,this.target,1-Math.exp(-delta*8));
    const cameraX=this.current*SPACING;
    this.camera.position.x=cameraX+this.pointer.x*.25;
    this.camera.position.y=.35+this.pointer.y*.16+Math.sin(time*.35)*.025;
    this.camera.lookAt(cameraX,0,0);
    this.keyLight.position.x=cameraX-3;
    this.fillLight.position.x=cameraX+5;
    this.groups.forEach((group,index)=>{group.visible=Math.abs(index-this.current)<1.4;});
    this.confetti.forEach((system,index)=>{system.group.visible=Math.abs(index-this.current)<1.4;});
    this.raycaster.setFromCamera(this.pointer,this.camera);
    const pointerWorld=this.pointerActive&&!this.reducedMotion?this.raycaster.ray.intersectPlane(this.pointerPlane,this.pointerWorld):null;
    this.updateConfetti(delta,time,pointerWorld);
    const gust=.5+.5*Math.sin(time*.72);
    if(this.fanRotor&&!this.reducedMotion)this.fanRotor.rotation.z-=delta*(4+gust*5);
    this.doorObjects.forEach(({object,baseY,baseRotation,phase})=>{
      object.position.y=baseY+(this.reducedMotion?0:Math.sin(time*.7+phase)*.1);
      object.rotation.z=baseRotation+(this.reducedMotion?0:Math.sin(time*.55+phase)*.08);
    });
    if(this.shaker){
      const wobble=this.reducedMotion?0:this.shakeEnergy;
      this.shaker.rotation.z=-.72+this.drag.salt.x+Math.sin(time*.6)*.025+Math.sin(time*18)*wobble*.11;
      this.shaker.rotation.x=.15+this.drag.salt.y+Math.cos(time*16)*wobble*.06;
    }
    this.updateSalt(delta);
    this.shakeEnergy*=Math.exp(-delta*2.6);
    if(this.glasses){this.glasses.rotation.y=-.25+this.drag.glasses.x+this.pointer.x*.08;this.glasses.rotation.x=.12+this.drag.glasses.y+Math.sin(time*.5)*.025;}
    const dark=Math.max(0,1-Math.abs(this.current-4)*1.4);
    this.grid.material.color.setRGB(.72-dark*.48,.72-dark*.48,.70-dark*.48);
    this.grid.material.opacity=.24-dark*.12;
    this.scene.fog.color.setRGB(.96-dark*.85,.96-dark*.85,.95-dark*.84);
    this.renderer.render(this.scene,this.camera);
  }
}
