import MarkdownIt from 'markdown-it'
import fs from 'node:fs'
import {validate,profile,projects,events,periods,images,repo,site,pdf} from './model.mjs'
validate()
fs.mkdirSync('_site/img',{recursive:true})
import {hub} from './hub.mjs'
fs.writeFileSync('_site/index.html',fs.readFileSync('web/index.html','utf8').replace('<!-- OSINTech hub -->',()=>hub()))
for(const file of ['app.js','style.css','robots.txt','sitemap.xml','fbclid-metrics.html']) fs.copyFileSync('web/'+file,'_site/'+file)
fs.cpSync('assets','_site/assets',{recursive:true})
for(const file of images)fs.copyFileSync('img/'+file,'_site/img/'+file)
const policy = new MarkdownIt({html:false}).render(fs.readFileSync('EDITORIAL_POLICY.md','utf8'))
fs.writeFileSync('_site/catalog.js','window.portfolio = '+JSON.stringify({profile,projects,events,periods,repo,site,policy})+'\n')
if(fs.existsSync('output/pdf/'+pdf))fs.copyFileSync('output/pdf/'+pdf,'_site/'+pdf)
await import('./russian.mjs')
