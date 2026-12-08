export class Player {
  constructor(x,y) {
    this.x=x; this.y=y; this.w=48; this.h=68;
    this.vx=0; this.vy=0; this.grounded=true; this.worldWidth=5400;
    this.facing=1; this.animationTime=0; this.remote=false;
    this.teleportAnimation=null;
    this.respawnX=x;
    this.landTimer=0;
    this.jumpCount=0;
    this.doubleJumpParticles=[];
    this.interactTimer=0;
    this.astronaut=false;
    this.inShip=false;
    this.boardingProgress=0;
  }
  draw(ctx,camera,time,teleportState=null) {
    if(this.inShip)return;
    this.animationTime=time;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.save();
    ctx.translate(this.x-camera.x,this.y-camera.y);
    if(teleportState?.state==='disappearing') ctx.globalAlpha=teleportState.opacity;
    if(teleportState?.state==='reappearing') ctx.globalAlpha=teleportState.opacity;
    const remote=teleportState ? teleportState.remoteVisible : this.remote;
    let pose=teleportState?.state||'idle';
    if(!teleportState){
      if(this.boardingProgress>0) pose='boarding';
      else if(this.interactTimer>0) pose='interact';
      else if(!this.grounded&&this.vy<-80) pose=this.jumpCount>1?'double_jump':'jump';
      else if(!this.grounded&&this.vy>120) pose='fall';
      else if(this.landTimer>0) pose='landing';
      else if(Math.abs(this.vx)>20&&this.running) pose='run';
      else if(Math.abs(this.vx)>20) pose='walk';
    }
    if(pose==='idle'&&this.landTimer>0) pose='landing';
    drawAdventurer(ctx,this,time,remote,pose);
    ctx.restore();
  }
}
export function drawAdventurer(ctx,p,time,remote=false,pose='idle') {
  if(p.astronaut){
    drawAstronaut(ctx,p,time,pose);
    return;
  }
  const walking=Math.abs(p.vx)>20&&p.grounded&&!p.running;
  const running=Math.abs(p.vx)>20&&p.grounded&&p.running;
  const jumping=p.vy< -80&&!p.grounded;
  const falling=p.vy>120&&!p.grounded;
  const frame=Math.floor(time/(running?75:110));
  const phase=frame%4;
  const idle=pose==='idle'||(!walking&&!running&&!jumping&&!falling);
  ctx.imageSmoothingEnabled=false;
  ctx.save();
  ctx.scale(p.facing,1); if(p.facing<0) ctx.translate(-p.w,0);
  if(running) ctx.rotate(.055);

  const breath=Math.sin(time/520);
  let bob=0;
  if(walking) bob=(phase===1||phase===3)?1:-1;
  if(running) bob=(phase===1||phase===3)?2:-1;
  if(idle) bob=breath*.7;
  ctx.translate(0,bob);

  // Flowing cape/scarf and long hood silhouette
  ctx.fillStyle='#24104a';
  const capePhase=Math.sin(time/170);
  ctx.fillRect(8,39,10,19);
  ctx.fillRect(4,47,9,15+(capePhase>0?3:0));
  ctx.fillStyle='#56308a';
  ctx.fillRect(11,40,13,20);
  ctx.fillRect(7,48,10,12);
  ctx.fillStyle='#7650ae';
  ctx.fillRect(12,42,7,17);

  // Purple hood outline
  ctx.fillStyle='#171126';
  ctx.fillRect(12,5,25,7); ctx.fillRect(8,12,33,25); ctx.fillRect(10,35,29,8);
  ctx.fillRect(5,17,8,18); ctx.fillRect(35,17,8,18);
  ctx.fillStyle='#3c1f66';
  ctx.fillRect(13,7,24,7); ctx.fillRect(9,14,31,23); ctx.fillRect(12,34,27,7);
  ctx.fillStyle='#6a3ca1';
  ctx.fillRect(15,9,20,6); ctx.fillRect(12,15,25,20); ctx.fillRect(10,20,7,15);
  ctx.fillStyle='#9b67c7';
  ctx.fillRect(16,10,17,4); ctx.fillRect(13,16,7,9); ctx.fillRect(32,18,6,12);
  ctx.fillStyle='#b58bd4';
  ctx.fillRect(17,12,10,3);

  // Cute face and violet eye
  ctx.fillStyle='#d9a88f';
  ctx.fillRect(20,23,15,15); ctx.fillRect(17,26,21,9);
  ctx.fillStyle='#30253a';
  ctx.fillRect(18,21,16,5); ctx.fillRect(17,25,5,10);
  ctx.fillStyle='#f4c36f';
  ctx.fillRect(31,27,5,7);
  ctx.fillStyle='#2b1838';
  ctx.fillRect(33,28,3,5);
  ctx.fillStyle='#aa7b78';
  ctx.fillRect(23,36,8,3);

  // Dark tunic, belt and boots
  ctx.fillStyle='#20172e';
  ctx.fillRect(14,40,24,17); ctx.fillRect(11,43,7,14); ctx.fillRect(34,43,7,14);
  ctx.fillStyle='#4f2d79';
  ctx.fillRect(17,41,17,15); ctx.fillRect(15,46,21,7);
  ctx.fillStyle='#7a4aaa';
  ctx.fillRect(18,42,15,5);
  ctx.fillStyle='#171322';
  ctx.fillRect(11,51,27,7); ctx.fillStyle='#c39b55';
  ctx.fillRect(23,52,6,4);

  // Empty hands and natural poses
  const interaction=pose==='taking_remote'||pose==='pressing_remote'||pose==='putting_remote_away'||pose==='interact';
  ctx.fillStyle='#c99b84';
  ctx.fillRect(8,54,7,7); ctx.fillRect(35,54,7,7);
  ctx.fillStyle='#2a2038';
  ctx.fillRect(7,50,7,12); ctx.fillRect(36,50,7,12);
  ctx.fillStyle='#c99b84';
  ctx.fillRect(8,57,7,5); ctx.fillRect(36,57,7,5);
  if(interaction){
    ctx.fillStyle='#5a3480'; ctx.fillRect(35,43,7,14);
    ctx.fillStyle='#c99b84'; ctx.fillRect(38,39,7,7);
  }

  // Alternating walk/run legs
  ctx.fillStyle='#3a1d65';
  if(walking||running){
    const a=walking?phase:frame%4;
    ctx.fillRect(a===0||a===3?10:15,57,10,8);
    ctx.fillRect(a===1||a===2?27:22,57,10,8);
  }else if(jumping){
    ctx.fillRect(10,58,9,6); ctx.fillRect(29,53,10,7);
  }else if(falling){
    ctx.fillRect(8,57,11,6); ctx.fillRect(31,57,11,6);
  }else{
    ctx.fillRect(13,57,10,8); ctx.fillRect(27,57,10,8);
  }
  ctx.fillStyle='#17121f';
  ctx.fillRect(9,64,14,4); ctx.fillRect(28,64,14,4);
  if(running){
    ctx.fillStyle='rgba(184,137,210,.65)';
    ctx.fillRect(1,66,8,3); ctx.fillRect(5,62,5,3);
  }
  if(pose==='landing'){
    ctx.fillStyle='rgba(216,197,239,.75)';
    ctx.fillRect(3,67,12,3); ctx.fillRect(36,67,12,3);
  }

  if(remote){
    ctx.fillStyle='#151527'; ctx.fillRect(39,28,11,17);
    ctx.fillStyle='#9f73c5'; ctx.fillRect(40,30,9,12);
    ctx.fillStyle='#dfceff'; ctx.fillRect(43,32,3,3);
    if(pose==='pressing_remote'){
      ctx.fillStyle='#ffd45c'; ctx.fillRect(43,35,3,3);
      ctx.fillStyle='rgba(216,177,255,.8)';
      ctx.fillRect(41,24,7,3); ctx.fillRect(38,27,13,2);
    }
  }
  ctx.restore();
}

function drawAstronaut(ctx,p,time,pose){
  const walking=pose==='walk'||pose==='run';
  const running=pose==='run';
  const phase=Math.floor(time/(running?80:125))%4;
  const airborne=pose==='jump'||pose==='double_jump'||pose==='fall';
  const bob=walking?((phase===1||phase===3)?1:-1):Math.sin(time/460)*.55;
  ctx.save();
  ctx.scale(p.facing,1);if(p.facing<0)ctx.translate(-p.w,0);
  ctx.translate(0,bob);

  ctx.fillStyle='#625d79';ctx.fillRect(6,37,8,21);
  ctx.fillStyle='#a1a5b8';ctx.fillRect(5,40,5,14);
  ctx.fillStyle='#5e4d8c';ctx.fillRect(9,43,5,8);
  ctx.fillStyle='#d5d9e7';ctx.fillRect(13,36,24,23);
  ctx.fillStyle='#f6f5f2';ctx.fillRect(16,39,18,16);
  ctx.fillStyle='#c9cee0';ctx.fillRect(14,48,22,4);
  ctx.fillStyle='#8c68c6';ctx.fillRect(18,42,4,3);ctx.fillRect(30,48,5,3);
  ctx.fillStyle='#8feaff';ctx.fillRect(22,45,5,2);
  ctx.fillStyle='#3a3150';ctx.fillRect(17,54,17,5);

  ctx.fillStyle='#d5d9e7';
  ctx.fillRect(8,40,8,13);ctx.fillRect(34,40,8,13);
  ctx.fillStyle='#f8f6f2';
  ctx.fillRect(8,44,7,8);ctx.fillRect(35,44,7,8);
  ctx.fillStyle='#8c68c6';
  ctx.fillRect(8,50,7,3);ctx.fillRect(35,50,7,3);
  if(airborne){
    ctx.fillRect(5,37,4,5);ctx.fillRect(40,37,4,5);
  }else if(pose==='interact'||pose==='boarding'){
    ctx.fillStyle='#f8f6f2';ctx.fillRect(38,35,7,5);
    ctx.fillStyle='#8feaff';ctx.fillRect(43,34,4,3);
  }else if(walking){
    ctx.fillStyle='#c4cada';
    const first=phase===0||phase===3;
    ctx.fillRect(first?7:13,47,5,7);ctx.fillRect(first?34:28,47,5,7);
  }

  ctx.fillStyle='#dce0ec';
  ctx.fillRect(15,9,24,24);ctx.fillRect(12,14,30,15);
  ctx.fillStyle='#9ca5ba';ctx.fillRect(17,8,20,3);ctx.fillRect(14,11,4,6);
  ctx.fillStyle='#241f39';ctx.fillRect(16,15,27,13);
  ctx.fillStyle='#352e52';ctx.fillRect(18,16,22,10);
  ctx.fillStyle='#7edff5';ctx.fillRect(20,17,3,2);ctx.fillRect(23,18,2,2);
  ctx.fillStyle='rgba(204,247,255,.8)';ctx.fillRect(35,17,4,2);
  ctx.fillStyle='#f8f6f2';ctx.fillRect(17,30,22,5);
  ctx.fillStyle='#8c68c6';ctx.fillRect(14,33,28,3);ctx.fillRect(11,19,4,8);ctx.fillRect(40,19,4,8);

  if(walking){
    ctx.fillStyle='#b8bfd1';
    const first=phase===0||phase===3;
    ctx.fillRect(first?15:20,57,9,7);ctx.fillRect(first?27:22,57,9,7);
  }else if(pose==='jump'||pose==='double_jump'){
    ctx.fillRect(15,58,9,6);ctx.fillRect(28,54,9,6);
  }else if(pose==='fall'){
    ctx.fillRect(14,58,10,5);ctx.fillRect(29,58,10,5);
  }else{
    ctx.fillRect(15,57,10,7);ctx.fillRect(27,57,10,7);
  }
  ctx.fillStyle='#39314c';
  ctx.fillRect(12,63,14,5);ctx.fillRect(26,63,14,5);
  ctx.fillStyle='#8feaff';ctx.fillRect(17,64,5,2);ctx.fillRect(30,64,5,2);
  ctx.restore();
}