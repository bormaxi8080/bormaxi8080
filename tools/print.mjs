import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
import {profile as p,projects,site,pdf,validate} from './model.mjs'
import assert from 'node:assert/strict'
validate()
const e=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const a=(url,label)=>`<a href="${e(url)}">${e(label)} ↗</a>`
const group=(s)=>`<div class="links">${s}</div>`
const contact=a(p.contacts.LinkedIn,'Contact on LinkedIn')
const links=group(Object.entries(p.contacts).map(([name,url])=>a(url,name)).join(''))
const lead=`<img src="../assets/cover.png" class="cover"><div class="body">
<small>ENGINEERING PORTFOLIO &nbsp; / &nbsp; OSINTECH</small>
<h1>From source to analysis</h1><p class="lead">${e(p.intro)}</p>
<div class="numbers">
<div><b>20+ years</b>Software engineering</div>
<div><b>250 PDFs</b>AI document pilot</div>
<div><b>7 agencies</b>Public archive sources</div></div>
<h2>What I build</h2>
<p>Browser workflows that run across workers. Pipelines that extract and normalize records from pages and PDFs. Research interfaces that let readers check the evidence behind a result.</p>
<p>My background includes databases, backend APIs, infrastructure and more than five years of OSINT and investigative research.</p>
<h2>Get in touch</h2>${links}</div>`
function entry(w){
 return `<article><div><a href="${site}#project/${w.id}"><img src="../assets/portfolio/${w.cover}.png"></a><small>${e(w.status)}</small></div>
 <div><h2>${e(w.name)}</h2><strong>${e(w.short)}</strong><p>${e(w.note)}</p>
 <div class="tools">${e(w.stack)}</div>${group(a(site+'#project/'+w.id,'Case study')+a(w.links[0][1],w.links[0][0]))}</div></article>`
}
const pages=[lead]
for(const [k,category] of p.types.entries()){
 const items=projects.filter(w=>w.category===category)
 for(let i=0;i<items.length;i+=4){
  const chunk=items.slice(i,i+4)
  pages.push(`<small>SELECTED WORK &nbsp; / &nbsp; 0${k+1}</small><h1>${e(category)}</h1>
   <div class="cases count${chunk.length}">${chunk.map(entry).join('')}</div>`+
   (category==='Prototypes'?`<aside><h2>From design to evidence</h2><p>The Pravda interface explores the capture of web evidence. The theOA design explores how evidence can support relationships in a shared research workspace. Both cases show design decisions and scope limits.</p>${a(site+'#connections/pravda','Explore related projects')}</aside>`:''))
 }
}
pages.push(`<small>BACKGROUND &nbsp; / &nbsp; OSINTECH</small><h1>Project history</h1>
<div class="years">${[
 ['2000–2015','Software development, the Pencil Test article and international IT recruitment.'],
 ['2020–2021','Street art archives and independent research.'],
 ['2022','OSINT projects, documentation work, data migration and contributions to open-source tools.'],
 ['2023–2025','Weekly OSINT digests, research training and work on source coverage and data quality at Tesari.AI.'],
 ['2026','Browser orchestration, document processing, investigative workspaces and interactive research archives.']
 ].map(([d,t])=>`<div><b>${d}</b>${t}</div>`).join('')}</div>
 ${a(site+'#history','Full project history')}<h2>More tools & experiments</h2>
 ${group(p.more.map(m=>a(m.url,m.name)).join(''))}<h2>Professional principles</h2>
 ${p.principles.map(s=>'<p>'+e(s)+'</p>').join('')}<h2>Contact & support</h2>${links}${group(a(p.support,'Buy me a coffee')+a('https://github.com/bormaxi8080','GitHub'))}`)
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><title>Maxim Marshak | Engineering portfolio | OSINTech</title><style>
@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font:15px/1.45 Arial,sans-serif;color:#142c2a;-webkit-print-color-adjust:exact}
section{width:210mm;height:296.6mm;break-after:page;position:relative;padding:53px 48px}
section:last-child{break-after:auto;font-size:14px} section:last-child h2{margin-top:18px} section:last-child .top{margin-bottom:28px}
footer,.top{display:flex;align-items:center;justify-content:space-between;font:12px monospace;color:#456560}
.top{margin-bottom:42px}.top img{width:26px;vertical-align:middle;margin-right:8px}.top b{font:700 20px Arial;letter-spacing:-1px}
footer{position:absolute;bottom:29px;left:48px;right:48px;border-top:1px solid #c8dbd3;padding-top:13px}
a{font-weight:bold;color:#236543;text-decoration:none}
.cover{display:block;margin:-53px -48px 0;width:210mm}
.body{padding-top:44px}
h1,h2,p{margin:0}h1{font-size:42px;line-height:1.08;letter-spacing:-2px;margin:10px 0 23px}
h2{font-size:23px;line-height:1.15;letter-spacing:-.9px;margin:27px 0 10px}
p{margin:9px 0;color:#324c49}small,.tools{font:600 12px/1.4 monospace;letter-spacing:.4px;color:#236543}
.lead{font-size:20px;line-height:1.42}
.numbers{display:flex;gap:15px;justify-content:space-between;padding:22px 0;border-block:1px solid #c8dbd3;margin:26px 0}
.numbers b{display:block;font-size:29px;letter-spacing:-1px}
.links{display:flex;gap:8px 20px;flex-wrap:wrap;font-size:14px;margin:10px 0}
article{display:grid;grid-template-columns:177px 1fr;gap:22px;border-top:1px solid #c8dbd3;padding:21px 0;font-size:14px;line-height:1.36;break-inside:avoid}
article img{width:100%;display:block;margin-bottom:10px;border-radius:8px}article h2{margin:0 0 7px}
article p{margin:6px 0}article .links{font-size:13px;margin:7px 0 0}
.count4 article{padding:14px 0;font-size:13.5px;grid-template-columns:154px 1fr;gap:16px}
.count4 article h2{font-size:20px}.count4 article p{margin:5px 0}.tools{font:12px Arial;color:#46625f}
.years{margin-bottom:15px}.years div{display:grid;grid-template-columns:128px 1fr;padding:11px 0;border-top:1px solid #c8dbd3}
.count3 article{font-size:15px;padding:26px 0}.count2 article{font-size:15px}aside{background:#f0f5f3;padding:22px;margin-top:24px}aside h2{margin:0}
</style><body>${pages.map((body,i)=>`<section>${i?'<div class="top"><b><img src="../assets/mark-on-light.svg">OSINTech</b>MAXIM MARSHAK / ENGINEERING PORTFOLIO</div>':''}<main>${body}</main><footer>${a(site,'Interactive portfolio')}${contact}<span>0${i+1} / 0${pages.length}</span></footer></section>`).join('')}</body></html>`
fs.mkdirSync('.qa',{recursive:true})
fs.mkdirSync('output/pdf',{recursive:true})
fs.writeFileSync('.qa/portfolio.html',html)
const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{})
try{
 const tab=await browser.newPage()
 await tab.goto(pathToFileURL('.qa/portfolio.html').href)
 await tab.emulateMedia({media:'print'})
 const gaps=await tab.evaluate(()=>[...document.querySelectorAll('section')].map(s=>Math.floor(s.querySelector('footer').getBoundingClientRect().top-s.querySelector('main').getBoundingClientRect().bottom)))
 console.log('Page clearance:',gaps)
 assert(gaps.every(n=>n>5),'Content too tall. Edit the copy or split a page.')
 assert(await tab.evaluate(()=>[...document.images].every(im=>im.naturalWidth)))
 await tab.pdf({path:'output/pdf/'+pdf,printBackground:true,preferCSSPageSize:true,tagged:true})
}finally{await browser.close()}
