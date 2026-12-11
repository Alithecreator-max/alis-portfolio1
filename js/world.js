export const WORLD_WIDTH = 5400;
export const WORLD_HEIGHT = 900;
export const ROCKET_WINDOW_CENTER_OFFSET = 21;
export function getRocketWindowCenterX(worldX,facing=1) {
  return worldX+ROCKET_WINDOW_CENTER_OFFSET*(facing<0?-1:1);
}
const PLANET_HALF_WIDTH = 800;
const homeMountainLayers = [
  {color:'#5a4777',spacing:760,parallax:.08,peaks:[[210,505],[390,350],[650,760]]},
  {color:'#714e7a',spacing:630,parallax:.16,peaks:[[180,520],[330,410],[520,760]]},
  {color:'#49345f',spacing:510,parallax:.28,peaks:[[170,550],[300,470],[480,760]]}
];
const planetPlatformLayouts = {
  about:[[-365,570,180],[-155,475,165],[65,560,175],[285,470,175]],
  projects:[[-365,555,190],[-135,450,170],[90,550,180],[315,440,165]],
  skills:[[-350,565,180],[-130,485,170],[95,560,180],[315,475,170]],
  contact:[[-360,560,180],[-140,455,175],[90,550,180],[320,465,170]]
};
const planetPlatformCache=new Map();

export const platforms = [
  {x:-200,y:760,w:5800,h:180,type:'ground'},
  {x:520,y:620,w:220,h:30,type:'wood'},
  {x:820,y:520,w:180,h:30,type:'wood'},
  {x:1120,y:610,w:240,h:30,type:'wood'},
  {x:1480,y:520,w:220,h:30,type:'wood'},
  {x:1880,y:620,w:260,h:30,type:'wood'},
  {x:2260,y:560,w:230,h:30,type:'wood'},
  {x:2700,y:620,w:220,h:30,type:'wood'},
  {x:3060,y:520,w:220,h:30,type:'wood'},
  {x:3480,y:620,w:230,h:30,type:'wood'},
  {x:3860,y:520,w:220,h:30,type:'wood'},
  {x:4240,y:610,w:230,h:30,type:'wood'},
  {x:4640,y:520,w:220,h:30,type:'wood'},
  {x:5000,y:620,w:220,h:30,type:'wood'}
];

export function getPlatforms(planet='home',centerX=300) {
  if(planet==='home')return platforms;
  const key=`${planet}:${centerX}`;
  if(planetPlatformCache.has(key))return planetPlatformCache.get(key);
  const layout=planetPlatformLayouts[planet]||planetPlatformLayouts.about;
  const compact=[
    {x:centerX-PLANET_HALF_WIDTH,y:760,w:PLANET_HALF_WIDTH*2,h:180,type:'ground'},
    ...layout.map(([offset,y,w])=>({x:centerX+offset,y,w,h:30,type:'wood'}))
  ];
  planetPlatformCache.set(key,compact);
  return compact;
}

export function getPlanetBounds(planet,centerX=300) {
  if(planet==='home')return {minX:30,maxX:WORLD_WIDTH-30};
  return {minX:centerX-PLANET_HALF_WIDTH+30,maxX:centerX+PLANET_HALF_WIDTH-30};
}

export function drawWorld(ctx, camera, time, planet='home',centerX=300) {
  if(planet!=='home'){
    drawPlanetWorld(ctx,camera,time,planet,centerX);
    return;
  }
  const dpr=Math.min(window.devicePixelRatio||1,2);
  const w=ctx.canvas.width/dpr;
  const h=ctx.canvas.height/dpr;
  ctx.save();
  ctx.setTransform(dpr,0,0,dpr,0,0);
  drawSky(ctx, w, h, camera.x, time);
  ctx.translate(-camera.x, -camera.y);
  drawMountains(ctx,camera.x,camera.y,w,h);
  drawTrees(ctx);
  drawPlatforms(ctx);
  drawDetails(ctx, time);
  ctx.restore();
}

const planetPalettes={
  about:{sky:['#101f38','#32617a','#ad8db0'],ground:'#244e52',top:'#5aa28a',accent:'#c0efaa',soil:'#423d57',orbit:'#77d5cc',orb:'#74b6bf'},
  projects:{sky:['#10162f','#343f79','#9d8bc8'],ground:'#343b62',top:'#6c79bd',accent:'#b5d8ff',soil:'#252844',orbit:'#93aaff',orb:'#858be4'},
  skills:{sky:['#112239','#255b65','#99b7a0'],ground:'#294d50',top:'#6ca979',accent:'#d7f0a2',soil:'#383c4e',orbit:'#a6e0ba',orb:'#91bd82'},
  contact:{sky:['#291735','#773d6b','#df927c'],ground:'#51334c',top:'#c16d75',accent:'#ffd39a',soil:'#393046',orbit:'#f0a4b3',orb:'#dc8c97'}
};

function drawPlanetWorld(ctx,camera,time,planet,centerX){
  const dpr=Math.min(window.devicePixelRatio||1,2);
  const w=ctx.canvas.width/dpr,h=ctx.canvas.height/dpr;
  const palette=planetPalettes[planet]||planetPalettes.about;
  ctx.save();
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const sky=ctx.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,palette.sky[0]);sky.addColorStop(.52,palette.sky[1]);sky.addColorStop(1,palette.sky[2]);
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  ctx.fillStyle='rgba(237,222,255,.62)';
  for(let i=0;i<64;i++){
    const sx=positiveModulo(i*173-camera.x*(.04+(i%5)*.012),w);
    const sy=(i*97)%Math.max(1,h*.68);
    ctx.globalAlpha=.35+.55*Math.abs(Math.sin(time*.001+i));
    ctx.fillRect(sx,sy,i%7===0?2:1,i%7===0?2:1);
  }
  ctx.globalAlpha=1;
  if(planet==='about'||planet==='projects'||planet==='skills'||planet==='contact')drawDistantUfos(ctx,time,w,h,planet);
  ctx.translate(-camera.x*.12,0);
  const orbX=w*.72+Math.sin(time*.0003)*22;
  ctx.strokeStyle=`${palette.orbit}55`;ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(orbX,190,135,36,-.16,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle=palette.orb;
  ctx.beginPath();ctx.arc(orbX,190,62,0,Math.PI*2);ctx.fill();
  drawPlanetSurface(ctx,planet,orbX,190);
  ctx.fillStyle='rgba(255,255,255,.17)';
  ctx.fillRect(orbX-28,156,34,8);ctx.fillRect(orbX+18,208,20,7);
  ctx.fillStyle=palette.orbit;
  for(let i=0;i<5;i++){
    const px=orbX-105+i*47;
    ctx.fillRect(px,260+i%2*34,24,3);
    ctx.fillRect(px+8,253+i%2*34,12,4);
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.translate(-camera.x,-camera.y);

  drawAlienRidges(ctx,camera.x,w,palette);
  const planetPlatforms=getPlatforms(planet,centerX);
  for(let i=0;i<planetPlatforms.length;i++){
    const p=planetPlatforms[i];
    if(p.type==='ground'){
      drawPlanetGround(ctx,p,planet,palette,camera.x-2,camera.x+w+2);
    }else{
      ctx.fillStyle='#35324f';ctx.fillRect(p.x,p.y,p.w,p.h);
      ctx.fillStyle=palette.orbit;ctx.fillRect(p.x,p.y,p.w,4);
      ctx.fillStyle=palette.ground;
      for(let x=p.x;x<p.x+p.w;x+=38)ctx.fillRect(x,p.y+8,26,17);
      ctx.fillStyle=palette.accent;ctx.fillRect(p.x+8,p.y-4,p.w-16,3);
    }
  }
  drawAlienFlora(ctx,time,palette,centerX,planet);
  ctx.restore();
}

function drawDistantUfos(ctx,time,width,height,planet){
  const planetPhase={about:0,projects:.19,skills:.38,contact:.57}[planet]||0;
  const scale=Math.max(.65,Math.min(1.1,width/1100,height/750));
  const ufos=[
    {period:126000,phase:planetPhase*Math.PI*2,reverse:false,baseY:.2,amplitude:.045,frequency:.00016},
    {period:168000,phase:(planetPhase+.43)*Math.PI*2,reverse:true,baseY:.36,amplitude:.035,frequency:.00012}
  ];
  ctx.save();
  ctx.fillStyle='#07070c';
  for(const ufo of ufos){
    const flightAngle=time*Math.PI*2/ufo.period+ufo.phase;
    const x=width*(.5+(ufo.reverse?-.39:.39)*Math.sin(flightAngle));
    const y=height*(ufo.baseY+Math.sin(time*ufo.frequency+ufo.phase*8)*ufo.amplitude);
    ctx.save();
    ctx.globalAlpha=.2;
    ctx.translate(x,y);
    ctx.rotate(Math.sin(time*.00018+ufo.phase*6)*.045);
    ctx.scale(scale,scale);
    ctx.beginPath();
    ctx.moveTo(-26,1);ctx.lineTo(-19,-4);ctx.lineTo(-11,-6);
    ctx.lineTo(-8,-11);ctx.lineTo(-4,-13);ctx.lineTo(4,-13);
    ctx.lineTo(8,-11);ctx.lineTo(11,-6);ctx.lineTo(19,-4);
    ctx.lineTo(26,1);ctx.lineTo(19,5);ctx.lineTo(-19,5);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-10,5,20,2);
    ctx.restore();
  }
  ctx.restore();
}

function drawPlanetGround(ctx,platform,planet,palette,visibleLeft,visibleRight){
  const left=Math.min(platform.x,visibleLeft);
  const right=Math.max(platform.x+platform.w,visibleRight);
  const width=right-left,y=platform.y;
  ctx.fillStyle=palette.soil;ctx.fillRect(left,y,width,platform.h);

  if(planet==='projects'){
    ctx.fillStyle=palette.ground;ctx.fillRect(left,y,width,28);
    ctx.fillStyle=palette.top;ctx.fillRect(left,y,width,7);
    ctx.fillStyle=palette.orbit;ctx.fillRect(left,y+7,width,3);
    const first=Math.floor(left/96)*96;
    for(let x=first;x<right;x+=96){
      ctx.fillStyle=palette.ground;ctx.fillRect(x+8,y+18,76,23);
      ctx.fillStyle=palette.top;ctx.fillRect(x+13,y+23,66,8);
      ctx.fillStyle=palette.accent;ctx.fillRect(x+19,y+26,6,3);ctx.fillRect(x+68,y+26,6,3);
      ctx.fillStyle=palette.orbit;ctx.fillRect(x+3,y+42,2,14);
      ctx.fillRect(x+91,y+42,2,14);
      ctx.fillStyle=palette.soil;ctx.fillRect(x+18,y+58,60,5);
      ctx.fillStyle=palette.accent;ctx.fillRect(x+45,y+47,7,3);
    }
    return;
  }

  if(planet==='skills'){
    ctx.fillStyle=palette.ground;ctx.fillRect(left,y,width,22);
    ctx.fillStyle=palette.top;ctx.fillRect(left,y,width,8);
    ctx.fillStyle=palette.orbit;ctx.fillRect(left,y+8,width,3);
    ctx.fillStyle=palette.ground;ctx.fillRect(left,y+34,width,8);
    ctx.fillStyle=palette.soil;ctx.fillRect(left,y+42,width,5);
    ctx.fillStyle=palette.accent;
    const first=Math.floor(left/144)*144;
    for(let x=first;x<right;x+=144){
      ctx.fillRect(x+32,y+26,42,4);
      fillPixelShape(ctx,[[x+2,y],[x+10,y-8],[x+15,y-28],[x+20,y-8],[x+27,y]],palette.top);
      ctx.fillStyle=palette.accent;ctx.fillRect(x+15,y-19,3,11);
      fillPixelShape(ctx,[[x+86,y+1],[x+94,y-7],[x+100,y-21],[x+105,y-7],[x+113,y+1]],palette.orbit);
      ctx.fillStyle=palette.top;ctx.fillRect(x+98,y-15,3,8);
      ctx.fillStyle=palette.accent;
    }
    return;
  }

  if(planet==='contact'){
    ctx.fillStyle=palette.ground;ctx.fillRect(left,y,width,20);
    ctx.fillStyle=palette.top;ctx.fillRect(left,y,width,7);
    ctx.fillStyle=palette.accent;ctx.fillRect(left,y+7,width,3);
    ctx.fillStyle=palette.soil;ctx.fillRect(left,y+28,width,8);
    const first=Math.floor(left/118)*118;
    for(let x=first;x<right;x+=118){
      ctx.fillStyle=palette.ground;ctx.fillRect(x+9,y+42,88,7);
      ctx.fillStyle=palette.top;
      ctx.fillRect(x+24,y+18,5,21);ctx.fillRect(x+24,y+34,25,5);
      ctx.fillRect(x+45,y+34,5,18);ctx.fillRect(x+45,y+47,23,5);
      ctx.fillStyle=palette.accent;
      ctx.fillRect(x+23,y+18,7,4);ctx.fillRect(x+44,y+47,6,4);
      ctx.fillRect(x+67,y+34,6,4);
      ctx.fillStyle=palette.orbit;ctx.fillRect(x+79,y+12,12,4);
      ctx.fillRect(x+85,y+8,4,12);
      ctx.fillStyle=palette.soil;ctx.fillRect(x+18,y+68,62,6);
    }
    return;
  }

  ctx.fillStyle=palette.ground;ctx.fillRect(left,y,width,21);
  ctx.fillStyle=palette.top;ctx.fillRect(left,y,width,8);
  ctx.fillStyle=palette.accent;
  const first=Math.floor(left/80)*80;
  for(let x=first;x<right;x+=80){
    ctx.fillRect(x+3,y-5,16,5);ctx.fillRect(x+11,y-9,8,4);
    ctx.fillRect(x+37,y-3,13,3);
    ctx.fillStyle=palette.orbit;ctx.fillRect(x+24,y+25,28,4);
    ctx.fillStyle=palette.soil;ctx.fillRect(x+7,y+49,38,5);
    ctx.fillRect(x+56,y+67,17,4);
    ctx.fillStyle=palette.accent;
  }
  ctx.fillStyle=palette.ground;
  for(let x=Math.floor(left/130)*130;x<right;x+=130){
    ctx.fillRect(x+18,y+28,7,20);ctx.fillRect(x+25,y+40,11,5);
    ctx.fillRect(x+94,y+38,6,18);ctx.fillRect(x+87,y+50,8,4);
  }
}

export function drawPlanetSurface(ctx,planet,x,y,scale=1){
  if(planet==='home')return;
  const palette=planetPalettes[planet]||planetPalettes.about;
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(scale,scale);
  ctx.beginPath();ctx.arc(0,0,62,0,Math.PI*2);ctx.clip();
  if(planet==='projects')drawProjectsSurface(ctx,palette);
  else if(planet==='skills')drawSkillsSurface(ctx,palette);
  else if(planet==='contact')drawContactSurface(ctx,palette);
  else drawAboutSurface(ctx,palette);
  ctx.restore();
}

function tracePixelShape(ctx,points){
  ctx.beginPath();
  ctx.moveTo(points[0][0],points[0][1]);
  for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
  ctx.closePath();
}

function fillPixelShape(ctx,points,color){
  ctx.fillStyle=color;
  tracePixelShape(ctx,points);
  ctx.fill();
}

function drawAboutSurface(ctx,palette){
  fillPixelShape(ctx,[
    [-42,-40],[-24,-40],[-24,-34],[-9,-34],[-9,-20],[-20,-20],
    [-20,-11],[-38,-11],[-38,-18],[-47,-18]
  ],palette.top);
  fillPixelShape(ctx,[[-39,-35],[-24,-35],[-24,-31],[-16,-31],[-16,-25],[-34,-25]],palette.accent);
  drawPixelCrater(ctx,-23,-17,32,24,palette);
  drawPixelCrater(ctx,23,19,22,18,palette);
  drawPixelCrater(ctx,12,-43,16,12,palette);
  ctx.fillStyle=palette.accent;
  ctx.fillRect(-48,25,12,4);ctx.fillRect(39,-29,13,4);
  ctx.fillRect(-7,42,17,4);ctx.fillRect(44,4,5,11);
}

function drawPixelCrater(ctx,x,y,width,height,palette){
  const halfWidth=Math.floor(width/2),halfHeight=Math.floor(height/2);
  ctx.save();ctx.translate(x,y);
  fillPixelShape(ctx,[
    [-halfWidth+5,-halfHeight],[-4,-halfHeight],[-4,-halfHeight+4],
    [halfWidth-5,-halfHeight+4],[halfWidth-5,-halfHeight+8],
    [halfWidth,-halfHeight+8],[halfWidth,halfHeight-5],
    [halfWidth-6,halfHeight-5],[halfWidth-6,halfHeight],
    [-halfWidth+4,halfHeight],[-halfWidth+4,halfHeight-5],
    [-halfWidth,halfHeight-5],[-halfWidth,-halfHeight+5],
    [-halfWidth+5,-halfHeight+5]
  ],palette.top);
  fillPixelShape(ctx,[
    [-halfWidth+5,-halfHeight+6],[-3,-halfHeight+6],[-3,-halfHeight+9],
    [halfWidth-8,-halfHeight+9],[halfWidth-8,-halfHeight+12],
    [halfWidth-3,-halfHeight+12],[halfWidth-3,halfHeight-8],
    [halfWidth-9,halfHeight-8],[halfWidth-9,halfHeight-4],
    [-halfWidth+7,halfHeight-4],[-halfWidth+7,halfHeight-8],
    [-halfWidth+5,halfHeight-8]
  ],palette.soil);
  ctx.fillStyle=palette.accent;
  ctx.fillRect(-halfWidth+7,-halfHeight+2,Math.max(4,halfWidth-9),3);
  ctx.restore();
}

function drawProjectsSurface(ctx,palette){
  const bands=[
    {y:-47,h:9,color:palette.ground,alpha:.72},
    {y:-34,h:8,color:palette.top,alpha:.88},
    {y:-18,h:11,color:palette.accent,alpha:.78},
    {y:1,h:10,color:palette.ground,alpha:.8},
    {y:18,h:8,color:palette.top,alpha:.84},
    {y:33,h:8,color:palette.orbit,alpha:.76}
  ];
  for(const band of bands){
    ctx.globalAlpha=band.alpha;ctx.fillStyle=band.color;
    ctx.fillRect(-62,band.y,124,band.h);
  }
  ctx.globalAlpha=.94;
  ctx.fillStyle=palette.accent;
  ctx.fillRect(-42,-26,20,4);ctx.fillRect(13,-6,32,4);
  ctx.fillRect(-18,26,24,4);ctx.fillRect(39,7,9,4);
  ctx.globalAlpha=1;
}

function drawSkillsSurface(ctx,palette){
  fillPixelShape(ctx,[[-47,-20],[-38,-34],[-25,-38],[-13,-33],[-7,-23],[-14,-11],[-29,-8],[-40,-12]],palette.top);
  fillPixelShape(ctx,[[5,-37],[21,-42],[34,-35],[38,-22],[29,-13],[14,-17],[8,-26]],palette.ground);
  fillPixelShape(ctx,[[-9,-5],[6,-13],[21,-7],[28,5],[19,18],[3,22],[-10,13]],palette.ground);
  fillPixelShape(ctx,[[-43,14],[-31,9],[-21,15],[-18,28],[-29,38],[-43,32],[-48,23]],palette.accent);
  fillPixelShape(ctx,[[29,19],[43,14],[50,21],[46,34],[34,39],[25,31]],palette.top);
  ctx.globalAlpha=.92;ctx.fillStyle=palette.orbit;
  ctx.fillRect(-27,-27,10,4);ctx.fillRect(15,-31,11,4);
  ctx.fillRect(-2,4,12,4);ctx.fillRect(35,25,8,4);
  ctx.globalAlpha=.7;ctx.fillStyle=palette.soil;
  ctx.fillRect(-38,1,7,4);ctx.fillRect(22,-2,8,4);ctx.fillRect(-13,31,9,4);
  ctx.globalAlpha=1;
}

function drawContactSurface(ctx,palette){
  ctx.globalAlpha=.72;
  fillPixelShape(ctx,[[-42,-27],[-30,-39],[-13,-39],[-6,-31],[-11,-20],[-23,-17],[-30,-10],[-42,-14]],palette.ground);
  fillPixelShape(ctx,[[12,-40],[27,-37],[38,-27],[35,-15],[22,-12],[14,-20]],palette.top);
  fillPixelShape(ctx,[[-7,-9],[9,-19],[24,-15],[31,-4],[24,8],[11,12],[1,6],[-12,8],[-18,-2]],palette.top);
  fillPixelShape(ctx,[[-43,13],[-30,8],[-18,16],[-16,29],[-27,39],[-42,33]],palette.orbit);
  fillPixelShape(ctx,[[21,18],[35,14],[45,22],[41,37],[28,42],[18,33]],palette.ground);
  ctx.globalAlpha=.92;ctx.fillStyle=palette.accent;
  ctx.fillRect(-32,-29,8,5);ctx.fillRect(21,-31,7,4);
  ctx.fillRect(-5,-1,7,5);ctx.fillRect(30,26,8,5);
  ctx.fillRect(-37,23,5,4);ctx.fillRect(4,34,7,4);
  ctx.globalAlpha=.66;ctx.fillStyle=palette.soil;
  ctx.fillRect(-25,-4,8,5);ctx.fillRect(11,21,6,5);
  ctx.fillRect(39,-5,7,4);ctx.fillRect(-8,45,9,4);
  ctx.globalAlpha=1;
}

function drawAlienRidges(ctx,cameraX,w,palette){
  for(let layer=0;layer<3;layer++){
    const parallax=.12+layer*.12;
    const spacing=390-layer*24;
    const start=cameraX*(1-parallax)-400;
    ctx.fillStyle=layer===0?'rgba(26,35,67,.48)':layer===1?'rgba(33,46,74,.68)':'rgba(36,48,68,.84)';
    ctx.beginPath();ctx.moveTo(start,760);
    let x=start;
    for(;x<cameraX+w+spacing;x+=spacing){
      ctx.lineTo(x,760);ctx.lineTo(x+125,575-layer*layer*24);ctx.lineTo(x+245,650-layer*16);
    }
    ctx.lineTo(x,760);ctx.closePath();ctx.fill();
  }
}

function drawAlienFlora(ctx,time,palette,centerX,planet){
  for(let i=0;i<12;i++){
    const x=centerX-PLANET_HALF_WIDTH+35+i*102;
    if(Math.abs(x-(centerX+190))<80||Math.abs(x-(centerX+330))<52)continue;
    if(planet==='projects'){
      ctx.fillStyle=palette.soil;ctx.fillRect(x-13,738,26,22);
      ctx.fillStyle=palette.orbit;ctx.fillRect(x-19,732,38,5);
      ctx.fillStyle=palette.ground;ctx.fillRect(x-15,737,30,3);
      ctx.fillStyle=palette.top;ctx.fillRect(x-3,717,6,15);
      ctx.fillRect(x-11,719,22,4);
      ctx.fillStyle=palette.accent;ctx.fillRect(x-2,710,4,7);
      ctx.fillRect(x-8,718,4,4);ctx.fillRect(x+5,718,4,4);
    }else if(planet==='skills'){
      const height=22+(i%3)*7;
      fillPixelShape(ctx,[
        [x-13,760],[x-10,750-height*.35],[x-5,745-height],
        [x,750-height*.42],[x+5,748-height*.72],[x+12,760]
      ],palette.top);
      ctx.fillStyle=palette.orbit;ctx.fillRect(x-2,750-height*.66,4,height*.5);
      ctx.fillStyle=palette.accent;ctx.fillRect(x-19,756,8,4);ctx.fillRect(x+13,751,7,4);
      ctx.fillStyle=palette.soil;ctx.fillRect(x-5,760,19,4);
    }else if(planet==='contact'){
      ctx.fillStyle=palette.ground;ctx.fillRect(x-14,747,28,13);
      ctx.fillStyle=palette.top;ctx.fillRect(x-10,740,20,7);
      ctx.fillRect(x-6,733,12,7);
      ctx.fillStyle=palette.accent;ctx.fillRect(x-3,730,6,5);
      ctx.fillStyle=palette.orbit;ctx.fillRect(x-16,758,32,3);
      ctx.globalAlpha=.7;ctx.fillStyle=palette.accent;
      ctx.fillRect(x-4,721-(i%3)*3,2,5);ctx.fillRect(x+4,725-(i%2)*4,2,4);
      ctx.globalAlpha=1;
    }else{
      const sway=Math.sin(time*.0016+i)*3;
      ctx.fillStyle=palette.ground;
      ctx.fillRect(x,735,5,25);
      ctx.fillRect(x-9+sway,742,12,4);
      ctx.fillRect(x+4+sway,736,13,4);
      ctx.fillStyle=palette.accent;
      ctx.fillRect(x-3+sway,728,11,8);
      ctx.fillStyle=palette.orbit;
      ctx.fillRect(x+15,750,13,3);
    }
  }
  ctx.globalAlpha=.55;ctx.fillStyle=palette.orbit;
  for(let i=0;i<14;i++){
    const x=centerX-PLANET_HALF_WIDTH+(i*79+time*.008)% (PLANET_HALF_WIDTH*2);
    const y=390+(i%6)*48+Math.sin(time*.001+i)*8;
    ctx.fillRect(x,y,3,3);
  }
  ctx.globalAlpha=1;
}

export function drawRocketSite(ctx,camera,time,worldX,groundY,mode='idle',progress=0,insideShip=false,accent='#9b75c9',facing=1){
  const dpr=Math.min(window.devicePixelRatio||1,2);
  const sx=worldX-camera.x,sy=groundY-camera.y;
  const screenWidth=ctx.canvas.width/dpr;
  ctx.save();
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.translate(sx,sy);
  ctx.fillStyle='rgba(12,11,25,.45)';ctx.fillRect(-112,-10,224,14);
  ctx.fillStyle='#3f394e';ctx.fillRect(-100,-7,200,7);
  ctx.fillStyle='#a18a69';ctx.fillRect(-92,-12,184,5);
  ctx.fillStyle='#5b4761';ctx.fillRect(-72,-18,144,6);
  ctx.fillStyle=accent;ctx.fillRect(-82,-15,18,3);ctx.fillRect(64,-15,18,3);
  const glow=.55+.35*Math.sin(time*.006);
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha=glow;
  ctx.fillStyle='#77e8ff';
  ctx.fillRect(-108,-14,18,4);ctx.fillRect(90,-14,18,4);
  ctx.fillRect(-91,-21,6,3);ctx.fillRect(85,-21,6,3);
  ctx.fillStyle='#d3a7ff';
  ctx.fillRect(-103,-4,9,3);ctx.fillRect(94,-4,9,3);
  ctx.restore();

  if(sx>=100&&sx<=screenWidth-100){
    ctx.fillStyle='rgba(16,14,34,.88)';ctx.fillRect(-88,-161,176,25);
    ctx.strokeStyle='#a9eaff';ctx.lineWidth=2;ctx.strokeRect(-88,-161,176,25);
    ctx.fillStyle='#f0e9ff';ctx.font='900 13px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText('ROCKET STATION',0,-148);
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=.6+.35*Math.sin(time*.007);
    ctx.fillStyle='#8feaff';ctx.fillRect(-3,-129,6,24);
    ctx.beginPath();ctx.moveTo(-12,-108);ctx.lineTo(12,-108);ctx.lineTo(0,-92);ctx.closePath();ctx.fill();
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  }

  if(mode==='emerging'){
    const doorGap=progress*42;
    ctx.fillStyle='#171329';ctx.fillRect(-34,-13,68,8);
    ctx.fillStyle='#755b87';ctx.fillRect(-40-doorGap,-14,36,7);ctx.fillRect(4+doorGap,-14,36,7);
    ctx.fillStyle=`rgba(184,143,225,${.35+.3*Math.sin(time*.008)})`;
    ctx.fillRect(-30,-12,60,2);
  }
  if(mode!=='idle'){
    const raising=mode==='emerging'?1-progress:0;
    const shipY=-15+raising*112;
    ctx.save();
    if(mode==='emerging'){
      ctx.beginPath();ctx.rect(-120,-180,240,180);ctx.clip();
    }
    ctx.translate(0,shipY);
    ctx.scale(facing<0?-1:1,1);
    const enginePower=mode==='emerging'?progress:mode==='launching'||mode==='cruising'?1:0;
    drawSpacecraft(ctx,time,enginePower);
    if(insideShip){
      ctx.fillStyle='#211a36';ctx.fillRect(20,-53,30,17);
      ctx.fillStyle='#a7eeff';ctx.fillRect(24,-50,20,10);
      ctx.fillStyle='#f0ebff';ctx.fillRect(32,-47,5,11);
      ctx.fillStyle=accent;ctx.fillRect(29,-55,12,3);
    }
    if(mode==='emerging'||mode==='launching'){
      const glow=mode==='emerging'?progress:.8;
      ctx.globalCompositeOperation='lighter';
      ctx.fillStyle=`rgba(106,224,255,${.18+.28*glow})`;
      ctx.beginPath();ctx.ellipse(-70,4,14,8+glow*18,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle=`rgba(190,123,255,${.12+.22*glow})`;
      ctx.beginPath();ctx.ellipse(-70,4,22,12+glow*24,0,0,Math.PI*2);ctx.fill();
      for(let i=0;i<5;i++){
        const drift=(time*.018+i*17)%30;
        ctx.fillStyle=`rgba(204,231,255,${Math.max(0,.42-drift*.012)*glow})`;
        ctx.fillRect(-77+Math.sin(time*.004+i)*8,-8-drift,2,3);
      }
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawSpacecraft(ctx,time,engineOn=false,scale=1){
  ctx.save();ctx.scale(scale,scale);
  const enginePower=typeof engineOn==='number'?Math.max(0,Math.min(1,engineOn)):engineOn?1:0;
  if(enginePower>0){
    const flicker=9+Math.sin(time*.035)*4;
    ctx.fillStyle=`rgba(119,225,255,${.72*enginePower})`;ctx.fillRect(-78,-24,-flicker,9);
    ctx.fillStyle=`rgba(197,134,255,${.58*enginePower})`;ctx.fillRect(-78,-11,-flicker*.72,6);
  }
  ctx.fillStyle='#39314e';
  ctx.beginPath();ctx.moveTo(-67,-19);ctx.lineTo(-38,-40);ctx.lineTo(22,-37);ctx.lineTo(62,-25);ctx.lineTo(82,-17);ctx.lineTo(60,-8);ctx.lineTo(-44,-9);ctx.closePath();ctx.fill();
  ctx.fillStyle='#d9e1ed';
  ctx.beginPath();ctx.moveTo(-72,-25);ctx.lineTo(-46,-46);ctx.lineTo(19,-44);ctx.lineTo(59,-30);ctx.lineTo(82,-20);ctx.lineTo(61,-13);ctx.lineTo(-48,-14);ctx.closePath();ctx.fill();
  ctx.fillStyle='#f7f5f3';
  ctx.beginPath();ctx.moveTo(-48,-43);ctx.lineTo(18,-41);ctx.lineTo(52,-30);ctx.lineTo(-44,-30);ctx.closePath();ctx.fill();
  ctx.fillStyle='#777d96';ctx.fillRect(-46,-28,103,7);
  ctx.fillStyle='#493766';
  ctx.beginPath();ctx.moveTo(-20,-17);ctx.lineTo(-51,4);ctx.lineTo(-6,-13);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(20,-16);ctx.lineTo(50,2);ctx.lineTo(45,-18);ctx.closePath();ctx.fill();
  ctx.fillStyle='#b9c9d8';ctx.fillRect(-47,-21,94,5);
  ctx.fillStyle='#35274f';ctx.fillRect(ROCKET_WINDOW_CENTER_OFFSET-16,-40,32,12);
  ctx.fillStyle='#83e5ff';ctx.fillRect(ROCKET_WINDOW_CENTER_OFFSET-11,-38,22,7);
  ctx.fillStyle='#d3faff';ctx.fillRect(13,-37,8,2);
  ctx.fillStyle='#36294f';ctx.fillRect(-73,-30,17,18);
  ctx.fillStyle='#62dcff';ctx.fillRect(-70,-28,11,13);
  ctx.fillStyle='#d6c1ff';ctx.fillRect(-68,-26,6,9);
  ctx.fillStyle='#ffdc8a';ctx.fillRect(57,-25,4,4);
  ctx.fillStyle='#bf9cff';ctx.fillRect(43,-20,5,3);
  ctx.restore();
}

function drawSky(ctx,w,h,x,time) {
  const grad=ctx.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'#17142f');
  grad.addColorStop(.22,'#553875');
  grad.addColorStop(.48,'#9a5a91');
  grad.addColorStop(.72,'#d17c82');
  grad.addColorStop(1,'#f0b47e');
  ctx.fillStyle=grad; ctx.fillRect(0,0,w,h);
  ctx.fillStyle='rgba(255,208,151,.82)';
  ctx.fillRect(w*.72-24,82,48,48);
  ctx.fillStyle='rgba(255,227,176,.24)';
  ctx.fillRect(w*.72-36,70,72,72);
  ctx.fillStyle='rgba(255,204,166,.42)';
  for(let i=0;i<8;i++){
    const cx=positiveModulo(i*430-time*.004*(1+i*.12)-x*.025,w+520)-260;
    drawCloud(ctx,cx,58+i%4*48,1+(i%3)*.28);
  }
  drawBirdFlocks(ctx,x,w,time);
}
function drawBirdFlocks(ctx,cameraX,w,time){
  ctx.fillStyle='#171329';
  for(let flock=0;flock<5;flock++){
    const parallax=.20+flock*.09;
    const speed=12+flock*5;
    const origin=positiveModulo(time*.001*speed+flock*920-cameraX*parallax,w+800);
    const baseX=origin-400;
    const baseY=95+flock*46;
    for(let bird=0;bird<4+(flock%2);bird++){
      const bx=baseX+bird*24+(flock%2)*10;
      const by=baseY+Math.sin(time*.003+bird)*5;
      const flap=Math.floor((time*.008+bird)%2)?4:1;
      ctx.fillRect(bx,by,7,3);
      ctx.fillRect(bx-5,by-flap,6,2);
      ctx.fillRect(bx+6,by-flap,6,2);
      ctx.fillRect(bx+2,by+3,3,2);
    }
  }
}
function drawCloud(ctx,x,y,s) {
  ctx.fillStyle='rgba(255,203,181,.75)';
  ctx.beginPath();
  ctx.moveTo(x-70*s,y+18*s);
  ctx.quadraticCurveTo(x-54*s,y-20*s,x-22*s,y-10*s);
  ctx.quadraticCurveTo(x-8*s,y-38*s,x+24*s,y-22*s);
  ctx.quadraticCurveTo(x+52*s,y-30*s,x+64*s,y+16*s);
  ctx.closePath(); ctx.fill();
}
function drawMountains(ctx,cameraX,cameraY,w,h) {
  const bottomY=Math.max(WORLD_HEIGHT+20,cameraY+h+20);
  let firstStart=0;
  for(let i=0;i<homeMountainLayers.length;i++){
    const layer=homeMountainLayers[i];
    ctx.fillStyle=layer.color;
    const start=drawMountainLayer(ctx,cameraX,w,layer,bottomY);
    if(i===0)firstStart=start;
  }
  ctx.fillStyle='#d4a0ae';
  for(let base=firstStart;base<cameraX+w+760;base+=760){
    const px=base+390;
    ctx.beginPath(); ctx.moveTo(px-180,505); ctx.lineTo(px-5,350); ctx.lineTo(px+55,450); ctx.lineTo(px+20,430); ctx.lineTo(px-20,490); ctx.closePath(); ctx.fill();
  }
}
function drawMountainLayer(ctx,cameraX,w,layer,bottomY){
  const start=cameraX*(1-layer.parallax)-layer.spacing;
  let x=start;
  ctx.beginPath();
  ctx.moveTo(start,bottomY);
  ctx.lineTo(start,760);
  for(;x<cameraX+w+layer.spacing;x+=layer.spacing){
    ctx.lineTo(x,760);
    for(const peak of layer.peaks)ctx.lineTo(x+peak[0],peak[1]);
    ctx.lineTo(x+layer.spacing,760);
  }
  ctx.lineTo(x,bottomY);
  ctx.lineTo(start,bottomY);
  ctx.closePath();
  ctx.fill();
  return start;
}
function positiveModulo(value,modulus){
  return ((value%modulus)+modulus)%modulus;
}
function drawTrees(ctx) {
  for(let i=0;i<30;i++){
    const px=40+i*205+(i%3)*18;
    const root=760;
    const tall=180+(i%5)*32;
    ctx.fillStyle=i%2?'#50352f':'#5d4032';
    ctx.fillRect(px-14,root-tall+65,28,tall-65);
    ctx.fillStyle='#80604a';
    ctx.fillRect(px-7,root-tall+72,8,tall-72);
    ctx.fillStyle='#3a2731';
    ctx.fillRect(px-20,root-tall+130,18,7);
    ctx.fillRect(px+8,root-tall+105,26,7);
    ctx.fillRect(px-28,root-tall+128,12,5);
    ctx.fillStyle='#263d43';
    ctx.beginPath(); ctx.arc(px-28,root-tall+28,42,0,7); ctx.fill();
    ctx.beginPath(); ctx.arc(px+28,root-tall+34,48,0,7); ctx.fill();
    ctx.beginPath(); ctx.arc(px,root-tall-18,55,0,7); ctx.fill();
    ctx.fillStyle='#31574a';
    ctx.beginPath(); ctx.arc(px-48,root-tall+52,38,0,7); ctx.fill();
    ctx.beginPath(); ctx.arc(px+52,root-tall+58,42,0,7); ctx.fill();
    ctx.fillStyle='#47715a';
    ctx.fillRect(px-58,root-tall+18,116,48);
    ctx.fillRect(px-74,root-tall+54,148,42);
    ctx.fillStyle='#5f8a62';
    ctx.fillRect(px-42,root-tall-30,84,48);
    ctx.fillStyle='#789b67';
    ctx.fillRect(px-20,root-tall-40,40,24);
    ctx.fillStyle='#2b3e38';
    for(let n=0;n<8;n++){
      ctx.fillRect(px-64+(n*17)%128,root-tall+15+(n*11)%66,7,5);
    }
    ctx.fillStyle='rgba(154,181,112,.5)';
    ctx.fillRect(px-38,root-tall-20,12,5);
    ctx.fillRect(px+18,root-tall+5,9,6);
  }
}
function drawPlatforms(ctx) {
  platforms.forEach(p=>{
    if(p.type==='ground'){
      ctx.fillStyle='#59382f'; ctx.fillRect(p.x,p.y,p.w,p.h);
      ctx.fillStyle='#704b38';
      for(let x=p.x;x<p.x+p.w;x+=48){ ctx.fillRect(x,p.y+18+(x%5)*11,28,7); ctx.fillRect(x+34,p.y+48+(x%3)*18,20,6); }
      ctx.fillStyle='#3d5c3e'; ctx.fillRect(p.x,p.y,p.w,24);
      ctx.fillStyle='#557f48'; ctx.fillRect(p.x,p.y,p.w,15);
      ctx.fillStyle='#82a95f'; ctx.fillRect(p.x,p.y,p.w,7);
      ctx.fillStyle='#a2bd73';
      for(let x=p.x;x<p.x+p.w;x+=13){ ctx.fillRect(x+(x%4),p.y-5+(x%3),3,10); ctx.fillRect(x+6,p.y-8,2,7); }
      ctx.fillStyle='#342e2b';
      for(let x=p.x;x<p.x+p.w;x+=62){ ctx.fillRect(x,p.y+76+(x%4)*16,24,8); ctx.fillRect(x+38,p.y+122+(x%3)*12,14,5); }
    }else{
      ctx.fillStyle='#65422f'; ctx.fillRect(p.x,p.y,p.w,p.h);
      ctx.fillStyle='#9b7045'; ctx.fillRect(p.x,p.y,p.w,7);
      ctx.fillStyle='#b58a56'; ctx.fillRect(p.x+3,p.y+2,p.w-6,3);
      ctx.fillStyle='#4b3428';
      for(let x=p.x;x<p.x+p.w;x+=32){ ctx.fillRect(x,p.y+10,4,20); ctx.fillRect(x+12,p.y+12,2,16); }
      ctx.fillStyle='#36543a';
      for(let x=p.x;x<p.x+p.w;x+=20){ ctx.fillRect(x,p.y-7,12,7); ctx.fillRect(x+5,p.y-12,5,6); }
      ctx.fillStyle='#4e3829';
      ctx.fillRect(p.x+8,p.y+p.h,6,17); ctx.fillRect(p.x+p.w-14,p.y+p.h,6,17);
    }
  });
}
function drawDetails(ctx,time) {
  for(let px=180;px<WORLD_WIDTH;px+=170){
    const ground=760;
    ctx.fillStyle='#557c49';
    ctx.fillRect(px,ground-29,4,29); ctx.fillRect(px-10,ground-18,12,4); ctx.fillRect(px+5,ground-22,12,4);
    ctx.fillStyle=px%340===180?'#d69ab4':'#efca78';
    ctx.fillRect(px-4,ground-40,14,9); ctx.fillRect(px,ground-47,6,7);
    ctx.fillStyle='#ffffff'; ctx.fillRect(px+2,ground-37,3,3);
  }
  for(let px=520;px<WORLD_WIDTH;px+=610){
    ctx.fillStyle='#34594a'; ctx.fillRect(px-38,735,76,25);
    ctx.beginPath(); ctx.arc(px-24,735,24,0,7); ctx.arc(px+18,730,30,0,7); ctx.fill();
    ctx.fillStyle='#4c7050'; ctx.fillRect(px-28,722,56,18);
    ctx.fillStyle='#718b58'; ctx.fillRect(px-18,718,35,12);
    ctx.fillStyle='#91aa66'; ctx.fillRect(px-8,716,16,7);
  }
  for(let px=390;px<WORLD_WIDTH;px+=820){
    ctx.fillStyle='#75604d'; ctx.fillRect(px,744,34,16);
    ctx.fillStyle='#9b8061'; ctx.fillRect(px+5,737,24,9);
    ctx.fillStyle='#b8a278'; ctx.fillRect(px+12,732,10,6);
    ctx.fillStyle='#654c3d'; ctx.fillRect(px+8,760,18,4);
  }
  for(let px=720;px<WORLD_WIDTH;px+=930){
    ctx.fillStyle='#b09a73'; ctx.fillRect(px-36,732,72,28);
    ctx.fillStyle='#786650'; ctx.fillRect(px-48,754,96,6);
    ctx.fillStyle='#6f5b49'; ctx.fillRect(px-30,724,28,8);
    ctx.fillRect(px+12,718,18,14);
  }
  for(let px=430;px<WORLD_WIDTH;px+=760){
    ctx.fillStyle='#d6c2a5'; ctx.fillRect(px,728,38,32);
    ctx.fillStyle='#b39a7e'; ctx.fillRect(px+8,716,22,12);
  }
  ctx.fillStyle='rgba(255,255,255,.5)';
  for(let i=0;i<12;i++){
    const px=positiveModulo(i*470-time*.012-i*30,WORLD_WIDTH+500);
    if(px>0&&px<WORLD_WIDTH) ctx.fillRect(px,160+(i%4)*90,3,3);
  }
  for(let i=0;i<18;i++){
    const px=((i*337+time*.018)%WORLD_WIDTH);
    const py=590+(i%5)*34+Math.sin(time*.002+i)*10;
    ctx.fillStyle='rgba(198,175,255,.72)';
    ctx.fillRect(px,py,3,3);
    ctx.fillStyle='rgba(255,222,150,.50)';
    ctx.fillRect(px+1,py+1,1,1);
  }
  for(let i=0;i<9;i++){
    const px=(i*610+220+Math.sin(time*.001+i)*18)%WORLD_WIDTH;
    const py=370+(i%3)*80+Math.cos(time*.0014+i)*14;
    ctx.fillStyle='#d5b2d6';
    ctx.fillRect(px,py,5,4); ctx.fillRect(px+7,py+2,5,4);
    ctx.fillStyle='#f1dfaa'; ctx.fillRect(px+5,py-3,3,3);
  }
  for(let i=0;i<14;i++){
    const px=(i*431+time*.011*(1+i%3))%WORLD_WIDTH;
    const py=240+(i%6)*48;
    ctx.fillStyle='rgba(125,151,94,.75)';
    ctx.save(); ctx.translate(px,py); ctx.rotate(Math.sin(time*.001+i)*.4);
    ctx.fillRect(-2,-5,4,10); ctx.fillRect(-7,-2,14,4); ctx.restore();
  }
  for(let px=290;px<WORLD_WIDTH;px+=520){
    ctx.fillStyle='#e4d0ae'; ctx.fillRect(px,744,5,16);
    ctx.fillStyle='#a85e82'; ctx.fillRect(px-7,738,19,8); ctx.fillRect(px-3,735,11,5);
    ctx.fillStyle='#dca5bc'; ctx.fillRect(px-3,739,4,3);
  }
  ctx.fillStyle='rgba(255,230,170,.55)';
  for(let i=0;i<20;i++){
    const px=(i*263+time*.006*(1+i%4))%WORLD_WIDTH;
    const py=420+(i%7)*38+Math.sin(time*.001+i)*8;
    ctx.fillRect(px,py,2,2);
  }
}