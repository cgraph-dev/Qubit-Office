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
    for(let k=14;k>=0;k--){
      const f=k/14, u=s*span*f;
      const v=-rise*Math.sin(2.6*f)+(i*5-3+Math.sin(t*1.9+x+i+s)*1.6)*f*f;
      const size=.6+Math.sin(f*Math.PI)*3.1;
      oval(u,v+1,1.65,size+1,'#134539',-s*.52);
      oval(u-.25,v,1.2,size,['#388540','#63a339','#34914a','#227657'][i],-s*.52);
      oval(u,v-size*.47,1.1,.55,i<2?'#b6d84e':'#8fc847');
    }
    if(i===3) for(const j of [1,3]){
      oval(s*j,2+j%3,1.9,2.3,'#623624');
      oval(s*j-.5,1+j%3,1.2,1.3,'#db9435');
    }
  }
  c.restore();
}
