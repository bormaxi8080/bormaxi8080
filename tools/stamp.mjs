import {createHash} from 'node:crypto'
import fs from 'node:fs'
import {projects,pdf} from './model.mjs'
const hash=createHash('sha256')
for(const f of ['data/profile.json','data/projects.json','tools/print.mjs','assets/cover.png','assets/mark-on-light.svg',...projects.map(p=>'assets/portfolio/'+p.cover+'.png'),'output/pdf/'+pdf])hash.update(fs.readFileSync(f))
const stamp='output/pdf/inputs.sha256'
const value=hash.digest('hex')+'\n'
if(process.argv.includes('--check')){
 if(!fs.existsSync(stamp)||fs.readFileSync(stamp,'utf8')!==value)process.exitCode=1
}else fs.writeFileSync(stamp,value)
