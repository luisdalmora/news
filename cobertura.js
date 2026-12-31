import {review} from './fontes22.js'
import state from './estado.json'
import {oldPatches,specials} from './arquivo-versoes.js'
import {norm} from './monitor.js'
const site='https://www.perfectly-nintendo.com/nintendo-updates/'
const archive='https://benoitren.be/switch-gamepatches.html'
const db='https://github.com/blawar/titledb'
const numeric=/^\d+(?:\.\d+)+[a-z]?/i
export function summary(g,news){
 const info=state.editions[g.id]||{}, entries=info.entries||[], special=specials[g.name],history=oldPatches[g.name]
 const official=new Map()
 for(const article of news)if(article.revision&&article.official&&article.ids.includes(g.id)&&!official.has(article.platform))official.set(article.platform,article)
 const rows=[...official.values()].map(x=>[x.platform,x.revision,'Suporte Nintendo',x.link])
 if(special)rows.push([special[1],special[0],special[2],special[3]])
 for(const e of entries)if(!rows.some(r=>r[0]===e.platform&&r[1]===e.value))rows.push([e.platform,e.value,'Perfectly Nintendo',site,e.alias])
 const num=rows.find(r=>numeric.test(r[1]))
 const extra=Object.hasOwn(review,g.name)?review[g.name]:null
 const match=extra?.version&&extra.label!=='Outra edição'?extra:null
 if(extra?.version)rows.push([extra.platform,extra.version,extra.source,extra.url,extra.label+' · revisão de 31/12/2026'])
 if(history&&!num)rows.push(['Switch',history[0],'Arquivo · '+new Date(history[1]+' 12:00 GMT').toLocaleDateString('pt-BR'),archive])
 const build=info.build
 if(build)rows.push([build.region||'EUA',String(build.code),'Código interno · TitleDB',db,build.id])
 const label=num?'Versão':match?.label?match.label:special?.[0]?.startsWith('DLC')?'DLC':history?'Histórico':entries.length?'Atualização':build?'Código interno':'Sem referência'
 return {label,rows,build,extra,value:num?.[1]||match?.version||special?.[0]||history?.[0]||entries[0]?.value||(build?'v'+build.code:null)||'Não confirmada'}
}
export function panel(games,items,query,kind,esc,link){
 let all=games.map(g=>({g,...summary(g,items)})),counts={}
 for(const x of all)counts[x.label]=(counts[x.label]||0)+1
 const revised='Revisão 2.2'
 const count=all.filter(x=>x.extra).length
 const buttons=['Todos',...(count?[revised]:[]),...Object.keys(counts)].map(l=>'<button data-kind="'+l+'" class="'+((kind||'Todos')===l?'active':'')+'">'+l+' · '+(l===revised?count:counts[l]||games.length)+'</button>').join('')
 const lines=all.filter(x=>(!kind||kind==='Todos'||x.label===kind||(kind===revised&&x.extra))&&norm(x.g.name).includes(norm(query))).sort((a,b)=>a.g.name.localeCompare(b.g.name,'pt')).map(x=>'<button class="vrow" data-game="'+esc(x.g.id)+'"><span>'+esc(x.g.name)+'</span><small>'+x.label+'</small><b>'+esc(x.value)+'</b></button>').join('')
 const feeds=Object.entries(state.health)
 return '<p>Coleta automática de '+new Date(state.updated).toLocaleDateString('pt-BR')+' · '+games.length+' jogos. Abra uma ficha para ver a plataforma e a fonte. A revisão de 31/12/2026 reúne os jogos que ficaram sem versão na 2.1. Versões observadas, históricas e de cartucho podem estar desatualizadas. Indícios aguardam confirmação.</p><details class="sources"><summary>'+feeds.filter(([,v])=>v.total).length+' de '+feeds.length+' fontes com dados · Ver origens</summary>'+feeds.map(([s,v])=>'<p>'+esc(s===v.source?s:s+' → '+v.source)+' · '+v.total+' itens</p>').join('')+'</details><div class="tools">'+buttons+'</div>'+(lines||'<p>Nenhum jogo neste filtro.</p>')
}
export function references(g,news,esc,link){
 const s=summary(g,news)
 return '<section class="refs"><h2>Versões e fontes</h2>'+(s.extra?'<p>Revisão 2.2 · '+esc(s.extra.note||'Referência adicional para consulta manual.')+'</p>':'')+(s.rows.map(([p,v,n,url,alias])=>'<div class="vrow"><span>'+esc(p)+' · <strong>'+esc(v)+'</strong></span><span>'+(url?link(url,n):esc(n))+'</span><small>'+esc(alias&&alias!==g.name?alias:'')+'</small></div>').join('')||'<p>Sem número de atualização verificável para esta edição.</p>')+'<p>As edições e regiões podem ter versões diferentes. Só as notas oficiais da plataforma selecionada entram na comparação automática.</p></section>'
}

export const release=state.updated