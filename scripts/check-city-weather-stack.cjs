// Exercise actual UI switches, weather and the moving map in the built client.
const {chromium}=require('playwright-core');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const out=process.env.CITY_FRAMES||'/tmp/weather-stack';
const origin=process.env.CITY_URL||'http://127.0.0.1:17923';
const skies=['clear','rain','snow','leaves','fireflies','clouds','fog'];

(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const errors=[];
    for(const sky of skies){
      if(process.argv.length>2 && !process.argv.slice(2).includes(sky))continue;
      const page=await browser.newPage({viewport:{width:1280,height:800}});
      page.on('pageerror',err=>errors.push(err.stack || err.message));
      await page.addInitScript(mode=>localStorage.setItem('qubit-city-local-weather',mode),sky);
      await page.goto(origin+'/?mock=1&city=1&sessions=6&lang=en&seed=2&hora=23');
      await page.locator('.town-terrain canvas').first().waitFor();
      const seen=new Set();
      const label={clear:'Clear skies',rain:'Rain',snow:'Snow',leaves:'Autumn leaves',fireflies:'Fireflies',clouds:'Cloudy',fog:'Fog'}[sky];
      await page.locator('.town-settings').click();
      await page.waitForFunction(text=>document.querySelector('.town-finder > div')?.textContent.includes(text),label);
      for(let i=0;i<32;i++){
        const state=await page.evaluate(async mask=>{
          const $=s=>document.querySelector(s);
          const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
          const toggle=(el,attr,bit)=>{
            if(el.getAttribute(attr)!==String(Boolean(mask&bit))) el.click();
          };
          const labels=$('.ui-map-labels'), feed=$('.ui-feed__head [aria-expanded]');
          const tools=$('.town-tools');
          if(tools.matches(':popover-open')) tools.hidePopover();
          toggle(labels,'aria-pressed',1);
          toggle(feed,'aria-expanded',2);
          $('.town-settings').click();
          const motion=$('.town-motion input');
          if(motion.checked!==Boolean(mask&4)) motion.click();
          const sparse=[...tools.querySelectorAll('button')].find(el=>el.textContent==='Fewer particles');
          toggle(sparse,'aria-pressed',8);
          if(mask&16){
            const input=$('.town-finder input');
            input.value='hospital';
            input.dispatchEvent(new Event('input',{bubbles:true}));
          }else tools.hidePopover();
          await frame(); await frame();
          const open=tools.matches(':popover-open');
          if(open){
            const target=$('.town-finder [data-visit=hospital]');
            const r=target.getBoundingClientRect();
            if(!target.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))throw Error('obscured result '+mask);
          }
          const canvas=$('.town-terrain canvas');
          if(!canvas.width||!canvas.height)throw Error('empty map');
          return Number($('.town-terrain').classList.contains('labels'))+
            2*Number(feed.getAttribute('aria-expanded')==='true')+4*Number(motion.checked)+
            8*Number(sparse.getAttribute('aria-pressed')==='true')+16*Number(open);
        },i);
        assert.equal(state,i,sky+' state '+i);
        seen.add(state);
        if([0,19,31].includes(i))await page.screenshot({path:out+'/'+sky+'-'+i+'.jpg',quality:90});
      }
      assert.equal(seen.size,32);
      await page.close();
      console.log(sky,seen.size);
    }
    assert.deepEqual(errors,[]);
  } finally {await browser.close();}
})();
