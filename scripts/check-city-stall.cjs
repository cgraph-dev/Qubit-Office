const assert=require('node:assert/strict');
const launch=require('./city-browser.cjs');
(async()=>{
 const server=await (await import('vite')).createServer({server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'});
 await server.listen();
 const browser=await launch();
 try{
  const page=await browser.newPage();
  await page.route('**/studio-check',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}));
  await page.goto(server.resolvedUrls.local[0]+'studio-check');
  const frames=await page.evaluate(async()=>{
    const {lounge}=await import('/src/ui/town/lounge.ts');
    const sheet=document.createElement('canvas'),room=document.createElement('canvas');
    room.width=384;room.height=336;
    sheet.width=720;sheet.height=252;
    document.body.append(sheet);
    const out=sheet.getContext('2d');out.imageSmoothingEnabled=false;
    const c=room.getContext('2d',{willReadFrequently:true});
    return [-1,520,1120,2200,-1].map((phase,i)=>{
      const step=phase<0?undefined:{pose:'private',phase,duration:2400,at:[19,4]};
      lounge(c,'hotel',1000+i,step,'wash',{seed:i},['','crystal']);
      out.drawImage(room,286,163,36,63,i*144,0,144,252);
      return c.getImageData(288,196,32,28).data.join(',');
    });
  });
  assert.equal(frames[0],frames[4]);
  assert.equal(new Set(frames).size,4);
  await page.locator('canvas').screenshot({path:(process.env.CITY_FRAMES||'/tmp')+'/stall.png'});
 }finally{await browser.close();await server.close()}
})();
