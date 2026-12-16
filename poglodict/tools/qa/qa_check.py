#!/usr/bin/env python3
"""Valida tools/qa/out/qa5_block*.json e (com --build) gera poglodict/qa/qa-5.json."""
import json,glob,os,re,sys
H=os.path.dirname(os.path.abspath(__file__))
ins={}
for f in glob.glob(H+'/in/qa5_block*.json'):
    for u in json.load(open(f)): ins[str(u['unit'])]=u
out={}
for f in sorted(glob.glob(H+'/out/qa5_block*.json')):
    try: out.update(json.load(open(f)))
    except Exception as e: print('JSON inválido',f,e)
BRIT=re.compile(r'\b(colour|favour|honour|labour|neighbour|behaviour|centre|theatre|realise|organise|recognise|analyse|programmes?\b|grey|travelling|cheque)\w*',re.I)
TAGS={'Curta','Completa','Com opinião','Informal','Formal','Com ressalva','Natural','Com detalhe','Negativa','Contando experiência','Com motivo','Comparando','Hipótese','Diplomática','Com exemplo','Enfática','Discordando','Pergunta de volta','Lista','Educada','Persuasiva','Concordando','Alternativa','Com humor'}
stem=lambda w:re.sub(r'(ing|ed|es|s|d)$','',w.lower())
PRON={"one's",'one','your','my','his','her','their','our','its','someone','somebody','something','oneself','yourself','him','them','me','you','it','the','a','an','to','of','on','in'}
EXEMPT={('317','take to'),('309','be fed up with'),("309","get on someone's case"),('283','drop the ball'),('287','not so much… as')}  # flexões verificadas à mão (took to / fed up / dropped / reticências)
def covered(term,txt):
    t=[x for x in term.lower().split() if x not in PRON] or term.lower().split(); txt=txt.lower()
    if term.lower() in txt: return True
    ws=re.findall(r"[a-z']+",txt); ss={stem(w) for w in ws}
    return all(stem(x) in ss or x in ws for x in t) if len(t)<=3 else False
errs=[];seenq={}
for u,L in ins.items():
    if u not in out: continue
    d=out[u]; its=d.get('items',[])
    if not isinstance(d.get('title'),str) or not d['title'].startswith('Perguntas sobre'): errs.append((u,'título'))
    if not 8<=len(its)<=10: errs.append((u,'itens=%d'%len(its)))
    cov=set()
    for k,i in enumerate(its):
        q=i.get('q','');a=i.get('a',[])
        if not q.strip().endswith('?') or not i.get('pt','').strip(): errs.append((u,'q%d formato'%k))
        if q in seenq: errs.append((u,'q repetida de %s'%seenq[q]))
        seenq[q]=u
        if len(a)!=5: errs.append((u,'q%d respostas=%d'%(k,len(a))));continue
        tg=[x.get('tag') for x in a]
        if tg[0]!='Curta' or len(set(tg))<5 or any(t not in TAGS for t in tg): errs.append((u,'q%d tags %s'%(k,tg)))
        if any(not x.get('t','').strip() or not x.get('pt','').strip() for x in a): errs.append((u,'q%d resposta vazia'%k))
        if len(a[0]['t'].split())>6: errs.append((u,'q%d curta longa'%k))
        if any(len(x['t'].split())>34 for x in a): errs.append((u,'q%d resposta longa'%k))
        if len({x['t'] for x in a})<5: errs.append((u,'q%d respostas iguais'%k))
        txt=q+' '+' '.join(x['t'] for x in a)
        m=BRIT.search(txt)
        if m and not any(m.group().lower() in w.lower() for w in ins[u]['words']): errs.append((u,'q%d grafia britânica %s'%(k,BRIT.search(txt).group())))
        f=i.get('focus',[])
        if not f or not all(covered(t,txt) or (u,t) in EXEMPT for t in f): errs.append((u,'q%d foco %s ausente'%(k,f)))
        cov|={t.lower() for t in f}
    miss=[w for w in ins[u]['words'] if not any(w.lower()==c or covered(w,' '.join(cov)) for c in cov)]
    if miss: errs.append((u,'termos sem pergunta: %s'%miss))
print('aulas prontas',len([u for u in ins if u in out]),'de',len(ins),'problemas',len(errs))
for e in errs[:60]: print(e)
if '--build' in sys.argv:
    if len(out)!=350 or errs: sys.exit('não gerado: faltam aulas ou há problemas')
    R=os.path.join(H,'..','..','qa','qa-5.json')
    json.dump({str(k):out[str(k)] for k in range(1,351)},open(R,'w'),ensure_ascii=False,separators=(',',':'))
    print('gravado',R)
