import fs from 'node:fs'
import {validate,profile,projects,events,periods,images,repo,site,pdf} from './model.mjs'
validate()
fs.mkdirSync('_site/img',{recursive:true})
for(const file of ['index.html','app.js','style.css']) fs.copyFileSync('web/'+file,'_site/'+file)
fs.cpSync('assets','_site/assets',{recursive:true})
for(const file of images)fs.copyFileSync('img/'+file,'_site/img/'+file)
fs.writeFileSync('_site/catalog.js','window.portfolio = '+JSON.stringify({profile,projects,events,periods,repo,site})+'\n')
if(fs.existsSync('output/pdf/'+pdf))fs.copyFileSync('output/pdf/'+pdf,'_site/'+pdf)
