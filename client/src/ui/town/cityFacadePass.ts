// A safe citywide facade treatment. It operates inside an already-painted
// building sprite and therefore cannot create geometry outside the silhouette.
const colors:Record<string,string>={
  hall:'#b9f4ff',hospital:'#d8fbff',police:'#bdeeff',hotel:'#d7fff2',
  tower:'#a8f4ff',tech:'#9ef6ff',exchange:'#fff1be',brokerage:'#caffef',
  airport:'#d9ffff',base:'#e4f2ff',depot:'#d9f4ff',fire:'#ffd49a',prison:'#b9dfff',
  theatre:'#ffc3a0',cinema:'#ffd5a1',arcade:'#a9ffff',cabaret:'#ffb5d5',alley:'#a9ffff',
};
export function hqFacadeDetails(c:CanvasRenderingContext2D,id:string){
  // Civic buildings already draw their own pane grids, emergency bands and
  // roof platforms. Applying the generic HQ sweep on top created ghosted
  // mullions and diagonal light beams across hospital and police windows.
  if(id === 'hospital' || id === 'police') return;
  c.save();
  c.globalCompositeOperation='source-atop';
  const top = id === 'hospital' || id === 'police' ? 28 : 18;
  c.beginPath();c.rect(8,top,84,94-top);c.clip();
  const tint=colors[id]??'#d8ffff';
  const sweep=c.createLinearGradient(10,20,86,86);
  sweep.addColorStop(0,tint+'22');sweep.addColorStop(.42,tint+'00');sweep.addColorStop(1,'#111a35'+'18');
  c.fillStyle=sweep;c.fillRect(8,18,84,76);
  // One narrow reflected sweep replaces the old broad beam. It reads as glass
  // reflection while leaving signs, doors and window lights legible.
  c.globalAlpha=.12;c.fillStyle=tint;
  c.beginPath();c.moveTo(16,24);c.lineTo(18,24);c.lineTo(76,82);c.lineTo(74,82);c.closePath();c.fill();
  // Contemporary curtain-wall structure. These restrained bands unify old
  // and new facades without flattening their individual architectural forms.
  c.globalAlpha=.28;c.fillStyle='#07152f';
  for(const x of [20,38,56,74])c.fillRect(x,21,1.15,71);
  c.globalAlpha=.22;c.fillStyle='#d9fbff';
  for(const y of [31,43,55,67,79])c.fillRect(10,y,80,0.8);
  c.globalAlpha=.12;c.fillStyle='#f7ffff';
  for(const x of [23,59,86]){
    c.beginPath();c.moveTo(x,23);c.lineTo(x+2,23);c.lineTo(x+29,84);c.lineTo(x+26,84);c.closePath();c.fill();
  }
  c.globalAlpha=.3;c.fillStyle='#07152f';
  c.fillRect(8,92,84,1.4);
  c.globalAlpha=.25;c.fillStyle='#fff4c4';
  for(const x of [18,46,74])c.fillRect(x,84,4,1);
  c.restore();
}
