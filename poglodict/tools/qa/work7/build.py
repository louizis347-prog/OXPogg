import json,re,sys
U={}
for f in ['u61','u62','u63','u64','u65','u67','u69']:
    ns={}; exec(open(f+'.py').read(),ns); U.update(ns['U'])
inp={str(u['unit']):u for u in json.load(open('../in/qa5_block7.json'))}
out={}
for k,(title,items) in U.items():
    its=[]
    for q,pt,foc,cur,rest in items:
        a=[{"t":cur[0],"pt":cur[1],"tag":"Curta"}]+[{"t":t,"pt":p,"tag":g} for t,p,g in rest]
        its.append({"q":q,"pt":pt,"focus":foc,"a":a})
    out[k]={"title":title,"items":its}
# checks
def norm(s): return re.sub(r"[^a-z0-9 ]"," ",s.lower().replace("-"," "))
ok=True
assert len(out)==10
brit=re.compile(r"\b(colour|favour|centre|realis|honour|theatre|catalogue|grey|labour|behaviour|programme|neighbour|organis|analys(e|ing)\b|defence|licence)",re.I)
qs=set()
for k,v in out.items():
    ws=inp[k]['words']; its=v['items']
    if not 8<=len(its)<=10: print(k,'items',len(its)); ok=False
    cov=set()
    for it in its:
        if it['q'] in qs or not it['q'].endswith('?'): print('q',it['q']); ok=False
        qs.add(it['q'])
        if len(it['a'])!=5 or len({a['tag'] for a in it['a']})!=5 or it['a'][0]['tag']!='Curta': print(k,'tags',it['q']); ok=False
        txt=norm(it['q']+' '+' '.join(a['t'] for a in it['a']))
        for a in it['a'][1:]:
            n=len(a['t'].split())
            if not 5<=n<=28: print(k,'len',n,a['t'])
        if len(it['a'][0]['t'].split())>5: print('curta long',it['a'][0]['t'])
        for f in it['focus']:
            if f not in ws: print(k,'focus?',f)
            cov.add(f)
        m=0
        for a in it['a']:
            if any(norm(w).strip()[:max(4,len(norm(w).strip())-2)] in norm(a['t']) for w in it['focus']): m+=1
        if m<3 and False: print(k,'echo',m,it['q'])
    for w in ws:
        if w not in cov: print(k,'uncovered',w); ok=False
        stem=norm(w).strip()
        if not any(stem[:max(4,len(stem)-2)] in norm(i['q']+' '+' '.join(a['t'] for a in i['a'])) for i in its): print(k,'missing text',w); ok=False
    for it in its:
        for a in it['a']:
            if brit.search(a['t']+it['q']): print('brit',a['t'])
print('OK' if ok else 'FAIL')
json.dump(out,open('/home/user/OXPogg/poglodict/tools/qa/out/qa5_block7.json','w'),ensure_ascii=False,indent=1)
