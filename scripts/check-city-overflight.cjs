// Observe real canvas calls in the built client. At the end of the paint task
// the aircraft must still be in front of the full-viewport street glow cache.
const { chromium } = require('playwright-core');
const fs = require('node:fs/promises');
const assert = require('node:assert/strict');

const load = require('tsx/cjs/api').require;
const { lots, width, height } = load('../client/src/ui/town/harbor.ts', __filename);
const { flight } = load('../client/src/art/town/flight.ts', __filename);
async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page=await browser.newPage({viewport:{width:1600,height:850},serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.clock.setFixedTime(new Date('2026-12-21T23:00:00+02:00'));
    await page.addInitScript(()=>{
      const proto=CanvasRenderingContext2D.prototype;
      const {ellipse,drawImage}=proto;
      const glow=new WeakMap();
      proto.drawImage=function(...args){
        const [img,x,y]=args;
        if(args.length===3 && !x && !y && img instanceof HTMLCanvasElement &&
            img.width===this.canvas.width && img.height===this.canvas.height && img.width>500){
          glow.set(this,img);
          queueMicrotask(()=>glow.delete(this));
        }
        return drawImage.apply(this,args);
      };
      proto.ellipse=function(...args){
        if(args[2]===33 && args[3]===5 && this.canvas.isConnected && !window.overflight){
          const m=this.getTransform();
          // Recover the aircraft center from its rotated shadow transform.
          const x=m.e-25*Math.hypot(m.a,m.c),y=m.f-47*Math.hypot(m.b,m.d);
          if(x>210&&x<this.canvas.width-210&&y>130&&y<this.canvas.height-130&&m.a>2){
            const cache=glow.get(this);
            if(!cache)window.outOfOrder=true;
            else{
              const patch=cache.getContext('2d').getImageData(x-70,y-24,140,48);
              if(patch.data.some((v,i)=>i%4===3&&v>165))queueMicrotask(()=>{
                const crop=document.createElement('canvas');
                crop.width=420;crop.height=260;
                crop.getContext('2d').drawImage(this.canvas,Math.round(210-x),Math.round(130-y));
                window.overflight=crop.toDataURL();
              });
            }
          }
        }
        return ellipse.apply(this,args);
      };
    });
    await page.goto((process.env.CITY_URL||'http://127.0.0.1:4747')+'/?mock=1&city=1&hora=23&lang=en');
    const map=page.locator('.town-map');
    await map.waitFor();
    await page.locator('.ui-town-loading').waitFor({state:'detached'});
    const r=await page.locator('.town-terrain').boundingBox();
    // Frame the inbound flight over downtown using the live airport geometry.
    const target=flight(1,lots.airport,width);
    await map.evaluate((el,{r,u,v})=>{
      const view=el.getBoundingClientRect();
      const cx=view.x+view.width/2, cy=view.y+view.height/2;
      const n=10,z=1.18**n;
      const clientX=cx+(r.x+r.width*u-cx)*z/(z-1);
      const clientY=cy+(r.y+r.height*v-cy)*z/(z-1);
      for(let i=0;i<n;i++)el.dispatchEvent(new WheelEvent('wheel',{clientX,clientY,deltaY:-1}));
    },{r,u:target.x/width,v:target.y/height});
    await page.waitForFunction(()=>window.overflight||window.outOfOrder,null,{timeout:100000});
    assert.deepEqual(errors,[]);
    const image=await page.evaluate(()=>window.overflight);
    assert(image,'Street glow was not drawn before the aircraft');
    if(process.argv[2])await fs.writeFile(process.argv[2],Buffer.from(image.split(',')[1],'base64'));
    console.log('Aircraft above lit street in Chrome');
  } finally {await browser.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
