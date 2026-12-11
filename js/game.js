import {Player} from './player.js';
import {Camera} from './camera.js';
import {WORLD_WIDTH,WORLD_HEIGHT,getPlatforms,getPlanetBounds,getRocketWindowCenterX,drawWorld,drawPlanetSurface,drawRocketSite,drawSpacecraft} from './world.js?v=20261211-visualaudit1';
import {moveAndCollide} from './physics.js?v=20261211-explore1';
import {checkpoints,nearestCheckpoint,drawCheckpoints} from './checkpoints.js?v=20261211-explore1';
import {Teleport} from './teleport.js';
import {UI} from './ui.js?v=20261211-aboutinterests1';
import {AudioManager} from './audio.js?v=20261211-sfxupdate1';

export class Game {
  constructor(){
    this.canvas=document.querySelector('#game-canvas');
    this.ctx=this.canvas.getContext('2d');
    this.player=new Player(300,692);
    this.player.astronaut=true;
    this.camera=new Camera();
    this.teleport=new Teleport();
    this.ui=new UI();
    this.audio=new AudioManager();
    this.keys={left:false,right:false,jump:false,interact:false,run:false};
    this.enterTransition=0;
    this.welcomeVisible=false;
    this.running=false; this.paused=false; this.last=0;
    this.discovered=JSON.parse(localStorage.getItem('ali-portfolio-discovered')||'[]');
    this.currentLocation='HOME TERRITORY';
    this.currentPlanet='home';
    this.planetGravity={home:1500,about:780,projects:620,skills:900,contact:720};
    this.setRocketMode('idle');
    this.rocketFacing=1;
    this.rocketProgress=0;
    this.spaceTravel=null;
    this.landFlash=0;
    this.resize();
    this.bindEvents();
  }
  setRocketMode(mode){
    this.rocketMode=mode;
    document.querySelectorAll('[data-control="teleport"]').forEach(button=>{
      button.classList.toggle('hidden',mode!=='boarded');
    });
  }
  bindEvents(){
    addEventListener('resize',()=>this.resize());
    addEventListener('orientationchange',()=>this.resize());
    window.visualViewport?.addEventListener('resize',()=>this.resize());
    addEventListener('keydown',e=>{
      if(e.target===document.querySelector('#interaction-hint')&&e.code==='Space')return;
      if(['ArrowLeft','ArrowRight','Space','KeyA','KeyD','KeyE','KeyF','Escape'].includes(e.code))e.preventDefault();
      if(e.code==='KeyA'||e.code==='ArrowLeft')this.keys.left=true;
      if(e.code==='KeyD'||e.code==='ArrowRight')this.keys.right=true;
      if(e.code==='ShiftLeft'||e.code==='ShiftRight')this.keys.run=true;
      if(e.code==='Space'||e.code==='ArrowUp')this.jump();
      if(e.code==='KeyE'&&!e.repeat)this.interact();
      if(e.code==='KeyF')this.toggleTeleportMap();
      if(e.code==='Escape'){
        const map=document.querySelector('#teleport-map');
        const info=document.querySelector('#info-panel');
        if(!map.classList.contains('hidden'))this.closeTeleportMap();
        else if(!info.classList.contains('hidden'))this.closeCheckpoint();
        else this.togglePause();
      }
    });
    addEventListener('keyup',e=>{
      if(e.code==='KeyA'||e.code==='ArrowLeft')this.keys.left=false;
      if(e.code==='KeyD'||e.code==='ArrowRight')this.keys.right=false;
      if(e.code==='ShiftLeft'||e.code==='ShiftRight')this.keys.run=false;
    });
    document.querySelectorAll('[data-control]').forEach(button=>{
      const control=button.dataset.control;
      const press=e=>{
        e.preventDefault(); button.setPointerCapture?.(e.pointerId); button.classList.add('active');
        if(control==='left'||control==='right'||control==='run')this.keys[control]=true;
        if(control==='jump')this.jump();
        if(control==='interact')this.interact();
        if(control==='teleport')this.toggleTeleportMap();
      };
      const release=e=>{
        e.preventDefault(); button.classList.remove('active');
        if(control==='left'||control==='right'||control==='run')this.keys[control]=false;
      };
      button.addEventListener('pointerdown',press);
      button.addEventListener('pointerup',release);
      button.addEventListener('pointercancel',release);
      button.addEventListener('pointerleave',release);
    });
    document.querySelector('#interaction-hint').addEventListener('click',()=>this.interact());
  }
  resize(){
    const bounds=this.canvas.getBoundingClientRect();
    this.pixelRatio=Math.min(window.devicePixelRatio||1,2);
    this.viewWidth=Math.max(1,bounds.width||window.innerWidth);
    this.viewHeight=Math.max(1,bounds.height||window.innerHeight);
    this.canvas.width=Math.round(this.viewWidth*this.pixelRatio);
    this.canvas.height=Math.round(this.viewHeight*this.pixelRatio);
    this.ctx.imageSmoothingEnabled=false;
  }
  start(){
    const intro=document.querySelector('#intro');
    intro.classList.add('starting');
    this.enterTransition=1;
    this.player.y=692;
    this.audio.ensure();
    setTimeout(()=>{
      intro.classList.add('hidden');
      intro.classList.remove('starting');
      this.running=true;
      this.last=performance.now();
      this.ui.started();
      const touch=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0;
      this.ui.showTouch(touch);
      this.showTutorial();
      requestAnimationFrame(t=>this.loop(t));
    },650);
  }
  showTutorial(){
    const el=document.querySelector('#tutorial'); el.classList.remove('hidden');
    setTimeout(()=>el.classList.add('hidden'),5000);
  }
  jump(){
    if(!this.running||this.paused||this.teleport.active||!document.querySelector('#teleport-map').classList.contains('hidden')||this.player.inShip||this.spaceTravel||this.rocketMode==='emerging'||this.rocketMode==='boarding')return;
    if(this.player.grounded||this.player.jumpCount<2){
      const second=!this.player.grounded&&this.player.jumpCount===1;
      this.player.vy=-650-(second?35:0);
      this.player.grounded=false;
      this.player.jumpCount++;
      if(second){
        this.player.doubleJumpParticles=[];
        for(let i=0;i<18;i++)this.player.doubleJumpParticles.push({angle:i/18*Math.PI*2,radius:8+Math.random()*16,life:1});
      }
      this.audio.jump();
    }
  }
  interact(){
    if(!this.running||this.paused||this.teleport.active||this.spaceTravel||!document.querySelector('#teleport-map').classList.contains('hidden'))return;
    if(this.isNearDock()){
      if(this.rocketMode==='idle'){
        this.rocketFacing=this.player.facing<0?-1:1;
        this.setRocketMode('emerging');
        this.rocketProgress=0;
        this.keys.left=false;this.keys.right=false;this.player.vx=0;
        this.audio.interact();
      }else if(this.rocketMode==='ready'||this.rocketMode==='docked'){
        this.setRocketMode('boarding');
        this.rocketProgress=0;
        this.boardingStartX=this.player.x;
        this.player.boardingProgress=0;
        this.player.interactTimer=.7;
        this.audio.interact();
      }else if(this.rocketMode==='boarded'){
        this.setRocketMode('docked');
        this.player.inShip=false;
        this.player.boardingProgress=0;this.player.interactTimer=0;
        this.player.x=getRocketWindowCenterX(this.getDockX(),this.rocketFacing)-this.player.w/2;
        this.player.y=760-this.player.h;
        this.player.vx=0;this.player.vy=0;this.player.grounded=true;
        this.player.respawnX=this.player.x;
      }
      return;
    }
    const checkpoint=nearestCheckpoint(this.player,this.currentPlanet,110);
    if(checkpoint)this.openCheckpoint(checkpoint);
  }
  openCheckpoint(checkpoint){
    this.audio.interact();
    this.player.interactTimer=.45;
    this.markDiscovered(checkpoint);
    if(checkpoint.id==='github'){
      const githubUrl='';
      if(githubUrl)window.open(githubUrl,'_blank','noopener');
    }
    this.paused=true;
    this.player.vx=0;
    this.ui.openPanel(checkpoint.panel);
  }
  closeCheckpoint(){
    this.paused=false;
    this.ui.closePanel();
  }
  markDiscovered(checkpoint){
    if(!this.discovered.includes(checkpoint.id)){
      this.discovered.push(checkpoint.id);
      localStorage.setItem('ali-portfolio-discovered',JSON.stringify(this.discovered));
      this.ui.discover(`DISCOVERED — ${checkpoint.name}`);
    }
  }
  remoteTeleport(location){
    if(this.paused||this.teleport.active||this.rocketMode!=='boarded'||this.spaceTravel)return;
    const checkpoint=checkpoints.find(c=>c.id===location);
    if(!checkpoint)return;
    this.keys.left=false;this.keys.right=false;this.keys.run=false;
    this.player.vx=0;this.player.vy=0;this.player.inShip=true;
    this.spaceTravel={destination:location,elapsed:0,duration:4.7,arrived:false};
    this.setRocketMode('launching');
    this.audio.teleport();
  }
  togglePause(){
    if(!this.running)return;
    this.paused=!this.paused;
    if(this.paused)this.ui.openPause();else this.ui.closePause();
  }
  resume(){this.paused=false;this.ui.closePause()}
  toggleTeleportMap(){
    if(!this.running||this.paused||this.teleport.active)return;
    const map=document.querySelector('#teleport-map');
    if(map.classList.contains('hidden'))this.openTeleportMap();else this.closeTeleportMap();
  }
  openTeleportMap(){
    if(!this.running||this.paused||this.teleport.active)return;
    if(this.rocketMode!=='boarded')return;
    this.keys.left=false;this.keys.right=false;
    this.player.vx=0;
    document.querySelector('#teleport-map').classList.remove('hidden');
  }
  closeTeleportMap(){
    document.querySelector('#teleport-map').classList.add('hidden');
  }
  restart(){
    this.player.x=300;this.player.y=692;this.player.vx=0;this.player.vy=0;this.player.grounded=true;this.player.jumpCount=0;this.player.running=false;
    this.player.astronaut=true;this.player.inShip=false;this.player.boardingProgress=0;
    this.camera.x=0;this.currentLocation='HOME TERRITORY';this.ui.setLocation(this.currentLocation);
    this.currentPlanet='home';this.setRocketMode('idle');this.rocketProgress=0;this.spaceTravel=null;
    this.closeTeleportMap();
    this.resume();
  }
  mainMenu(){
    this.running=false;
    this.paused=false;
    this.ui.closePause();
    this.keys.left=false;this.keys.right=false;this.keys.run=false;
    this.player.x=300;this.player.y=692;this.player.vx=0;this.player.vy=0;this.player.grounded=true;
    this.player.astronaut=true;this.player.inShip=false;this.player.boardingProgress=0;
    this.camera.x=0;this.currentPlanet='home';this.currentLocation='HOME TERRITORY';
    this.setRocketMode('idle');this.rocketProgress=0;this.spaceTravel=null;
    this.ui.setLocation(this.currentLocation);this.closeTeleportMap();
    const intro=document.querySelector('#intro');
    intro.classList.remove('hidden');
    intro.classList.add('returning');
    document.querySelector('#hud').classList.add('hidden');
    setTimeout(()=>intro.classList.remove('returning'),700);
  }
  update(dt){
    if(!this.running||this.paused||this.teleport.active)return;
    if(this.spaceTravel||this.player.inShip||this.rocketMode==='emerging'||this.rocketMode==='boarding'){
      this.player.vx=0;
      this.updateCamera(dt);
      this.updateHint();
      return;
    }
    const direction=(this.keys.right?1:0)-(this.keys.left?1:0);
    const sprint=this.keys.run&&(direction!==0);
    const target=direction*(sprint?430:280);
    if(sprint)this.player.running=true;else this.player.running=false;
    this.player.vx += (target-this.player.vx)*Math.min(1,dt*12);
    if(direction!==0)this.player.facing=direction;
    this.player.vy+=(this.planetGravity[this.currentPlanet]||this.planetGravity.home)*dt;
    const planetCenter=this.getPlanetCenterX();
    const worldBounds=this.currentPlanet==='home'?null:getPlanetBounds(this.currentPlanet,planetCenter);
    moveAndCollide(this.player,dt,getPlatforms(this.currentPlanet,planetCenter),worldBounds);
    if(this.player.landTimer>0) this.player.landTimer-=dt;
    this.updateCamera(dt);
    this.updateHint();
  }
  updateCamera(dt){
    const bounds=getPlanetBounds(this.currentPlanet,this.getPlanetCenterX());
    const cameraWorldWidth=this.currentPlanet==='home'?WORLD_WIDTH:Math.max(WORLD_WIDTH,bounds.maxX+30);
    this.camera.follow(this.player,this.canvas,cameraWorldWidth,WORLD_HEIGHT,dt);
    if(this.currentPlanet!=='home'){
      const dpr=Math.min(window.devicePixelRatio||1,2);
      const viewWidth=this.canvas.width/dpr;
      const minCameraX=bounds.minX-30;
      const maxCameraX=Math.max(minCameraX,bounds.maxX+30-viewWidth);
      this.camera.x=Math.max(minCameraX,Math.min(maxCameraX,this.camera.x));
    }
  }
  updateHint(){
    const mobile=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0;
    const prefix=mobile?'TAP — INTERACT —':'E — INTERACT —';
    if(this.isNearDock()){
      const hint=this.rocketMode==='boarded'
        ?`${mobile?'TAP':'E'} — EXIT SHIP`
        :this.rocketMode==='emerging'||this.rocketMode==='boarding'||this.rocketMode==='launching'
          ?`${mobile?'TAP':'E'} — LAUNCH SEQUENCE`
          :`${prefix} ROCKET STATION`;
      this.ui.showHint(hint);
    }else{
      const nearby=nearestCheckpoint(this.player,this.currentPlanet,110);
      this.ui.showHint(nearby?`${prefix} ${nearby.name}`:'');
    }
  }
  getDockX(){
    if(this.currentPlanet==='home')return 950;
    const checkpoint=checkpoints.find(c=>c.id===this.currentPlanet);
    return Math.min(WORLD_WIDTH-150,(checkpoint?.planetCenterX||390)+190);
  }
  getPlanetCenterX(){
    const checkpoint=checkpoints.find(c=>c.id===this.currentPlanet);
    return checkpoint?.planetCenterX??checkpoint?.interactionPosition.x??300;
  }
  isNearDock(){
    if(this.rocketMode==='boarded')return true;
    const dx=this.player.x+this.player.w/2-this.getDockX();
    const dy=this.player.y+this.player.h-760;
    return Math.hypot(dx,dy)<118;
  }
  updateRocket(dt){
    if(this.paused)return;
    if(this.rocketMode==='emerging'){
      this.rocketProgress=Math.min(1,this.rocketProgress+dt/1.65);
      if(this.rocketProgress>=1)this.setRocketMode('ready');
    }else if(this.rocketMode==='boarding'){
      this.rocketProgress=Math.min(1,this.rocketProgress+dt/.8);
      this.player.boardingProgress=this.rocketProgress;
      this.player.x=this.boardingStartX+(this.getDockX()-18-this.boardingStartX)*this.rocketProgress;
      if(this.rocketProgress>=1){
        this.setRocketMode('boarded');
        this.player.inShip=true;
        this.player.astronaut=true;
        this.player.boardingProgress=0;
        this.openTeleportMap();
      }
    }
    if(!this.spaceTravel)return;
    const trip=this.spaceTravel;
    trip.elapsed+=dt;
    if(!trip.arrived&&trip.elapsed>=2.65){
      const destination=checkpoints.find(c=>c.id===trip.destination);
      if(destination){
        this.currentPlanet=destination.id;
        this.currentLocation=destination.location;
        this.ui.setLocation(destination.location);
        const spawnCenterX=destination.id==='home'
          ?destination.interactionPosition.x
          :Math.min(WORLD_WIDTH-150,(destination.planetCenterX||390)+190)+150;
        const spawnBounds=getPlanetBounds(destination.id,destination.planetCenterX);
        const safeX=Math.max(spawnBounds.minX,Math.min(spawnBounds.maxX-this.player.w,spawnCenterX-this.player.w/2));
        this.player.x=safeX;
        this.player.y=destination.interactionPosition.y-this.player.h;
        this.player.respawnX=safeX;
        this.player.grounded=true;
        this.player.jumpCount=0;
        this.markDiscovered(destination);
        trip.arrived=true;
      }
    }
    if(trip.elapsed>=trip.duration){
      this.spaceTravel=null;
      this.setRocketMode('docked');
      this.player.inShip=false;
      this.player.astronaut=true;
      this.player.grounded=true;
      this.player.vx=0;this.player.vy=0;
      this.rocketProgress=0;
    }
  }
  loop(time){
    if(!this.last)this.last=time;
    const dt=Math.min((time-this.last)/1000,.034);
    this.last=time;
    if(this.player.interactTimer>0)this.player.interactTimer-=dt;
    this.update(dt);
    this.updateRocket(dt);
    this.teleport.update(dt);
    if(this.enterTransition>0){
      this.enterTransition=Math.max(0,this.enterTransition-dt*.75);
      if(this.enterTransition===0)this.welcomeVisible=true;
    }
    if(this.teleport.active){
      this.updateCamera(dt);
    }
    this.draw(time);
    if(this.running)requestAnimationFrame(t=>this.loop(t));
  }
  draw(time){
    const ctx=this.ctx;
    const planetCenter=this.getPlanetCenterX();
    drawWorld(ctx,this.camera,time,this.currentPlanet,planetCenter);
    const dockX=this.getDockX();
    drawRocketSite(ctx,this.camera,time,dockX,760,this.rocketMode,this.rocketProgress,this.player.inShip,this.currentPlanet==='home'?'#9b75c9':'#7adbf3',this.rocketFacing);
    ctx.save();
    ctx.setTransform(this.pixelRatio,0,0,this.pixelRatio,0,0);
    const nearby=nearestCheckpoint(this.player,this.currentPlanet,110);
    drawCheckpoints(ctx,this.camera,time,this.discovered,nearby?.id||null,this.currentPlanet);
    ctx.restore();

    if(!this.spaceTravel&&!this.player.inShip){
      ctx.save();
      ctx.setTransform(this.pixelRatio,0,0,this.pixelRatio,0,0);
      ctx.translate(-this.camera.x,-this.camera.y);
      const shadowWidth=this.player.grounded?30:22;
      ctx.globalAlpha=this.player.grounded?.28:.12;
      ctx.fillStyle='#15172a';
      ctx.beginPath();
      ctx.ellipse(this.player.x+this.player.w/2,this.player.y+this.player.h+2,shadowWidth,5,0,0,Math.PI*2);
      ctx.fill();
      ctx.globalAlpha=1;
      if(this.player.landTimer>0){
        ctx.fillStyle='rgba(202,224,171,.85)';
        const pulse=this.player.landTimer/.18;
        for(let i=-3;i<=3;i++) ctx.fillRect(this.player.x+24+i*9,756-pulse*5*(Math.abs(i)+1),3,3);
      }
      if(this.player.doubleJumpParticles){
        ctx.globalCompositeOperation='lighter';
        this.player.doubleJumpParticles.forEach(p=>{
          p.radius+=1.8; p.life-=.025;
          ctx.fillStyle=`rgba(210,170,255,${Math.max(0,p.life)})`;
          ctx.fillRect(this.player.x+24+Math.cos(p.angle)*p.radius,this.player.y+50+Math.sin(p.angle)*p.radius*.45,4,4);
        });
        this.player.doubleJumpParticles=this.player.doubleJumpParticles.filter(p=>p.life>0);
      }
      ctx.restore();
    }
    if(!this.spaceTravel&&!this.player.inShip)this.player.draw(ctx,this.camera,time,this.teleport.active?this.teleport:null);
    this.teleport.draw(ctx,this.player,this.camera);
    if(this.spaceTravel)this.drawSpaceTravel(time);
    this.drawRocketDirection(ctx,time);
  }
  drawRocketDirection(ctx,time){
    if(this.rocketMode==='boarded'||this.spaceTravel)return;
    const dpr=this.pixelRatio;
    const width=this.viewWidth,height=this.viewHeight;
    const screenX=this.getDockX()-this.camera.x;
    if(screenX>=100&&screenX<=width-100)return;
    const compact=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0;
    const pointsRight=screenX>width/2;
    const boxWidth=Math.min(compact?158:190,width-(compact?20:24));
    const boxX=pointsRight?width-boxWidth-(compact?10:12):(compact?10:12);
    const edgeX=pointsRight?boxX+boxWidth-(compact?18:22):boxX+(compact?18:22);
    const centerY=Math.max(150,Math.min(height-145,height*.54));
    const boxHeight=compact?30:40;
    const boxTop=compact?15:22;
    const arrowTip=compact?5:7;
    const arrowBase=5;
    const arrowHeight=compact?7:10;
    ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.globalAlpha=.78+.2*Math.sin(time*.006);
    ctx.fillStyle='rgba(16,14,34,.86)';ctx.fillRect(boxX,centerY-boxTop,boxWidth,boxHeight);
    ctx.strokeStyle='#8feaff';
    if(compact)ctx.lineWidth=1;
    ctx.strokeRect(boxX,centerY-boxTop,boxWidth,boxHeight);
    ctx.fillStyle='#8feaff';
    ctx.beginPath();
    if(pointsRight){ctx.moveTo(edgeX+arrowTip,centerY);ctx.lineTo(edgeX-arrowBase,centerY-arrowHeight);ctx.lineTo(edgeX-arrowBase,centerY+arrowHeight)}
    else{ctx.moveTo(edgeX-arrowTip,centerY);ctx.lineTo(edgeX+arrowBase,centerY-arrowHeight);ctx.lineTo(edgeX+arrowBase,centerY+arrowHeight)}
    ctx.closePath();ctx.fill();
    ctx.fillStyle='#f0e9ff';ctx.font=compact?'900 9px monospace':'900 11px monospace';
    ctx.textAlign=pointsRight?'left':'right';ctx.textBaseline='middle';
    ctx.fillText('ROCKET STATION',pointsRight?boxX+(compact?10:12):boxX+boxWidth-(compact?10:12),centerY);
    ctx.restore();
  }
  drawSpaceTravel(time){
    const ctx=this.ctx,dpr=this.pixelRatio;
    const width=this.viewWidth,height=this.viewHeight;
    const elapsed=this.spaceTravel.elapsed;
    const fade=Math.min(1,elapsed/.7,(this.spaceTravel.duration-elapsed)/.9);
    ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.globalAlpha=Math.max(0,fade);
    const gradient=ctx.createLinearGradient(0,0,0,height);
    gradient.addColorStop(0,'#080b22');gradient.addColorStop(.58,'#29214c');gradient.addColorStop(1,'#75547e');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);
    ctx.fillStyle='rgba(245,233,255,.9)';
    for(let i=0;i<48;i++){
      const x=(i*163+time*(.05+(i%4)*.03))%width;
      const y=(i*89)%height;
      ctx.fillRect(x,y,i%6===0?3:2,i%6===0?3:2);
    }
    const progress=Math.min(1,elapsed/this.spaceTravel.duration);
    if(elapsed>1.8){
      const palette={about:['#75c6ad','#b4ed9b'],projects:['#777fd2','#b8d7ff'],skills:['#81b879','#dbf0a2'],contact:['#c06c82','#ffd49c'],home:['#78956b','#f4bd86']}[this.spaceTravel.destination]||['#75c6ad','#b4ed9b'];
      const radius=18+Math.min(1,(elapsed-1.8)/2.3)*72;
      const planetX=width*.82,planetY=height*.63;
      ctx.fillStyle=palette[0];ctx.beginPath();ctx.arc(planetX,planetY,radius,0,Math.PI*2);ctx.fill();
      if(this.spaceTravel.destination!=='home')drawPlanetSurface(ctx,this.spaceTravel.destination,planetX,planetY,radius/62);
      ctx.fillStyle=palette[1];ctx.fillRect(planetX-radius*.55,planetY-radius*.2,radius*.7,Math.max(4,radius*.16));
      ctx.fillRect(planetX+radius*.12,planetY+radius*.37,radius*.42,Math.max(4,radius*.13));
      ctx.strokeStyle=`${palette[1]}99`;ctx.lineWidth=2;
      ctx.beginPath();ctx.ellipse(planetX,planetY,radius*1.48,radius*.36,-.16,0,Math.PI*2);ctx.stroke();
    }
    const shipX=width*.5+(progress-.5)*width*.42;
    const shipY=height*.54;
    ctx.save();ctx.translate(shipX,shipY);ctx.rotate(-.08);drawSpacecraft(ctx,time,true,1.35);ctx.restore();
    ctx.fillStyle='#24203a';ctx.fillRect(shipX+15,shipY-48,31,16);
    ctx.fillStyle='#eef1f6';ctx.fillRect(shipX+24,shipY-45,10,14);
    ctx.fillStyle='#25213d';ctx.fillRect(shipX+25,shipY-44,9,7);
    ctx.fillStyle='#8feaff';ctx.fillRect(shipX+27,shipY-42,4,2);
    const destination=checkpoints.find(c=>c.id===this.spaceTravel.destination);
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='#efe5ff';ctx.font='700 18px monospace';
    ctx.fillText(elapsed<1.1?'ENGINES IGNITING':elapsed<2.8?'IN TRANSIT':`APPROACHING ${destination?.name||'DESTINATION'}`,width/2,height*.18);
    ctx.restore();
  }
}