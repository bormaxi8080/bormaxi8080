import {chromium,webkit} from 'playwright'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {projects,events,profile,images} from './model.mjs'
const browser=await (process.env.WEBKIT?webkit:chromium).launch(process.env.CHROME?{executablePath:process.env.CHROME}:{})
const tab=await browser.newPage({viewport:{width:1180,height:950}})
const errors=[]
tab.on('pageerror',e=>errors.push(e.message))
tab.on('requestfailed',r=>{if(!r.failure().errorText.includes('ABORT'))errors.push(r.url())})
tab.setDefaultTimeout(12000)
const base=pathToFileURL('_site/index.html').href
const go=async hash=>{
 await tab.goto(base+'#'+hash)
 await tab.waitForFunction(hash=>document.getElementById('main').dataset.route==='#'+hash,hash)
 await tab.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
}
const fit=async()=>assert(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),tab.url())
fs.mkdirSync('.qa',{recursive:true})
try{
 await go('home')
 await tab.waitForSelector('.tile')
 assert.equal(await tab.locator('.os-network a').count(),7)
 assert.equal(await tab.locator('.hub-card h3 a').count(),6)
 assert.equal(await tab.locator('.hub-card .source').count(),6)
 assert.ok(await tab.locator('.update').count()>=3)
 await tab.screenshot({path:'.qa/home.png'})
 await tab.click('#theme')
 await tab.click('[href="#projects"]')
 await tab.waitForSelector('main[data-route="#projects"] #search')
 await tab.fill('#search','OCR')
 assert.equal(await tab.locator('.row').count(),1)
 await tab.click('.row')
 await tab.waitForSelector('.case')
 await go('project/ufo')
 await tab.click('.shots button:first-child')
 await tab.waitForSelector('dialog[open]')
 await tab.keyboard.press('Escape')
 await tab.click('#theme')
 for(const w of projects){
  await go('project/'+w.id)
  assert.equal(await tab.textContent('.case h1'),w.name)
 }
 await tab.click('.os-tabs a[href="#editorial-policy"]')
 await tab.waitForSelector('article.policy')
 assert.equal(await tab.textContent('.policy h1'),'OSINTech Editorial Policy')
 assert.equal(await tab.locator('.policy ol li').count(),6)
 assert.equal(await tab.locator('.policy a[href="'+profile.contacts.LinkedIn+'"]').count(),1)
 assert.match(await tab.innerText('.policy'),/Unpaid collaboration/)
 await go('connections/oriol')
 await tab.waitForSelector('.linked')
 await tab.click('.linked a')
 await go('history')
 assert.equal(await tab.locator('.entry').count(),events.length)
 await tab.click('#years button')
 await tab.waitForSelector('#years button[aria-pressed=true]')
 assert.equal(await tab.locator('.entry').count(),events.filter(e=>e.year<=2015).length)
 await go('history?view=index')
 assert.equal(await tab.locator('.os-hist').count(),events.length)
 await go('history?view=gallery')
 assert.equal(await tab.locator('.tile').count(),events.length)
 await go('projects?view=grid')
 assert.equal(await tab.locator('.tile').count(),projects.length)
 await tab.setViewportSize({width:1050,height:800})
 await tab.locator('.tile img').evaluateAll(list=>Promise.all(list.map(im=>{im.loading='eager';return im.decode()})))
 await tab.screenshot({path:'.qa/cards.png',fullPage:true})
 // A narrow left column can swallow the copy without overflowing the page.
 await go('projects')
 for(const width of [320,355,356,360,375,390,414,430,610,611,740,741,768,1024,1130,1440]){
  await tab.setViewportSize({width,height:860})
  const rows=await tab.locator('.row').evaluateAll(items=>items.map(row=>{
   const rect=selector=>row.querySelector(selector).getBoundingClientRect()
   const box=row.getBoundingClientRect()
   const img=rect('img'), title=rect('strong'), copy=rect('.os-fine'), status=rect('.os-access')
   const size=document.querySelector('#os-workbench').clientWidth
   const aligned=title.left>=img.right && status.left>=img.right
   const fits=size<=355
    ? copy.width>=box.width-1 && copy.top>=Math.max(img.bottom,status.bottom)-1
    : copy.left>=img.right && (size>740 || (copy.right>=box.right-1 && status.top>=copy.bottom-1))
   return {name:row.textContent,ok:aligned && fits && row.scrollWidth<=row.clientWidth+1}
  }))
  assert.equal(rows.length,projects.length)
  for(const row of rows)assert(row.ok,width+'px: '+row.name)
 }
 await tab.setViewportSize({width:390,height:860})
 await tab.hover('.row:first-child')
 assert.equal(await tab.locator('.row:first-child strong').evaluate(el=>getComputedStyle(el).textDecorationLine),'underline')
 assert.equal(await tab.locator('.row:first-child').evaluate(el=>getComputedStyle(el).textDecorationLine),'none')
 for(const width of [320,390,768,1130]){
  await tab.setViewportSize({width,height:860})
  for(const route of ['home','projects','projects?view=grid','history','history?view=index','history?view=gallery','connections/theoa','project/sco','about','editorial-policy']){
   await go(route);await fit()
   if(width===390&&route==='home')await tab.screenshot({path:'.qa/phone.png'})
  }
 }
 for(const href of [...Object.values(profile.contacts),profile.support])assert(await tab.locator('footer a[href="'+href+'"]').count(),href)
 for(const file of images)assert(await tab.evaluate(async file=>{const img=new Image();img.src='img/'+file;await img.decode();return img.naturalWidth>0},file),file)
 assert.deepEqual(errors,[])
 console.log('All cases, history modes, navigation, contacts, images and responsive checks passed.')
}finally{await browser.close()}
