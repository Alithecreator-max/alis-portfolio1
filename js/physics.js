export function moveAndCollide(body, dt, platforms, bounds=null) {
  const previousY = body.y;
  const previousVy = body.vy;
  body.x += body.vx * dt;
  resolveHorizontal(body, platforms);
  body.y += body.vy * dt;
  body.grounded = false;
  resolveVertical(body, platforms);
  if(bounds){
    const minX=bounds.minX;
    const maxX=Math.max(minX,bounds.maxX-body.w);
    if(body.x<minX){body.x=minX;if(body.vx<0)body.vx=0}
    else if(body.x>maxX){body.x=maxX;if(body.vx>0)body.vx=0}
  }else{
    body.x = Math.max(30, Math.min(body.worldWidth - body.w - 30, body.x));
  }
  if (body.y > 980) {
    if(bounds){
      body.x=Math.max(bounds.minX,Math.min(bounds.maxX-body.w,body.respawnX??300));
    }else{
      body.x = Math.max(30, body.respawnX ?? 300);
    }
    body.y = 692;
    body.vx = 0;
    body.vy = 0;
    body.grounded = true;
  }
  if (body.grounded && previousVy > 260) body.landTimer = 0.18;
  if (body.grounded) body.jumpCount=0;
}
function intersects(a,b) { return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y; }
function resolveHorizontal(a, platforms) {
  for(const b of platforms) if(intersects(a,b)){
    if(a.vx>0) a.x=b.x-a.w; else if(a.vx<0) a.x=b.x+b.w;
    a.vx=0;
  }
}
function resolveVertical(a, platforms) {
  for(const b of platforms) if(intersects(a,b)){
    if(a.vy>0){ a.y=b.y-a.h; a.vy=0; a.grounded=true; }
    else if(a.vy<0){ a.y=b.y+b.h; a.vy=0; }
  }
}