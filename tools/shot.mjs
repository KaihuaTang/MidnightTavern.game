import {chromium} from 'playwright';
import fs from 'node:fs';
const [name='main',raw='',code='',res='1440x810',rawDelay='850']=process.argv.slice(2);
const [width,height]=res.split('x').map(Number);
const browser=await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--disable-backgrounding-occluded-windows']});
try{
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
 page.on('pageerror',e=>console.log('error',e));
 page.on('console',m=>{if(m.type()!=='debug')console.log(m.type(),m.text().slice(0,1400))});
 page.on('requestfailed',r=>console.log('requestfailed',r.url().slice(0,130)));
 const url=raw.startsWith('file:')||raw.startsWith('http')?raw:'http://127.0.0.1:4188/'+raw;
 await page.goto(url,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.midnight?.ready||document.getElementById('boot')?.innerText.includes('·'),{},{timeout:12000});
 if(code)console.log(await page.evaluate(async code=>await eval('(async (a)=>{'+code+'})(window.midnight)'),code));
 await page.waitForTimeout(+rawDelay);
 await page.screenshot({path:'.work/'+name+'.png',timeout:15000});
 console.log(await page.evaluate(()=>({screen:window.midnight?.place,clock:window.midnight?.clock,scene:window.midnight?.world?.real,faces:window.midnight?.world?.renderer?.info.render.triangles})));
}finally{await browser.close()}
