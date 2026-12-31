import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {classify} from './monitor.js'
import games from './catalog.js'
const url=process.env.DISCORD_WEBHOOK_URL
if(!url){console.log('Discord não conectado');process.exit(0)}
if(!/^https:\/\/(?:canary\.|ptb\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w.-]+$/.test(url)){console.log('Endereço do webhook inválido');process.exit(1)}
const stateFile='envios.json'
const state=fs.existsSync(stateFile)?JSON.parse(fs.readFileSync(stateFile)):{}
const data=JSON.parse(fs.readFileSync('boletim.json'))
const today=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'})
const send=async content=>{
 const res=await fetch(url+'?wait=true',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({content,allowed_mentions:{parse:[]},flags:4}),signal:AbortSignal.timeout(12000)}).catch(()=>null)
 if(!res?.ok)throw Error('Discord não aceitou o envio: '+(res?.status||'conexão'))
 console.log('Discord confirmou entrega',res.status)
}
const feed=data.items.map(classify).filter(x=>x.ids.length&&!x.rumor&&Date.parse(x.pubDate)<=Date.now()&&Date.now()-Date.parse(x.pubDate)<86400000)
if(!state.test){
 await send('✅ **Nintendo Pulse 2.1** · Canal conectado. O resumo diário incluirá apenas novidades dos jogos da coleção.\n<https://news-iota-lemon.vercel.app>')
 state.test=true
 state.day=today
 state.links=feed.map(x=>x.link)
}else if(state.day!==today){
 const fresh=feed.filter(x=>!state.links?.includes(x.link))
 let summary='**Nintendo Pulse · '+today.split('-').reverse().join('/')+'**\n'
 for(const x of fresh){
 const title=(x.translatedTitle||x.title).replace(/[<>*_@`\n]/g,' ').slice(0,125)
 const item='\n• **'+games.find(g=>g.id===x.ids[0]).name+'** · '+title+'\n<'+x.link.replace(/[<>]/g,'')+'>\n'
 if(summary.length+item.length<1800)summary+=item
 }
 if(fresh.length)await send(summary+'\nVer a coleção · <https://news-iota-lemon.vercel.app>')
 else console.log('Nenhuma novidade da coleção para enviar.')
 state.links=feed.map(x=>x.link)
 state.day=today
}else process.exit(0)
fs.writeFileSync(stateFile,JSON.stringify(state))
for(const args of [['add',stateFile],['commit','-m','Registrar último resumo do Discord'],['push']])execFileSync('git',args)
