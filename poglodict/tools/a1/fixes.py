#!/usr/bin/env python3
"""Aplica as correções da auditoria A1–B2: lê fontes/correcoes/up_*.json ({"A1-181": {campos}}), valida e gera english-fixes.js.
Campos aceitos por lição: words, reading, dialogue, examples, quiz, grammar (título PT), goal, gram (exercício de 5 itens), extras, pron_tip.
uso: python3 tools/a1/fixes.py [--force]"""
import glob, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '..', '..')
BAND = {'A1': (6.5, 11.5), 'A2': (8.5, 13.5), 'B1': (9.5, 13.5), 'B2': (10.5, 14.5)}
W = lambda s: re.findall(r"[A-Za-z’']+", s)
if not os.path.exists(H + '/audit/lessons_all.json'): os.system('node %s/audit/export_all.js %s/audit/lessons_all.json' % (H, H))
allj = {('%s-%d' % (x['lv'], x['n'])): x for x in json.load(open(H + '/audit/lessons_all.json'))}
patches = {}
for f in sorted(glob.glob(R + '/fontes/correcoes/up_*.json')):
    for k, v in json.load(open(f)).items(): patches.setdefault(k, {}).update(v)
# normaliza examples dados como lista de strings: procura a tradução na própria lição
for _k, _p in patches.items():
    if _k in allj and 'examples' in _p:
        _x = allj[_k]; _lines = _p.get('reading', _x['reading']) + _p.get('dialogue', _x['dialogue']); _fix = []
        for _e in _p['examples']:
            if isinstance(_e, str):
                _m = next((l for l in _lines if _e in l[0]), None)
                _fix.append([_e, _m[1] if _m else ''])
            else: _fix.append(_e)
        _p['examples'] = _fix
errs = []
def err(k, m): errs.append('%s: %s' % (k, m))
for k, p in patches.items():
    if k not in allj: err(k, 'lição inexistente'); continue
    x = allj[k]; lv = x['lv']
    words = p.get('words', x['words']); reading = p.get('reading', x['reading']); dialogue = p.get('dialogue', x['dialogue'])
    text = ' '.join(l[0] for l in reading + dialogue).lower().replace('’', "'")
    if 'words' in p:
        if len(words) < 8 or len(words) > 11: err(k, 'words %d' % len(words))
        old = [w[0].lower() for w in x['words']]
        if p.get('grammar') is None and not all(o in [w[0].lower() for w in words] for o in old): err(k, 'words: perdeu termo original')
    extras = {e.lower() for e in {**(x.get('extras') or {}), **p.get('extras', {})}}
    for t, _ in words:
        tm = re.sub(r"[.…?!]+$", '', t.lower().replace('’', "'"))
        stem = lambda w: re.sub(r'(ing|ed|es|s|ly)$', '', w)
        if tm and tm not in text and t.lower() not in extras and not all(any(stem(a) == stem(b) or b.startswith(a) for b in re.findall(r"[a-z']+", text)) for a in re.findall(r"[a-z']+", tm)): err(k, 'palavra sem exemplo: ' + t)
    if 'reading' in p and len(reading) != len(x['reading']) and not p.get('_z3'): err(k, 'reading mudou o número de frases')
    if 'dialogue' in p and len(dialogue) not in (8, 10): err(k, 'dialogue %d' % len(dialogue))
    if 'dialogue' in p:
        avg = sum(len(W(l[0])) for l in dialogue) / len(dialogue); lo, hi = BAND[lv]
        if not lo <= avg <= hi: err(k, 'densidade fora da faixa %.1f (%s–%s)' % (avg, lo, hi))
        if max(len(W(l[0])) for l in dialogue) > 22: err(k, 'fala >22 palavras')
    if 'reading' in p and max(len(W(l[0])) for l in reading) > 24: err(k, 'frase de leitura >24 palavras')
    if ('reading' in p or 'dialogue' in p):
        ex = p.get('examples', x['examples']) or []
        allt = [l[0] for l in reading + dialogue]
        if ex and any(not any(e[0] in t for t in allt) for e in ex): err(k, 'examples não copiados do texto')
        if not ex and 'examples' not in p and x['examples']: err(k, 'examples precisam ser refeitos')
        for pw in ((x['pron'][2][:1]) if x.get('pron') and x['pron'][2] else []):
            for w in W(pw if isinstance(pw, str) else pw[0]):
                if not any(t.startswith(w.lower().replace('’', "'")) for t in re.findall(r"[a-z']+", text)): err(k, 'pron_word ausente: ' + w)
    if 'quiz' in p:
        q = p['quiz']
        if [i['t'] for i in q] != ['c', 'l', 'b', 'b']: err(k, 'quiz tipos')
        for i in q:
            if i['t'] in 'cl' and len(set(i['o'])) != 3: err(k, 'quiz opções')
            if i['t'] == 'c' and '___' not in i['q']: err(k, 'quiz c sem lacuna')
            if i['t'] == 'b' and not 3 <= len(i['w']) <= 9: err(k, 'quiz b tamanho')
    if 'gram' in p and (len(p['gram']) != 5 or '___' not in p['gram'][0]): err(k, 'gram')
if errs:
    print('\n'.join(errs[:80])); print(len(errs), 'problemas em', len(patches), 'correções')
    if '--force' not in sys.argv: sys.exit(1)
js = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
out = ['// Correções da auditoria A1–B2 (gerado por tools/a1/fixes.py; fontes em fontes/correcoes/up_*.json). Carregar DEPOIS dos arquivos english-*.js.',
       '(function(){',
       'const S={A1:()=>({plans:englishA1Plans,content:englishA1Content,extras:englishA1ExtraWordExamples}),A2:()=>({plans:englishA2Plans,content:englishA2Content,extras:englishA2ExtraWordExamples}),',
       'B1:()=>({plans:englishB1Plans,content:englishB1Content,extras:englishB1ExtraWordExamples}),B2:()=>({plans:englishB2Plans,content:englishB2Content,extras:englishB2ExtraWordExamples})};',
       'const F=' + js({k: v for k, v in sorted(patches.items())}) + ';',
       'for(const [key,p] of Object.entries(F)){const [lv,n]=key.split("-");const s=S[lv]();const i=Number(n)-1;const plan=s.plans[i],row=s.content[i];if(!plan||!row)continue;',
       ' if(p.words)plan.words=p.words;if(p.grammar)plan.grammar=p.grammar;if(p.goal)plan.goal=p.goal;',
       ' if(p.reading)row[0]=p.reading.map(x=>[x[0],x[1]]);if(p.dialogue)row[1]=p.dialogue.map(x=>[x[0],x[1]]);',
       ' if(p.pron_tip&&row[2])row[2][1]=p.pron_tip;if(p.gram)row[3]=p.gram;if(p.examples)row[4]=p.examples;if(p.quiz)row[5]=p.quiz;',
       ' if(p.extras)s.extras[i]=Object.assign(s.extras[i]||{},p.extras);}',
       '})();', '']
open(R + '/english-fixes.js', 'w', encoding='utf-8').write('\n'.join(out))
print('english-fixes.js: %d correções, %d problemas' % (len(patches), len(errs)))
