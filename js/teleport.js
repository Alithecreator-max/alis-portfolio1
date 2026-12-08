export class Teleport {
  constructor() {
    this.active=false; this.state='idle'; this.progress=0; this.destination=null;
    this.onArrive=null; this.onComplete=null; this.timer=0; this.particles=[];
  }
  begin(destination,onArrive,onComplete) {
    if(this.active)return;
    this.active=true; this.state='taking_remote'; this.progress=0; this.destination=destination;
    this.onArrive=onArrive; this.onComplete=onComplete; this.timer=0;
  }
  get remoteVisible() {
    return ['taking_remote','pressing_remote','disappearing','teleporting','reappearing'].includes(this.state);
  }
  get opacity() {
    if(this.state==='disappearing') return Math.max(0,1-this.progress);
    if(this.state==='reappearing') return this.progress;
    if(this.state==='putting_remote_away') return 1;
    return 1;
  }
  update(dt) {
    if(!this.active)return;
    const durations={taking_remote:.38,pressing_remote:.42,disappearing:.48,teleporting:.12,reappearing:.48,putting_remote_away:.38};
    this.timer+=dt; this.progress=Math.min(1,this.timer/durations[this.state]);
    if(this.progress<1)return;
    this.timer=0; this.progress=0;
    if(this.state==='taking_remote') this.state='pressing_remote';
    else if(this.state==='pressing_remote') this.state='disappearing';
    else if(this.state==='disappearing'){
      this.state='teleporting';
      if(this.onArrive) this.onArrive();
      this.createParticles();
    }
    else if(this.state==='teleporting') this.state='reappearing';
    else if(this.state==='reappearing') this.state='putting_remote_away';
    else if(this.state==='putting_remote_away'){
      this.state='idle'; this.active=false;
      if(this.onComplete) this.onComplete();
    }
  }
  createParticles(){
    this.particles=[];
    for(let i=0;i<64;i++) this.particles.push({angle:Math.random()*Math.PI*2,radius:20+Math.random()*70,speed:.4+Math.random()*1.8,life:.55+Math.random()*.45,size:2+Math.random()*4});
  }
  draw(ctx,player,camera) {
    if(!this.active)return;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.save();
    const cx=player.x-camera.x+player.w/2, cy=player.y-camera.y+player.h/2;
    ctx.globalCompositeOperation='lighter';
    const activeEffect=['pressing_remote','disappearing','teleporting','reappearing'].includes(this.state);
    if(activeEffect){
      ctx.fillStyle=`rgba(180,125,255,${.20+.35*Math.sin(this.progress*Math.PI)})`;
      ctx.beginPath(); ctx.arc(cx,cy,34+this.progress*75,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle='rgba(230,195,255,.75)'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.arc(cx,cy,48+this.progress*55,0,Math.PI*2); ctx.stroke();
    }
    this.particles.forEach(p=>{
      p.angle+=p.speed*.04;
      p.radius-=p.speed*.35;
      p.life-=.012;
      const px=cx*Math.cos(p.angle)*0+p.radius*Math.cos(p.angle);
      const py=p.radius*.55*Math.sin(p.angle);
      ctx.fillStyle=`rgba(205,160,255,${Math.max(0,p.life)})`;
      ctx.fillRect(cx+px,cy+py,p.size,p.size);
    });
    ctx.restore();
  }
}