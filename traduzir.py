import html,json,zipfile,io,pathlib,urllib.request,re,os
import ctranslate2,sentencepiece
p=pathlib.Path
root=p.home()/'.cache/pulse'
root.mkdir(parents=True,exist_ok=True)
if not list(root.glob('**/model.bin')):
 with urllib.request.urlopen('https://huggingface.co/TiberiuCristianLeon/Argostranslate/resolve/87d203bb2f327468181aded3cfe89b2c57c5df70/translate-en_pt-1_9.argosmodel',timeout=80) as res:
  with zipfile.ZipFile(io.BytesIO(res.read())) as z:
   for f in z.namelist():
    if '..' not in f and not f.startswith('/') and f.endswith(('.bin','.model','.json','.txt')):z.extract(f,root)
model=next(root.glob('**/model.bin')).parent
sp=sentencepiece.SentencePieceProcessor(model_file=str(next(root.glob('**/sentencepiece.model'))))
translator=ctranslate2.Translator(str(model),device='cpu',compute_type='int8',intra_threads=3)
def clean(s):
 s=html.unescape(re.sub(r'&\s+(#?\w+);',r'&\1;',s.replace('▁',' ')))
 return re.sub(r'\s+',' ',s).strip()
def br(s):
 s=clean(s)
 for a,b in [('videojogos','videogames'),('ficheiros','arquivos'),('ecrã','tela'),('utilizadores','usuários'),('actualização','atualização'),('descarregar','baixar'),('consolas','consoles'),('consola','console'),('equipa','equipe'),('rato do computador','mouse')]:
  s=re.sub(r'\b'+a+r'\b',b,s)
 return s
data=json.loads(p('boletim.json').read_text())
archive=json.loads(p('maio.js').read_text().removeprefix('export default '))
pending=[]
for i in data['items']+archive:
 for field in ('translatedTitle','summaryPtBr','title','summary'):
  if isinstance(i.get(field),str):i[field]=clean(i[field])
 if i.get('revision') or i.get('aiStatus')=='success' or i.get('translatedTitle') or i['sourceInfo'].get('country')=='Brasil' or i['sourceInfo'].get('language') in ['pt','ja']:continue
 for src,dst in [('title','translatedTitle'),('summary','summaryPtBr')]:
  if i.get(src):pending.append((i,dst,i[src][:550]))
for pos in range(0,len(pending),24):
 batch=pending[pos:pos+24]
 output=translator.translate_batch([sp.encode(t,out_type=str) for i,d,t in batch],beam_size=1,max_decoding_length=240,repetition_penalty=1.15)
 for (i,d,t),r in zip(batch,output):
  value=br(''.join(r.hypotheses[0])).strip()
  if value and len(value)<len(t)*3+30:
   i[d]=value
   i['translator']='Argos en-pt'
   i['aiStatus']='success'
print('Traduções locais',sum(1 for i in data['items'] if i.get('translator')))
assert all('▁' not in str(i.get('translatedTitle',''))+str(i.get('summaryPtBr','')) for i in data['items']+archive)
p('maio.js').write_text('export default '+json.dumps(archive,ensure_ascii=False,separators=(',',':'))+'\n')
print('Arquivo traduzido',sum(bool(i.get('translatedTitle')) for i in archive))
p('boletim.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
