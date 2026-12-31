import fs from 'node:fs'
import games from './catalog.js'
const {chromium}=await import('playwright')
const browser=await chromium.launch({headless:true})
try{
const page=await browser.newPage({viewport:{width:1440,height:1050},locale:'en-US'})
await page.route('**/*',r=>['image','media','font'].includes(r.request().resourceType())?r.abort():r.continue())
const resp=await page.goto('https://yourgamerprofile.com/Dalmoras?view=games&tab=all',{waitUntil:'domcontentloaded',timeout:45000})
if(!resp.ok())throw Error('Perfil HTTP '+resp.status())
await page.getByRole('button',{name:'Grid',exact:true}).click({timeout:20000})
await page.waitForSelector('[data-index] a[href^="/games/"] img',{timeout:15000})
const count=Number((await page.locator('body').innerText()).match(/(\d+)\s*Games\b/i)?.[1])
if(!count||count>10000)throw Error('Contagem pública inválida')
let rows=new Map(),still=0
for(let i=0;i<Math.ceil(count/2)+18;i++){
 await page.waitForTimeout(550)
 const visible=await page.evaluate(()=>[...document.querySelectorAll('[data-index]')].map(row=>[Number(row.dataset.index),[...row.querySelectorAll('a[href^="/games/"]')].filter(a=>a.querySelector('img')).map(a=>{
 const img=a.querySelector('img')
 return {name:img.alt,url:a.href,img:img.src,source:a.querySelector('[aria-label]')?.getAttribute('aria-label')||'Não informado'}
 })]).filter(r=>r[1].length))
 for(const [k,v] of visible)rows.set(k,v)
 const total=[...rows.values()].flat().length
 if(total===count)break
 const end=await page.evaluate(()=>{window.scrollBy(0,innerHeight*.7);return scrollY+innerHeight>=document.documentElement.scrollHeight-8})
 if(end){if(++still>10)break}else still=0
}
const all=[...rows.entries()].sort((a,b)=>a[0]-b[0]).flatMap(x=>x[1])
console.log('Perfil público',all.length,'de',count)
if(all.length!==count||!Array.from({length:rows.size},(_,k)=>rows.has(k)).every(Boolean))throw Error('Perfil incompleto')
let map=new Map()
for(const {name,url,img,source} of all){
 const id=url.split('/').at(-1)
 if(!/^https:\/\/yourgamerprofile.com\/games\/[a-zA-Z0-9_-]+$/.test(url)||!name||name.length>255)throw Error('Ficha inválida')
 const cover=/^https:\/\/ss\.yourgamerprofile\.com\/game\/covers\/[\w.-]+$/.test(img)?img:games.find(g=>g.id===id)?.img
 if(!cover)throw Error('Capa pendente')
 if(!map.has(id))map.set(id,{id,name,url,img:cover,records:[]})
 map.get(id).records.push(source)
}
if(map.size<games.length*.8||games.filter(g=>map.has(g.id)).length<games.length*.8)throw Error('Mudança muito grande para importação automática')
fs.writeFileSync('catalog.js','export default '+JSON.stringify([...map.values()])+'\n')
console.log('Títulos únicos',map.size)
fs.writeFileSync('perfil-ok.tmp',new Date().toISOString())
}finally{await browser.close()}
