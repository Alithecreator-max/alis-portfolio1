import {Game} from './game.js?v=20261211-welcome1';

const game=new Game();
const musicToggle=document.querySelector('#music-toggle');
const musicVolume=document.querySelector('#music-volume');
const musicVolumeValue=document.querySelector('#music-volume-value');
function updateMusicControls(){
  const enabled=game.audio.musicEnabled;
  musicToggle.textContent=`MUSIC ${enabled?'ON':'OFF'}`;
  musicToggle.setAttribute('aria-pressed',String(enabled));
  musicToggle.setAttribute('aria-label',`Turn background music ${enabled?'off':'on'}`);
  musicVolume.value=String(game.audio.musicVolume);
  musicVolumeValue.textContent=`${Math.round(game.audio.musicVolume*100)}%`;
}
updateMusicControls();
const start=document.querySelector('#start-button');
start.addEventListener('click',()=>{
  game.audio.ensure();
  game.audio.startMusic();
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
  game.ui.selectProjectTab(tab.dataset.projectTab);
});
document.querySelector('#panel-close').addEventListener('click',()=>game.closeCheckpoint());
document.querySelector('#mute-button').addEventListener('click',e=>{
  const enabled=game.audio.toggle(); e.currentTarget.textContent=enabled?'♪':'×';
  e.currentTarget.setAttribute('aria-label',enabled?'Mute sound effects':'Enable sound effects');
});
document.querySelector('#pause-menu-mute').addEventListener('click',e=>{
  const enabled=game.audio.toggle(); e.currentTarget.textContent=`SFX: ${enabled?'ON':'OFF'}`;
});
musicToggle.addEventListener('click',()=>{
  game.audio.toggleMusic();
  updateMusicControls();
});
musicVolume.addEventListener('input',event=>{
  game.audio.setMusicVolume(event.currentTarget.value);
  musicVolumeValue.textContent=`${Math.round(game.audio.musicVolume*100)}%`;
});

function orientationHint(){
  document.querySelector('#rotation-hint').classList.toggle('hidden',!(matchMedia('(pointer: coarse)').matches&&innerHeight>innerWidth));
}
addEventListener('resize',orientationHint);
orientationHint();