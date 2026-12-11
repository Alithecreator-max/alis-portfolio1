export const checkpoints = [
  Object.freeze({id:'home',name:'HOME',location:'HOME TERRITORY',panel:'home',interactionRadius:115,
    planetCenterX:300,flagPosition:Object.freeze({x:780,y:760}),interactionPosition:Object.freeze({x:780,y:760})}),
  Object.freeze({id:'about',name:'ABOUT ME',location:'ABOUT ME GROVE',panel:'about',interactionRadius:115,
    planetCenterX:1360,flagPosition:Object.freeze({x:1305,y:760}),interactionPosition:Object.freeze({x:1305,y:760})}),
  Object.freeze({id:'projects',name:'MY PROJECTS',location:'PROJECT FOREST',panel:'projects',interactionRadius:115,
    planetCenterX:2500,flagPosition:Object.freeze({x:2445,y:760}),interactionPosition:Object.freeze({x:2445,y:760})}),
  Object.freeze({id:'skills',name:'MY SKILLS',location:'SKILLS PEAK',panel:'skills',interactionRadius:115,
    planetCenterX:3650,flagPosition:Object.freeze({x:3595,y:760}),interactionPosition:Object.freeze({x:3595,y:760})}),
  Object.freeze({id:'contact',name:'CONTACT',location:'CONTACT LIGHTHOUSE',panel:'contact',interactionRadius:115,
    planetCenterX:4800,flagPosition:Object.freeze({x:4745,y:760}),interactionPosition:Object.freeze({x:4745,y:760})})
];

export function nearestCheckpoint(player,planetId,maxDistance=100) {
  let nearest=null, distance=maxDistance;
  for(const c of checkpoints){
    if(c.id!==planetId)continue;
    const dx=(player.x+player.w/2)-c.interactionPosition.x;
    const dy=(player.y+player.h)-c.interactionPosition.y;
    const d=Math.hypot(dx,dy);
    const radius=Math.min(c.interactionRadius||maxDistance,maxDistance);
    if(d<radius && d<distance){ distance=d; nearest=c; }
  }
  return nearest;
}
const flagStyles={
  home:{base:'#d43b43',discovered:'#a91f32',accent:'#ee6155'},
  about:{base:'#318f55',discovered:'#21683f',accent:'#b8ee9a'},
  projects:{base:'#515ac6',discovered:'#353c8e',accent:'#8fe0ff'},
  skills:{base:'#079aa7',discovered:'#08717b',accent:'#c5f58f'},
  contact:{base:'#d85e69',discovered:'#a94356',accent:'#ffc47d'}
};
const planetFlagThemes={
  about:{primary:'#257b64',discovered:'#245542',deep:'#163b3b',edge:'#a8f4ac',glow:'#69ffb9',detail:'#dcffae',motif:'leaf'},
  projects:{primary:'#4659bd',discovered:'#303d83',deep:'#20234d',edge:'#a6eaff',glow:'#55dfff',detail:'#e5f7ff',motif:'circuit'},
  skills:{primary:'#148e9a',discovered:'#126773',deep:'#153a4a',edge:'#d8ff9d',glow:'#a7ffcf',detail:'#f1ffbd',motif:'crystal'},
  contact:{primary:'#c45278',discovered:'#853f63',deep:'#4b2b5c',edge:'#ffd59b',glow:'#ffa7da',detail:'#fff0c1',motif:'beacon'}
};

function drawPlanetFlag(ctx,checkpoint,time,discovered,active){
  const theme=planetFlagThemes[checkpoint.id];
  const pulse=.5+.5*Math.sin(time*.006+checkpoint.flagPosition.x);
  const wave=Math.sin(time*.004+checkpoint.flagPosition.x)*3;
  const primary=discovered?theme.discovered:theme.primary;
  ctx.save();

  ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha=(active?.26:.11)+pulse*(active?.2:.08);
  ctx.fillStyle=theme.glow;
  ctx.beginPath();ctx.arc(0,-81,active?56:42,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=.2+pulse*.18;
  ctx.fillRect(-21,-4,42,3);
  ctx.restore();

  ctx.save();
  ctx.fillStyle='#1b1a2c';ctx.fillRect(-23,-7,46,7);
  ctx.fillStyle=theme.deep;ctx.fillRect(-19,-8,38,5);
  ctx.fillStyle=theme.glow;ctx.globalAlpha=.68+pulse*.25;ctx.fillRect(-15,-8,30,2);
  ctx.globalAlpha=1;
  ctx.fillStyle='#171329';ctx.fillRect(-5,-103,10,96);
  ctx.fillStyle=theme.deep;ctx.fillRect(-3,-102,6,93);
  ctx.fillStyle=theme.edge;ctx.fillRect(-1,-101,2,91);
  ctx.shadowColor=theme.glow;ctx.shadowBlur=active?18:11;
  ctx.fillStyle=theme.primary;ctx.fillRect(-6,-107,12,7);
  ctx.fillStyle=theme.detail;ctx.fillRect(-2,-105,4,3);
  ctx.shadowBlur=0;

  ctx.shadowColor=theme.glow;ctx.shadowBlur=active?20:13;
  ctx.fillStyle=theme.deep;
  ctx.beginPath();ctx.moveTo(4,-98);ctx.lineTo(62+wave,-93);ctx.lineTo(57+wave,-59);ctx.lineTo(4,-66);ctx.closePath();ctx.fill();
  ctx.fillStyle=primary;
  ctx.beginPath();ctx.moveTo(6,-96);ctx.lineTo(58+wave,-91);ctx.lineTo(54+wave,-62);ctx.lineTo(6,-68);ctx.closePath();ctx.fill();
  ctx.shadowBlur=0;
  ctx.fillStyle=theme.edge;ctx.globalAlpha=.88;ctx.fillRect(8,-94,40,3);
  ctx.fillStyle=theme.glow;ctx.globalAlpha=.4+pulse*.24;ctx.fillRect(8,-89,43,2);
  ctx.globalAlpha=1;

  if(theme.motif==='leaf'){
    ctx.fillStyle=theme.detail;ctx.fillRect(27,-84,3,14);ctx.fillRect(16,-84,11,4);ctx.fillRect(30,-81,12,4);
    ctx.fillRect(20,-90,8,4);ctx.fillRect(17,-80,6,4);ctx.fillRect(39,-78,5,4);
    ctx.fillStyle=theme.glow;ctx.fillRect(20,-83,5,2);ctx.fillRect(32,-80,6,2);
  }else if(theme.motif==='circuit'){
    ctx.fillStyle=theme.detail;ctx.fillRect(16,-84,4,4);ctx.fillRect(35,-84,4,4);ctx.fillRect(25,-72,4,4);
    ctx.fillStyle=theme.glow;ctx.fillRect(19,-82,17,2);ctx.fillRect(27,-80,2,8);
    ctx.fillRect(27,-86,10,2);ctx.fillRect(18,-77,9,2);
    ctx.fillStyle=theme.edge;ctx.fillRect(12,-88,3,3);ctx.fillRect(41,-78,3,3);
  }else if(theme.motif==='crystal'){
    ctx.fillStyle=theme.detail;ctx.beginPath();ctx.moveTo(28,-91);ctx.lineTo(37,-80);ctx.lineTo(29,-69);ctx.lineTo(20,-80);ctx.closePath();ctx.fill();
    ctx.fillStyle=theme.glow;ctx.beginPath();ctx.moveTo(28,-87);ctx.lineTo(32,-80);ctx.lineTo(28,-72);ctx.lineTo(25,-80);ctx.closePath();ctx.fill();
    ctx.fillStyle=theme.edge;ctx.fillRect(14,-79,4,3);ctx.fillRect(39,-85,4,3);
  }else{
    ctx.fillStyle=theme.detail;ctx.fillRect(23,-88,13,4);ctx.fillRect(26,-84,7,14);ctx.fillRect(20,-70,19,3);
    ctx.fillStyle=theme.glow;ctx.fillRect(28,-84,3,10);ctx.fillRect(17,-81,4,3);ctx.fillRect(39,-81,4,3);
    ctx.fillStyle=theme.edge;ctx.fillRect(20,-87,3,3);ctx.fillRect(36,-87,3,3);ctx.fillRect(27,-93,4,3);
  }

  for(let i=0;i<4;i++){
    const twinkle=.3+.7*Math.abs(Math.sin(time*.007+i*2.1+checkpoint.flagPosition.x));
    ctx.globalAlpha=twinkle;
    ctx.fillStyle=i%2?theme.edge:theme.glow;
    ctx.fillRect(-17+i*25,-112+(i%2)*4,3,3);
  }
  ctx.globalAlpha=1;

  ctx.font='900 11px monospace';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  const labelWidth=Math.max(58,ctx.measureText(checkpoint.name).width+18);
  ctx.fillStyle='rgba(15,14,31,.94)';ctx.fillRect(-labelWidth/2-3,-136,labelWidth+6,25);
  ctx.strokeStyle=theme.edge;ctx.lineWidth=2;ctx.strokeRect(-labelWidth/2,-134,labelWidth,21);
  ctx.shadowColor=theme.glow;ctx.shadowBlur=active?12:5;
  ctx.fillStyle='#fff4df';ctx.fillText(checkpoint.name,0,-123);
  ctx.restore();
}

export function drawCheckpoints(ctx,camera,time,discovered,activeId=null,visibleId=null) {
  for(const c of checkpoints){
    if(visibleId&&c.id!==visibleId)continue;
    const screenX=c.flagPosition.x-camera.x;
    const screenY=c.flagPosition.y-camera.y;
    if(c.id===activeId){
      const interactionX=c.interactionPosition.x-camera.x;
      const interactionY=c.interactionPosition.y-camera.y;
      ctx.save();
      ctx.globalAlpha=.55+.25*Math.sin(time*.008);
      ctx.fillStyle='#d7b1ff';
      ctx.fillRect(interactionX-22,interactionY-5,44,4);
      ctx.fillStyle='#efe1ff';
      ctx.fillRect(interactionX-10,interactionY-9,20,4);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(screenX,screenY);
    const discoveredFlag=discovered.includes(c.id);
    if(c.id!=='home'){
      drawPlanetFlag(ctx,c,time,discoveredFlag,c.id===activeId);
      ctx.restore();
      continue;
    }
    if(c.id===activeId){
      ctx.globalAlpha=.35+.18*Math.sin(time*.008);
      ctx.fillStyle='#d9b3ff'; ctx.beginPath(); ctx.arc(0,-58,44,0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=1;
    }
    ctx.fillStyle='#4a3325'; ctx.fillRect(-13,-3,27,5);
    ctx.fillStyle='#7a5030'; ctx.fillRect(-4,-96,8,96);
    ctx.fillStyle='#a47a4d'; ctx.fillRect(-2,-94,3,94);
    ctx.fillStyle='#3d2b20'; ctx.fillRect(-8,-101,16,7);
    const wave=Math.sin(time*.004+c.flagPosition.x)*4;
    const style=flagStyles[c.id]||flagStyles.home;
    ctx.fillStyle=discoveredFlag?style.discovered:style.base;
    ctx.beginPath();
    ctx.moveTo(4,-96);
    ctx.lineTo(52+wave,-88);
    ctx.lineTo(48+wave,-58);
    ctx.lineTo(4,-66);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle=style.accent;
    ctx.fillRect(8,-92,38,4);
    if(c.id==='about'){
      ctx.fillRect(25,-84,5,13);ctx.fillRect(18,-81,7,5);ctx.fillRect(30,-79,7,5);
    }else if(c.id==='projects'){
      ctx.fillRect(15,-83,15,3);ctx.fillRect(27,-80,3,9);ctx.fillRect(20,-74,18,3);
      ctx.fillRect(13,-84,4,4);ctx.fillRect(35,-75,4,4);
    }else if(c.id==='skills'){
      ctx.fillRect(25,-84,6,16);ctx.fillRect(20,-79,16,6);ctx.fillRect(23,-72,10,3);
    }else if(c.id==='contact'){
      ctx.fillRect(20,-83,8,8);ctx.fillRect(31,-81,3,4);ctx.fillRect(36,-85,3,12);
      ctx.fillRect(14,-76,4,3);
    }

    ctx.font='900 11px monospace';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    const label=c.name;
    const labelWidth=Math.max(58,ctx.measureText(label).width+18);
    ctx.fillStyle='#171329'; ctx.fillRect(-labelWidth/2-2,-132-labelWidth*0.02,labelWidth+4,24);
    ctx.strokeStyle='#80659c'; ctx.lineWidth=2;
    ctx.strokeRect(-labelWidth/2,-130-labelWidth*0.02,labelWidth,20);
    ctx.fillStyle='#fff0d2';
    ctx.fillText(label,0,-120-labelWidth*0.02);
    ctx.restore();
  }
}