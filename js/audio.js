export class AudioManager {
  constructor(){ this.enabled=true; this.ctx=null; }
  ensure(){ if(!this.ctx) this.ctx=new (window.AudioContext||window.webkitAudioContext)(); if(this.ctx.state==='suspended') this.ctx.resume(); }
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