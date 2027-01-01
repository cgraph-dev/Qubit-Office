const { chromium } = require('playwright-core');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({viewport:{width:1440,height:910},serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:4747/?mock=1&city=demo&lang=en&speed='+(process.env.CITY_SPEED||1)+'&sessions=60&seed=2&hora=13');
    const map=page.locator('dialog.town:not(.subway) .town-map');
    await map.waitFor({timeout:90000});
    await page.waitForTimeout(1700);
    await map.evaluate(el=>{
      const c=el.querySelector('.town-terrain > canvas').getContext('2d');
      const clear=c.clearRect;
      c.clearRect=function(...args){
        window.paints?.push(performance.now());
        return clear.apply(this,args);
      };
    });
    const b=await map.boundingBox();
    const x=b.x+b.width*.55,y=b.y+b.height*.55;
    const cdp=await page.context().newCDPSession(page);
    if(process.env.PROFILE){
      await cdp.send('Profiler.enable');
      await cdp.send('Profiler.start');
    }
    async function sample(name,action){
      await page.evaluate(()=>{
        window.times=[];window.paints=[];
        let last;
        function tick(t){
          if(last)window.times.push(t-last);
          last=t;
          window.frameId=requestAnimationFrame(tick);
        }
        window.frameId=requestAnimationFrame(tick);
      });
      await action();
      const {values,paints}=await page.evaluate(()=>{
        cancelAnimationFrame(window.frameId);
        return {values:window.times.sort((a,b)=>a-b),paints:window.paints.length};
      });
      console.log(name,values.length,'paints',paints,'mean/p95/max ms',...[values.reduce((a,b)=>a+b,0)/values.length,values[Math.floor(values.length*.95)],values.at(-1)].map(n=>n.toFixed(1)));
    }
    for(let i=0;i<3;i++){
      await page.mouse.move(x,y);
      await sample('idle',()=>page.waitForTimeout(1500));
      await sample('zoom',async()=>{
        for(let j=0;j<12;j++){await page.mouse.wheel(0,j<6?-100:100);await page.waitForTimeout(45)}
        await page.waitForTimeout(300);
      });
      await sample('pan',async()=>{
        await page.mouse.down();
        await page.mouse.move(x-415,y-165,{steps:14});
        await page.mouse.move(x,y,{steps:14});
        await page.mouse.up();
        await page.waitForTimeout(250);
      });
    }
    if(process.env.PROFILE){
      const {profile}=await cdp.send('Profiler.stop');
      fs.writeFileSync(process.env.PROFILE,JSON.stringify(profile));
    }
    if(process.env.CITY_FRAMES){
      await page.screenshot({path:process.env.CITY_FRAMES+'/settled.png'});
    }
    if(errors.length)throw Error(errors.join('\n'));
  } finally {await browser.close()}
})();
