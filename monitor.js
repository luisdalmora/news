import games from './catalog.js'
export const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
export const franchises=['Pokémon','Mario','Zelda','Donkey Kong','Dragon Ball','Minecraft','Monster Hunter','Kirby','GTA','Story of Seasons','Harvest Moon','Digimon']
const aliases={'pokemon pokopia':['pokopia'],'monster hunter stories 3 twisted reflection':['monster hunter stories 3','mhs3'],'monster hunter stories 2 wings of ruin':['monster hunter stories 2'],'hollow knight silksong':['silksong'],'pokemon legends z a':['pokemon legends za'],'dragon ball z kakarot a new power awakens set':['dragon ball z kakarot'],'hades ii':['hades 2'],'minecraft dungeons ii':['minecraft dungeons 2'],'dragon ball xenoverse 2':['xenoverse 2']}
aliases['super mario party jamboree nintendo switch 2 edition jamboree tv']=['super mario party jamboree']
const patterns=games.map(g=>{
 let n=norm(g.name), short=n.replace(/ (nintendo switch( 2)? edition|the definitive edition|version|royal edition|platinum edition|tarnished edition)$/,'')
 return [g.id,[n,short,...(aliases[n]||[]),...(n.startsWith('the legend of zelda ')?[short.slice(20)]:[])]]
})
export function match(s){
 let t=' '+norm(s)+' ', hits=[]
 for(let [id,keys] of patterns)for(let k of keys){
 if(k.length<3)continue
 const found=t.indexOf(' '+k+' ')
 if(found<0)continue
 const next=t.slice(found+k.length+2)
 if(!/\d$/.test(k)&&/^(?:[2-9]|ii|iii|iv|vi) (?![0-9])/.test(next)&&!/^\d (?:fps|dlc|patches|updates|anos) /.test(next))continue
 if(k==='minecraft'&&/^(?:dungeons|legends) /.test(next))continue
 hits.push({id,k})}
 return [...new Set(hits.filter(h=>!hits.some(p=>p.k!==h.k&&(' '+p.k+' ').includes(' '+h.k+' '))).map(h=>h.id))]
}
export const day=d=>isNaN(Date.parse(d))?'':new Date(d).toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'})
export function classify(x){
 const t=norm(x.title), s=norm(x.title+' '+(x.summary||'')), tags=[]
 const test=(re,label)=>{if(re.test(s))tags.push(label)}
 test(/\b(update|updates|atualizacao|patch|hotfix|version [0-9]+|versao [0-9]+|correcao|atualizacoes|patches)\b/,'Atualizações')
 test(/\b(dlc|expansion|expansao|season pass|conteudo adicional)\b/,'DLCs')
 test(/\b(launch|launches|releases|release date|lancamento|chega|estreia|adiado|delayed|evento|event|direct|showcase)\b/,'Calendário')
 test(/\b(fps|frame rate|performance|desempenho|resolucao|resolution|dock mode|modo portatil|retrocompatibilidade|benchmark|digital foundry|[0-9]+fps|[0-9]+p)\b/,'Desempenho')
 test(/\b(crash|bug|bugs|fixes|falha|instabilidade|problema|correcoes|outage)\b/,'Problemas')
 test(/\b(trailer|teaser)\b/,'Trailers')
 test(/\b(debunked|desmentido|desmente|nega|denies)\b/,'Desmentidos')
 const rumor=!!x.isRumor||/\b(rumou?rs?|leaks?|vazamento|vazou)\b/.test(s)
 if(rumor)tags.push('Rumores')
 const official=!rumor&&x.sourceInfo?.type==='official'
 if(official)tags.push('Oficiais')
 const families=franchises.filter(f=>(' '+s+' ').includes(' '+norm(f)+' ')||(f==='GTA'&&s.includes('grand theft auto')))
 const ids=match(t), version=(x.title||'').match(/\b(?:version|ver\.?|v|versão|patch|update|atualização)\s*[:#]?\s*(\d+(?:\.\d+){1,4})\b/i)?.[1]
 const phrase=x.title+' '+(x.summary||'')
 const named=phrase.match(/\b(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2},? 20\d\d\b/i)?.[0]
 const br=norm(phrase).match(/\b(\d{1,2}) de (janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro) de (20\d\d)\b/)
 const formatted=br?[br[3],String(1+'janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro'.split(' ').indexOf(br[2])).padStart(2,'0'),br[1].padStart(2,'0')].join('-'):named?day(named+' 12:00 GMT'):''
 const date=formatted||(x.title+' '+(x.summary||'')).match(/\b20\d\d-\d\d-\d\d\b/)?.[0]
 return {...x,ids:ids.length?ids:match(s),families,tags,official,rumor,version,eventDate:date&&day(date+'T12:00:00Z')===date?date:'',date:day(x.pubDate)}
}
export function compare(a,b){
 if(![a,b].every(x=>/^\d+(\.\d+){1,4}$/.test(x||'')))return ''
 let u=a.split('.'),v=b.split('.')
 for(let j=0;j<5;j++){let d=+(u[j]||0)-+(v[j]||0);if(d)return d<0?'Versão mais recente publicada':'Sua versão é superior à referência'}
 return 'Versões iguais'
}
export function merge(items){
 let urls=new Set(),titles=new Set(),result=[]
 for(let x of [...items].sort((a,b)=>Date.parse(b.pubDate)-Date.parse(a.pubDate))){
 try{
 let u=new URL(x.link);if(!/^https?:$/.test(u.protocol)||!x.title)continue
 for(let k of [...u.searchParams.keys()])if(/^(utm_|fbclid|gclid)/.test(k))u.searchParams.delete(k)
 u.hash=''
 let title=norm(x.title)
 const identity=u.href+(x.revision?'#'+x.revision:'');if(urls.has(identity)||titles.has(title))continue
 titles.add(title);urls.add(identity);result.push(x)
 }catch{}
 }return result
}

export function inScope(x){
 const text=norm(x.title+' '+(x.summary||''))
 return Boolean(x.revision||x.ids.length||x.families.length||/\b(nintendo|switch|eshop|joy con|amiibo|gamecube|wii|pokopia)\b/.test(text)||['Nintendo Life','Nintendo Everything','My Nintendo News','GoNintendo','Universo Nintendo','Serebii','Pokémon Blast News'].includes(x.sourceInfo?.name))
}
