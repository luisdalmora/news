import fs from 'node:fs'
import {load} from 'cheerio'
import games from './catalog.js'
import {editions} from './edicoes.js'
import {norm} from './monitor.js'
const index='https://www.perfectly-nintendo.com/nintendo-updates/'
const key=n=>norm(n).replaceAll(' ','').replace(/^(?:the)?finalfantasy7/,'finalfantasyvii')
export async function versions(previous){
 const result={},db=new Map()
 let live=0,platform=''
 try{
 const res=await fetch(index,{signal:AbortSignal.timeout(20000)})
 if(!res.ok)throw Error(String(res.status))
 const $=load(await res.text())
 $('h2,h3,h4,h5,p,li,strong').each((_,el)=>{
 const s=$(el).text().replace(/\s+/g,' ').trim()
 if(s.length>400)return
 if(/^Nintendo Switch 2 (?:–|-)/i.test(s))platform='Switch 2'
 if(/^Nintendo Switch (?:–|-|\()/i.test(s))platform='Switch'
 if(/^(Nintendo 3DS games|Wii U games)/i.test(s))platform=''
 if(!platform||el.name!=='li')return
 const m=s.match(/^(.+?)\s*\(latest update:\s*(?:Ver\.?\s*)?([^,)/]+)[,)]/i)
 if(!m||/[?]|Nintendo Switch 2 Edition|\[EU/i.test(m[2])||m[2].length>46)return
 db.set(key(m[1])+'|'+platform,m[2].trim())
 })
 console.log('Referências lidas',db.size)
 }catch(e){console.log('Índice preservado',e.message)}
 let builds=new Map()
 try{
 const url='https://raw.githubusercontent.com/blawar/titledb/master/'
 const download=async file=>{let r=await fetch(url+file,{signal:AbortSignal.timeout(45000)});if(!r.ok)throw Error(file+' '+r.status);return r}
 const codes=await (await download('versions.txt')).text()
 const ids=new Map()
 for(const line of codes.split('\n')){
 const [id,,code]=line.trim().split('|')
 if(/^0[0-9A-F]{12}800$/i.test(id)&&/^\d+$/.test(code)&&+code>0)ids.set(id.toUpperCase().slice(0,-3)+'000',Number(code))
 }
 const linked=new Set()
 for(const [region,file] of [['EUA','US.en.json'],['Brasil','BR.pt.json'],['Reino Unido','GB.en.json']]){
 const titles=await (await download(file)).json()
 const hits=new Map()
 for(const x of Object.values(titles)){
 if(!x?.name||!x.id||!x.id.endsWith('000'))continue
 const id=x.id.toUpperCase(),code=ids.get(id)
 const k=key(x.name)
 if(!linked.has(k)&&/finalfantasyviiremake|rebelcollection|talesfromtheborderlands|trucksimulator25euro/.test(k))console.log('Edição',region,x.name.slice(0,90),code||'sem patch no índice')
 if(!code||linked.has(k))continue
 if(!builds.has(k))builds.set(k,new Map())
 builds.get(k).set(id,{id,code,region});hits.set(k,true)
 }
 for(const k of hits.keys())linked.add(k)
 }
 console.log('Catálogos regionais',builds.size,'títulos com código de atualização')
 }catch(e){console.log('TitleDB indisponível',e.message)}
 for(const g of games){
 let candidates=editions.find(a=>a[0]===g.name)?.[1]||[]
 const prior=previous?.[g.id]||{}
 let entries=[]
 for(const plat of ['Switch','Switch 2']){
 let exact=db.get(key(g.name)+'|'+plat)
 if(exact&&!exact.includes('(')){entries.push({platform:plat,value:exact});live++;continue}
 for(const [alt,p,v] of candidates){
 if(p!==plat||v==='Nintendo Switch 2 Edition'||v.includes('('))continue
 const refresh=db.get(key(alt)+'|'+p)
 if(refresh)live++
 entries.push({platform:p,value:refresh||prior.entries?.find(e=>e.platform===p)?.value||v,alias:alt})
 }
 }
 const aliases={'Assassin’s Creed: The Rebel Collection':'Assassins Creed The Rebel Collection','MudRunner: American Wilds Edition':'Spintires Mudrunner American Wilds Edition','Borderlands 2: Game of the Year Edition':'Borderlands 2','Divinity: Original Sin II - Definitive Edition':'Divinity Original Sin 2 Definitive Edition'}
 const found=builds.get(key(g.name))||builds.get(key(aliases[g.name]||''))
 result[g.id]={entries:db.size<100&&prior.entries?prior.entries:entries,build:found?.size===1?[...found.values()][0]:prior.build}
 }
 console.log('Versões ou nomes de atualização',Object.values(result).filter(x=>x.entries.length).length,'leituras online',live,'builds',Object.values(result).filter(x=>x.build).length,'de',games.length)
 return result
}
