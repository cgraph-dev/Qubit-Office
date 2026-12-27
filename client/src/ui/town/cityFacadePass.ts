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
  if(['hospital','police','tower','tech'].includes(id)) return;
  c.save();
  c.globalCompositeOperation='source-atop';
  const top = 18;
  c.beginPath();c.rect(8,top,84,94-top);c.clip();
  const tint=colors[id]??'#d8ffff';
  const sweep=c.createLinearGradient(10,20,86,86);
  sweep.addColorStop(0,tint+'22');sweep.addColorStop(.42,tint+'00');sweep.addColorStop(1,'#111a35'+'18');
  c.fillStyle=sweep;c.fillRect(8,18,84,76);
  c.globalAlpha=.3;c.fillStyle='#07152f';
  c.fillRect(8,92,84,1.4);
  c.globalAlpha=.25;c.fillStyle='#fff4c4';
  for(const x of [18,46,74])c.fillRect(x,84,4,1);
  c.restore();
}
