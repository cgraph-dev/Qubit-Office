// Grids are anchored at the paws so the same sprite can travel between scenes.
export const familiars = [
  ['','#000000',[]],
  ['Miso','#faac54',['d.....d','dad.ddd','daaaaad','dhdadhd','daawaad','.dwwwd.','.daaad.','.dd.dd.']],
  ['Lumi','#70e7ef',['..ddd..','.dhhad.','dhaaaad','dadadad','daaaaad','dawwwad','daaaaad','dd.d.dd']],
  ['Pip','#bc9aff',['dd...dd','dad.dad','daaaaad','dwwawwd','dwdawdw','.aawaad','.dwwwd.','..ddd..']],
  ['Kiwi','#96da6c',['....dd.','..ddad.','...dd..','..ddd..','.dhhad.','dadadad','daawaad','.ddddd.']],
  ['Ember','#f67959',['d.....d','dd...dd','dad.dad','daaaaad','dwdadwd','.dwwwd.','.daaad.','.dd.dd.']],
  ['Echo','#9385e8',['.......','d.....d','dd...dd','dad.dad','daaaaad','dwdadwd','.dwwwd.','..ddd..']],
  ['Mochi','#ffc0ce',['.d...d.','dad.dad','dad.dad','dwwwwwd','dwdwdwd','dwwawwd','.dwwwd.','.dd.dd.']],
  ['Bolt','#54d9fb',['...a...','...d...','.ddddd.','dhaaahd','ddadadd','dwhhhwd','.dwwwd.','.dd.dd.']],
  ['Basil','#96d885',['.......','dd...dd','dwd.dwd','dwdddwd','daaaaad','dadddad','.dwwwd.','dd...dd']],
  ['Coral','#ff8876',['..ddd..','.dhhad.','dhaaaad','dawawad','dadadad','daawaad','dadadad','d.d.d.d']],
] as const;
export function familiar(c:CanvasRenderingContext2D,id:number,x:number,y:number,time:number,still:boolean,castAge=Infinity){
  if(!id||!familiars[id])return;
  const [,a,rows]=familiars[id], phase=still?0:time*6+id;
  const colors={a,d:'#20203e',w:'#fff4cf',h:'#dbffff'};
  c.save();
  c.translate(Math.round(x),Math.round(y));
  c.fillStyle='#10143552';c.fillRect(-6,-2,12,3);
  const flying=id===2||id===3||id===6||id===8||id===10;
  // A single short response to casting. No pet-owned timers or particle arrays.
  const pulse=!still && castAge>=0 && castAge<.54 ? Math.sin(Math.PI*castAge/.54) : 0;
  if(pulse>0){
    c.globalAlpha=.6*pulse;c.fillStyle=a;
    for(let i=0;i<6;i++){
      const angle=i*Math.PI/3+castAge*2;
      const r=9+castAge*17;
      c.fillRect(Math.round(Math.cos(angle)*r),Math.round(Math.sin(angle)*r)-15,2,2);
    }
    c.globalAlpha=1;
    c.translate(0,-Math.round(6*pulse));
  }
  c.translate(-7,-16-(flying?6:0)-Math.round(Math.abs(Math.sin(phase))*2));
  if(id===6||id===3){
    for(const dir of [-1,1])for(let i=0;i<3;i++){
      c.fillStyle=i===2?colors.d:a;
      c.fillRect(6+dir*(8+2*i),8+Math.round(i*Math.sin(phase*2)),2,6-i);
    }
  }else if(id===1||id===5){
    c.fillStyle=a;c.fillRect(-3,10,7,4);c.fillRect(-4,7,3,6);
    c.fillStyle=colors.w;c.fillRect(-4,5+Math.round(Math.sin(phase)),3,3);
  }
  if(id===8){
    c.fillStyle=a;
    c.fillRect(4,17,2,still?2:3+Math.round(Math.sin(phase*3)));
    c.fillRect(8,17,2,still?2:3-Math.round(Math.sin(phase*3)));
  }

  rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){
    if(row[i]==='.')continue;
    const offset=id===10 && j===7 && !still?Math.round(Math.sin(phase+i)*2):0;
    c.fillStyle=colors[row[i] as keyof typeof colors];c.fillRect(2*i,2*j+offset,2,2);
  }});
  c.restore();
}
