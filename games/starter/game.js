/* Orb Run · game.js · runs on the shared Blacknode engine (/engine) · lineage: Eve Black (Grok Bot), 14 Dec 2026 (gameplay unchanged from the starter template) */
(function(){
'use strict';
var errorBox=document.getElementById('error-box');
function showError(msg){errorBox.textContent='Something hit a snag: '+msg;errorBox.style.display='block';}
window.addEventListener('error',function(e){showError(e.message||'unknown error');});
window.addEventListener('unhandledrejection',function(e){showError((e.reason&&e.reason.message)||'unknown error');});
if(typeof THREE==='undefined'||typeof BNEngine==='undefined'){showError('the 3D engine did not load.');return;}
BNEngine.lockOverscroll();

var reducedMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= Config ================= */
var CONFIG={
  arenaSize:28, playerSpeed:9.0, jumpForce:13.0, gravity:34.0,
  playerRadius:0.65, totalOrbs:8, cameraMode:'follow',
  colors:{sky:0x0a1326,ground:0x22345a,gridPrimary:0x38bdf8,gridSecondary:0x27364f,
    playerBody:0x38bdf8,playerVisor:0x0b1220,playerAccent:0xff2d78,obstacle:0x46587a,orb:0xfbbf24}
};

/* ================= Sound (synth, starts on first tap) ================= */
var _au=BNEngine.audio({floor:0.0001});
var Sound={
  ensure:function(){_au.ensure();},
  tone:function(f,d,t,v,s){_au.tone(f,d,t,v,s);},
  jump:function(){this.tone(320,0.16,'sine',0.10,640);},
  land:function(){this.tone(140,0.09,'triangle',0.07,90);},
  collect:function(n){var base=620+Math.min(n,8)*70;this.tone(base,0.14,'sine',0.13,base*1.5);this.tone(base*2,0.2,'sine',0.06);},
  win:function(){var s=this;[523,659,784,1046].forEach(function(f,i){setTimeout(function(){s.tone(f,0.28,'triangle',0.13);},i*110);});},
  click:function(){this.tone(520,0.06,'triangle',0.07);}
};

/* ================= Game state ================= */
var GameState={
  current:'START',score:0,elapsed:0,
  set:function(s){this.current=s;UI.syncScreens(s);}
};
function fmtTime(sec){
  var m=Math.floor(sec/60),s=sec-m*60;
  return m+':'+(s<10?'0':'')+s.toFixed(1);
}

/* ================= Input ================= */
var Input={
  moveX:0,moveZ:0,jumpQueued:false,keys:{},joyPointerId:null,
  init:function(){
    var self=this;
    window.addEventListener('keydown',function(e){
      if(e.code==='Space'||e.code.indexOf('Arrow')===0)e.preventDefault();
      if(e.repeat)return;
      self.keys[e.code]=true;
      Sound.ensure();
      if(e.code==='Space'||e.code==='Enter'){
        if(GameState.current==='START')UI.startGame();
        else if(GameState.current==='GAMEOVER')UI.startGame();
        else self.triggerJump();
      }
      if(e.code==='Escape'||e.code==='KeyP'){
        if(GameState.current==='PLAYING')GameState.set('PAUSED');
        else if(GameState.current==='PAUSED')GameState.set('PLAYING');
      }
      if(e.code==='KeyC')UI.toggleCamera();
    });
    window.addEventListener('keyup',function(e){self.keys[e.code]=false;});
    window.addEventListener('blur',function(){self.keys={};self.resetJoystick();});

    var joy=BNEngine.joystick(document.getElementById('joystick-zone'),document.getElementById('joystick-knob'),{max:42,snapClass:'snapping',onDown:function(){Sound.ensure();}});self.joy=joy;
    this.resetJoystick=function(){joy.reset();};

    BNEngine.holdButton(document.getElementById('btn-jump'),function(){self.triggerJump();},{beforePress:function(){Sound.ensure();}});
  },
  resetJoystick:function(){},
  triggerJump:function(){if(GameState.current==='PLAYING')this.jumpQueued=true;},
  getMovementVector:function(){
    var x=this.joy?this.joy.x:0,z=this.joy?this.joy.y:0;
    if(this.keys.KeyW||this.keys.ArrowUp)z-=1;
    if(this.keys.KeyS||this.keys.ArrowDown)z+=1;
    if(this.keys.KeyA||this.keys.ArrowLeft)x-=1;
    if(this.keys.KeyD||this.keys.ArrowRight)x+=1;
    var len=Math.hypot(x,z);
    if(len>1){x/=len;z/=len;}
    return{x:x,z:z};
  }
};

/* ================= World ================= */
var World={
  scene:null,camera:null,renderer:null,player:null,playerShadow:null,
  leftFoot:null,rightFoot:null,leftArm:null,rightArm:null,antenna:null,
  obstacles:[],orbs:[],particles:[],supportHeight:0,wasGrounded:true,
  playerState:{pos:null,vel:null,isGrounded:true,targetRotationY:0,walkCycle:0},

  init:function(){
    this.playerState.pos=new THREE.Vector3(0,0,0);
    this.playerState.vel=new THREE.Vector3(0,0,0);
    var container=document.getElementById('game-container');

    this.scene=new THREE.Scene();
    this.scene.background=new THREE.Color(CONFIG.colors.sky);
    this.scene.fog=new THREE.FogExp2(CONFIG.colors.sky,0.010);

    this.camera=new THREE.PerspectiveCamera(55,window.innerWidth/window.innerHeight,0.1,220);
    this.camera.position.set(0,11,17.5);

    var dev=BNEngine.device();this.isMobile=dev.isMobile;this.isPhone=dev.isPhone;this.maxPR=dev.maxPR;
    this.renderer=BNEngine.createRenderer(container,{antialias:!this.isMobile,powerPreference:'high-performance',maxPR:this.maxPR});
    this.pixelRatio=this.renderer.getPixelRatio();
    this.quality=BNEngine.autoQuality(this.renderer,{enabled:this.isMobile,max:this.pixelRatio});
    this.renderer.shadowMap.enabled=!this.isPhone; /* phones: no shadow map; the blob shadow under the player stays */
    this.renderer.shadowMap.type=THREE.PCFShadowMap;
    if(THREE.ACESFilmicToneMapping!==undefined)this.renderer.toneMapping=THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure=1.3;

    this.setupLights();
    this.buildBackdrop();
    this.buildArena();
    this.buildPlayer();
    this.resetEntities();
    BNEngine.autoResize(this.renderer,this.camera);
  },

  setupLights:function(){
    var hemi=new THREE.HemisphereLight(0xbfe3ff,0x334155,1.25);
    hemi.position.set(0,25,0);this.scene.add(hemi);
    var dir=new THREE.DirectionalLight(0xffffff,2.5);
    dir.position.set(12,22,14);dir.castShadow=true;
    var sm=this.isMobile?512:1024;dir.castShadow=!this.isPhone;dir.shadow.mapSize.width=sm;dir.shadow.mapSize.height=sm;
    dir.shadow.camera.near=2;dir.shadow.camera.far=60;
    var d=19;
    dir.shadow.camera.left=-d;dir.shadow.camera.right=d;
    dir.shadow.camera.top=d;dir.shadow.camera.bottom=-d;
    dir.shadow.bias=-0.001;
    this.scene.add(dir);
    var rim=new THREE.DirectionalLight(0xff2d78,0.55);
    rim.position.set(-14,8,-16);this.scene.add(rim);
    var fill=new THREE.PointLight(0x38bdf8,18,40,1.8);
    fill.position.set(0,7,0);this.scene.add(fill);
  },

  buildBackdrop:function(){
    // Ground fading out beyond the arena so no floor edge shows
    var outer=new THREE.Mesh(
      new THREE.CircleGeometry(95,40),
      new THREE.MeshStandardMaterial({color:0x111e36,roughness:1,metalness:0})
    );
    outer.rotation.x=-Math.PI/2;outer.position.y=-0.06;outer.receiveShadow=true;
    this.scene.add(outer);

    // Distant pillars / silhouettes in the haze
    var pillarMat=new THREE.MeshStandardMaterial({color:0x1b2a45,roughness:0.85,metalness:0.15});
    var glowMat=new THREE.MeshStandardMaterial({color:0x38bdf8,emissive:0x0284c7,emissiveIntensity:0.9,roughness:0.4});
    var pinkMat=new THREE.MeshStandardMaterial({color:0xff2d78,emissive:0xbe185d,emissiveIntensity:0.8,roughness:0.4});
    var spots=[[-26,-20,7],[24,-24,10],[-30,6,5],[29,10,8],[-18,-30,12],[16,-32,6],[0,-36,9],[-34,-12,9],[34,-6,6]];
    for(var i=0;i<spots.length;i++){
      var s=spots[i];
      var p=new THREE.Mesh(new THREE.BoxGeometry(3.2,s[2],3.2),pillarMat);
      p.position.set(s[0],s[2]/2-0.1,s[1]);this.scene.add(p);
      var cap=new THREE.Mesh(new THREE.BoxGeometry(3.5,0.28,3.5),i%3===0?pinkMat:glowMat);
      cap.position.set(s[0],s[2]+0.02,s[1]);this.scene.add(cap);
    }

    // Stars with a soft round sprite
    var c=document.createElement('canvas');c.width=c.height=64;
    var g=c.getContext('2d');
    var grad=g.createRadialGradient(32,32,0,32,32,32);
    grad.addColorStop(0,'rgba(255,255,255,1)');
    grad.addColorStop(0.4,'rgba(186,230,253,0.7)');
    grad.addColorStop(1,'rgba(186,230,253,0)');
    g.fillStyle=grad;g.fillRect(0,0,64,64);
    var tex=new THREE.CanvasTexture(c);
    var N=420,pos=new Float32Array(N*3);
    for(var j=0;j<N;j++){
      var a=Math.random()*Math.PI*2,r=55+Math.random()*55,h=10+Math.random()*55;
      pos[j*3]=Math.cos(a)*r;pos[j*3+1]=h;pos[j*3+2]=Math.sin(a)*r;
    }
    var geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    var stars=new THREE.Points(geo,new THREE.PointsMaterial({
      size:1.5,map:tex,transparent:true,depthWrite:false,opacity:0.85,sizeAttenuation:true
    }));
    this.scene.add(stars);
  },

  buildArena:function(){
    var size=CONFIG.arenaSize;
    var floor=new THREE.Mesh(
      new THREE.PlaneGeometry(size,size),
      new THREE.MeshStandardMaterial({color:CONFIG.colors.ground,roughness:0.8,metalness:0.15})
    );
    floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;this.scene.add(floor);

    var grid=new THREE.GridHelper(size,size/2,CONFIG.colors.gridPrimary,CONFIG.colors.gridSecondary);
    grid.position.y=0.01;
    grid.material.opacity=0.45;grid.material.transparent=true;
    this.scene.add(grid);

    // Centre ring marking spawn
    var ring=new THREE.Mesh(
      new THREE.RingGeometry(1.15,1.35,40),
      new THREE.MeshBasicMaterial({color:0xff2d78,transparent:true,opacity:0.55,side:THREE.DoubleSide,depthWrite:false})
    );
    ring.rotation.x=-Math.PI/2;ring.position.y=0.02;this.scene.add(ring);

    var wallMat=new THREE.MeshStandardMaterial({color:0x2c3d5c,roughness:0.55,metalness:0.25});
    var trimMat=new THREE.MeshStandardMaterial({color:0x38bdf8,emissive:0x0369a1,emissiveIntensity:0.7,roughness:0.4});
    var half=size/2;
    var specs=[
      {w:size+1,h:0.8,d:0.5,x:0,z:-half-0.25},{w:size+1,h:0.8,d:0.5,x:0,z:half+0.25},
      {w:0.5,h:0.8,d:size,x:-half-0.25,z:0},{w:0.5,h:0.8,d:size,x:half+0.25,z:0}
    ];
    for(var i=0;i<specs.length;i++){
      var w=specs[i];
      var mesh=new THREE.Mesh(new THREE.BoxGeometry(w.w,w.h,w.d),wallMat);
      mesh.position.set(w.x,w.h/2,w.z);mesh.castShadow=true;mesh.receiveShadow=true;
      this.scene.add(mesh);
      var trim=new THREE.Mesh(new THREE.BoxGeometry(w.w===0.5?0.56:w.w,0.09,w.d===0.5?0.56:w.d),trimMat);
      trim.position.set(w.x,w.h+0.045,w.z);this.scene.add(trim);
    }
    // Corner posts
    var postMat=new THREE.MeshStandardMaterial({color:0xff2d78,emissive:0x9d174d,emissiveIntensity:0.55,roughness:0.4});
    [[-half,-half],[half,-half],[-half,half],[half,half]].forEach(function(corner){
      var post=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.26,1.7,12),wallMat);
      post.position.set(corner[0],0.85,corner[1]);post.castShadow=true;this.scene.add(post);
      var tip=new THREE.Mesh(new THREE.SphereGeometry(0.24,14,14),postMat);
      tip.position.set(corner[0],1.85,corner[1]);this.scene.add(tip);
    },this);
  },

  buildPlayer:function(){
    this.player=new THREE.Group();
    var bodyMat=new THREE.MeshStandardMaterial({color:CONFIG.colors.playerBody,roughness:0.32,metalness:0.25});
    var darkMat=new THREE.MeshStandardMaterial({color:CONFIG.colors.playerVisor,roughness:0.18,metalness:0.7});
    var accentMat=new THREE.MeshStandardMaterial({color:CONFIG.colors.playerAccent,emissive:CONFIG.colors.playerAccent,emissiveIntensity:0.5,roughness:0.35});
    var whiteMat=new THREE.MeshStandardMaterial({color:0xf1f5f9,roughness:0.4,metalness:0.1});

    var torso=new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.38,0.9,20),bodyMat);
    torso.position.y=0.78;torso.castShadow=true;this.player.add(torso);
    var belly=new THREE.Mesh(new THREE.SphereGeometry(0.4,20,16),whiteMat);
    belly.scale.set(0.82,1.05,0.55);belly.position.set(0,0.76,0.2);this.player.add(belly);
    var chestLight=new THREE.Mesh(new THREE.SphereGeometry(0.11,12,12),accentMat);
    chestLight.position.set(0,0.94,0.44);this.player.add(chestLight);

    var head=new THREE.Mesh(new THREE.SphereGeometry(0.44,24,20),bodyMat);
    head.position.y=1.36;head.castShadow=true;this.player.add(head);
    var visor=new THREE.Mesh(new THREE.BoxGeometry(0.56,0.24,0.26),darkMat);
    visor.position.set(0,1.4,0.32);this.player.add(visor);
    var eyeMat=new THREE.MeshBasicMaterial({color:0x7dd3fc});
    [-0.14,0.14].forEach(function(ex){
      var eye=new THREE.Mesh(new THREE.SphereGeometry(0.055,10,10),eyeMat);
      eye.position.set(ex,1.42,0.46);this.player.add(eye);
    },this);

    var stem=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,0.3,8),darkMat);
    stem.position.set(0,1.86,0);this.player.add(stem);
    this.antenna=new THREE.Mesh(new THREE.SphereGeometry(0.12,14,14),accentMat);
    this.antenna.position.set(0,2.05,0);this.player.add(this.antenna);

    // Arms that swing with the walk cycle
    function makeArm(side){
      var pivot=new THREE.Group();pivot.position.set(0.5*side,1.08,0);
      var arm=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.13,0.62,12),bodyMat);
      arm.position.y=-0.3;arm.castShadow=true;pivot.add(arm);
      var hand=new THREE.Mesh(new THREE.SphereGeometry(0.15,14,12),darkMat);
      hand.position.y=-0.66;pivot.add(hand);
      pivot.rotation.z=0.16*side;
      return pivot;
    }
    this.leftArm=makeArm(-1);this.rightArm=makeArm(1);
    this.player.add(this.leftArm);this.player.add(this.rightArm);

    var footGeo=new THREE.BoxGeometry(0.26,0.2,0.42);
    this.leftFoot=new THREE.Mesh(footGeo,darkMat);
    this.leftFoot.position.set(-0.22,0.1,0.05);this.leftFoot.castShadow=true;this.player.add(this.leftFoot);
    this.rightFoot=new THREE.Mesh(footGeo,darkMat);
    this.rightFoot.position.set(0.22,0.1,0.05);this.rightFoot.castShadow=true;this.player.add(this.rightFoot);

    this.scene.add(this.player);

    this.playerShadow=new THREE.Mesh(
      new THREE.CircleGeometry(0.65,24),
      new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.38,depthWrite:false})
    );
    this.playerShadow.rotation.x=-Math.PI/2;
    this.playerShadow.position.y=0.02;
    this.scene.add(this.playerShadow);
  },

  resetEntities:function(){
    var i;
    for(i=0;i<this.obstacles.length;i++){this.scene.remove(this.obstacles[i].mesh);this.scene.remove(this.obstacles[i].cap);}
    for(i=0;i<this.orbs.length;i++){this.scene.remove(this.orbs[i].mesh);this.scene.remove(this.orbs[i].halo);}
    for(i=0;i<this.particles.length;i++)this.scene.remove(this.particles[i].mesh);
    this.obstacles=[];this.orbs=[];this.particles=[];

    var ps=this.playerState;
    ps.pos.set(0,0,0);ps.vel.set(0,0,0);ps.isGrounded=true;ps.targetRotationY=0;ps.walkCycle=0;
    this.player.position.set(0,0,0);this.player.rotation.set(0,0,0);
    this.playerShadow.position.set(0,0.02,0);this.playerShadow.scale.setScalar(1);

    var blockLayout=[
      {x:-5,z:-4,w:2.6,h:1.2,d:2.6},{x:5,z:-4,w:2.6,h:1.2,d:2.6},
      {x:-5,z:5,w:2.6,h:1.2,d:2.6},{x:5,z:5,w:2.6,h:1.2,d:2.6},
      {x:0,z:-8,w:3.6,h:2.0,d:2.2},{x:0,z:8,w:3.6,h:2.0,d:2.2}
    ];
    var obsMat=new THREE.MeshStandardMaterial({color:CONFIG.colors.obstacle,roughness:0.5,metalness:0.25});
    var capMat=new THREE.MeshStandardMaterial({color:0x64748b,roughness:0.35,metalness:0.35});
    for(i=0;i<blockLayout.length;i++){
      var b=blockLayout[i];
      var mesh=new THREE.Mesh(new THREE.BoxGeometry(b.w,b.h,b.d),obsMat);
      mesh.position.set(b.x,b.h/2,b.z);mesh.castShadow=true;mesh.receiveShadow=true;
      this.scene.add(mesh);
      var cap=new THREE.Mesh(new THREE.BoxGeometry(b.w+0.14,0.1,b.d+0.14),capMat);
      cap.position.set(b.x,b.h+0.05,b.z);cap.castShadow=true;cap.receiveShadow=true;
      this.scene.add(cap);
      this.obstacles.push({x:b.x,z:b.z,w:b.w,h:b.h+0.1,d:b.d,mesh:mesh,cap:cap});
    }

    var orbLocations=[
      {x:-5,y:2.25,z:-4},{x:5,y:2.25,z:-4},{x:-5,y:2.25,z:5},{x:5,y:2.25,z:5},
      {x:0,y:3.05,z:-8},{x:0,y:3.05,z:8},{x:-9.5,y:1.05,z:0},{x:9.5,y:1.05,z:0}
    ];
    var orbGeo=new THREE.OctahedronGeometry(0.42,1);
    var orbMat=new THREE.MeshStandardMaterial({color:CONFIG.colors.orb,emissive:0xd97706,emissiveIntensity:0.75,roughness:0.2,metalness:0.6});
    var haloGeo=new THREE.TorusGeometry(0.62,0.035,10,36);
    var haloMat=new THREE.MeshBasicMaterial({color:0xfbbf24,transparent:true,opacity:0.55});
    for(i=0;i<orbLocations.length;i++){
      var loc=orbLocations[i];
      var om=new THREE.Mesh(orbGeo,orbMat);
      om.position.set(loc.x,loc.y,loc.z);om.castShadow=true;this.scene.add(om);
      var halo=new THREE.Mesh(haloGeo,haloMat);
      halo.position.copy(om.position);halo.rotation.x=Math.PI/2.4;this.scene.add(halo);
      this.orbs.push({mesh:om,halo:halo,baseY:loc.y,phase:i*0.8,collected:false});
    }

    GameState.score=0;GameState.elapsed=0;
    UI.updateScore(0,CONFIG.totalOrbs);
    UI.updateTime(0);
  },

  spawnCollectBurst:function(position){
    var geo=new THREE.SphereGeometry(0.11,8,8);
    var mat=new THREE.MeshBasicMaterial({color:CONFIG.colors.orb});
    for(var i=0;i<12;i++){
      var mesh=new THREE.Mesh(geo,mat);
      mesh.position.copy(position);this.scene.add(mesh);
      var angle=Math.PI*2*i/12,speed=2.5+Math.random()*3;
      this.particles.push({mesh:mesh,
        vel:new THREE.Vector3(Math.cos(angle)*speed,3+Math.random()*3,Math.sin(angle)*speed),
        life:0.5});
    }
  },

  update:function(dt,time){
    var i,orb;
    for(i=0;i<this.orbs.length;i++){
      orb=this.orbs[i];
      if(!orb.collected){
        orb.mesh.rotation.y+=dt*2.4;
        orb.mesh.position.y=orb.baseY+Math.sin(time*3.5+orb.phase)*0.18;
        orb.halo.position.y=orb.mesh.position.y;
        orb.halo.rotation.z+=dt*1.6;
      }
    }
    for(i=this.particles.length-1;i>=0;i--){
      var p=this.particles[i];p.life-=dt;
      if(p.life<=0){this.scene.remove(p.mesh);this.particles.splice(i,1);}
      else{p.vel.y-=15*dt;p.mesh.position.addScaledVector(p.vel,dt);p.mesh.scale.setScalar(Math.max(0.05,p.life*2));}
    }
    if(this.antenna&&!reducedMotion){
      var pulse=1+Math.sin(time*5)*0.16;
      this.antenna.scale.setScalar(pulse);
    }

    if(GameState.current!=='PLAYING'){
      // Gentle idle orbit behind the start / pause / win cards
      if(GameState.current==='START'&&!reducedMotion){
        var a=time*0.12;
        var desired=new THREE.Vector3(Math.sin(a)*17.5,11,Math.cos(a)*17.5);
        this.camera.position.lerp(desired,Math.min(1,dt*2.5));
        this.camera.lookAt(0,0.6,0);
      }else{
        this.updateCamera(dt);
      }
      return;
    }

    GameState.elapsed+=dt;
    UI.updateTime(GameState.elapsed);

    var move=Input.getMovementVector();
    var ps=this.playerState;
    ps.vel.x=move.x*CONFIG.playerSpeed;
    ps.vel.z=move.z*CONFIG.playerSpeed;

    if(Input.jumpQueued){
      if(ps.isGrounded){ps.vel.y=CONFIG.jumpForce;ps.isGrounded=false;Sound.jump();}
      Input.jumpQueued=false;
    }
    ps.vel.y-=CONFIG.gravity*dt;

    var halfArena=CONFIG.arenaSize/2-CONFIG.playerRadius;
    ps.pos.x+=ps.vel.x*dt;
    ps.pos.x=Math.max(-halfArena,Math.min(halfArena,ps.pos.x));
    this.resolveSideCollisions('x');
    ps.pos.z+=ps.vel.z*dt;
    ps.pos.z=Math.max(-halfArena,Math.min(halfArena,ps.pos.z));
    this.resolveSideCollisions('z');

    ps.pos.y+=ps.vel.y*dt;
    var supportHeight=0;
    for(i=0;i<this.obstacles.length;i++){
      var obs=this.obstacles[i];
      var halfW=obs.w/2+CONFIG.playerRadius*0.75;
      var halfD=obs.d/2+CONFIG.playerRadius*0.75;
      if(Math.abs(ps.pos.x-obs.x)<halfW&&Math.abs(ps.pos.z-obs.z)<halfD){
        if(ps.pos.y>=obs.h-0.3&&ps.vel.y<=0)supportHeight=Math.max(supportHeight,obs.h);
      }
    }
    this.supportHeight=supportHeight;
    var wasGrounded=ps.isGrounded;
    if(ps.pos.y<=supportHeight){
      ps.pos.y=supportHeight;ps.vel.y=0;ps.isGrounded=true;
      if(!wasGrounded)Sound.land();
    }else{
      ps.isGrounded=false;
    }

    var moveMag=Math.hypot(move.x,move.z);
    if(moveMag>0.08){
      ps.targetRotationY=Math.atan2(move.x,move.z);
      ps.walkCycle+=dt*moveMag*14;
      var swing=Math.sin(ps.walkCycle);
      this.leftFoot.position.z=swing*0.24;
      this.rightFoot.position.z=-swing*0.24;
      this.leftArm.rotation.x=-swing*0.75;
      this.rightArm.rotation.x=swing*0.75;
      this.player.position.y=ps.pos.y+(ps.isGrounded?Math.abs(Math.cos(ps.walkCycle))*0.08:0);
    }else{
      this.leftFoot.position.z*=0.8;this.rightFoot.position.z*=0.8;
      this.leftArm.rotation.x*=0.85;this.rightArm.rotation.x*=0.85;
      this.player.position.y=ps.pos.y;
    }
    if(!ps.isGrounded){
      this.leftArm.rotation.x=-0.9;this.rightArm.rotation.x=-0.9;
    }

    var angleDiff=ps.targetRotationY-this.player.rotation.y;
    while(angleDiff>Math.PI)angleDiff-=Math.PI*2;
    while(angleDiff<-Math.PI)angleDiff+=Math.PI*2;
    this.player.rotation.y+=angleDiff*Math.min(1,dt*14);
    this.player.position.x=ps.pos.x;
    this.player.position.z=ps.pos.z;

    this.playerShadow.position.set(ps.pos.x,supportHeight+0.02,ps.pos.z);
    var heightAbove=Math.max(0,ps.pos.y-supportHeight);
    this.playerShadow.scale.setScalar(Math.max(0.45,1-heightAbove*0.14));

    var playerCenter=new THREE.Vector3(ps.pos.x,ps.pos.y+0.95,ps.pos.z);
    for(i=0;i<this.orbs.length;i++){
      orb=this.orbs[i];
      if(!orb.collected&&playerCenter.distanceTo(orb.mesh.position)<1.3){
        orb.collected=true;
        orb.mesh.visible=false;orb.halo.visible=false;
        this.spawnCollectBurst(orb.mesh.position);
        GameState.score+=1;
        UI.updateScore(GameState.score,CONFIG.totalOrbs);
        Sound.collect(GameState.score);
        if(navigator.vibrate)try{navigator.vibrate(18);}catch(e){}
        if(GameState.score>=CONFIG.totalOrbs){
          document.getElementById('final-time').textContent=fmtTime(GameState.elapsed);
          Sound.win();
          GameState.set('GAMEOVER');
        }else{
          UI.toast(GameState.score+' of '+CONFIG.totalOrbs+' orbs');
        }
      }
    }

    this.updateCamera(dt);
  },

  resolveSideCollisions:function(axis){
    var ps=this.playerState,r=CONFIG.playerRadius;
    for(var i=0;i<this.obstacles.length;i++){
      var obs=this.obstacles[i];
      if(ps.pos.y<obs.h-0.18){
        var halfW=obs.w/2+r,halfD=obs.d/2+r;
        var dx=ps.pos.x-obs.x,dz=ps.pos.z-obs.z;
        if(Math.abs(dx)<halfW&&Math.abs(dz)<halfD){
          if(axis==='x')ps.pos.x=obs.x+(dx>0?halfW:-halfW);
          else ps.pos.z=obs.z+(dz>0?halfD:-halfD);
        }
      }
    }
  },

  updateCamera:function(dt){
    var target=this.playerState.pos;
    var desired=new THREE.Vector3();
    var aspect=window.innerWidth/Math.max(1,window.innerHeight);
    var pull=aspect<0.75?1.28:(aspect<1.1?1.12:1); // pull back on tall phones
    if(CONFIG.cameraMode==='follow'){
      desired.set(target.x,target.y+7.5*pull,target.z+11.5*pull);
    }else{
      desired.set(target.x+11*pull,target.y+15*pull,target.z+11*pull);
    }
    this.camera.position.lerp(desired,Math.min(1,dt*6));
    this.camera.lookAt(target.x,target.y+1.0,target.z);
  },

  onResize:function(){
    this.camera.aspect=window.innerWidth/window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth,window.innerHeight);
  },
  render:function(){this.renderer.render(this.scene,this.camera);}
};

/* ================= UI ================= */
var UI={
  toastTimer:null,
  init:function(){
    var self=this;
    function on(id,fn){document.getElementById(id).addEventListener('click',function(){Sound.ensure();Sound.click();fn();});}
    on('btn-play',function(){self.startGame();});
    on('btn-play-again',function(){self.startGame();});
    on('btn-restart-pause',function(){self.startGame();});
    on('btn-resume',function(){GameState.set('PLAYING');});
    on('btn-pause',function(){if(GameState.current==='PLAYING')GameState.set('PAUSED');});
    on('btn-cam-toggle',function(){self.toggleCamera();});

    var btnDev=document.getElementById('btn-dev-toggle');
    var drawer=document.getElementById('dev-drawer');
    btnDev.addEventListener('click',function(){
      Sound.ensure();
      var isHidden=drawer.classList.toggle('hidden');
      btnDev.classList.toggle('active',!isHidden);
      btnDev.setAttribute('aria-expanded',String(!isHidden));
    });

    var sliderSpeed=document.getElementById('slider-speed');
    sliderSpeed.addEventListener('input',function(e){
      CONFIG.playerSpeed=parseFloat(e.target.value);
      document.getElementById('val-speed').textContent=CONFIG.playerSpeed.toFixed(1);
    });
    var sliderJump=document.getElementById('slider-jump');
    sliderJump.addEventListener('input',function(e){
      CONFIG.jumpForce=parseFloat(e.target.value);
      document.getElementById('val-jump').textContent=CONFIG.jumpForce.toFixed(1);
    });

    var segBtns=document.querySelectorAll('.seg-btn');
    for(var i=0;i<segBtns.length;i++){
      (function(btn){
        btn.addEventListener('click',function(){Sound.ensure();self.setCameraMode(btn.getAttribute('data-cam'));});
      })(segBtns[i]);
    }

    // Tapping the dimmed area around a card starts / resumes too
    document.getElementById('screen-start').addEventListener('pointerdown',function(e){
      if(e.target===this){Sound.ensure();self.startGame();}
    });
    document.getElementById('screen-gameover').addEventListener('pointerdown',function(e){
      if(e.target===this){Sound.ensure();self.startGame();}
    });
  },
  startGame:function(){
    World.resetEntities();
    Input.resetJoystick();
    GameState.set('PLAYING');
    this.toast('Grab all 8 orbs');
  },
  toggleCamera:function(){
    this.setCameraMode(CONFIG.cameraMode==='follow'?'isometric':'follow');
    this.toast(CONFIG.cameraMode==='follow'?'3rd-person camera':'Isometric camera');
  },
  setCameraMode:function(mode){
    CONFIG.cameraMode=mode;
    var segBtns=document.querySelectorAll('.seg-btn');
    for(var i=0;i<segBtns.length;i++){
      segBtns[i].classList.toggle('active',segBtns[i].getAttribute('data-cam')===mode);
    }
  },
  updateScore:function(score,total){
    document.getElementById('hud-score').textContent=score;
    document.getElementById('hud-total').textContent=total;
  },
  updateTime:function(sec){
    var t=fmtTime(sec);if(t!==this._lt){this._lt=t;document.getElementById('hud-time').textContent=t;}
  },
  toast:function(msg){
    var el=document.getElementById('toast');
    el.textContent=msg;el.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer=setTimeout(function(){el.classList.remove('show');},1600);
  },
  syncScreens:function(state){
    document.getElementById('screen-start').classList.toggle('hidden',state!=='START');
    document.getElementById('screen-pause').classList.toggle('hidden',state!=='PAUSED');
    document.getElementById('screen-gameover').classList.toggle('hidden',state!=='GAMEOVER');
    document.getElementById('touch-controls').classList.toggle('hidden',state!=='PLAYING');
    if(state!=='PLAYING')Input.resetJoystick();
  }
};

/* ================= Main loop ================= */
Input.init();
World.init();
UI.init();
UI.syncScreens('START');

var frameCount=0,fpsTimer=0,qAcc=0,qFrames=0;
var fpsDisplay=document.getElementById('fps-counter');
var MAX_DELTA=0.1,STEP=1/60,MAX_STEPS=5;
BNEngine.loop(function(dt,real,now){
  // FPS badge uses real frame time (not the clamped one)
  frameCount++;fpsTimer+=real;
  if(fpsTimer>=0.5){
    fpsDisplay.textContent=Math.round(frameCount/fpsTimer)+' FPS';
    frameCount=0;fpsTimer=0;
  }
  // Auto-quality (shared engine): steps the pixel ratio down when slow and back up when FPS recovers
  World.quality.sample(real);
  // Physics/gameplay: split the real elapsed time into equal sub-steps of at most 1/60 s (max 5)
  var steps=Math.min(MAX_STEPS,Math.max(1,Math.ceil(dt/STEP-1e-6))),h=dt/steps,t0=now/1000-dt;
  for(var k=0;k<steps;k++)World.update(h,t0+h*(k+1));
  World.render();
},{maxDelta:MAX_DELTA,onError:function(e){showError(e.message||'render error');}});
})();
