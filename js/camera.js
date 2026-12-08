export class Camera {
  constructor() { this.x=0; this.y=0; }
  follow(player, canvas, worldWidth, worldHeight, dt=1/60) {
    const dpr=Math.min(window.devicePixelRatio||1,2);
    const cssW=canvas.width/dpr, cssH=canvas.height/dpr;
    const targetX=player.x-player.w/2-cssW*.42;
    const easeX=1-Math.pow(.001,dt);
    this.x += (targetX-this.x)*easeX;
    this.x=Math.max(0,Math.min(worldWidth-cssW,this.x));
    const targetY=Math.max(0,player.y-cssH*.66);
    const easeY=1-Math.pow(.004,dt);
    this.y+=(targetY-this.y)*easeY;
    this.y=Math.max(0,Math.min(worldHeight-cssH,this.y));
  }
}