// One canopy for the beach, estate and offshore sandbars. Bend at the tips.
export function coconut(c: CanvasRenderingContext2D,x:number,y:number,h:number,lean:number,t:number) {
  c.save();
  c.translate(x,y);
  c.scale(h/36,h/36);
  function oval(u:number,v:number,w:number,r:number,color:string,angle=0) {
    c.fillStyle=color;
    c.beginPath();
    c.ellipse(u,v,w,r,angle,0,Math.PI*2);
    c.fill();
  }
  oval(3,0,10,2,'#26263855');
  for(let i=0;i<13;i++){
    const u=lean*5*(i/12)**2, v=-i*2.9;
    oval(u,v,3.8-i*.11,3.1,'#54383a');
    oval(u-.4,v-.65,3-i*.1,2.1,'#ad6139');
    oval(u-1,v-.9,1.1,1.4,'#edab61');
  }
  c.translate(5*lean,-35);
  for(const s of [-1,1]) for(let i=0;i<4;i++){
    const span=[13,21,17,10][i], rise=[14,11,5,0][i];
    // Batch the overlapping leaflets by layer. All tips still bend independently.
    const bend = i * 5 - 3 + Math.sin(t * 1.9 + x + i + s) * 1.6;
    const edge = new Path2D(), blade = new Path2D(), veins = new Path2D();
    for(let k=14;k>=0;k--){
      const f=k/14, u=s*span*f;
      const v=-rise*Math.sin(2.6*f)+bend*f*f;
      const size=.6+Math.sin(f*Math.PI)*3.1;
      edge.moveTo(u,v+1);
      edge.ellipse(u,v+1,1.65,size+1,-s*.52,0,Math.PI*2);
      blade.moveTo(u-.25,v);
      blade.ellipse(u-.25,v,1.2,size,-s*.52,0,Math.PI*2);
      veins.moveTo(u,v-size*.47);
      veins.ellipse(u,v-size*.47,1.1,.55,0,0,Math.PI*2);
    }
    c.fillStyle='#134539'; c.fill(edge);
    c.fillStyle=['#388540','#63a339','#34914a','#227657'][i]; c.fill(blade);
    c.fillStyle=i<2?'#b6d84e':'#8fc847'; c.fill(veins);
    if(i===3) for(const j of [1,3]){
      oval(s*j,2+j%3,1.9,2.3,'#623624');
      oval(s*j-.5,1+j%3,1.2,1.3,'#db9435');
    }
  }
  c.restore();
}
