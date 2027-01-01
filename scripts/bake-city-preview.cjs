// Bake only the procedural island raster. No agents, account data or UI.
const {chromium}=require('playwright-core');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const page=await browser.newPage({serviceWorkers:'block'});
  await page.goto('http://127.0.0.1:4747/?mock=1&city=demo&sessions=1&seed=2&hora=13&lang=en');
  const data=await page.evaluate(async()=>{
    const cache=await caches.open('qubit-city-land-v1');
    for(let i=0;i<600;i++){
      const req=(await cache.keys()).find(r=>new URL(r.url).searchParams.get('terrain')==='island');
      if(req){
        const image=await createImageBitmap(await (await cache.match(req)).blob());
        const c=document.createElement('canvas');
        c.width=image.width;c.height=image.height;
        c.getContext('2d').drawImage(image,0,0);
        return c.toDataURL('image/webp',.94).split(',')[1];
      }
      await new Promise(resolve=>setTimeout(resolve,150));
    }
    throw Error('No live atlas in production demo cache');
  });
  fs.writeFileSync('client/src/assets/island-preview.webp',Buffer.from(data,'base64'));
 }finally{await browser.close()}
})();
