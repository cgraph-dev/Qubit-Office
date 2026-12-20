import {chromium} from 'playwright-core';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const out=process.env.CITY_VISUAL_OUT??'/tmp/city-sun';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
  const seen=new Set();
  for(const [name,time,sky,theme] of [
    ['predawn','06:53','','christmas'],['sunrise','07:48','','none'],
    ['morning','09:05','','none'],['noon','12:15','','none'],
    ['rain','12:15','rain','none'],['sunset','16:25','','none'],
    ['dusk','17:10','','none'],['midnight','23:55','','none'],
    ['christmas','23:55','','christmas']
  ]){
    const p=await browser.newPage({viewport:{width:1600,height:920},timezoneId:'Europe/Bucharest'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.clock.setFixedTime(new Date('2026-12-20T'+time+':00+02:00'));
    await p.addInitScript(({theme,sky})=>{
      localStorage.setItem('qubit-office:prefs',JSON.stringify({theme,daylight:'auto'}));
      localStorage.setItem('qubit-city-local-weather',sky||'clear');
    },{theme,sky});
    await p.goto('http://127.0.0.1:4747/?mock=1&sessions=9&seed=2&city=0&speed=0.01');
    await p.locator('.ui-btn-town').waitFor({timeout:15000});
    await p.waitForTimeout(1000);
    await p.keyboard.press('o');
    await p.waitForTimeout(450);
    await p.locator('.ui-btn-town').click();
    const town=p.locator('dialog.town:not(.subway):visible').first();
    await town.waitFor({timeout:10000});
    await p.waitForTimeout(650);
    const shot=await town.screenshot({path:out+'/'+name+'.png'});
    seen.add(shot.toString('base64'));
    await town.locator('button[data-place="island"]').press('Enter');
    const canvas=town.locator('canvas.town-native');
    await canvas.waitFor({timeout:10000});
    await p.waitForTimeout(550);
    await canvas.screenshot({path:out+'/'+name+'-room.png'});
    assert.deepEqual(errors,[]);
    await p.close();
    console.log(name);
  }
  assert.equal(seen.size,9);
}finally{await browser.close()}
