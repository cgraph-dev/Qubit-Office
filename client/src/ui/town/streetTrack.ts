// Flatten each authored segment once, then walk the polyline at unit arc length.
// The fleet uses sample indices for both timing and wheel direction.
export function track(d: string) {
  const tokens = d.match(/[A-Za-z]|-?\d+(?:\.\d+)?/g)!;
  let i = 0, x = 0, y = 0, distance = 0;
  const read = () => Number(tokens[i++]);
  if (tokens[i++] !== 'M') throw Error('Missing lane origin');
  const startX = x = read(), startY = y = read();
  const points = [{x, y, angle:0}];
  function line(a:number, b:number) {
    const dx = a-x, dy = b-y, length = Math.hypot(dx,dy);
    while (points.length <= distance + length) {
      const t = (points.length-distance)/length;
      const u = x+t*dx, v = y+t*dy, prev = points[points.length-1];
      prev.angle = Math.atan2(v-prev.y,u-prev.x);
      points.push({x:u,y:v,angle:0});
    }
    distance += length;
    x=a; y=b;
  }
  while (i<tokens.length) {
    const op = tokens[i++];
    if (op==='H') line(read(),y);
    else if (op==='V') line(x,read());
    else if (op==='Z') line(startX,startY);
    else if (op==='L') line(read(),read());
    else if (op==='Q'||op==='C') {
      const ox=x, oy=y, a=read(), b=read(), c=read(), e=read();
      const u=op==='C'?read():c, v=op==='C'?read():e;
      for(let j=1;j<=64;j++){
        const t=j/64, s=1-t;
        if(op==='Q')line(s*s*ox+2*s*t*a+t*t*u,s*s*oy+2*s*t*b+t*t*v);
        else line(s**3*ox+3*s*s*t*a+3*s*t*t*c+t**3*u,s**3*oy+3*s*s*t*b+3*s*t*t*e+t**3*v);
      }
    } else throw Error('Unsupported lane command '+op);
  }
  points.pop();
  return points;
}

// Use the same centreline samples as the road markings. A coarse index
// keeps canopy checks local, independent of canvas hit-test behaviour.
export function roadClearance(roads:readonly string[]) {
  const size=32;
  const buckets=new Map<number,{x:number;y:number}[]>();
  const key=(x:number,y:number)=>x+65536*y;
  for(const path of roads)for(const part of path.split(/(?=M)/)){
    const samples=track(part);
    for(let i=0;i<samples.length;i+=3){
      const p=samples[i],k=key(Math.floor(p.x/size),Math.floor(p.y/size));
      let list=buckets.get(k);
      if(!list)buckets.set(k,list=[]);
      list.push(p);
    }
  }
  return (x:number,y:number,radius:number,height:number)=>{
    const top=y-height;
    // Allow two units for the gap between samples and the end of a run.
    const r=radius+2;
    for(let a=Math.floor((x-r)/size);a<=(x+r)/size;a++){
      for(let b=Math.floor((top-r)/size);b<=(y+r)/size;b++){
        const points=buckets.get(key(a,b));
        if(!points)continue;
        for(const p of points){
          const dy=Math.max(0,top-p.y,p.y-y);
          if((p.x-x)**2+dy*dy<=r*r)return true;
        }
      }
    }
    return false;
  };
}
