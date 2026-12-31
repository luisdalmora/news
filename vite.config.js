import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
export default defineConfig({
 plugins:[vue(),{name:'boletim',apply:'build',closeBundle(){
 if(!fs.existsSync('boletim.json'))try{execFileSync(process.execPath,['collect.mjs'],{stdio:'inherit',timeout:35000,env:{...process.env,GEMINI_API_KEY:''}})}catch{console.warn('Sem boletim no build. Será usada a API.')}
 for(const path of ['arquivo.html','sw.js','boletim.json'])if(fs.existsSync(path))fs.copyFileSync(path,'dist/'+path)
 const pages=['/',...fs.readdirSync('dist/assets').filter(x=>/\.(css|js)$/.test(x)).map(x=>'/assets/'+x)]
 fs.writeFileSync('dist/sw.js',fs.readFileSync('sw.js','utf8').replace('/*PAGES*/[]',JSON.stringify(pages)))
 }}],
 server:{port:5173,proxy:{'/api':{target:'http://127.0.0.1:3001',changeOrigin:true}}}
})
