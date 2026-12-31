import { storageService } from '../server/services/storageService.js'
import fs from 'node:fs/promises'
import path from 'node:path'
import {merge} from '../monitor.js'
export default async function handler(req,res){
 if(req.method!=='GET')return res.status(405).json({success:false})
 const [fresh,status,local]=await Promise.all([
 storageService.getLatestNews().catch(()=>null),
 storageService.getExecutionStatus().catch(()=>null),
 fs.readFile(path.join(process.cwd(),'boletim.json'),'utf8').then(JSON.parse).catch(()=>null)])
 const items=merge([...(fresh?.items||[]),...(local?.items||[])])
 if(!items.length)return res.status(404).json({success:false,error:'Sem publicações disponíveis.'})
 const updatedAt=[fresh?.updatedAt,local?.updatedAt].filter(Boolean).sort().pop()
 res.setHeader('Cache-Control','public, max-age=120, s-maxage=900, stale-while-revalidate=3600')
 return res.status(200).json({success:true,updatedAt,items,total:items.length,status:status||{status:'success',lastRunAtBrazil:new Date(updatedAt).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'}),totalAfterDedup:items.length,totalWithImage:items.filter(x=>x.imageUrl).length,aiStatus:items.some(x=>x.translatedTitle)?'success':'disabled'}})
}
