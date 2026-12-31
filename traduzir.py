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
catalog=json.loads(p('catalog.js').read_text().removeprefix('export default '))
names=[g['name'] for g in catalog]+['Kingdom Come: Deliverance 2','Kingdom Come Deliverance 2','Kingdom Come: Deliverance','Resident Evil 9 Requiem','Resident Evil Requiem','Resident Evil','Leon Must Die Forever','Nintendo Download','Nintendo Switch Online','Nintendo Switch 2','Nintendo Switch','Nintendo Direct','Nintendo eShop','Nintendo Life','Nintendo Today','Super Mario Bros.','Super Mario','Super Smash Bros.','The Legend of Zelda','Monster Hunter Stories 3','Monster Hunter Stories 2','Monster Hunter','Dragon Ball','Grand Theft Auto','Final Fantasy','Pokémon','Pokémon GO','Pokémon TCG','Pokémon Masters EX','Pokémon Legends','Pokopia','Story of Seasons','Harvest Moon','Digimon Story Time Stranger','Digimon','Xenoblade Chronicles','Metroid Prime 4: Beyond','Metroid Prime','The Game Awards','Xbox Game Pass','Steam Deck','Hollow Knight','Silksong','PlayStation','Unreal Engine','Animal Crossing: New Horizons','Animal Crossing','Donkey Kong','Star Wars','Capcom','Bandai Namco','Square Enix']
protect=re.compile(r'(?<![\w])('+'|'.join(re.escape(g) for g in sorted(set(names),key=len,reverse=True))+r')(?![\w])',re.I)
fragments=[]
pending=[]
for i in data['items']+archive:
 for field in ('translatedTitle','summaryPtBr','title','summary'):
  if isinstance(i.get(field),str):i[field]=clean(i[field])
 if i.get('translator')=='Argos en-pt' and protect.search(i.get('title','')+' '+i.get('summary','')):
  for k in ('aiStatus','translatedTitle','summaryPtBr','translator'):i.pop(k,None)
 if i.get('revision') or i.get('aiStatus')=='success' or i.get('translatedTitle') or i['sourceInfo'].get('country')=='Brasil' or i['sourceInfo'].get('language') in ['pt','ja']:continue
 for src,dst in [('title','translatedTitle'),('summary','summaryPtBr')]:
  if not i.get(src):continue
  parts=protect.split(i[src][:550])
  fragments.append((i,dst,parts))
  for idx,t in enumerate(parts):
   if idx%2==0 and re.search('[a-zA-Z]{2}',t):
    pending.append((parts,idx,t))
for pos in range(0,len(pending),24):
 batch=pending[pos:pos+24]
 output=translator.translate_batch([sp.encode(t,out_type=str) for i,d,t in batch],beam_size=1,max_decoding_length=240,repetition_penalty=1.15)
 for (i,d,t),r in zip(batch,output):
  value=br(''.join(r.hypotheses[0])).strip()
  if value and len(value)<len(t)*3+30:
   i[d]=(' ' if t[:1].isspace() else '')+value+(' ' if t[-1:].isspace() else '')
for i,d,parts in fragments:
 i[d]=clean(''.join(parts))
 i['translator']='Argos PT-BR 2.1'
 i['aiStatus']='success'

print('Traduções locais',sum(1 for i in data['items'] if i.get('translator')))
assert all('▁' not in str(i.get('translatedTitle',''))+str(i.get('summaryPtBr','')) for i in data['items']+archive)
p('maio.js').write_text('export default '+json.dumps(archive,ensure_ascii=False,separators=(',',':'))+'\n')
print('Arquivo traduzido',sum(bool(i.get('translatedTitle')) for i in archive))
p('boletim.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
