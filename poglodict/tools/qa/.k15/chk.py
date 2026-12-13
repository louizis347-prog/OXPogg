import re,json,sys,glob
inp={str(u['unit']):u for u in json.load(open('../in/qa5_block15.json'))}
TAGS="Curta,Completa,Com opinião,Informal,Formal,Com ressalva,Natural,Com detalhe,Negativa,Contando experiência,Com motivo,Comparando,Hipótese,Diplomática,Com exemplo,Enfática,Discordando,Pergunta de volta,Lista,Educada,Persuasiva,Concordando,Alternativa,Com humor".split(',')
out={};cur=None;item=None
for f in sorted(glob.glob('u*.txt')):
  for l in open(f):
    l=l.rstrip('\n')
    if l.startswith('='):
      u,t=l[1:].split(' ',1);cur=out[u]={'title':t,'items':[]}
    elif l.startswith('Q: '):
      q,pt,fo=[x.strip() for x in l[3:].split(' | ')]
      item={'q':q,'pt':pt,'focus':fo.split(';'),'a':[]};cur['items'].append(item)
    elif l.startswith('- '):
      tag,t,pt=[x.strip() for x in l[2:].split(' | ')]
      item['a'].append({'t':t,'pt':pt,'tag':tag})
def stem(w):
  w=w.lower();return w[:max(4,len(w)-3)] if len(w)>5 else w
for u,d in out.items():
  if u not in inp: print('unit?',u);continue
  its=d['items'];ws=inp[u]['words']
  if not 8<=len(its)<=10:print(u,'items',len(its))
  qs=[i['q'] for i in its]
  if len(set(qs))!=len(qs):print(u,'dup q')
  cov=set()
  for i in its:
    if not i['q'].endswith('?'):print(u,'q?',i['q'])
    if len(i['a'])!=5:print(u,'n ans',i['q']);continue
    tg=[a['tag'] for a in i['a']]
    if tg[0]!='Curta' or len(set(tg))!=5 or any(t not in TAGS for t in tg) or tg[1:].count('Curta'):print(u,'tags',tg)
    for k,a in enumerate(i['a']):
      n=len(a['t'].split())
      if k and not 5<=n<=28:print(u,'len',n,a['t'])
      if k==0 and not 1<=n<=5:print(u,'curta',a['t'])
      if not a['pt'].strip()[-1] in '.?!"':print(u,'pt punct',a['pt'])
    for fo in i['focus']:
      if fo not in ws:print(u,'focus?',fo)
      cov.add(fo)
      sf=stem(fo.split()[-1]) if len(fo.split())==1 else None
      txt=' '.join([i['q']]+[a['t'] for a in i['a']]).lower()
      key=stem(fo) if len(fo.split())==1 else fo.lower()
      if key not in txt:print(u,'focus not in text',fo)
      c=sum(key in a['t'].lower() for a in i['a'])
      if c<3:print(u,'echo',c,fo)
    for a in i['a']:
      if re.search(r'\b(color|center|realize|favorite|favour|colour|centre|organise|honour)',a['t'].lower()) and 'favorite' not in a['t'].lower():print(u,'brit',a['t'])
  for w in ws:
    if w not in cov:print(u,'uncovered',w)
json.dump(out,open('../out/qa5_block15.json','w'),ensure_ascii=False,indent=1)
print(len(out),'units',sum(len(d['items']) for d in out.values()),'items')
