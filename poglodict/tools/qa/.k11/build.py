import json,re,sys,glob
D='/home/user/OXPogg/poglodict/tools/qa/'
inp=json.load(open(D+'in/qa5_block11.json'))
TAGS="Curta Completa|Com opinião|Informal|Formal|Com ressalva|Natural|Com detalhe|Negativa|Contando experiência|Com motivo|Comparando|Hipótese|Diplomática|Com exemplo|Enfática|Discordando|Pergunta de volta|Lista|Educada|Persuasiva|Concordando|Alternativa|Com humor".replace('Curta Completa','Curta|Completa').split('|')
out={};cur=None;it=None
for f in sorted(glob.glob(D+'.k11/u*.txt')):
    for line in open(f,encoding='utf8').read().split('\n'):
        if line.startswith('@@'):
            u,t=[x.strip() for x in line[2:].split('|',1)];cur=out[u]={'title':t,'items':[]}
        elif line.startswith('Q: '):
            it={'q':line[3:],'a':[]};cur['items'].append(it)
        elif line.startswith('P: '): it['pt']=line[3:]
        elif line.startswith('F: '): it['focus']=[x.strip() for x in line[3:].split(';')]
        elif line.strip():
            tag,t,pt=line.split('|');it['a'].append({'t':t,'pt':pt,'tag':tag})
# reorder keys
for c in out.values():
    c['items']=[{'q':i['q'],'pt':i['pt'],'focus':i['focus'],'a':i['a']} for i in c['items']]
err=[];seenq=set()
if len(out)!=10: err.append('units %d'%len(out))
for u in inp:
    k=str(u['unit']);c=out.get(k)
    if not c: err.append('missing '+k);continue
    n=len(c['items'])
    if not 8<=n<=10: err.append(f'{k} items {n}')
    cov=set()
    for i,it in enumerate(c['items']):
        if not it['q'].endswith('?'): err.append(f'{k}.{i} q?')
        if it['q'] in seenq: err.append('dupq '+it['q'])
        seenq.add(it['q'])
        for x in it['focus']: cov.add(x)
        a=it['a']
        if len(a)!=5: err.append(f'{k}.{i} n answers {len(a)}')
        tags=[x['tag'] for x in a]
        if tags[0]!='Curta' or len(set(tags))!=5 or any(t not in TAGS for t in tags): err.append(f'{k}.{i} tags {tags}')
        txt=(it['q']+' '+' '.join(x['t'] for x in a)).lower()
        for fo in it['focus']:
            if fo.lower() not in txt: err.append(f'{k}.{i} focus text {fo}')
        ts=[x['t'] for x in a]
        if len(set(ts))!=5: err.append(f'{k}.{i} dup ans')
        for j,x in enumerate(a):
            w=len(x['t'].split())
            if j==0 and w>5: err.append(f'{k}.{i} curta long')
            if j>0 and not 5<=w<=28: err.append(f'{k}.{i}.{j} words {w}: {x["t"]}')
            if not x['pt'].strip()[-1] in '.?!"”': err.append(f'{k}.{i}.{j} pt punct')
        if not it['pt'].strip().endswith('?'): err.append(f'{k}.{i} pt q')
        wl=[w.lower() for w in re.findall(r"[A-Za-z']+",' '.join(u['words']))]
        echo=sum(1 for x in a if any(fo.lower() in x['t'].lower() for fo in it['focus']))
        if echo<2: err.append(f'{k}.{i} echo {echo}')
    for w in u['words']:
        if w not in cov: err.append(f'{k} uncovered {w}')
    c['title']=c['title']
bad=re.findall(r'\b(colour|centre|realise|honour\w*|favour\w*|behaviour|organis\w+|analyse)\b',json.dumps(out))
print('british-ish:',set(bad))
print('\n'.join(err) or 'OK')
if '--write' in sys.argv and not err or '--force' in sys.argv:
    json.dump(out,open(D+'out/qa5_block11.json','w'),ensure_ascii=False,indent=1);print('written')
