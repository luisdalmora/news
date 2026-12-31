import assert from 'node:assert/strict'
import games from './catalog.js'
import {merge,classify,match,compare,franchises} from './monitor.js'
assert(games.length>0 && new Set(games.map(g=>g.id)).size===games.length)
assert(games.every(g=>g.records.length && g.name && g.url.startsWith('https://yourgamerprofile.com/games/')))
for(let g of games)if(g.name.length>3)assert(match(g.name).includes(g.id),g.name)
for(let f of franchises)assert(classify({title:f}).families.includes(f))
if(games.some(g=>g.name.startsWith('Monster Hunter Stories 3')))assert(match('Monster Hunter Stories 3').length)
if(games.some(g=>g.name==='Minecraft Dungeons II'))assert(match('Minecraft Dungeons II').length)
if(games.some(g=>g.name==='Pokémon Pokopia'))assert(match('Pokopia').length)
assert.equal(compare('1.9','1.10'),'Versão mais recente publicada')
assert.equal(compare('1.9.0','1.9'),'Versões iguais')
assert.equal(compare('','1.10'),'')
assert(!classify({title:'Rumor DLC',sourceInfo:{type:'official'}}).official)
assert.equal(classify({title:'Patch v1.2.3 Switch'}).version,'1.2.3')
assert.equal(merge([{title:'Teste',link:'https://example.com'},{title:'TESTE',link:'https://example.com/2'},{title:'X',link:'javascript:void(0)'}]).length,1)
console.log('Catálogo, franquias, filtros e versões OK')
import {inScope} from './monitor.js'
import {patches} from './referencias.js'
assert(!inScope(classify({title:'JBL apresenta headphones de alto desempenho',sourceInfo:{name:'Tecnoblog'}})))
assert(!classify({title:'Dead Island 2 ganha classificação indicativa',summary:'uma versão para Switch'}).tags.includes('Atualizações'))
assert(patches().every(x=>classify(x).version))
assert(inScope(classify({title:'Pokémon Pokopia recebe update'})))
assert.equal(classify({title:'Pokopia estreia em 10 de janeiro de 2027'}).eventDate,'2027-01-10')
assert.equal(match('Kingdom Come: Deliverance 2 director').length,0)
assert(!match('Monster Hunter Stories 4 announced').includes('monster-hunter-stories'))
