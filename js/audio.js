export class AudioManager {
  constructor(){
    this.enabled=true;
    this.ctx=null;
    const savedMusicEnabled=localStorage.getItem('ali-portfolio-music-enabled');
    const savedMusicVolume=localStorage.getItem('ali-portfolio-music-volume');
    const parsedVolume=savedMusicVolume===null?NaN:Number(savedMusicVolume);
    this.musicEnabled=savedMusicEnabled===null||savedMusicEnabled==='true';
    this.musicVolume=Number.isFinite(parsedVolume)?Math.max(0,Math.min(1,parsedVolume)):.35;
    this.music=new Audio(new URL('../assets/audio/flowerbed_fields.ogg',import.meta.url));
    this.music.loop=true;
    this.music.preload='auto';
    this.music.volume=this.musicVolume;
  }
  ensure(){ if(!this.ctx) this.ctx=new (window.AudioContext||window.webkitAudioContext)(); if(this.ctx.state==='suspended') this.ctx.resume(); }
  startMusic(){
    if(!this.musicEnabled||!this.music.paused)return;
    const playback=this.music.play();
    if(playback)playback.catch(error=>console.warn('Background music could not start:',error));
  }
  toggleMusic(){
    this.musicEnabled=!this.musicEnabled;
    localStorage.setItem('ali-portfolio-music-enabled',String(this.musicEnabled));
    if(this.musicEnabled)this.startMusic();else this.music.pause();
    return this.musicEnabled;
  }
  setMusicVolume(value){
    this.musicVolume=Math.max(0,Math.min(1,Number(value)));
    this.music.volume=this.musicVolume;
    localStorage.setItem('ali-portfolio-music-volume',String(this.musicVolume));
  }
  tone(freq,duration=.12,type='square',volume=.025){
    if(!this.enabled)return; this.ensure();
    const o=this.ctx.createOscillator(), g=this.ctx.createGain();
    o.type=type; o.frequency.value=freq; g.gain.setValueAtTime(volume,this.ctx.currentTime); g.gain.exponentialRampToValueAtTime(.001,this.ctx.currentTime+duration);
    o.connect(g); g.connect(this.ctx.destination); o.start(); o.stop(this.ctx.currentTime+duration);
  }
  jump(){this.tone(260,.09,'square',.018);setTimeout(()=>this.tone(390,.08,'square',.012),55)}
  interact(){this.tone(520,.12,'triangle',.025)}
  teleport(){this.tone(330,.24,'sine',.035);setTimeout(()=>this.tone(660,.22,'triangle',.025),120)}
  toggle(){this.enabled=!this.enabled;return this.enabled}
}