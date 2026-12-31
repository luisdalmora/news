import {panel,references,release} from './cobertura.js'
let kind=''
import {patches} from './referencias.js'
import may from './maio.js'
import games from './catalog.js'
import {norm,classify,compare,merge,franchises,day,inScope} from './monitor.js'
const root=document.querySelector('#app'),esc=x=>String(x??'').replaceAll('▁',' ').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const tabs=['Início','Meus jogos','Versões','Notícias','Atualizações','DLCs','Calendário','Desempenho','Histórico']
let tab='Início',q='',filter='',sel='',pinned=false,items=[],updated='',status='Buscando publicações…',limit=24,db,settings={},date='',platform=''
const modes=['Todas','Atualizações','DLCs','Calendário','Oficiais','Sem rumores','Pausado']
const dt=x=>x?x.split('-').reverse().join('/'):'Sem data'
const key=g=>g.id, prefs=g=>settings[key(g)]||{},byId=id=>games.find(g=>g.id===id)
const monitored=(g,x)=>{let m=prefs(g).mode||'Todas';return m==='Todas'||x.tags.includes(m)||m==='Sem rumores'&&!x.rumor}
const related=(g)=>items.filter(x=>x.ids.includes(g.id))
const relevant=x=>x.ids.some(id=>byId(id)&&monitored(byId(id),x))
const option=(ar,v)=>ar.map(x=>'<option '+(x===v?'selected':'')+'>'+esc(x)+'</option>').join('')
const link=(url,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+' ↗</a>'
const stamp=x=>'<small>'+esc(x)+'</small>'
const cover=g=>'<img loading="lazy" referrerpolicy="no-referrer" src="'+esc(g.img)+'" alt="">'
const card=g=>'<button class="game" data-game="'+esc(g.id)+'">'+cover(g)+'<span>'+(prefs(g).star?'★ ':'')+esc(g.name)+'</span>'+stamp([...new Set(g.records)].join(' · ')+'  /  '+related(g).filter(x=>monitored(g,x)).length+' notícias')+'</button>'
const grid=gs=>'<div class="grid">'+gs.map(card).join('')+'</div>'
const empty=t=>'<p class="empty">'+esc(t)+'</p>'
function articles(xs){
 if(!xs.length)return empty('Nenhuma publicação encontrada neste filtro.')
 return xs.slice(0,limit).map(x=>`<article><div>${stamp([dt(x.date),x.sourceInfo?.name,...x.tags].filter(Boolean).join('  ·  '))}<h3>${link(x.link,x.translatedTitle||x.title)}</h3><p>${esc(x.summaryPtBr||x.summary||'')}</p>${x.translatedTitle?'<details><summary>Tradução automática · ver original</summary>'+esc(x.title)+'<p>'+esc(x.summary)+'</p>'+'</details>':''}${x.ids.map(id=>'<button class="chip" data-game="'+esc(id)+'">'+esc(byId(id).name)+'</button>').join('')}</div></article>`).join('')+(xs.length>limit?'<button id="more">Mostrar mais</button>':'')
}
const guides={'monster-hunter-stories-3-twisted-reflection':'https://monster-hunter-guide-cyan.vercel.app','pokemon-pokopia':'https://pokopia-guide-one.vercel.app'}
function detail(g){
 const s=prefs(g),all=related(g),plat=s.platform||all.find(x=>x.revision)?.platform||g.records[0],fields=all.filter(x=>x.official&&x.version&&(x.revision||x.ids.length===1)&&x.tags.includes('Atualizações')&&(/\bswitch 2\b/.test(norm(x.title))?plat==='Switch 2':/\bswitch\b/.test(norm(x.title))&&plat==='Switch'))
 const ref=fields[0],v=s[plat]||''
 return `<button id="back">← Voltar</button><section class="detail">${cover(g)}<div>${stamp(g.records.length+' registro(s) no perfil · '+[...new Set(g.records)].join(' / '))}<h1>${esc(g.name)}</h1><button id="star">${s.star?'★ Favorito':'☆ Favoritar'}</button> ${link(g.url,'Ficha no YGP')} ${guides[g.id]?link(guides[g.id],'Abrir guia'):''}<div class="tools"><label>Acompanhar<select id="mode">${option(modes,s.mode)}</select></label><label>Plataforma<select id="plat">${option([...new Set([...g.records,'Switch','Switch 2'])],plat)}</select></label><label>Minha versão<input id="version" maxlength="28" placeholder="Ex. 1.2.1" value="${esc(v)}"></label><button id="save">Salvar</button></div>
 <p>Última referência oficial para ${esc(plat)} · ${ref?link(ref.link,ref.version+' · '+dt(ref.date)):'Sem versão confirmada nos feeds'}</p><strong>${esc(compare(v,ref?.version))}</strong></div></section>
 ${references(g,items,esc,link)}<h2>Histórico do jogo</h2>${articles(all.filter(x=>monitored(g,x)))}`
}
function draw(){
 const today=day(new Date().toISOString()),recent=items.filter(x=>inScope(x)&&Date.now()-Date.parse(x.pubDate)<86400000&&Date.parse(x.pubDate)<=Date.now()),news=recent.filter(relevant)
 let gs=games.filter(g=>(!pinned||prefs(g).star)&&(!platform||g.records.includes(platform))&&norm(g.name).includes(norm(q))).sort((a,b)=>Number(!!prefs(b).star)-Number(!!prefs(a).star)||a.name.localeCompare(b.name,'pt'))
 let feed=items.filter(x=>(tab==='Histórico'||filter==='Todas as fontes'||inScope(x))&&(!q||norm([x.title,x.translatedTitle,x.summary,x.summaryPtBr,x.sourceInfo?.name].join(' ')).includes(norm(q)))&&(!filter||filter==='Todas as fontes'||x.tags.includes(filter)||x.families.includes(filter)||filter==='Meus jogos'&&relevant(x)||filter==='Favoritos'&&x.ids.some(id=>prefs(byId(id)).star&&monitored(byId(id),x))))
 let pane=''
 if(sel)pane=detail(byId(sel))
 else if(tab==='Versões')pane=panel(games,items,q,kind,esc,link)
 else if(tab==='Início'){
 const picks=games.filter(g=>prefs(g).star||news.some(x=>x.ids.includes(g.id)))
 for(let g of games)if(picks.length<6&&!picks.includes(g))picks.push(g)
 pane=`<section class="hero">${stamp('RESUMO  /  ÚLTIMAS 24 HORAS')}<h1>${news.length?news.length+' novidades na sua coleção':'Seu radar de jogos'}</h1><p>${recent.length} notícias · ${recent.filter(x=>x.tags.includes('Atualizações')).length} atualizações · ${recent.filter(x=>x.tags.includes('DLCs')).length} DLCs</p><button data-tab="Meus jogos">Ver os ${games.length} jogos →</button></section><h2>Em acompanhamento</h2>${grid(picks.slice(0,6))}<h2>${news.length?'Na sua biblioteca':'Últimas publicações disponíveis'}</h2>${articles((news.length?news:items.filter(inScope)).slice(0,8))}`
 }else if(tab==='Meus jogos')pane=`<div class="tools"><button id="favorites" class="${pinned?'active':''}">★ Favoritos</button><select id="platform">${option(['Todas as origens','Switch','Switch 2','Epic'],platform)}</select>${stamp(gs.length+(gs.length===1?' jogo':' jogos')+' · '+games.reduce((n,g)=>n+g.records.length,0)+' registros do perfil')}</div>`+(gs.length?grid(gs):empty('Nenhum jogo encontrado.'))
 else{
 if(!['Notícias','Histórico'].includes(tab))feed=feed.filter(x=>x.tags.includes(tab))
 if(tab==='Histórico'){
 let days=[...new Set(items.map(x=>x.date).filter(Boolean))].sort().reverse()
 pane='';let d=date||days[0]||today,prev=day(new Date(Date.parse(d+'T12:00:00Z')-86400000).toISOString())
 let prior=feed.filter(x=>x.date===prev);feed=feed.filter(x=>x.date===d)
 pane=`<div class="tools"><input type="date" id="date" value="${d}"><a href="/arquivo.html">Relatório original de 16/09/2026 ↗</a><button id="may">Acervo de maio</button></div><p>${feed.length} publicações · ${days.includes(prev)?prior.length+' no dia anterior':'Sem dados do dia anterior'}</p>`
 }
 if(tab==='Atualizações'){
 let checks=games.flatMap(g=>[...new Set([...g.records,'Switch','Switch 2'])].flatMap(plat=>{
 const v=prefs(g)[plat],ref=feed.find(x=>x.ids.includes(g.id)&&x.official&&x.revision&&x.platform===plat)
 return v&&ref&&compare(v,ref.version)==='Versão mais recente publicada'?['<button class="chip" data-game="'+esc(g.id)+'">'+esc(g.name)+' · '+esc(plat)+' · '+esc(v)+' → '+esc(ref.version)+'</button>']:[]
 }))
 pane='<h2>Versões para conferir</h2>'+(checks.join(' ')||empty('Nenhuma diferença confirmada. Salve sua versão na ficha de cada jogo para comparar.'))+'<h2>Publicações por data</h2>'
 }
 if(tab==='Calendário'){
 let dated=feed.filter(x=>x.eventDate>=today).sort((a,b)=>a.eventDate.localeCompare(b.eventDate))
 pane='<h2>Datas futuras citadas nas fontes</h2>'+ (dated.map(x=>'<p>'+dt(x.eventDate)+' · '+link(x.link,x.title)+'</p>').join('')||empty('Nenhuma data futura em formato confirmado.'))+'<h2>Anúncios e eventos por publicação</h2>'
 }
 pane+=articles(feed)
 }
 root.innerHTML=`<header><div><b><i>◉</i> Nintendo Pulse 2.1</b><a href="/?classico">Painel clássico ↗</a></div><nav>${tabs.map(t=>'<button data-tab="'+t+'" class="'+(t===tab?'active':'')+'">'+t+'</button>').join('')}</nav></header><main><aside>${esc(status)} ${updated?' · '+esc(new Date(updated).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})):''}<button id="refresh">↻ Atualizar</button></aside>
 ${sel||tab==='Início'?'':'<h1>'+tab+'</h1><div class="tools"><input type="search" placeholder="Pesquisar…" id="q" value="'+esc(q)+'">'+(['Meus jogos','Versões'].includes(tab)?'':'<select id="filter">'+option(['Nintendo e coleção','Todas as fontes','Meus jogos','Favoritos','Oficiais','Rumores','Desmentidos','Problemas','Trailers',...franchises],filter)+'</select>')+'</div>'}${pane}<footer>${link('https://yourgamerprofile.com/Dalmoras?view=games&tab=all','Perfil Dalmoras')} · Sincronização diária · Preferências neste navegador</footer></main>`
}
function saveStore(k,v){if(!db)return;try{db.transaction('pulse','readwrite').objectStore('pulse').put(v,k)}catch{status='Falha ao salvar localmente'}}
function change(p){settings[sel]={...settings[sel],...p};saveStore('settings',settings);try{localStorage.setItem('pulse.v2',JSON.stringify(settings))}catch{}draw()}
root.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.kind)kind=b.dataset.kind
 if(b.dataset.tab){kind='';tab=b.dataset.tab;sel=q=filter=date=platform='';limit=24;pinned=false}
 if(b.dataset.game){if(sel===b.dataset.game)return;sel=b.dataset.game;history.pushState({sel},'','#'+sel)}
 if(b.id==='back'){if(history.state?.sel){history.back();return}sel='';tab='Meus jogos'}
 if(b.id==='star')return change({star:!settings[sel]?.star})
 if(b.id==='save'){const v=document.querySelector('#version').value.trim();if(v&&!/^\d+(\.\d+){1,4}$/.test(v)){alert('Use números separados por ponto, como 1.2.1');return}change({[document.querySelector('#plat').value]:v});return}
 if(b.id==='may'){date='2026-05-08';filter=q=''}
 if(b.id==='favorites')pinned=!pinned
 if(b.id==='more')limit+=24
 if(b.id==='refresh')return refresh(true)
 if(b.dataset.tab||b.id==='back'){history.replaceState({},'',location.pathname)}
 draw();if(b.dataset.game||b.dataset.tab)scrollTo(0,0)
}
onpopstate=()=>{sel=byId(location.hash.slice(1))?.id||'';draw()}
root.onchange=({target:t})=>{
 if(t.id==='mode')return change({mode:t.value})
 if(t.id==='plat')return change({platform:t.value})
 if(t.id==='filter')filter=t.selectedIndex?t.value:''
 if(t.id==='platform')platform=t.selectedIndex?t.value:''
 if(t.id==='date')date=t.value
 if(['filter','platform','date'].includes(t.id))draw()
}
root.oninput=({target:t})=>{if(t.id==='q'){q=t.value;const pos=t.selectionStart;draw();const input=document.querySelector('#q');input.focus();input.setSelectionRange(pos,pos)}}
async function refresh(force=false){
 const load=async path=>{let r=await fetch(path,{cache:force?'reload':'default',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error();return r.json()}
 let data=(await Promise.allSettled([load('/api/news?edicao='+encodeURIComponent(release))])).map(r=>r.value).filter(d=>Array.isArray(d?.items)&&d.items.length)
 if(!data.length){try{const d=await load('/boletim.json');if(d.items?.length)data=[d]}catch{}}
 if(data.length){
 let raw=merge([...data.flatMap(d=>d.items),...patches(),...may]).slice(0,3200)
 updated=data.map(x=>x.updatedAt).filter(Boolean).sort().pop()
 items=raw.map(classify);saveStore('feed',{raw,updated});status=items.length+' publicações no histórico'
 }else status=items.length?'Sem conexão com as fontes · cópia local':'Coleta indisponível · biblioteca disponível'
 draw()
}
async function init(){
 try{settings=JSON.parse(localStorage.getItem('pulse.v2')||'{}')}catch{}
 sel=byId(location.hash.slice(1))?.id||'';draw()
 try{
 db=await new Promise((ok,no)=>{const r=indexedDB.open('nintendo-pulse',1);r.onupgradeneeded=()=>r.result.createObjectStore('pulse');r.onsuccess=()=>ok(r.result);r.onerror=no})
 const read=k=>new Promise((ok,no)=>{let r=db.transaction('pulse').objectStore('pulse').get(k);r.onsuccess=()=>ok(r.result);r.onerror=no})
 settings=await read('settings')||settings
 const d=await read('feed');if(d){items=d.raw.map(classify);updated=d.updated;status='Cópia local';draw()}
 }catch{}
 refresh()
 if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})
}
init()
