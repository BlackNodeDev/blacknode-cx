/* Black Feather · Laser Dash · game.js · lineage: Eve Black (Grok Bot), 14 Dec 2026
   Gameplay, look and controls are the original game code. Only the plumbing moved to the shared engine (three.js, renderer, loop, joystick, buttons, audio, resize), and the download buttons hand out laser-dash-offline.html. */
(function(){
'use strict';
var errorBox=document.getElementById('error');
function showError(m){errorBox.textContent='Something hit a snag: '+m;errorBox.style.display='block';}
window.addEventListener('error',function(e){showError(e.message||'unknown error');});
window.addEventListener('unhandledrejection',function(e){showError((e.reason&&e.reason.message)||'unknown error');});
if(typeof THREE==='undefined'||typeof BNEngine==='undefined'){showError('the 3D engine did not load.');return;}
BNEngine.lockOverscroll();

var $=function(id){return document.getElementById(id);};
var PINK=0xff2e9a,PURPLE=0xb26bff,CYAN=0x00e5ff;
var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- download: save this whole page as one offline file ---------- */
function downloadGame(){
  /* The shared-engine page can't clone itself into a working offline file, so it hands out the untouched original instead. */
  fetch('laser-dash-offline.html').then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.blob();}).then(function(b){
    var blob=new Blob([b],{type:'text/html'});
    var file=null;
    try{file=new File([blob],'black-feather-laser-dash.html',{type:'text/html'});}catch(e){}
    if(file&&navigator.canShare&&navigator.canShare({files:[file]})&&('ontouchstart' in window)){
      navigator.share({files:[file],title:'Black Feather — Laser Dash'}).then(function(){
        showToast('Saved — open that file any time, no internet needed');
      }).catch(function(err){
        if(err&&err.name==='AbortError')return;
        anchorDownload(blob);
      });
      return;
    }
    anchorDownload(blob);
  }).catch(function(){showToast('Download blocked here — try again in your browser');});
}
function anchorDownload(blob){
  try{
    var url=URL.createObjectURL(blob);
    var a=document.createElement('a');
    a.href=url;a.download='black-feather-laser-dash.html';
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(function(){URL.revokeObjectURL(url);},4000);
    showToast('Saved — open that file any time, no internet needed');
  }catch(e){showToast('Download blocked here — try again in your browser');}
}
$('btn-download').addEventListener('click',downloadGame);
$('btn-download-end').addEventListener('click',downloadGame);
$('btn-download-top').addEventListener('click',downloadGame);

/* ---------- audio ---------- */
var soundOn=true,au=BNEngine.audio();
function ensureAudio(){au.ensure();}
function tone(freq,dur,type,vol,slide){if(!soundOn)return;au.tone(freq,dur,type,vol,slide);}
function sfx(name){
  if(name==='shard'){tone(880,0.12,'sine',0.14,1560);tone(1320,0.16,'triangle',0.08,1980);}
  else if(name==='jump')tone(320,0.16,'sine',0.1,640);
  else if(name==='dash')tone(220,0.2,'sawtooth',0.05,990);
  else if(name==='hit')tone(180,0.25,'square',0.1,70);
  else if(name==='stun'){tone(1200,0.1,'square',0.07,300);}
  else if(name==='win'){[523,659,784,1046].forEach(function(f,i){setTimeout(function(){tone(f,0.28,'triangle',0.14);},i*130);});}
  else if(name==='lose'){[392,330,262].forEach(function(f,i){setTimeout(function(){tone(f,0.3,'triangle',0.12);},i*160);});}
}
$('btn-sound').addEventListener('click',function(){soundOn=!soundOn;this.style.opacity=soundOn?'1':'0.4';showToast(soundOn?'Sound on':'Sound off');});

/* ---------- toast ---------- */
var toastTimer=null;
function showToast(msg){var t=$('toast');t.textContent=msg;t.className='show';clearTimeout(toastTimer);toastTimer=setTimeout(function(){t.className='';},2400);}

/* ---------- three setup ---------- */
var container=$('game');
var renderer=BNEngine.createRenderer(container,{antialias:true,maxPR:1.75});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;

var scene=new THREE.Scene();
scene.background=new THREE.Color(0x000000);
scene.fog=new THREE.Fog(0x05030d,42,95);
var camera=new THREE.PerspectiveCamera(58,window.innerWidth/window.innerHeight,0.1,220);
camera.position.set(0,10,20);

scene.add(new THREE.HemisphereLight(0x8f7bff,0x0a0a18,0.55));
var key=new THREE.DirectionalLight(0xffffff,1.7);
key.position.set(14,24,10);key.castShadow=true;
key.shadow.mapSize.set(1024,1024);
key.shadow.camera.left=-36;key.shadow.camera.right=36;key.shadow.camera.top=36;key.shadow.camera.bottom=-36;
scene.add(key);
var rimPink=new THREE.PointLight(PINK,60,60);rimPink.position.set(-20,8,-14);scene.add(rimPink);
var rimCyan=new THREE.PointLight(CYAN,60,60);rimCyan.position.set(20,8,14);scene.add(rimCyan);

/* ---------- world ---------- */
var ARENA_R=32;
var ground=new THREE.Mesh(new THREE.CircleGeometry(ARENA_R+14,64),
  new THREE.MeshStandardMaterial({color:0x04040d,roughness:0.85,metalness:0.15}));
ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);

[10,18,26,ARENA_R].forEach(function(r,i){
  var cols=[PINK,PURPLE,CYAN,PURPLE];
  var ring=new THREE.Mesh(new THREE.TorusGeometry(r,0.05,8,90),
    new THREE.MeshBasicMaterial({color:cols[i],transparent:true,opacity:0.55}));
  ring.rotation.x=Math.PI/2;ring.position.y=0.03;scene.add(ring);
});
var wall=new THREE.Mesh(new THREE.CylinderGeometry(ARENA_R,ARENA_R,3.2,64,1,true),
  new THREE.MeshBasicMaterial({color:PURPLE,transparent:true,opacity:0.13,side:THREE.DoubleSide,depthWrite:false}));
wall.position.y=1.6;scene.add(wall);
var wallTop=new THREE.Mesh(new THREE.TorusGeometry(ARENA_R,0.09,8,90),
  new THREE.MeshBasicMaterial({color:PINK}));
wallTop.rotation.x=Math.PI/2;wallTop.position.y=3.2;scene.add(wallTop);

/* stars */
(function(){
  var n=500,pos=new Float32Array(n*3);
  for(var i=0;i<n;i++){var a=Math.random()*Math.PI*2,e=Math.random()*0.9+0.12,r=85;
    pos[i*3]=Math.cos(a)*Math.cos(e)*r;pos[i*3+1]=Math.sin(e)*r;pos[i*3+2]=Math.sin(a)*Math.cos(e)*r;}
  var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d');
  var gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.4,'rgba(180,220,255,.7)');gr.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=gr;x.fillRect(0,0,64,64);
  var stars=new THREE.Points(g,new THREE.PointsMaterial({size:1.6,map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));
  scene.add(stars);
})();

/* platforms */
var platforms=[];
function addPlatform(x,z,w,d,h,color){
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),
    new THREE.MeshStandardMaterial({color:0x12122a,roughness:0.55,metalness:0.3}));
  m.position.set(x,h/2,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);
  var edge=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),
    new THREE.LineBasicMaterial({color:color}));
  edge.position.copy(m.position);scene.add(edge);
  var top=new THREE.Mesh(new THREE.BoxGeometry(w-0.15,0.08,d-0.15),
    new THREE.MeshBasicMaterial({color:color,transparent:true,opacity:0.35}));
  top.position.set(x,h+0.04,z);scene.add(top);
  platforms.push({x:x,z:z,w:w,d:d,h:h});
}
addPlatform(0,-14,7,7,1.6,CYAN);
addPlatform(-14,-6,6,6,2.6,PINK);
addPlatform(14,-6,6,6,2.6,PURPLE);
addPlatform(-11,10,6,6,1.8,PURPLE);
addPlatform(11,10,6,6,1.8,CYAN);
addPlatform(0,20,8,6,3.0,PINK);
addPlatform(-22,4,5,5,1.2,CYAN);
addPlatform(22,4,5,5,1.2,PINK);

/* crystals */
var crystals=[];
[[-24,-18,PINK],[24,-18,CYAN],[-24,18,CYAN],[24,18,PINK],[0,-26,PURPLE],[-18,-22,CYAN],[18,-22,PINK]].forEach(function(c){
  var m=new THREE.Mesh(new THREE.OctahedronGeometry(1.1),
    new THREE.MeshStandardMaterial({color:c[2],emissive:c[2],emissiveIntensity:0.35,roughness:0.25,metalness:0.2,flatShading:true}));
  m.scale.y=2.6;m.position.set(c[0],2.4,c[1]);m.castShadow=true;scene.add(m);crystals.push(m);
});

/* ---------- Philip ---------- */
function buildPhilip(){
  var g=new THREE.Group();
  var feather=new THREE.MeshStandardMaterial({color:0x14142e,roughness:0.35,metalness:0.35});
  var feather2=new THREE.MeshStandardMaterial({color:0x1d1d45,roughness:0.4,metalness:0.3});
  var cream=new THREE.MeshStandardMaterial({color:0xf5ead2,roughness:0.65,metalness:0});
  var body=new THREE.Mesh(new THREE.SphereGeometry(0.72,32,24),feather);
  body.scale.set(1,1.18,0.92);body.position.y=0.95;body.castShadow=true;g.add(body);
  var belly=new THREE.Mesh(new THREE.SphereGeometry(0.52,28,20),cream);
  belly.scale.set(0.82,1.05,0.55);belly.position.set(0,0.82,0.42);g.add(belly);
  var face=new THREE.Mesh(new THREE.SphereGeometry(0.46,28,20),cream);
  face.scale.set(1,0.92,0.62);face.position.set(0,1.52,0.4);face.castShadow=true;g.add(face);
  [-0.17,0.17].forEach(function(ex){
    var eye=new THREE.Mesh(new THREE.SphereGeometry(0.075,14,12),new THREE.MeshBasicMaterial({color:0x0a0a12}));
    eye.position.set(ex,1.6,0.82);g.add(eye);
    var hi=new THREE.Mesh(new THREE.SphereGeometry(0.026,8,8),new THREE.MeshBasicMaterial({color:0xffffff}));
    hi.position.set(ex+0.03,1.65,0.88);g.add(hi);
  });
  var beak=new THREE.Mesh(new THREE.ConeGeometry(0.11,0.28,14),
    new THREE.MeshStandardMaterial({color:0xf59e0b,roughness:0.5}));
  beak.rotation.x=Math.PI/2;beak.position.set(0,1.44,0.86);g.add(beak);
  [-0.3,0.3].forEach(function(cx){
    var cheek=new THREE.Mesh(new THREE.SphereGeometry(0.09,12,10),
      new THREE.MeshBasicMaterial({color:PINK,transparent:true,opacity:0.55}));
    cheek.scale.set(1,0.7,0.4);cheek.position.set(cx,1.42,0.74);g.add(cheek);
  });
  var crest=new THREE.Mesh(new THREE.ConeGeometry(0.13,0.85,12),feather2);
  crest.scale.z=0.35;crest.position.set(0,2.22,-0.05);crest.rotation.x=-0.35;crest.castShadow=true;g.add(crest);
  var crestTip=new THREE.Mesh(new THREE.SphereGeometry(0.09,12,10),
    new THREE.MeshBasicMaterial({color:CYAN}));
  crestTip.position.set(0,2.58,-0.2);g.add(crestTip);
  var wings=[];
  [-1,1].forEach(function(s){
    var pivot=new THREE.Group();pivot.position.set(s*0.62,1.35,0);
    var wing=new THREE.Mesh(new THREE.SphereGeometry(0.55,20,16),feather2);
    wing.scale.set(0.32,1.05,0.62);wing.position.set(s*0.14,-0.42,0);wing.castShadow=true;
    pivot.add(wing);g.add(pivot);wings.push({pivot:pivot,side:s});
  });
  [-0.28,0.28].forEach(function(fx){
    var foot=new THREE.Mesh(new THREE.SphereGeometry(0.2,14,10),
      new THREE.MeshStandardMaterial({color:0xf59e0b,roughness:0.55}));
    foot.scale.set(1,0.4,1.35);foot.position.set(fx,0.09,0.14);foot.castShadow=true;g.add(foot);
  });
  var ring=new THREE.Group();
  [[PINK,0],[PURPLE,Math.PI*2/3],[CYAN,Math.PI*4/3]].forEach(function(a){
    var arc=new THREE.Mesh(new THREE.TorusGeometry(1.05,0.045,10,40,Math.PI*2/3-0.18),
      new THREE.MeshBasicMaterial({color:a[0]}));
    arc.rotation.z=a[1];ring.add(arc);
  });
  ring.rotation.x=Math.PI/2.35;ring.position.y=1.05;g.add(ring);
  return {group:g,wings:wings,ring:ring,body:body};
}
var philip=buildPhilip();scene.add(philip.group);

/* ---------- shards ---------- */
var shardSpots=[[0,-14,3.1],[-14,-6,4.1],[14,-6,4.1],[-11,10,3.3],[11,10,3.3],[0,20,4.5],
  [-22,4,2.7],[22,4,2.7],[0,0,1.6],[-18,-16,1.6],[18,-16,1.6],[-6,16,1.6]];
var shards=[];
shardSpots.forEach(function(s,i){
  var cols=[PINK,PURPLE,CYAN];var col=cols[i%3];
  var m=new THREE.Mesh(new THREE.OctahedronGeometry(0.42),
    new THREE.MeshBasicMaterial({color:col,toneMapped:false}));
  m.scale.y=1.7;m.position.set(s[0],s[2],s[1]);scene.add(m);
  var halo=new THREE.Mesh(new THREE.TorusGeometry(0.68,0.035,8,32),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0.8,toneMapped:false}));
  halo.rotation.x=Math.PI/2;halo.position.copy(m.position);scene.add(halo);
  shards.push({mesh:m,halo:halo,baseY:s[2],taken:false,phase:i*0.7});
});

/* ---------- void bots ---------- */
function buildBot(){
  var g=new THREE.Group();
  var core=new THREE.Mesh(new THREE.IcosahedronGeometry(0.62,0),
    new THREE.MeshStandardMaterial({color:0x1a0b26,roughness:0.35,metalness:0.5,flatShading:true}));
  core.castShadow=true;g.add(core);
  for(var i=0;i<8;i++){
    var a=i/8*Math.PI*2;
    var spike=new THREE.Mesh(new THREE.ConeGeometry(0.14,0.55,8),
      new THREE.MeshStandardMaterial({color:0x3b1454,roughness:0.4,metalness:0.4,flatShading:true}));
    spike.position.set(Math.cos(a)*0.68,Math.sin(a)*0.3,Math.sin(a)*0.68);
    spike.rotation.z=-a+Math.PI/2;spike.rotation.y=-a;g.add(spike);
  }
  var eye=new THREE.Mesh(new THREE.SphereGeometry(0.2,16,12),
    new THREE.MeshBasicMaterial({color:0xff2244}));
  eye.position.set(0,0.08,0.55);g.add(eye);
  var pupil=new THREE.Mesh(new THREE.SphereGeometry(0.09,12,10),new THREE.MeshBasicMaterial({color:0xffffff}));
  pupil.position.set(0,0.08,0.72);g.add(pupil);
  return {group:g,core:core,eye:eye};
}
var bots=[];
[[-20,-20],[20,-20],[0,26]].forEach(function(p,i){
  var b=buildBot();b.group.position.set(p[0],1.0,p[1]);scene.add(b.group);
  bots.push({obj:b,vel:new THREE.Vector3(),stun:0,speed:3.4+i*0.5,phase:i*2.1});
});

/* ---------- particles ---------- */
var bursts=[];
function burst(pos,color){
  var n=26,geo=new THREE.BufferGeometry(),arr=new Float32Array(n*3),vels=[];
  for(var i=0;i<n;i++){arr[i*3]=pos.x;arr[i*3+1]=pos.y;arr[i*3+2]=pos.z;
    var a=Math.random()*Math.PI*2,e=Math.random()*Math.PI-Math.PI/2,s=3+Math.random()*4;
    vels.push(new THREE.Vector3(Math.cos(a)*Math.cos(e)*s,Math.abs(Math.sin(e))*s+2,Math.sin(a)*Math.cos(e)*s));}
  geo.setAttribute('position',new THREE.BufferAttribute(arr,3));
  var pts=new THREE.Points(geo,new THREE.PointsMaterial({color:color,size:0.22,transparent:true,opacity:1,depthWrite:false}));
  scene.add(pts);bursts.push({pts:pts,vels:vels,life:0.7});
}

/* ---------- game state ---------- */
var state='menu'; /* menu | playing | paused | ended */
var player={pos:new THREE.Vector3(0,0,8),vel:new THREE.Vector3(),heading:Math.PI,grounded:true,dashT:0,dashCd:0,invuln:0};
var shardsGot=0,hearts=3,timeLeft=90,elapsed=0,stuns=0,shake=0;
var camHeading=Math.PI;

function fmtTime(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2);}
function updateHUD(){
  $('hud-shards').textContent=shardsGot;
  $('hud-time').textContent=fmtTime(timeLeft);
  $('hud-time').className='val'+(timeLeft<=15&&state==='playing'?' pink':'');
  var h='';for(var i=0;i<3;i++)h+=i<hearts?'♥':'♡';
  $('hud-hearts').textContent=h;
}
function resetGame(){
  player.pos.set(0,0,8);player.vel.set(0,0,0);player.heading=Math.PI;player.dashT=0;player.dashCd=0;player.invuln=0;
  camHeading=Math.PI;shardsGot=0;hearts=3;timeLeft=90;elapsed=0;stuns=0;shake=0;
  shards.forEach(function(s){s.taken=false;s.mesh.visible=true;s.halo.visible=true;});
  var starts=[[-20,-20],[20,-20],[0,26]];
  bots.forEach(function(b,i){b.obj.group.position.set(starts[i][0],1.0,starts[i][1]);b.stun=0;b.vel.set(0,0,0);});
  updateHUD();
}
function startGame(){
  ensureAudio();resetGame();state='playing';
  $('screen-start').className='overlay hidden';
  $('screen-pause').className='overlay hidden';
  $('screen-end').className='overlay hidden';
  $('controls').className='';
  showToast('Grab the 12 shards — go!');
}
function endGame(won,reason){
  state='ended';$('controls').className='hidden';
  $('end-kicker').textContent=won?'Arena cleared':'Run over';
  $('end-title').innerHTML=won?'Laser <span class="grad">Legend!</span>':'So close!';
  $('end-sub').textContent=reason;
  $('end-stats').textContent=shardsGot+'/12 shards · '+fmtTime(elapsed)+' · '+stuns+' bot stuns';
  $('screen-end').className='overlay';
  sfx(won?'win':'lose');
  if(won)burst(player.pos.clone().add(new THREE.Vector3(0,2,0)),CYAN);
}
$('btn-play').addEventListener('click',startGame);
$('btn-again').addEventListener('click',startGame);
$('btn-restart').addEventListener('click',startGame);
$('btn-resume').addEventListener('click',function(){if(state==='paused'){state='playing';$('screen-pause').className='overlay hidden';$('controls').className='';}});
$('btn-pause').addEventListener('click',function(){
  if(state==='playing'){state='paused';$('screen-pause').className='overlay';$('controls').className='hidden';}
  else if(state==='paused'){$('btn-resume').click();}
});

/* ---------- input ---------- */
var joy=BNEngine.joystick($('joyzone'),$('joyknob'),{max:44,snapClass:'snap',onDown:ensureAudio});

var keys={};
window.addEventListener('keydown',function(e){
  keys[e.code]=true;ensureAudio();
  if(e.code==='Space'){e.preventDefault();if(state==='menu'||state==='ended')startGame();else doJump();}
  if(e.code==='ShiftLeft'||e.code==='ShiftRight')doDash();
  if(e.code==='KeyP'||e.code==='Escape')$('btn-pause').click();
  if(e.code==='Enter'&&(state==='menu'||state==='ended'))startGame();
});
window.addEventListener('keyup',function(e){keys[e.code]=false;});

function doJump(){
  if(state!=='playing')return;
  if(player.grounded){player.vel.y=13;player.grounded=false;sfx('jump');}
}
function doDash(){
  if(state!=='playing'||player.dashCd>0)return;
  player.dashT=0.28;player.dashCd=1.1;sfx('dash');
  burst(player.pos.clone().add(new THREE.Vector3(0,1,0)),PINK);
}
function bindBtn(id,fn){BNEngine.holdButton($(id),fn,{beforePress:ensureAudio});}
bindBtn('btn-jump',doJump);
bindBtn('btn-dash',doDash);

/* ---------- physics helpers ---------- */
function groundHeightAt(x,z,y){
  var h=0;
  platforms.forEach(function(p){
    if(Math.abs(x-p.x)<=p.w/2+0.25&&Math.abs(z-p.z)<=p.d/2+0.25&&y>=p.h-0.6)h=Math.max(h,p.h);
  });
  return h;
}
function collidePlatformSides(){
  platforms.forEach(function(p){
    if(player.pos.y>=p.h-0.25)return;
    var dx=player.pos.x-p.x,dz=player.pos.z-p.z;
    var ox=p.w/2+0.55-Math.abs(dx),oz=p.d/2+0.55-Math.abs(dz);
    if(ox>0&&oz>0){
      if(ox<oz)player.pos.x=p.x+(dx>=0?1:-1)*(p.w/2+0.55);
      else player.pos.z=p.z+(dz>=0?1:-1)*(p.d/2+0.55);
    }
  });
}

/* ---------- main loop ---------- */
var elapsedT=0,menuAngle=0;
function frame(dt){
  elapsedT+=dt;
  var t=elapsedT;
  try{
    /* ambient motion */
    crystals.forEach(function(c,i){c.rotation.y+=dt*0.7;c.position.y=2.4+Math.sin(t*1.4+i)*0.22;});
    shards.forEach(function(s){
      if(s.taken)return;
      s.mesh.rotation.y+=dt*2.4;
      s.mesh.position.y=s.baseY+Math.sin(t*2.2+s.phase)*0.18;
      s.halo.position.y=s.mesh.position.y;s.halo.rotation.z+=dt*1.2;
    });
    philip.ring.rotation.z+=dt*(player.dashT>0?14:1.6);
    var ringScale=player.dashT>0?1.35:1;
    philip.ring.scale.set(ringScale,ringScale,ringScale);
    philip.ring.visible=!(player.invuln>0&&Math.floor(t*10)%2===0);

    /* particles */
    for(var bi=bursts.length-1;bi>=0;bi--){
      var b=bursts[bi];b.life-=dt;
      var arr=b.pts.geometry.attributes.position.array;
      for(var pi=0;pi<b.vels.length;pi++){
        b.vels[pi].y-=9*dt;
        arr[pi*3]+=b.vels[pi].x*dt;arr[pi*3+1]+=b.vels[pi].y*dt;arr[pi*3+2]+=b.vels[pi].z*dt;
      }
      b.pts.geometry.attributes.position.needsUpdate=true;
      b.pts.material.opacity=Math.max(0,b.life/0.7);
      if(b.life<=0){scene.remove(b.pts);b.pts.geometry.dispose();b.pts.material.dispose();bursts.splice(bi,1);}
    }

    if(state==='menu'||state==='ended'){
      menuAngle+=dt*(reduced?0.05:0.22);
      philip.group.position.copy(player.pos);
      philip.group.position.y=player.pos.y+Math.sin(t*2)*0.07;
      philip.group.rotation.y=menuAngle+Math.PI;
      philip.wings.forEach(function(w){w.pivot.rotation.z=w.side*(0.15+Math.sin(t*2.4)*0.12);});
      bots.forEach(function(bot,i){
        bot.obj.group.position.y=1.0+Math.sin(t*2+bot.phase)*0.18;
        bot.obj.core.rotation.y+=dt*1.4;bot.obj.core.rotation.x+=dt*0.6;
      });
      var mr=window.innerWidth<window.innerHeight?15:13;
      camera.position.set(player.pos.x+Math.sin(menuAngle)*mr,7.5,player.pos.z+Math.cos(menuAngle)*mr);
      camera.lookAt(player.pos.x,-1.2,player.pos.z);
    }

    if(state==='playing'){
      elapsed+=dt;timeLeft-=dt;
      if(timeLeft<=0){timeLeft=0;updateHUD();endGame(false,'Time ran out with '+(12-shardsGot)+' shards still glowing.');}
      player.dashCd=Math.max(0,player.dashCd-dt);
      player.dashT=Math.max(0,player.dashT-dt);
      player.invuln=Math.max(0,player.invuln-dt);
      $('btn-dash').style.opacity=player.dashCd>0?'0.45':'1';

      /* input direction, camera-relative */
      var ix=joy.x,iy=joy.y;
      if(keys.KeyA||keys.ArrowLeft)ix-=1;
      if(keys.KeyD||keys.ArrowRight)ix+=1;
      if(keys.KeyW||keys.ArrowUp)iy-=1;
      if(keys.KeyS||keys.ArrowDown)iy+=1;
      var mag=Math.hypot(ix,iy);
      if(mag>1){ix/=mag;iy/=mag;mag=1;}
      var sin=Math.sin(camHeading),cos=Math.cos(camHeading);
      /* forward on ground = direction camera faces */
      var fwdX=sin,fwdZ=cos,rightX=-cos,rightZ=sin;
      var moveX=rightX*ix+fwdX*(-iy),moveZ=rightZ*ix+fwdZ*(-iy);
      var speed=player.dashT>0?21:9.5;
      if(mag>0.08||player.dashT>0){
        var dirX,dirZ;
        if(mag>0.08){dirX=moveX;dirZ=moveZ;}
        else{dirX=Math.sin(player.heading);dirZ=Math.cos(player.heading);}
        var dl=Math.hypot(dirX,dirZ)||1;
        player.vel.x=dirX/dl*speed*Math.max(mag,player.dashT>0?1:0);
        player.vel.z=dirZ/dl*speed*Math.max(mag,player.dashT>0?1:0);
        var targetHeading=Math.atan2(dirX,dirZ);
        var diff=targetHeading-player.heading;
        while(diff>Math.PI)diff-=Math.PI*2;
        while(diff<-Math.PI)diff+=Math.PI*2;
        player.heading+=diff*Math.min(1,dt*14);
      }else{
        player.vel.x*=Math.pow(0.0001,dt);player.vel.z*=Math.pow(0.0001,dt);
        if(Math.abs(player.vel.x)<0.05)player.vel.x=0;
        if(Math.abs(player.vel.z)<0.05)player.vel.z=0;
      }
      player.vel.y-=30*dt;
      player.pos.x+=player.vel.x*dt;
      player.pos.z+=player.vel.z*dt;
      player.pos.y+=player.vel.y*dt;
      collidePlatformSides();
      var gh=groundHeightAt(player.pos.x,player.pos.z,player.pos.y);
      if(player.pos.y<=gh){player.pos.y=gh;player.vel.y=0;player.grounded=true;}
      else player.grounded=false;
      var distC=Math.hypot(player.pos.x,player.pos.z);
      if(distC>ARENA_R-1){player.pos.x*=(ARENA_R-1)/distC;player.pos.z*=(ARENA_R-1)/distC;}

      var moving=Math.hypot(player.vel.x,player.vel.z);
      var bob=player.grounded&&moving>1?Math.abs(Math.sin(t*13))*0.14:0;
      philip.group.position.set(player.pos.x,player.pos.y+bob,player.pos.z);
      philip.group.rotation.y=player.heading;
      philip.group.rotation.x=player.dashT>0?0.35:(moving>1?0.12:0);
      var flap=!player.grounded?Math.sin(t*22)*0.85:(moving>1?Math.sin(t*13)*0.45:Math.sin(t*2.4)*0.12);
      philip.wings.forEach(function(w){w.pivot.rotation.z=w.side*(0.18+flap);});
      if(player.dashT>0&&Math.random()<0.7)
        burst(player.pos.clone().add(new THREE.Vector3(0,1,0)),Math.random()<0.5?PINK:CYAN);

      /* shards */
      shards.forEach(function(s){
        if(s.taken)return;
        var d=philip.group.position.distanceTo(s.mesh.position.clone().add(new THREE.Vector3(0,-0.9,0)));
        if(d<1.55){
          s.taken=true;s.mesh.visible=false;s.halo.visible=false;shardsGot++;
          burst(s.mesh.position.clone(),s.mesh.material.color.getHex());
          sfx('shard');updateHUD();
          if(shardsGot>=12)endGame(true,'All 12 laser shards collected with '+fmtTime(timeLeft)+' to spare. Philip approves.');
          else showToast('Shard '+shardsGot+' of 12');
        }
      });

      /* bots */
      bots.forEach(function(bot){
        var bp=bot.obj.group.position;
        bot.obj.core.rotation.y+=dt*(bot.stun>0?7:1.6);
        bot.obj.core.rotation.x+=dt*0.7;
        if(bot.stun>0){
          bot.stun-=dt;bot.obj.eye.material.color.setHex(0x555577);
          bp.y=0.75+Math.sin(t*9+bot.phase)*0.08;
        }else{
          bot.obj.eye.material.color.setHex(0xff2244);
          var toP=new THREE.Vector3(player.pos.x-bp.x,0,player.pos.z-bp.z);
          var pd=toP.length();toP.normalize();
          var chase=bot.speed+elapsed*0.022;
          bp.x+=toP.x*chase*dt;bp.z+=toP.z*chase*dt;
          bp.y=1.0+Math.sin(t*3+bot.phase)*0.2;
          bot.obj.group.rotation.y=Math.atan2(toP.x,toP.z);
          var hitD=Math.hypot(player.pos.x-bp.x,player.pos.z-bp.z);
          var heightOk=Math.abs((player.pos.y+1)-bp.y)<1.7;
          if(hitD<1.25&&heightOk){
            if(player.dashT>0){
              bot.stun=3.5;stuns++;sfx('stun');shake=reduced?0:0.25;
              burst(bp.clone(),PURPLE);showToast('Bot stunned! Nice dash');
              bp.x-=toP.x*2.5;bp.z-=toP.z*2.5;
            }else if(player.invuln<=0){
              hearts--;player.invuln=1.6;sfx('hit');shake=reduced?0:0.5;
              burst(player.pos.clone().add(new THREE.Vector3(0,1.2,0)),0xff2244);
              player.vel.x=toP.x*13;player.vel.z=toP.z*13;player.vel.y=7;player.grounded=false;
              updateHUD();
              if(hearts<=0)endGame(false,'The void bots got you with '+(12-shardsGot)+' shards left. Dash through them next run!');
              else showToast('Ouch! '+hearts+(hearts===1?' heart':' hearts')+' left');
            }
          }
        }
      });

      /* camera follow */
      var diff2=player.heading-camHeading;
      while(diff2>Math.PI)diff2-=Math.PI*2;
      while(diff2<-Math.PI)diff2+=Math.PI*2;
      if(moving>1)camHeading+=diff2*Math.min(1,dt*2.2);
      var portrait=window.innerWidth<window.innerHeight;
      var camDist=portrait?15.5:12.5,camH=portrait?9.5:7.5;
      var desired=new THREE.Vector3(
        player.pos.x-Math.sin(camHeading)*camDist,
        player.pos.y+camH,
        player.pos.z-Math.cos(camHeading)*camDist);
      camera.position.lerp(desired,Math.min(1,dt*5));
      if(shake>0){shake-=dt;camera.position.x+=(Math.random()-0.5)*shake;camera.position.y+=(Math.random()-0.5)*shake;}
      camera.lookAt(player.pos.x,player.pos.y+1.7,player.pos.z);
      updateHUD();
    }
    if(state==='paused'){
      /* frozen frame, still render */
    }
  }catch(e){showError(e.message||'render error');}
  renderer.render(scene,camera);
}
resetGame();
BNEngine.loop(frame,{maxDelta:0.05});
BNEngine.autoResize(renderer,camera);
})();
