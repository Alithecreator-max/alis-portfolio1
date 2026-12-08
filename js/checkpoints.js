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