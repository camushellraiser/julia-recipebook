import json,glob,re,os,unicodedata
from docx import Document
from collections import Counter
def norm(s):return re.sub(r'\s+',' ',s).strip()
def plain(s):return ''.join(c for c in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(c))
def header(s):return re.match(r'^(pasteleria profesional nivel|clase\s*(?:no\.?|n[°º]|\d|examen))',plain(s))
# Separate classroom reference from cooking content after actual recipe, never assume all documents follow the same pattern.
ends={'1-1':67,'1-3':43,'3-1':53,'3-2':42,'3-3':46,'3-4':48,'3-5':64,'3-6':66,'3-7':59,'3-8':64,'4-1':48,'4-2':36,'4-9':89}
starts={'3-9':18,'3-10':15,'3-11':12,'4-1':14,'4-4':2,'4-9':14,'4-10':15}
def bounds(id,a):
 tech=[i for i,b in enumerate(a) if re.fullmatch(r'tecnicas\s*:?\s*',plain(b['text']))]
 start=starts.get(id,next((i for i,b in enumerate(a) if re.fullmatch(r'ingredientes\s*:',plain(b['text']))),2))
 end=ends.get(id,tech[-1] if len(tech)>1 else len(a))
 return start,end
def qtysplit(t):
 # Last aligned tab field. Never split on internal single tabs in names.
 if '\t' in t:
  a,b=t.rsplit('\t',1);a=norm(a);b=norm(b)
  if a and b and (re.match(r'^(?:\d|[¼½¾⅓⅔⅛]|c\s*[/.]\s*n\b|cantidad\b|al gusto\b|a gusto\b|una?\b|dos\b|tres\b|cuatro\b|aprox\b|lo necesario\b|suficiente\b|opcional\b)',b,re.I)):
   return a,b
 # Space aligned amounts with units, not prose.
 m=re.fullmatch(r'(.+?)\s{2,}((?:\d|[¼½¾⅓⅔]|c/n|al gusto|a gusto).*)',t.strip(),re.I)
 if m and len(m[1])<100:return norm(m[1]),norm(m[2])
 return None
def doc_meta(id,a):
 d=Document('documents/archive-'+id+'.docx')
 ps=[p for p in d.paragraphs if p.text.strip()]
 if len(ps)!=len(a) or any(norm(p.text)!=norm(b['text']) for p,b in zip(ps,a)):print('BAD matching',id,len(ps),len(a));return [False]*len(a)
 return [any(r.bold or r.underline for r in p.runs if r.text.strip()) for p in ps]
# Source-specific exceptions where typography or a line continuation obscures the intent.
manual_ingredient={('1-11',125):('Decoración para muffins','varios a gusto'),('2-9',55):('Base de cartón','')}
# The second recipe in class 1 has its own technique list; it is not a series of notes.
technique_ranges={'1-1':range(42,48)}
# Original diagram labels and numbering belong with reference material, not ingredients.
diagram_sources={('2-10',42),('2-10',43)}
heading_details={('3-10',58),('3-10',73),('3-11',41),('3-6',15)}
classroom_sources={('1-1',64),('1-9',50),('2-11',43),('3-9',155),('4-10',117),('4-4',29)}
# Keep useful mold/container measurements attached to their ingredient/material row.
ingredient_details={('2-4',38),('2-6',35)}
manual_headings={('3-9',29),('4-4',2),('4-4',8),('4-4',12),('4-4',15),('4-4',17),('4-4',25)}
notes=re.compile(r'^(?:desechables|nota(?:s)?|recomendaci[oó]n|importante|tarea|tama[nñ]o|medidas|traer\b|esta clase|peso del huevo)\b[: ]',re.I)
heading_words=re.compile(r'^(?:montaje|armado|terminaci[oó]n|decoraci[oó]n|ingredientes|preparaci[oó]n|t[eé]cnicas?)\s*:?$',re.I)
verb=re.compile(r'^(?:colocar|verter|hornear|poner|retirar|reservar|mezclar|agregar|a[nñ]adir|batir|realizar|hacer|llevar|dejar|fundir|picar|cortar|disponer|tomar|extender|forrar|cubrir|decorar|en un|en una|en batidora|para realizar|para hacer|una vez|por otra parte|por otro lado|se puede|se recomienda|se realiza|se coloca|primero|despu[eé]s|luego|cuando|utilizar|sacar|sumergir|incorporar|trabajar|blanquear|calentar|enfriar|congelar|desmoldar|armar|pesar|templar|moler|procesar|obtener|hidratar|en el|en la|envolver|amasar|rebozar|es necesario)\b',re.I)
result={}
for p in sorted(glob.glob('documents/*.json')):
 id=os.path.basename(p)[8:-5];a=json.load(open(p));start,end=bounds(id,a);meta=doc_meta(id,a)
 intro=[];reference=[];items=[];seen=set()
 # Preserve full source text, excluding only duplicated institutional page headers.
 for i,b in enumerate(a):
  t=b['text']; n=norm(t)
  if not n or header(n):continue
  seen.add(i)
  if i<start: intro.append(n);continue
  if i>=end: reference.append(n);continue
  key=(id,i)
  if i in technique_ranges.get(id,()):
   items.append({'type':'technique','text':n,'source':i});continue
  if key in diagram_sources:
   items.append({'type':'diagram','text':n,'source':i});continue
  if key in classroom_sources or re.match(r'^desechables\s*:',n,re.I):
   items.append({'type':'classroom','text':n,'source':i});continue
  if key in heading_details:
   assert items and items[-1]['type']=='heading',(id,i)
   items[-1]['detail']=n;items[-1]['detailSource']=i;continue
  if key in ingredient_details:
   assert items and items[-1]['type']=='ingredient',(id,i)
   items[-1]['detail']=n;items[-1]['detailSource']=i;continue
  q=manual_ingredient.get(key) or qtysplit(t)
  if q: items.append({'type':'ingredient','name':q[0],'qty':q[1],'source':i});continue
  if re.fullmatch(r'ingredientes\s*:',plain(n)):items.append({'type':'marker','text':n,'source':i});continue
  if n.startswith('(') and n.endswith(')') and items and items[-1]['type']=='ingredient':
   # Keep dimension and ingredient variant continuations attached to their exact source row.
   items[-1]['detail']=n;items[-1]['detailSource']=i;continue
  if notes.match(n) or n.startswith('(') or plain(n) in ('tecnicas:', 'tecnicas'):
   items.append({'type':'note','text':n,'source':i});continue
  # Split headings containing an inline instruction, preserving both strings.
  m=re.match(r'^(Montaje|Armado|Preparaci[oó]n)\s*:\s*(.+)$',n,re.I)
  if m:
   items.append({'type':'heading','text':m[1],'source':i});items.append({'type':'step','text':m[2],'source':i});continue
  isheading=key in manual_headings or heading_words.fullmatch(n) or (meta[i] and len(n)<=110 and not verb.match(n) and not n.endswith('.') and not re.match(r'^(?:para (?:el|la) .+?,|se |el |los |las |al )',n,re.I))
  if isheading:
   # Large section names are distinct from component headings.
   items.append({'type':'heading','text':n.rstrip(':'),'major':n.isupper() and len(n)>8 and not heading_words.fullmatch(n),'source':i});continue
  items.append({'type':'step','text':n,'source':i})
 # Verify no body paragraph was lost during restructuring.
 expected={i for i in range(start,end) if norm(a[i]['text']) and not header(norm(a[i]['text']))}
 actual={v for item in items for k,v in item.items() if k in ('source','detailSource')}
 assert expected==actual,(id,expected-actual,actual-expected)
 result['archive-'+id]={'intro':intro,'items':items,'reference':reference}
print('Recipes:',len(result),'ingredients:',sum(x['type']=='ingredient' for r in result.values() for x in r['items']),'steps:',sum(x['type']=='step' for r in result.values() for x in r['items']))
with open('cookbook-data.js','w') as f:f.write('/* Structured reading derived from the original Word documents; originals are unchanged. */\nwindow.COOKBOOK='+json.dumps(result,ensure_ascii=False,separators=(',',':'))+';\n')
# Print concise manual review of heading candidates and odd steps.
for id,r in result.items():
 print(id,' | '.join(x['text'] for x in r['items'] if x['type']=='heading'))
 for x in r['items']:
  if x['type']=='step' and len(x['text'])<45:print(' SHORT',x['source'],x['text'])
