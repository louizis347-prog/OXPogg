import json,re,glob,sys
words={u['unit']:u for u in json.load(open('../in/qa5_block19.json'))}
out={};errs=[]
for f in sorted(glob.glob('d*.txt'),key=lambda s:int(re.findall(r'\d+',s)[0])):
    cur=None
    for ln in open(f,encoding='utf8'):
        ln=ln.rstrip('\n')
        if not ln: continue
        p=ln.split('|')
        if p[0]=='U':
            u=p[1];cur=out[u]={'title':p[2],'items':[]}
        elif p[0]=='Q':
            assert len(p)==4,ln
            cur['items'].append({'q':p[1],'pt':p[2],'focus':p[3].split(';'),'a':[]})
        else:
            assert len(p)==4,ln
            cur['items'][-1]['a'].append({'t':p[2],'pt':p[3],'tag':p[1]})
STOP=set('the a an of to and in on for is it you your with as at be or my i'.split())
for u,d in out.items():
    w=words[int(u)];print(u,len(d['items']))
    if not 8<=len(d['items'])<=10: errs.append((u,'items'))
    foc=set(x for it in d['items'] for x in it['focus'])
    for t in w['words']:
        if t not in foc: errs.append((u,'focus',t))
    vocab=set(re.findall(r"[a-z']+",' '.join(w['words']+w['reading']).lower()))-STOP
    for it in d['items']:
        a=it['a'];tags=[x['tag'] for x in a]
        if len(a)!=5 or tags[0]!='Curta' or len(set(tags))!=5 or 'Curta' in tags[1:]: errs.append((u,'tags',it['q']))
        if not it['q'].endswith('?'): errs.append((u,'q?',it['q']))
        txt=(it['q']+' '+' '.join(x['t'] for x in a)).lower()
        for t in it['focus']:
            stem=t.lower().split()[-1][:max(4,len(t.split()[-1])-3)]
            if stem not in txt.replace('’',"'"): errs.append((u,'termnotfound',t))
        n=0
        for i,x in enumerate(a):
            wc=len(x['t'].split())
            if i==0 and wc>5: errs.append((u,'curta len',x['t']))
            if i>0 and not 5<=wc<=28: errs.append((u,'len',wc,x['t']))
            if re.search(r'\b(colour|center|realize|favourite|behaviour|neighbour|centre|organise)',x['t'].lower()): errs.append((u,'brit',x['t']))
            if not x['pt'].strip()[-1] in '.?!"”': errs.append((u,'pt punct',x['pt']))
            ws=set(re.findall(r"[a-z']+",x['t'].lower()))
            if any(s[:5] in x['t'].lower() for s in vocab if len(s)>=5): n+=1
        if n<3: errs.append((u,'echo',n,it['q']))
qs=[it['q'] for d in out.values() for it in d['items']]
if len(qs)!=len(set(qs)): errs.append('dupq')
for e in errs: print(e)
print(len(out),len(errs))
json.dump(out,open('../out/qa5_block19.json','w'),ensure_ascii=False,indent=1)
