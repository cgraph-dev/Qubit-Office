import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const page=await browser.newPage({viewport:{width:1680,height:950},locale:'en-US'});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
try{
  await page.addInitScript(()=>{
    localStorage.setItem('qubit-office:prefs',JSON.stringify({bubbles:'all'}));
    const paint=CanvasRenderingContext2D.prototype.fillText;
    window.dialogue={};
    CanvasRenderingContext2D.prototype.fillText=function(text,...args){
      if(this.canvas instanceof HTMLCanvasElement&&['#1d2330','#232a36'].includes(this.fillStyle)&&/500 1[01]\.5px/.test(this.font)){
        const key=this.canvas.dataset.wing?'baked':this.canvas.dataset.venue??'outside';
        window.dialogue[key]=this.getTransform().a;
      }
      return paint.call(this,text,...args);
    };
  });
  await page.goto('http://127.0.0.1:4748/?city=1&lang=en');
  await page.waitForFunction(()=>window.dialogue.outside);
  for(const id of ['prison','cafe','beach']){
    await page.locator('.crew-directory [data-building='+id+']').click();
    await page.locator('.crew-left [data-room$="/scene"]').click();
    await page.waitForFunction(site=>window.dialogue[site],id,{timeout:30000});
    assert.equal(await page.evaluate(site=>window.dialogue[site],id),1);
  }
  assert.equal(await page.evaluate(()=>window.dialogue.baked),undefined);
  assert.deepEqual(errors,[]);
  console.log('Office bubble font and screen-space drawing passed on map and three venues.');
}finally{await browser.close();}
