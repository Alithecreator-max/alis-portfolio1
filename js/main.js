import {Game} from './game.js';

const game=new Game();
const start=document.querySelector('#start-button');
start.addEventListener('click',()=>{
  game.audio.ensure();
  game.start();
});

document.querySelector('#pause-button').addEventListener('click',()=>game.togglePause());
document.querySelector('#resume-button').addEventListener('click',()=>game.resume());
document.querySelector('#restart-button').addEventListener('click',()=>game.restart());
document.querySelector('#main-menu-button').addEventListener('click',()=>game.mainMenu());
document.querySelector('#close-teleport-map').addEventListener('click',()=>game.closeTeleportMap());
document.querySelectorAll('.map-marker').forEach(marker=>{
  marker.addEventListener('click',()=>{
    marker.classList.add('selected');
    game.closeTeleportMap();
    setTimeout(()=>{ marker.classList.remove('selected'); game.remoteTeleport(marker.dataset.location); },180);
  });
});
document.addEventListener('click',event=>{
  const tab=event.target.closest('[data-project-tab]');
  if(!tab)return;
  document.querySelectorAll('[data-project-tab]').forEach(button=>button.classList.toggle('active',button===tab));
  document.querySelectorAll('[data-project-slide]').forEach(slide=>{
    slide.classList.toggle('hidden',slide.dataset.projectSlide!==tab.dataset.projectTab);
  });
});
document.querySelector('#panel-close').addEventListener('click',()=>game.closeCheckpoint());
document.querySelector('#mute-button').addEventListener('click',e=>{
  const enabled=game.audio.toggle(); e.currentTarget.textContent=enabled?'♪':'×';
});
document.querySelector('#pause-menu-mute').addEventListener('click',e=>{
  const enabled=game.audio.toggle(); e.currentTarget.textContent=`SOUND: ${enabled?'ON':'OFF'}`;
});

function orientationHint(){
  document.querySelector('#rotation-hint').classList.toggle('hidden',!(matchMedia('(pointer: coarse)').matches&&innerHeight>innerWidth));
}
addEventListener('resize',orientationHint);
orientationHint();