import {read,health} from './canais.mjs'
import {versions} from './versoes.mjs'
import {refs,patches} from './referencias.js'
import {load} from 'cheerio'
import {sources} from './server/config/sources.js'
import {categoryService} from './server/services/categoryService.js'
import {createStableId} from './server/utils/createStableId.js'
import {filterAndRankNews,stripHtml} from './legacy.js'
import {classify,merge} from './monitor.js'
import Parser from 'rss-parser'
import fs from 'node:fs'
const parser=new Parser({customFields:{item:['media:thumbnail','media:content']}})
const previous=fs.existsSync('boletim.json')?JSON.parse(fs.readFileSync('boletim.json')):{items:[]}
const channels=[...sources.filter(x=>x.enabled),{name:'Nintendo Official YT',type:'official',category:'Nintendo',rssUrl:'https://www.youtube.com/feeds/videos.xml?channel_id=UCGIY_O-8vW4rfX98KlMkvRg'}]
let ok=0
const data=await Promise.all(channels.map(async src=>{
 try{
 const feed=await read(src,parser)
 const raw=feed.items.filter(i=>i.title&&i.link&&Date.parse(i.isoDate||i.pubDate)<=Date.now()+3600000).slice(0,50).map(i=>({...i,title:stripHtml(i.title),summary:i.contentSnippet||i.summary,source:src.name,category:src.category,pubDate:i.isoDate||i.pubDate}))
 const items=filterAndRankNews(raw).map(i=>{
 const base=categoryService.classify(i.title,i.summary,src)
 const x={...base,id:createStableId(i.link),title:i.title,summary:i.summary,pubDate:i.pubDate,sourceInfo:{name:src.name,type:src.type,country:src.country,language:src.language},link:i.link,imageUrl:i.thumbnail||null,imageType:i.thumbnail?'real':'fallback',isRumor:base.isRumor||i.type==='Rumor'}
 const c=classify(x)
 if(i.impact==='Alta'||c.ids.length)x.impactLevel='Alto'
 if(c.families.length)x.franchise=c.families[0]
 return x
 }).filter(x=>x.category!=='Lixo'||x.franchise||classify(x).ids.length)
 if(items.length)ok++
 return items
 }catch(e){console.warn(src.name,e.message);return []}
}))
if(!ok)throw Error('Nenhum feed respondeu com dados válidos. Histórico preservado.')
let items=merge([...previous.items.filter(i=>!(i.sourceInfo?.name==='Serebii'&&/\/\d\d-\d\d\.shtml/.test(i.link))),...data.flat()]).filter(i=>Date.parse(i.pubDate)>Date.now()-90*86400000).slice(0,2500)
if(!items.length)throw Error('Nenhuma publicação recente')
const limit=Number(process.env.PULSE_AI_LIMIT||25)
if(process.env.GEMINI_API_KEY){
 const {aiService}=await import('./server/services/aiService.js')
 let pending=items.filter(i=>!i.translatedTitle).sort((a,b)=>Number(!!classify(b).ids.length)-Number(!!classify(a).ids.length))
 for(const i of pending.slice(0,limit)){
 const r=await aiService.enrichNews(i)
 if(r.aiStatus==='success'&&typeof r.translatedTitle==='string'&&typeof r.summaryPtBr==='string')Object.assign(i,{translatedTitle:r.translatedTitle,summaryPtBr:r.summaryPtBr,aiStatus:'success'})
 }
}

let parsed=0
for(const [name,platform,url,list] of refs){
 try{
 const r=await fetch(url,{signal:AbortSignal.timeout(7500)})
 if(!r.ok)continue
 const $=load(await r.text())
 const text=$('body').text().replace(/\s+/g,' ')
 let found=false
 for(const m of text.matchAll(/(?:Ver\.|Version)\s*(\d+(?:\.\d+)+)\s*\(\s*Released\s+(\d+ \w+ \d{4})\)/gi)){
 if(!(Date.parse(m[2])<=Date.now()))continue
 found=true
 if(!list.some(([v])=>v===m[1]))list.push([m[1],m[2]])
 }
 if(found)parsed++
 }catch{}
}
console.log(parsed,'páginas de versões lidas de',refs.length)
items=merge([...patches(),...(previous.items||[]).filter(i=>i.revision),...items])
let state=fs.existsSync('estado.json')?JSON.parse(fs.readFileSync('estado.json')):{}
const editions=await versions(state.editions)
const sync=fs.existsSync('perfil-ok.tmp')?fs.readFileSync('perfil-ok.tmp','utf8'):null
fs.writeFileSync('estado.json',JSON.stringify({updated:new Date().toISOString(),sync:sync||state.sync,current:!!sync,health,editions,parsed}))
fs.writeFileSync('boletim.json',JSON.stringify({updatedAt:new Date().toISOString(),ok,channels:channels.length,items}))
console.log(ok,'fontes com dados',items.length,'publicações')
