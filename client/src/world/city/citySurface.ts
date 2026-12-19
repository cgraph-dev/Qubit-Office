type C=CanvasRenderingContext2D;

/** Full-city authored surface pass for streets, districts, shoreline and fauna. */
export function drawCitySurface(c:C,w:number,h:number,t:number,reduced:boolean){
  c.save();
  // District light pools keep the map readable at overview zoom.
  for(const [x,y,color,r] of [[.18,.27,'#ffb45c',.23],[.48,.3,'#60e7ff',.2],[.76,.29,'#c79cff',.22],[.34,.66,'#6dffb0',.18]] as const){
    const g=c.createRadialGradient(w*x,h*y,0,w*x,h*y,Math.max(w,h)*r);g.addColorStop(0,color+'20');g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(0,0,w,h);
  }
  // Animated street energy, kept behind labels and characters.
  c.globalAlpha=.32;c.fillStyle='#ffe18a';
  const phase=reduced?0:t*.045;
  for(let i=0;i<18;i++){
    const y=h*(.34+(i%6)*.055), x=((phase*(i%3+1)*70+i*91)% (w+120))-60;
    c.fillRect(x,y,18+(i%4)*8,2);
    if(i%2===0)c.fillRect(w-x-18,y+3,10,1);
  }
  // Shoreline shimmer and tiny authored birds over water and park edges.
  c.globalAlpha=.3;c.fillStyle='#9cf8ff';
  for(let i=0;i<14;i++){const x=((phase*28+i*137)%(w+80))-40,y=h*(.76+(i%5)*.035);c.fillRect(x,y,8,1);c.fillRect(x+4,y-2,1,2);}
  c.globalAlpha=.72;c.strokeStyle='#fff0b0';c.lineWidth=1;
  for(let i=0;i<7;i++){const x=((phase*18+i*211)%(w+60))-30,y=h*(.16+(i%4)*.11);c.beginPath();c.moveTo(x,y);c.lineTo(x+4,y-2);c.lineTo(x+8,y);c.stroke();}
  c.restore();
}
