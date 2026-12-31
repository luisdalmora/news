import {load} from 'cheerio'
const yt=id=>'https://www.youtube.com/feeds/videos.xml?channel_id='+id
const media=(name,url,language='pt',type='media')=>({name,url,language,type,country:language==='pt'?'Brasil':'Global'})
const alternatives={
 'IGN Nintendo':[['https://br.ign.com/feed.xml',media('IGN Brasil','https://br.ign.com/')],['https://feeds.feedburner.com/ign/games',media('IGN Games','https://www.ign.com','en')],['https://www.ign.com/rss/articles/feed',media('IGN','https://www.ign.com','en')]],
 'Nintendo Official YT':[[yt('UCGIY_O-8vW4rfX98KlMkvRg')]],
 'The Enemy':[[yt('UCHCcdjkFeWndu5UixT1xswQ'),media('The Enemy • YouTube','https://www.youtube.com/channel/UCHCcdjkFeWndu5UixT1xswQ')],['https://www.nintendoblast.com.br/feeds/posts/default?alt=rss',media('Nintendo Blast','https://www.nintendoblast.com.br')]],
 'Pokémon Blast News':[[yt('UCuo1V_VlMUOTjy89D1FDVDw'),media('Pokémon em Português • YouTube','https://www.youtube.com/channel/UCuo1V_VlMUOTjy89D1FDVDw','pt','official')]],
 'Pokémon Official News':[['https://press.pokemon.com/pt-BR',media('Pokémon Imprensa','https://press.pokemon.com/pt-BR','pt','official'),'press'],[yt('UCFctpiB_Hnlk3ejWfHqSm6Q'),media('Pokémon • YouTube','https://www.youtube.com/@pokemon','en','official')]],
 'Nintendo Official News':[['https://www.nintendo.com/en-gb/News/News-Updates-11145.html',null,'uk'],[yt('UCEG4fd9DERXPzziMo3WgYMA'),media('Nintendo UK • YouTube','https://www.youtube.com/channel/UCEG4fd9DERXPzziMo3WgYMA','en','official')],['https://www.nintendo.co.jp/news/whatsnew.xml',media('Nintendo Japão','https://www.nintendo.com/jp/','ja','official')]],
 'Serebii':[['https://www.serebii.net/',null,'serebii']]
}
function articles(html,url,kind){
 const $=load(html),items=[]
 if(kind==='serebii'){
 const txt=$('body').text().replace(/\s+/g,' ')
 for(const m of txt.matchAll(/(\d\d)-(\d\d)-(20\d\d) \d\d:\d\d GMT.{0,70}?Serebii.{0,800}?In The ([A-Za-z ]+) Department (.{35,245})/g)){
 const [,d,mo,y,section,content]=m
 items.push({title:'Pokémon • Serebii '+d+'/'+mo+'/'+y+' — '+section,link:url+'news/'+y+'/'+Number(d)+'-'+new Date(y+'-'+mo+'-'+d+'T12:00:00Z').toLocaleString('en-US',{month:'long',timeZone:'UTC'})+'-'+y+'.shtml',summary:content.split('. ')[0],pubDate:y+'-'+mo+'-'+d+'T12:00:00Z'})
 }
 }else{
 $('a[href]').each((_,el)=>{
 let a=$(el),h=a.attr('href'),title=a.text().trim().replace(/\s+/g,' ')
 if(!h||title.length<15||title.length>320)return
 const href=new URL(h,url)
 if(href.hostname!==new URL(url).hostname)return
 if(kind==='uk'&&!/\/News\/20\d\d\//i.test(href.pathname))return
 if(kind==='press'&&!/\/pt-BR\/(?:releases\/)?[\w-]{18,}/i.test(href.pathname))return
 const parent=a.closest('article,li,.release,.news-item').length?a.closest('article,li,.release,.news-item'):a.parent().parent()
 const date=parent.find('time').attr('datetime')||parent.text().match(/\d\d?[\/.]\d\d?[\/.]20\d\d|20\d\d-\d\d-\d\d/)?.[0]
 const pubDate=date?.replace(/^(\d\d?)[\/.](\d\d?)[\/.](\d{4})$/,(_,d,m,y)=>y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0')+'T12:00:00Z')
 if(pubDate)items.push({title,link:href.href,pubDate})
 })
 }
 return items
}
export const health={}
export async function read(src,parser){
 const initial=src.name
 const options=alternatives[initial]||[[src.rssUrl]]
 for(const [url,meta,kind] of options){
 try{
 let r=await fetch(url,{signal:AbortSignal.timeout(12500)})
 if(!r.ok)throw Error('HTTP '+r.status)
 const bytes=await r.arrayBuffer()
 const decoded=new TextDecoder().decode(bytes)
 const text=kind==='serebii'&&decoded.includes('�')?new TextDecoder('windows-1252').decode(bytes):decoded
 let items=kind?articles(text,url,kind):(await parser.parseString(text)).items
 items=items.filter(i=>i.title&&/^https?:\/\//.test(i.link)&&Date.parse(i.isoDate||i.pubDate)>Date.now()-90*86400000&&Date.parse(i.isoDate||i.pubDate)<Date.now()+3600000)
 if(!items.length)throw Error('sem itens recentes')
 if(meta)Object.assign(src,meta)
 health[initial]={source:src.name,total:items.length}
 console.log(initial,'=>',src.name,items.length)
 return {items}
 }catch(e){console.warn(initial,url,e.message.slice(0,70))}
 }
 health[initial]={source:initial,total:0}
 return {items:[]}
}
