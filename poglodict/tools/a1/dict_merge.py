#!/usr/bin/env python3
"""Junta as saídas das rodadas de ampliação (tools/a1/dict/out_*.json, out2_*.json) em fontes/dicionario/en_extra.json."""
import json,glob,re,sys
D='tools/a1/dict/'
have=set(json.load(open(D+'have.json')))
extra=json.load(open('fontes/dicionario/en_extra.json'))
seen={x[0].lower() for x in extra}|have
POS={'noun','verb','adj','adv','prep','conj','pron','phrase','det','intj'}
new=[];rej={'dup':0,'fmt':0,'ex':0}
for f in sorted(glob.glob(D+'out_*.json'))+sorted(glob.glob(D+'out2_*.json')):
    for r in json.load(open(f)):
        if len(r)!=5 or not all(isinstance(x,str) and x.strip() for x in r): rej['fmt']+=1;continue
        w,pos,pt,en,enpt=[x.strip() for x in r]; w=w.lower()
        if pos=='interj': pos='intj'
        if pos not in POS: pos='adv' if pos=='adverb' else pos
        if pos not in POS or not re.fullmatch(r"[a-z][a-z' .-]*[a-z]",w): rej['fmt']+=1;continue
        if w in seen: rej['dup']+=1;continue
        if w not in en.lower(): rej['ex']+=1;continue
        seen.add(w);new.append([w,pos,pt,en,enpt])
print('novas',len(new),rej,'frases',sum(p=='phrase' for _,p,*_ in new))
if '--write' in sys.argv:
    out=sorted(extra+new,key=lambda x:x[0])
    json.dump(out,open('fontes/dicionario/en_extra.json','w'),ensure_ascii=False,separators=(',',':'))
    print('en_extra total',len(out))
